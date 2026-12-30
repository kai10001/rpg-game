import * as T from 'three';
import type { Hit } from '../battle';
import { texture } from '../scene';
import { LitActor } from './actors';
import { applyPose, releaseBuffers } from './camera';
import { CameraDirector, type Point, type Pose } from './director';
import { attackShot, impactShots, view } from './shots';
import { tiers, type Quality } from './quality';
import type { Visuals } from './settings';

type Slot = { source: T.Sprite; actor: LitActor };
type Unit = Slot & { el: HTMLElement; img: HTMLImageElement; dx: number; dy: number };

// Reuse the campaign canvas. The existing responsive formations, illustrated
// backdrops, attack timings and HTML status labels remain owned by stage.ts.
export class BattleView {
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(28, 1, .5, 130);
  private base = this.camera.clone();
  private sun = new T.DirectionalLight(0xffe4b4, 2.3);
  private flash = new T.PointLight(0xffca81, 0, 9);
  private floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  private ray = new T.Raycaster();
  private pool: Slot[] = [];
  private units: Unit[] = [];
  private director: CameraDirector;
  private home!: Pose;
  private pose?: Pose;
  private pending?: Hit;
  private target?: string;
  private skill = false;
  private root?: HTMLElement;

  constructor(private renderer: T.WebGLRenderer, private options: Visuals, sound: (effect: string) => void) {
    this.director = new CameraDirector(id => {
      if (id === '技能環繞' || id === '出手') sound('出手');
    }, sound);
    this.sun.position.set(-5, 12, 8);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -18, right: 18, bottom: -14, top: 14, far: 48 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.bias = -.0008;
    const floor = new T.Mesh(new T.PlaneGeometry(100, 100), new T.ShadowMaterial({ opacity: .38 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor, this.sun, this.flash, new T.HemisphereLight(0xfff6e9, 0xc2b9e2, 2.1));
  }

  mount(root: HTMLElement) {
    this.root = root;
    root.prepend(this.renderer.domElement);
    this.units = Array.from(root.querySelectorAll<HTMLElement>('[data-unit]'), (el, i) => {
      if (!this.pool[i]) {
        const source = new T.Sprite();
        this.scene.add(source);
        this.pool.push({ source, actor: new LitActor(source) });
      }
      return { ...this.pool[i], el, img: el.querySelector('img')!, dx: 0, dy: 0 };
    });
    for (const { actor } of this.pool) actor.mesh.visible = false;
  }

  suspend() {
    releaseBuffers(this.scene);
    this.root?.classList.remove('lit');
    this.director.clear();
  }

  leave() {
    this.root = undefined;
    this.pending = undefined;
    this.pose = undefined;
    this.target = undefined;
    this.units = [];
    this.director.clear();
    this.flash.intensity = 0;
  }

  private get cinematic() { return this.options.cinematic && !this.options.reduced; }
  private point(id: string): Point {
    return this.units.find(u => u.el.dataset.unit === id)?.source.position.toArray() ?? [0, 1, 0];
  }

  start(hits: Hit[], skill: boolean) {
    this.pending = hits[0];
    this.skill = skill;
    this.target = hits[0]?.to;
    if (!this.pending || !this.cinematic) this.director.impact('出手', 0, 0);
  }

  impact(effect: string) {
    if (!this.cinematic || !this.target || !this.pose) {
      this.director.impact(effect, 0, 0);
      return;
    }
    this.pending = undefined;
    const point = this.point(this.target);
    this.director.play(this.pose, impactShots(this.home, point, this.skill));
    const stop = this.skill ? .055 : .025;
    this.director.impact(effect, this.skill ? .85 : .45, stop);
    this.flash.position.fromArray(point).add(new T.Vector3(0, 1, 1.5));
    this.flash.intensity = this.skill ? 24 : 12;
    // Hold only sprite motion, never the turn logic, damage text or Web Audio.
    const animations = this.units.flatMap(u => u.img.getAnimations()).filter(a => a.playState === 'running');
    for (const a of animations) a.pause();
    setTimeout(() => animations.forEach(a => { if (a.playState === 'paused') a.play(); }), stop * 1000);
  }

  draw(dt: number, quality: Quality) {
    if (!this.root) return;
    const { renderer, options, camera, base } = this;
    const bounds = renderer.domElement.getBoundingClientRect();
    const { width, height } = bounds;
    if (!width || !height) return;
    base.aspect = camera.aspect = width / height;
    this.home = { ...view([0, 1, 0], 22.8, options.pitch, 0), fov: options.fov,
      focusTarget: [0, 1, 0], focusBandWidth: options.focusBandWidth, blurStrength: options.blurStrength };
    applyPose(base, this.home);
    // Read the original CSS formation through a stationary reference camera.
    // Subtract the previous projected displacement so labels never feed back.
    const anchors = this.units.map(u => {
      const r = u.img.getBoundingClientRect();
      u.source.visible = !!r.width && !u.el.classList.contains('down');
      const x = r.left + r.width / 2 - bounds.left - u.dx, y = r.bottom - bounds.top - u.dy;
      this.ray.setFromCamera(new T.Vector2(x * 2 / width - 1, 1 - y * 2 / height), base);
      const foot = this.ray.ray.intersectPlane(this.floor, new T.Vector3())!;
      const scale = -foot.clone().applyMatrix4(base.matrixWorldInverse).z * 2 * Math.tan(base.fov * Math.PI / 360) / height;
      u.source.scale.set(r.width * scale, r.height * scale, 1);
      u.source.position.copy(foot);
      u.source.position.y += u.source.scale.y / 2;
      const dir = u.el.classList.contains('foe') ? 3 : 1;
      u.source.material.map = texture(u.el.dataset.art!, u.img.src === u.img.dataset.strike ? 4 : 0, dir);
      u.source.material.color.setScalar(this.root!.classList.contains('win') ? .58 : 1);
      return { x, y, foot };
    });
    if (!this.cinematic) this.director.clear();
    if (this.pending && this.cinematic) {
      const shot = attackShot(this.home, this.point(this.pending.from), options.maxRotation, this.skill);
      this.director.play(this.pose ?? this.home, [shot, { ...shot, duration: .5, id: '等待命中' }]);
    }
    this.pending = undefined;
    this.pose = this.director.update(dt, this.home);
    applyPose(camera, this.pose);
    this.units.forEach((u, i) => {
      u.actor.sync(camera);
      const { x, y, foot } = anchors[i];
      foot.project(camera);
      const dx = Math.round((foot.x + 1) * width / 2 - x), dy = Math.round((1 - foot.y) * height / 2 - y);
      if (u.dx === dx && u.dy === dy) return;
      u.dx = dx;
      u.dy = dy;
      u.el.style.translate = dx + 'px ' + dy + 'px';
    });
    this.flash.intensity *= Math.exp(-dt * 14);
    const size = tiers[quality].shadow;
    this.sun.shadow.mapSize.set(size, size);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(this.scene, camera);
    this.root.classList.add('lit');
  }
}
