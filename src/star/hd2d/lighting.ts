import * as T from 'three';
import { Scene, sceneFirs, sceneTiles, type Prop } from '../scene';
import { makePreviewMaterials } from '../preview-materials';
import { cell, maps, open } from '../maps';
import { tiers, type Quality } from './quality';

const mix = T.MathUtils.lerp;
const color = (a: number, b: number) => {
  const day = new T.Color(a), night = new T.Color(b);
  return (out: T.Color, t: number) => out.lerpColors(day, night, t);
};

// Leave HDR headroom above the brightest diffuse surfaces for illuminated panes.
function limitDiffuse(material: T.Material) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      outgoingLight /= max(1.,max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b)/1.08);
      #include <opaque_fragment>`);
  };
}

// Two crowns overhang the southern boundary, outside the original collision map.
function maples(scene: T.Group) {
  let seed = 34891;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const cube = new T.Object3D();
  const wood = 0x43232b;
  const autumn = [0x7e2921, 0xac3620, 0xcf571c, 0xf99418, 0xfcc55c];
  const box = new T.BoxGeometry();
  const fallen = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 160);
  let count = 0;
  const trees = [-1, 1].map(side => {
    const x = side < 0 ? -4.6 : 7.8, y = side < 0 ? 5.25 : 7.9;
    const leaf = new T.MeshLambertMaterial();
    limitDiffuse(leaf);
    const parts = new T.InstancedMesh(box, leaf, 551);
    let n = 0;
    const place = (u: number, v: number, z: number, w: number, h: number, d: number, tint: number, angle = 0) => {
      cube.position.set(u, v, z);
      cube.rotation.set(0, rand() * .4, angle);
      cube.scale.set(w, h, d);
      cube.updateMatrix();
      parts.setMatrixAt(n, cube.matrix);
      parts.setColorAt(n++, new T.Color(tint));
    };
    place(x, y / 2, 12.25, .38, y, .38, wood);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 10);
      const dx = Math.cos(a) * r * 2.2, dz = Math.sin(a) * r * 1.6;
      const top = y + .6 - r * r * 1.18 + rand() * .35;
      const branch = new T.Vector3(dx, top - y + 2, dz);
      cube.position.set(x + dx / 2, y - 2 + branch.y / 2, 12.25 + dz / 2);
      cube.scale.set(.12, branch.length(), .12);
      cube.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), branch.normalize());
      cube.updateMatrix();
      parts.setMatrixAt(n, cube.matrix);
      parts.setColorAt(n++, new T.Color(wood));
      for (let j = 0; j < 49; j++) {
        const t = rand() * 6.28, spread = Math.sqrt(rand());
        const h = rand() * .54 - spread * .47;
        const index = T.MathUtils.clamp(Math.floor(h * 4 + rand() * 2.6 + 1), 0, 4);
        const width = rand() * .35 + .15;
        place(x + dx + Math.cos(t) * spread, top + h, 12.25 + dz + Math.sin(t) * spread * .84,
          width, width * .38, width * .83, autumn[index], t * .14 - .42);
      }
    }
    for (let j = 0; j < 80; j++) {
      const u = side * (rand() * 6 + 2), z = rand() * 8;
      if (!open('square', cell(Math.round(u), Math.round(z)))) continue;
      cube.position.set(u, .026, z);
      cube.scale.set(.04 + rand() * .1, .025, .074);
      cube.rotation.set(0, rand() * Math.PI, rand() * .3);
      cube.updateMatrix();
      fallen.setMatrixAt(count, cube.matrix);
      fallen.setColorAt(count++, new T.Color(autumn[j % 5]));
    }
    parts.count = n;
    const obj = new T.Group();
    scene.add(obj);
    obj.add(parts);
    return { id: 'square:maple-' + side, obj, occluder: { kind: 'tree' },
      box: new T.Box3(), faded: false } satisfies Prop;
  });
  fallen.count = count;
  scene.add(fallen);
  return trees;
}

export function lightWorld(world: Scene) {
  const scene = world.scene;
  const sun = scene.children.find((o): o is T.DirectionalLight => o instanceof T.DirectionalLight)!;
  const sky = scene.children.find((o): o is T.HemisphereLight => o instanceof T.HemisphereLight)!;
  const ambient = new T.AmbientLight(0xffba83, .35);
  const fog = new T.FogExp2(0x474469, .014);
  scene.add(ambient);
  sun.position.set(-14, 14, 12);
  sun.shadow.bias = -.00024;
  sun.shadow.normalBias = .026;
  sun.shadow.radius = 1.25;
  sky.groundColor.set(0xb9a3ad);
  world.light.visible = false;

  const set = makePreviewMaterials('hd');
  const canopy = new T.Group();
  scene.add(canopy);
  const frameTrees = maples(canopy);
  const emitters: T.MeshBasicMaterial[] = [];
  const starGlass = new T.Color();
  const pane = new T.Matrix4();
  const lamp = (x: number, y: number, z: number, tint: number, distance: number, cast: boolean) => {
    const light = new T.PointLight(tint, 1, distance);
    light.position.set(x, y, z);
    if (cast) {
      light.castShadow = true;
      light.shadow.mapSize.set(256, 256);
      light.shadow.camera.near = .18;
      light.shadow.bias = -.002;
      light.shadow.normalBias = .02;
      // Only the moving cutouts need six additional shadow views per lantern.
      light.shadow.camera.layers.set(1);
    }
    scene.add(light);
    return light;
  };
  const star = lamp(0, 1.83, .55, 0x55ebff, 6.8, true);
  const front = [lamp(-2, 1.42, 5.86, 0xffb96e, 6.6, true), lamp(2, 1.42, 5.86, 0xffc270, 6.6, false)];
  const back = [-3, 3].map(x => lamp(x, 1.6, -2.82, 0xff974a, 7, false));
  const fogTint = color(0x514363, 0x1e3151);
  const sunTint = color(0xffda9e, 0x95bcff);
  const skyTint = color(0xc9ddff, 0x98bdff);
  const noonLight = new T.Color(0xfff3d0), noonFog = new T.Color(0x8395ae);
  const dust = document.createElement('canvas');
  dust.width = dust.height = 32;
  const ctx = dust.getContext('2d')!;
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(.24, '#fffe');
  gradient.addColorStop(1, '#fff0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  const dustTexture = new T.CanvasTexture(dust);
  const lanterns = [star, ...front, ...back];
  const positions = lanterns.map(l => l.position.clone());
  const colors = lanterns.map(l => l.color.clone());
  const region = new T.Color();
  let current: T.Points | undefined;
  let previousQuality: Quality | undefined;

  // The scene rebuilds on story changes as well as map transitions. Rebind
  // material references, keeping one light rig, canopy and texture set.
  function bind() {
    current = world.sparks;
    previousQuality = undefined;
    region.copy(scene.background as T.Color);
    scene.fog = fog;
    scene.background = fog.color;
    canopy.visible = world.map === 'square';
    if (canopy.visible && !world.blockers.includes(frameTrees[0])) world.blockers.push(...frameTrees);
    emitters.length = 0;
    const fixtures: { at: T.Vector3; tint: T.Color }[] = [];
    world.group.traverse(o => {
      if (o instanceof T.Sprite && o.material.map) {
        const i = sceneFirs.findIndex(t => t === o.material.map);
        if (i >= 0) o.material.map = set.trees[i];
        if (o.material.blending === T.AdditiveBlending) {
          if (!canopy.visible && o.position.y > .45 && o.scale.x >= 1.6) {
            fixtures.push({ at: o.getWorldPosition(new T.Vector3()), tint: o.material.color.clone() });
          }
          o.material.color.multiplyScalar(.55);
        }
      }
      if (!(o instanceof T.Mesh)) return;
      const mat = o.material;
      if (mat instanceof T.MeshLambertMaterial) {
        if (mat.map) {
          const i = sceneTiles.findIndex(t => t === mat.map);
          if (i >= 0) mat.map = set.tiles[i];
        }
        limitDiffuse(mat);
      } else if (mat instanceof T.MeshStandardMaterial) {
        limitDiffuse(mat);
      } else if (mat instanceof T.MeshBasicMaterial) {
        if (o instanceof T.InstancedMesh && !mat.map) {
          emitters.push(mat);
          if (world.map !== 'square') return;
          for (let i = 0; i < o.count; i++) {
            o.getMatrixAt(i, pane);
            const [x, y, z] = pane.elements.slice(12);
            if (x === 0 && Math.abs(y - 1.72) < .01 && Math.abs(z) < .4) {
              starGlass.setHex(Math.abs(z) < .3 ? 0x20cdda : 0xffe097);
              o.setColorAt(i, starGlass);
            }
          }
        }
        // Remove the native player's flat contact decal when rendering real cutout shadows.
        if (mat.transparent && mat.map && !mat.depthWrite && o.rotation.x === -Math.PI / 2) o.visible = false;
      }
    });
    for (const [i, light] of lanterns.entries()) {
      light.position.copy(positions[i]);
      light.color.copy(colors[i]);
      light.visible = canopy.visible;
    }
    if (!canopy.visible) {
      // The travelling light follows the party. Place the others at real
      // lamps/windows, respecting edited maps and leaving unlit rooms dark.
      star.visible = true;
      star.color.setHex(0xffcb8f);
      fixtures.sort((a, b) => a.at.distanceToSquared(world.focus) - b.at.distanceToSquared(world.focus));
      const chosen: T.Vector3[] = [];
      for (const { at, tint } of fixtures) {
        if (chosen.some(p => p.distanceToSquared(at) < 7)) continue;
        const light = lanterns[1 + chosen.length];
        light.position.copy(at);
        light.color.copy(tint);
        light.visible = true;
        chosen.push(at);
        if (chosen.length === lanterns.length - 1) break;
      }
    }
    // Keep the illustrated rain streaks and snow palettes of later chapters.
    if (!world.sparks.material || (world.sparks.material as T.PointsMaterial).map) return;
    const sparks = world.sparks.material as T.PointsMaterial;
    sparks.depthWrite = false;
    sparks.size = .16;
    sparks.map = dustTexture;
    if (canopy.visible) {
      sparks.blending = T.AdditiveBlending;
      sparks.color.setRGB(2.8, 1.35, .36);
    }
  }

  return (timeOfDay: number, camera: T.Camera, quality: Quality = 'high') => {
    if (current !== world.sparks) bind();
    if (previousQuality !== quality) {
      const { shadow, local, dust } = tiers[quality];
      // r180 allocates shadow targets lazily and keeps their initial size.
      if (sun.shadow.map && sun.shadow.mapSize.x !== shadow) {
        sun.shadow.dispose();
        sun.shadow.map = null;
      }
      sun.shadow.mapSize.set(shadow, shadow);
      for (const light of [star, front[0]]) {
        if (light.shadow.map && light.shadow.mapSize.x !== local) {
          light.shadow.dispose();
          light.shadow.map = null;
        }
        light.castShadow = local > 0;
        if (local) light.shadow.mapSize.set(local, local);
      }
      world.sparks.geometry.setDrawRange(0, dust);
      previousQuality = quality;
    }
    if (!canopy.visible) star.position.copy(world.light.position).addScalar(.24);
    const night = T.MathUtils.smoothstep(timeOfDay, .62, .87);
    const noon = 1 - T.MathUtils.smoothstep(Math.abs(timeOfDay - .5), 0, .17);
    const dark = Math.max(night, 1 - T.MathUtils.smoothstep(timeOfDay, .18, .38));
    sunTint(sun.color, dark).lerp(noonLight, noon);
    skyTint(sky.color, dark);
    fogTint(fog.color, dark).lerp(noonFog, noon);
    if (!canopy.visible) fog.color.lerp(region, maps[world.map].inside ? .8 : .52);
    fog.density = mix(.0135, .016, dark) * Math.min(1, 27 / camera.position.distanceTo(world.focus));
    sun.intensity = mix(2.35, .74, dark) + noon * .6;
    ambient.intensity = mix(.38, .13, dark);
    sky.intensity = mix(1.24, .82, dark);
    star.intensity = canopy.visible ? mix(4, 12, dark) : mix(1.4, 3.4, dark);
    for (const light of front) light.intensity = mix(6, 12, dark) - 4 * noon;
    for (const light of back) light.intensity = mix(6, 13, dark) - 4 * noon;
    for (const mat of emitters) mat.color.setScalar(mix(2.22, 2.62, dark) - noon * .45);
    if (canopy.visible) (world.sparks.material as T.PointsMaterial).opacity = mix(.68, .96, dark);
    return dark;
  };
}
