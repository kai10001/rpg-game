import * as T from 'three';
import type { Prop, Scene } from '../scene';
import type { LitActor } from './actors';
import { Fade, inside, overlaps, type Rect } from './occlusion';
import type { OcclusionSettings } from './occlusion-data';
import { frameUniforms, groupUniforms, twin } from './occlusion-shader';
import { silhouette } from './silhouette';
import { tiers, type Quality } from './quality';

type Part = { object: T.Mesh | T.Sprite; source: T.Material; effect?: T.Material };
function bind(prop: Prop, frame: ReturnType<typeof frameUniforms>) {
  const parts: Part[] = [];
  const halos: { color: T.Color; original: T.Color }[] = [];
  const box = prop.box.makeEmpty();
  prop.obj.updateWorldMatrix(true, true);
  prop.obj.traverse(object => {
    if (!(object instanceof T.Mesh || object instanceof T.Sprite)) return;
    const source = object.material;
    if (object instanceof T.Sprite && source.blending === T.AdditiveBlending && prop.occluder.kind !== 'tree') {
      halos.push({ color: source.color, original: source.color.clone() });
    }
    if (Array.isArray(source) || source.blending === T.AdditiveBlending || !source.depthWrite) return;
    if (object instanceof T.Sprite && source.alphaTest > 0) {
      // A billboard rotates toward the camera. Its local XY box alone misses the canopy.
      const center = object.getWorldPosition(new T.Vector3());
      const size = object.getWorldScale(new T.Vector3());
      size.z = size.y * .72;
      box.union(new T.Box3().setFromCenterAndSize(center, size));
    } else box.expandByObject(object);
    if (source.transparent || !(source instanceof T.MeshLambertMaterial || source instanceof T.MeshStandardMaterial ||
        source instanceof T.MeshBasicMaterial || source instanceof T.SpriteMaterial)) return;
    parts.push({ object, source });
  });
  return { prop, parts, halos, uniforms: groupUniforms(frame), fade: new Fade(), distance: 0, hit: false };
}
type Entry = ReturnType<typeof bind>;

const rect = (): Rect => ({ left: 0, right: 0, bottom: 0, top: 0, near: 0, far: 0 });
const point = new T.Vector3();
function project(box: T.Box3, out: Rect, camera: T.PerspectiveCamera, size: T.Vector2, matrix?: T.Matrix4) {
  out.left = out.bottom = out.near = Infinity;
  out.right = out.top = out.far = -Infinity;
  const { min, max } = box;
  for (let i = 0; i < 8; i += matrix ? 2 : 1) {
    point.set(i & 4 ? max.x : min.x, i & 2 ? max.y : min.y, i & 1 ? max.z : min.z);
    if (matrix) point.applyMatrix4(matrix);
    point.applyMatrix4(camera.matrixWorldInverse);
    out.near = Math.min(out.near, -point.z);
    out.far = Math.max(out.far, -point.z);
    point.z = Math.min(point.z, -camera.near);
    point.applyMatrix4(camera.projectionMatrix);
    const x = (1 + point.x) * size.x / 2, y = (1 + point.y) * size.y / 2;
    out.left = Math.min(out.left, x);
    out.right = Math.max(out.right, x);
    out.bottom = Math.min(out.bottom, y);
    out.top = Math.max(out.top, y);
  }
}

// Refine ambiguous depth ranges without raycasting scene geometry.
const ray = new T.Ray(), intersection = new T.Vector3();
function inFront(camera: T.Camera, mesh: T.Mesh, box: T.Box3, active: boolean) {
  ray.origin.copy(camera.position);
  for (const y of [0, .33, -.35]) {
    point.set(0, y, 0).applyMatrix4(mesh.matrixWorld);
    const distance = point.distanceToSquared(camera.position);
    ray.direction.subVectors(point, camera.position).normalize();
    if (ray.intersectBox(box, intersection) &&
        intersection.distanceToSquared(camera.position) < distance + (active ? 1 : -.1)) return true;
  }
  return false;
}

export class OcclusionView {
  readonly debug = { position: '', objects: '', quality: '', programs: 0, onObjects: undefined as ((value: string) => void) | undefined };
  private frame = frameUniforms();
  private entries: Entry[] = [];
  private hits: Entry[] = [];
  private size = new T.Vector2();
  private player = rect();
  private bounds = rect();
  private ghost?: ReturnType<typeof silhouette>;
  private behind?: T.WebGLRenderTarget;
  private source?: LitActor['mesh'];
  private smooth = false;

  constructor(private world: Scene) {
    world.releaseOcclusion = () => this.dispose();
  }

  dispose() {
    for (const entry of this.entries) {
      for (const { object, source, effect } of entry.parts) {
        object.material = source;
        effect?.dispose();
      }
      for (const halo of entry.halos) halo.color.copy(halo.original);
      entry.prop.faded = false;
    }
    this.entries.length = this.hits.length = 0;
    this.ghost?.dispose();
    this.ghost = this.source = undefined;
    this.behind?.dispose();
    this.behind = undefined;
    this.frame.uBehind.value = null;
  }

  update(camera: T.PerspectiveCamera, hero: LitActor['mesh'], o: OcclusionSettings,
    quality: Quality, reduced: boolean, dt: number) {
    const { renderer, blockers } = this.world;
    const first = this.source !== hero;
    if (first) {
      this.dispose();
      this.source = hero;
      this.entries = blockers.filter(p => p.occluder.kind !== 'none')
        .map(p => bind(p, this.frame)).filter(e => e.parts.length && !e.prop.box.isEmpty());
      hero.geometry.computeBoundingBox();
    }
    const tier = tiers[quality];
    const fallback = tier.silhouette && o.silhouette;
    if (fallback) this.ghost ??= silhouette(hero);
    this.ghost?.sync(fallback, o.color);
    const { frame, size, player, bounds, hits } = this;
    renderer.getDrawingBufferSize(size);
    hero.updateWorldMatrix(true, false);
    project(hero.geometry.boundingBox!, player, camera, size, hero.matrixWorld);
    const center = frame.uPlayerScreenPos.value;
    center.set((player.left + player.right) / 2, (player.bottom + player.top) / 2);
    const height = player.top - player.bottom;
    frame.uTime.value += dt;
    // Use the focus plane so the grid does not bob with the idle animation.
    // Unlike surface UVs this keeps the same holes across stacked faces.
    const view = camera.matrixWorldInverse.elements;
    const depth = -point.copy(this.world.focus).applyMatrix4(camera.matrixWorldInverse).z;
    const scale = size.y * camera.projectionMatrix.elements[5] / (2 * Math.max(camera.near, depth));
    const anchor = frame.uAnchorOffset.value;
    if (o.anchor === 'world') anchor.set(-view[12] * scale - size.x/2, -view[13] * scale - size.y/2);
    else anchor.set(0, 0);
    hits.length = 0;
    const at = hero.position;
    for (const entry of this.entries) {
      const { prop, fade } = entry;
      entry.hit = false;
      if (!hero.visible || !prop.obj.visible || !o.strength) continue;
      const zone = prop.zone && inside(prop.zone, at.x, at.z, fade.active);
      if (!zone) {
        project(prop.box, bounds, camera, size);
        if (!overlaps(bounds, player, fade.active)) continue;
        if ((prop.occluder.kind !== 'tree' || bounds.far >= player.near) && !inFront(camera, hero, prop.box, fade.active)) continue;
      }
      entry.hit = true;
      entry.distance = prop.box.distanceToPoint(at);
      hits.push(entry);
    }
    if (hits.length > tier.occluders) {
      hits.sort((a,b) => a.distance - b.distance);
      for (let i = tier.occluders; i < hits.length; i++) hits[i].hit = false;
      hits.length = tier.occluders;
    }
    let any = false;
    let spare = tier.occluders - hits.length;
    for (const { prop, parts, halos, uniforms: u, fade, hit } of this.entries) {
      const tag = prop.occluder;
      const time = tag.fadeTime ?? (tag.kind === 'roof' ? o.roofTime : o.fadeTime);
      const evicted = !hit && spare <= 0;
      const amount = fade.update(hit, dt, time, first || reduced || evicted || !o.strength) * o.strength;
      if (!amount && !prop.faded) continue;
      prop.faded = amount > 0;
      if (!hit && prop.faded) spare--;
      any ||= prop.faded;
      // Leave two sites per Bayer cell to suggest the outline of a wall.
      u.uFade.value = tag.kind === 'wall' ? amount * .875 : amount;
      for (const halo of halos) halo.color.copy(halo.original).multiplyScalar(1 - u.uFade.value);
      u.uHoleRadius.value = tag.kind === 'tree' ? height * (tag.holeRadius ?? o.holeRadius) * tier.radius : 0;
      u.uFalloff.value = u.uHoleRadius.value * o.falloff;
      for (const part of parts) {
        if (!prop.faded) { part.object.material = part.source; continue; }
        const effect = part.effect ??= twin(part.source, u);
        // The smooth composite already includes the visible or hidden hero.
        effect.stencilWrite = fallback && o.mode === 'smooth';
        effect.stencilRef = effect.stencilWriteMask = 1;
        effect.stencilZPass = T.ReplaceStencilOp;
        part.object.material = effect;
      }
    }
    this.smooth = any && o.mode === 'smooth';
    if (this.behind && o.mode !== 'smooth') {
      this.behind.dispose();
      this.behind = undefined;
    }
    this.debug.position = Math.round(center.x) + ', ' + Math.round(center.y);
    const objects = hits.map(e => e.prop.id).join(' · ') || '無';
    if (objects !== this.debug.objects) {
      this.debug.objects = objects;
      this.debug.onObjects?.(objects);
    }
    this.debug.quality = tier.name + ' / ' + hits.length;
    this.debug.programs = renderer.info.programs?.length ?? 0;
  }

  // In smooth mode capture revealed fragments once, then composite at the
  // nearest opaque surface. Both passes use the same depth-tested geometry.
  render(camera: T.PerspectiveCamera, draw: () => void) {
    const { renderer, scene } = this.world;
    const { frame, size } = this;
    frame.uStage.value = 0;
    if (!this.smooth) return draw();
    const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    this.behind ??= new T.WebGLRenderTarget(size.x, size.y, {
      type: hdr ? T.HalfFloatType : T.UnsignedByteType, stencilBuffer: true,
      minFilter: T.NearestFilter, magFilter: T.NearestFilter,
    });
    this.behind.setSize(size.x, size.y);
    const auto = renderer.shadowMap.autoUpdate;
    const previous = renderer.getRenderTarget();
    try {
      frame.uStage.value = 1;
      renderer.setRenderTarget(this.behind);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.shadowMap.autoUpdate = false;
      frame.uStage.value = 2;
      frame.uBehind.value = this.behind.texture;
      renderer.setRenderTarget(previous);
      draw();
    } finally {
      renderer.shadowMap.autoUpdate = auto;
      frame.uBehind.value = null;
      frame.uStage.value = 0;
      renderer.setRenderTarget(previous);
    }
  }
}
