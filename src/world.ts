import { houseStyle } from './map-layout';
import { artwork, storyActors } from './prop-art';
import { propModel } from './prop-model';
import { decorate, facades, type Facade } from './scenery';
import { sceneLandmarks, landmarks, layoutItem, place, type MapItem } from './map-layout';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALL_ZONES as ZONES, type CombatEffect, type GameState, type Interactable, type ZoneId, type Vec2 } from './data';
import { type Battle, areaObjects, guarded, isCollected } from './game';
import { mediumDestination } from './medium';
import { DIAL_ALIGNMENT, VALVES, skyAligned, valveLevel } from './puzzles';
import type { StoryShot, StoryTone } from './story-direction';

const storyLighting: Record<StoryTone, { color: number; light: number; sun: number; sky: number }> = {
  night: { color: 0xadc6e8, light: 6, sun: 1.55, sky: 1.35 },
  warm: { color: 0xffc786, light: 17, sun: 2.5, sky: 1.8 },
  memory: { color: 0x8cefff, light: 31, sun: 1.45, sky: 1.55 },
  signal: { color: 0x9bf5d2, light: 35, sun: 2.25, sky: 1.7 },
  rupture: { color: 0xff8961, light: 39, sun: 1.2, sky: 1.3 },
  shadow: { color: 0xad99fa, light: 18, sun: 0.9, sky: 1.25 },
  dawn: { color: 0xffcf81, light: 46, sun: 4.2, sky: 2.5 },
};
import { pixelTexture } from './sprites';
import { enemyAttackPose, enemyAttackTiming, enemyMotions, enemyPose, heroAttackPose, type EnemyMove } from './enemy-motion';
import { enemyArtKey, NPC_ART } from './character-art';
import { areaArt, lantern } from './art';

type CombatVisual = CombatEffect | 'roots' | 'shatter';

export type Obstacle = { x: number; z: number; w: number; d: number };
const riverHeight = 0.13;
const explorationOffset = new THREE.Vector3(24, 28, 34);
const upAxis = new THREE.Vector3(0, 1, 0);
const interactionTurns = [0, -30, 30, -60, 60, -90, 90, -125, 125, -155, 155, 180];
function seeded(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
export class World {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.OrthographicCamera; composer: EffectComposer; bloom: UnrealBloomPass; bokeh: BokehPass;
  root = new THREE.Group(); actorRoot = new THREE.Group(); obstacles: Obstacle[] = []; mapRoads: Obstacle[] = []; mapWater: Obstacle[] = []; private highlightRing?: THREE.Mesh; sprites = new Map<string, THREE.Sprite>();
  player!: THREE.Sprite; companion!: THREE.Sprite; particles!: THREE.Points; water: THREE.Mesh[] = []; lamps = new Map<string, THREE.Group>();
  clock = new THREE.Clock(); private objects: Interactable[] = []; private battle = false; private tex = new Map<string, THREE.CanvasTexture>(); private materials = new Map<string, THREE.MeshStandardMaterial>();
  private combatFx: { sprite: THREE.Sprite; start: number; duration: number; effect: CombatVisual; phase: 'cast' | 'impact'; from: THREE.Vector3; to: THREE.Vector3 }[] = [];
  private noise?: THREE.CanvasTexture; private effects: { sprite: THREE.Sprite; start: number; y: number }[] = [];
  private target = new THREE.Vector3(); private cameraFocus = new THREE.Vector3(); private quality: 'high' | 'low' = 'high'; private reduced = false;
  private story?: StoryShot;
  private storyStart = 0;
  private storyBlend = 0;
  private storyHeight = 8;
  private interaction?: { center: THREE.Vector3; angle: number; blockers: THREE.Object3D[]; age: number };
  private interactionBlend = 0;
  private interactionAngle = 0;
  private readonly motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly storyGlow = new THREE.PointLight(0xffffff, 0, 14);
  private readonly storyFx = new THREE.Group();
  private readonly storyRings = [0, 1, 2].map(() => new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  ));
  private readonly storySparks = Array.from({ length: 22 }, () => new THREE.Mesh(
    new THREE.OctahedronGeometry(0.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  ));
  private readonly storyGhost = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
  private readonly starColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.78, 5.4, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  private readonly arena = new THREE.TextureLoader().load(new URL('./assets/arenas.jpg', import.meta.url).href);
  private readonly lanternLight = new THREE.PointLight(0xffa13e, 13, 6);
  private readonly halo = new THREE.CanvasTexture(document.createElement('canvas'));
  private viewport = new THREE.Vector2();
  private deviceRatio = 0;
  private hiddenBlockers = 0;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private readonly picker = new THREE.Raycaster();
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private gate?: THREE.Group; private beams: { mesh: THREE.Mesh; id: string; value: number; start: THREE.Vector3; direction: THREE.Vector3 }[] = [];
  private lastTime = 0; private direction = 0; private sun: THREE.DirectionalLight; private sky: THREE.HemisphereLight; private moon!: THREE.Mesh;
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Shadow casters only change in build, sync and while a roof is hidden, so the shadow map is redrawn on request.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12;
    this.camera = new THREE.OrthographicCamera(-22, 22, 13, -13, 0.1, 250);
    this.sky = new THREE.HemisphereLight(areaArt.village.sky, 0x433849, 1.9); this.scene.add(this.sky);
    this.sun = new THREE.DirectionalLight(0xffdbb0, 2.7); this.sun.position.set(-18, 28, -12); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); Object.assign(this.sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); this.sun.shadow.bias = -0.001; this.sun.shadow.normalBias = 0.06; this.scene.add(this.sun);
    const rim = new THREE.DirectionalLight(0x86b5dd, 1.2); rim.position.set(15, 12, 15); this.scene.add(rim);
    this.arena.colorSpace = THREE.SRGBColorSpace;
    this.arena.generateMipmaps = false;
    this.arena.minFilter = THREE.LinearFilter;
    const disc = this.halo.image as HTMLCanvasElement;
    disc.width = disc.height = 128;
    const ctx = disc.getContext('2d')!;
    const glow = ctx.createRadialGradient(64,64,0,64,64,64);
    for (const [r, a] of [[0,1],[.16,.45],[.43,.11],[1,0]]) glow.addColorStop(r, `rgba(255,255,255,${a})`);
    ctx.fillStyle = glow; ctx.fillRect(0,0,128,128);
    this.scene.add(this.root, this.actorRoot, this.lanternLight);
    this.storyGhost.scale.set(1.65, 2.06, 1);
    for (const ring of this.storyRings) ring.rotation.x = -Math.PI / 2;
    this.storyFx.visible = false;
    this.storyFx.add(this.storyGhost, this.starColumn, ...this.storyRings, ...this.storySparks);
    this.scene.add(this.storyFx, this.storyGlow);
    this.composer = new EffectComposer(this.renderer); this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 50, aperture: 0.00006, maxblur: 0.004 }); this.bokeh.enabled = false; this.composer.addPass(this.bokeh);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.32, 0.65, 1.08); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
    this.resize(true);
  }
  private material(color: THREE.ColorRepresentation, emissive = false) {
    const key = `${color instanceof THREE.Color ? color.getHex() : color}:${emissive}`; let m = this.materials.get(key);
    if (!this.noise) {
      const tile = document.createElement('canvas'); tile.width = tile.height = 32;
      const ctx = tile.getContext('2d')!; const random = seeded(101);
      ctx.fillStyle = '#eeeeee'; ctx.fillRect(0, 0, 32, 32);
      for (let i = 0; i < 100; i++) {
        ctx.fillStyle = i % 3 ? '#e2e2e2' : '#f8f8f8';
        ctx.fillRect(Math.floor(random() * 32), Math.floor(random() * 32), 1 + Math.floor(random() * 4), 1 + Math.floor(random() * 2));
      }
      this.noise = new THREE.CanvasTexture(tile);
      this.noise.magFilter = THREE.NearestFilter; this.noise.minFilter = THREE.NearestMipmapLinearFilter; this.noise.colorSpace = THREE.SRGBColorSpace;
    }
    if (!m) { m = new THREE.MeshStandardMaterial({ color, map: emissive ? null : this.noise, roughness: 0.9, ...(emissive ? { emissive: color, emissiveIntensity: 2.5 } : {}) }); this.materials.set(key, m); } return m;
  }
  private box(x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.ColorRepresentation, parent: THREE.Object3D = this.root, glow = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.material(color, glow)); m.position.set(x, y, z); m.castShadow = !glow; m.receiveShadow = true; parent.add(m); return m;
  }
  private cylinder(x: number, y: number, z: number, r: number, h: number, color: THREE.ColorRepresentation, segments = 8, parent: THREE.Object3D = this.root) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, h, segments), this.material(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  private texture(kind: string, frame = 0, direction = 0) { const key = `${kind}-${frame}-${direction}`; if (!this.tex.has(key)) this.tex.set(key, pixelTexture(kind, frame, direction)); return this.tex.get(key)!; }
  private sprite(kind: string, x: number, z: number, id: string, scale = 1) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texture(kind), depthWrite: false, alphaTest: 0.1 }));
    s.scale.set(1.5 * scale, 1.875 * scale, 1); s.position.set(x, 0.98 * scale, z); this.actorRoot.add(s); this.sprites.set(id, s);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.35 * scale, 2.35 * scale), new THREE.MeshBasicMaterial({ map: this.halo, color: 0x030613, transparent: true, opacity: .96, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.set(x, 0.15, z); this.actorRoot.add(shadow); s.userData.shadow = shadow; s.userData.kind = kind; s.userData.restPosition = s.position.clone(); s.userData.restScale = s.scale.clone();
    return s;
  }
  private glow(parent: THREE.Object3D, x: number, y: number, z: number, color: number, size: number) {
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.halo, color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    halo.raycast = () => {};
    halo.position.set(x,y,z); halo.scale.setScalar(size);
    parent.add(halo);
  }
  private lamp(x: number, z: number, id: string, blue = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); this.root.add(g); this.lamps.set(id, g);
    const flame = blue ? lantern.starlight : lantern.bright;
    this.cylinder(0, 0.12, 0, 0.48, 0.22, 0x68757d, 8, g);
    this.box(0, 1.06, 0, 0.16, 1.95, 0.16, lantern.ink, g);
    this.cylinder(0, 1.56, 0, 0.15, 0.12, lantern.brass, 8, g);
    this.box(0, 1.73, 0, 0.64, 0.1, 0.64, lantern.brass, g);
    this.box(0, 2.04, 0, 0.49, 0.56, 0.49, flame, g, true);
    for (const dx of [-0.26, 0.26]) for (const dz of [-0.26, 0.26]) this.box(dx, 2.04, dz, 0.07, 0.6, 0.07, lantern.ink, g);
    this.box(0, 2.37, 0, 0.66, 0.08, 0.66, lantern.brass, g);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.31, 4), this.material(lantern.ink));
    roof.rotation.y = Math.PI / 4; roof.position.y = 2.55; g.add(roof);
    this.cylinder(0, 2.77, 0, 0.08, 0.17, lantern.brass, 6, g);
    this.glow(g, 0, 2.04, 0, blue ? 0x55eaff : 0xff861b, 4);
    const light = new THREE.PointLight(blue ? 0x77efff : 0xff993c, 22, 7, 2); light.position.y = 1.96; g.add(light);
    if (blue) this.inlay(g, 0, 0.018, 0, 0.75, lantern.brass);
  }
  private inlay(parent: THREE.Object3D, x: number, y: number, z: number, radius: number, color: number) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.94, radius, 8), this.material(color));
    ring.rotation.x = -Math.PI / 2; ring.rotation.z = Math.PI / 8;
    ring.position.set(x, y, z); parent.add(ring);
    for (const [dx, dz] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) {
      this.box(x + dx * radius, y, z + dz * radius, radius * .16, .012, radius * .16, color, parent).rotation.y = Math.PI / 4;
    }
  }
  private tree(x: number, z: number, size: number, rng: () => number, pine = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(size); this.root.add(g);
    this.box(0, 1.1, 0, 0.4, 2.2, 0.43, 0x5b5945, g);
    if (pine) {
      for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.5 - j * 0.32, 2.4, 5), this.material([0x315e52, 0x3c7260, 0x558575][j])); m.position.y = 2 + j * 0.9; m.rotation.y = j; m.castShadow = true; g.add(m); }
    } else {
      for (let j = 0; j < 6; j++) { const a = j * 2.4; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 + rng() * 0.5, 0), this.material([0x4d7d62, 0x69916d, 0x406c58, 0x7c9a71][j % 4])); m.position.set(Math.cos(a) * 0.6, 2.7 + rng() * 0.8, Math.sin(a) * 0.6); m.scale.y = 0.85; m.castShadow = true; g.add(m); }
    }
    this.obstacles.push({ x, z, w: 0.8 * size, d: 0.8 * size });
  }
  private house(x: number, z: number, w: number, d: number, color: number, roofColor: number, label:string, style?:Facade) {
    const h = 2.8; const g = new THREE.Group(); g.position.set(x, 0, z); this.root.add(g);
    g.userData.building = label;
    if (style) roofColor=facades[style][1];
    this.box(0, 0.22, 0, w + 0.4, 0.4, d + 0.4, 0x69756d, g); this.box(0, h / 2 + 0.3, 0, w, h, d, color, g);
    for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) { this.box(dx, h / 2 + 0.35, d / 2 + 0.04, 0.17, h, 0.16, 0x655c4c, g); this.box(dx, h / 2 + 0.35, -d / 2, 0.17, h, 0.16, 0x655c4c, g); }
    this.box(0, h - 0.2, d / 2 + 0.04, w, 0.16, 0.12, 0x655c4c, g);
    this.box(0, 1, d / 2 + 0.05, 0.85, 1.65, 0.1, 0x493f38, g); this.box(0.25, 1.1, d / 2 + 0.12, 0.06, 0.06, 0.06, 0xe0c481, g, true);
    for (const dx of [-w * 0.3, w * 0.3]) {
      this.box(dx, 1.75, d / 2 + 0.06, 0.77, 0.95, 0.1, 0x4e5146, g); this.box(dx, 1.75, d / 2 + 0.13, 0.58, 0.75, 0.1, 0xffcb7b, g, true);
      this.box(dx, 1.75, d / 2 + 0.2, 0.05, 0.8, 0.06, 0x70644e, g); this.box(dx, 1.75, d / 2 + 0.2, 0.65, 0.05, 0.06, 0x70644e, g);
      this.glow(g, dx, 1.75, d / 2 + .28, 0xff8526, 2.7);
      this.box(dx, 1.23, d / 2 + 0.3, 0.9, 0.14, 0.5, 0x73604b, g);
      for (let k = 0; k < 4; k++) this.box(dx - 0.3 + k * 0.2, 1.4, d / 2 + 0.33, 0.13, 0.18, 0.16, k % 2 ? 0xc999a5 : 0x749c71, g);
    }
    for (const side of [-1, 1]) {
      const roof = this.box(side * w * 0.25, h + 0.82, 0, w * 0.65, 0.2, d + 0.85, roofColor, g); roof.rotation.z = side * -0.51;
      for (let j = 0; j <= 6; j++) {
        const x = j * w * .09;
        this.box(side * x, h + .97 + (.25 * w - x) * .56, 0, w * .12, .09, d + .9,
          j % 2 ? roofColor : new THREE.Color(roofColor).multiplyScalar(.75), g).rotation.z = side * -.39;
      }
      this.box(side * w * .25, h + .82, d / 2 + .46, w * .65, .19, .14, 0x4e3634, g).rotation.z = side * -.51;
      for (const dz of [-.28, .28]) {
        this.box(side * (w / 2 + .03), 1.6, d * dz, .13, 2.6, .15, 0x584240, g);
      }
      this.box(side * (w / 2 + .04), 2.55, 0, .13, .14, d, 0x584240, g);
      this.box(side * (w / 2 + .06), 1.73, 0, .06, .73, .58, 0xffb357, g, true);
      this.box(side * (w / 2 + .12), 1.73, 0, .06, .8, .055, 0x584240, g);
      this.glow(g, side * (w / 2 + .15), 1.73, 0, 0xff8118, 2.6);
    }
    this.box(0,h + 1.05 + w * .14,0,.21,.21,d + 1,0x4a3843,g);
    this.box(0,h + .35,d / 2 + .09,.42,.42,.09,lantern.bright,g,true).rotation.z = Math.PI / 4;
    const face = new THREE.Shape(); face.moveTo(-w / 2, h + 0.1); face.lineTo(w / 2, h + 0.1); face.lineTo(0, h + 1.3); face.closePath();
    const attic = new THREE.Mesh(new THREE.ExtrudeGeometry(face, { depth: d, bevelEnabled: false }), this.material(color)); attic.position.z = -d / 2; attic.castShadow = true; g.add(attic);
    if (style) decorate(style,w,d,h,(x,y,z,a,b,c,color,lit,roll=0)=>this.box(x,y,z,a,b,c,color,g,lit).rotation.z=roll);
    else this.box(w * 0.3, h + 1.65, -d * 0.25, 0.5, 1.4, 0.5, 0x81867c, g);
    this.obstacles.push({ x, z, w: w + 0.4, d: d + 0.4 });
  }
  private bridge(x: number, z: number, w = 5, d = 2.4) {
    this.mapRoads.push({ x,z,w,d });
    this.box(x, 0.12, z, w, 0.22, d, 0x9b8a6b);
    for (let i = 0; i < w / 0.32; i++) this.box(x - w / 2 + i * 0.32, 0.26, z, 0.27, 0.06, d, i % 3 ? 0xa09273 : 0x897d64);
    for (const dz of [-d / 2, d / 2]) { this.box(x, 0.8, z + dz, w + 0.2, 0.13, 0.12, 0x766e58); for (let i = 0; i < 4; i++) this.box(x - w / 2 + i * w / 3, 0.55, z + dz, 0.13, 1.15, 0.13, 0x776e59); }
  }
  private river(x: number, z: number, w: number, d: number) {
    this.mapWater.push({ x,z,w,d });
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({
      color: 0x3e7798, metalness: 0.15, roughness: 0.35, transparent: true, opacity: 0.85,
    }));
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(x, riverHeight, z);
    surface.receiveShadow = true;
    this.root.add(surface);
    this.water.push(surface);
    for (let k = 0; k < 23; k++) {
      const along = (k / 22 - 0.5) * 0.94;
      const across = Math.sin(k * 17) * 0.35;
      const ripple = this.box(w > d ? along * w : across * w, w > d ? across * d : along * d, 0.008,
        0.12 + (k % 4) * 0.11, 0.027, 0.009, k % 3 ? 0x78acbd : 0x9ec4ca, surface);
      ripple.castShadow = false;
    }
  }
  private tower(x: number, z: number, height = 9, label = '鐘塔') {
    const start = this.root.children.length;
    this.cylinder(x, 0.25, z, 2.5, 0.5, 0x83918a); this.box(x, height / 2, z, 3.1, height, 3.1, 0x969c87);
    for (let i = 1; i < height; i += 1.5) this.box(x, i, z, 3.25, 0.16, 3.25, 0x6b7e74);
    this.box(x, height - 1.5, z + 1.57, 1, 1.4, 0.05, 0x344f51); this.box(x, height - 1.5, z + 1.61, 0.7, 1.1, 0.03, 0xffdc8c, this.root, true);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.6, 4), this.material(0x435c72)); roof.rotation.y = Math.PI / 4; roof.position.set(x, height + 1.5, z); roof.castShadow = true; this.root.add(roof);
    this.cylinder(x, height + 3.6, z, 0.07, 1.3, lantern.brass); const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), this.material(0xffd795, true)); star.position.set(x, height + 4.3, z); this.root.add(star);
    this.obstacles.push({ x, z, w: 3.8, d: 3.8 });
    for (const part of this.root.children.slice(start)) {
      part.userData.building = label;
    }
  }
  build(state: GameState, keepCamera = false) {
    this.endInteraction();
    this.root.visible = this.lanternLight.visible = true;
    this.disposeGroup(this.root); this.disposeGroup(this.actorRoot); this.sprites.clear(); this.effects.forEach(e => { e.sprite.material.map?.dispose(); e.sprite.material.dispose(); }); this.effects = []; this.combatFx = []; this.obstacles = []; this.mapRoads = [{x:0,z:0,w:2.8,d:22},{x:0,z:1.8,w:22,d:2.8}]; this.mapWater = []; this.water = []; this.lamps.clear(); this.objects = areaObjects(state); this.battle = false; this.beams = []; this.gate = undefined;
    const rng = seeded(ZONE_ORDER_INDEX[state.zone] * 77 + 50); const zone = state.zone;
    const art = areaArt[zone];
    this.scene.background = new THREE.Color(art.mist); this.scene.fog = new THREE.FogExp2(art.mist, 0.013);
    this.sky.color.set(art.sky);
    this.sun.color.set(zone === 'corridor' || zone === 'tower' ? 0xe1adff : 0x8aaeff);
    this.box(0, -0.75, 0, 32, 1.4, 26, lantern.ink);
    this.box(0, -0.92, 0, 32.03, 0.075, 26.03, 0x7b6355);
    this.box(0, -0.12, 0, 32.1, 0.25, 26.1, art.ground);
    for (let i = 0; i < 45; i++) {
      const x = (rng() - 0.5) * 34; const z = (rng() - 0.5) * 28;
      if (Math.abs(x) < 13 && Math.abs(z) < 11) continue;
      const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6 + rng() * 0.8, 0), this.material(art.ground)); stone.position.set(x, -0.3, z); stone.scale.y = 0.75; this.root.add(stone);
    }
    // Reuse each set of paver shades across the area and give every area its local stone.
    const pavers = [1.03, .86, 1.16, .75].map(tone => new THREE.Color(art.paving).multiplyScalar(tone).getHex());
    for (let z = -11; z <= 11; z++) for (let x = -1; x <= 1; x++) this.box(x * 0.92 + (rng() - 0.5) * 0.09, 0.045, z * 0.95, 0.82 + rng() * 0.08, 0.09, 0.82 + rng() * 0.08, pavers[Math.floor(rng() * 4)]);
    for (let x = -11; x <= 11; x++) for (let z = 1; z <= 3; z++) if (Math.abs(x) > 1) this.box(x * 0.94, 0.035, z * 0.92, 0.84, 0.07, 0.82, pavers[Math.floor(rng() * 3)]);
    this.inlay(this.root, 0, 0.1, 1.8, 0.93, lantern.brass);
    this.buildLandmarks(zone, rng);
    if (zone === 'village') {
      this.positionFeature('market-stall', () => {
        this.box(6.5, 1.6, 4.8, 2.8, 0.14, 1.8, 0x807d60); for (const x of [5.2, 7.8]) this.box(x, 0.8, 4.8, 0.1, 1.6, 0.1, 0x71624f);
        this.box(6.5, 1.75, 4.8, 2.9, 0.15, 1.9, 0xb59865); this.box(6.5, 0.55, 4.8, 2.6, 1, 1.2, 0x6f6752);
        for (let i = 0; i < 6; i++) this.box(5.5 + i * 0.38, 1.16, 4.8, 0.22, 0.18, 0.3, i % 2 ? 0xb98b58 : 0xb5aa75);
      });
      this.positionFeature('village-crystal', () => {
        this.cylinder(-1, 0.28, 0, 2, 0.5, 0x8a9581, 12); this.cylinder(-1, 0.56, 0, 1.6, 0.16, 0xb0b39a, 12);
        this.cylinder(-1, 0.8, 0, 1.2, 0.3, 0x577e75, 12); this.cylinder(-1, 1.1, 0, 0.3, 0.9, 0x9ca78d, 8);
        const lit = state.flags.includes('ending');
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), this.material(lit ? 0xffd494 : 0x5d818c, lit)); crystal.position.set(-1, 2, 0); this.root.add(crystal); this.obstacles.push({ x: -1, z: 0, w: 3.1, d: 3.1 });
      });
      const oldLantern = place(ZONES.village.objects.find(o => o.id === 'bridge-lantern')!);
      this.lamp(oldLantern.x, oldLantern.z, oldLantern.id);
      for (const [x, z] of [[4, 5], [-3, -5], [3, -5], [-10, 4]]) this.lamp(x, z, `street-${x}-${z}`);
      if (state.flags.includes('C6-04')) {
        const desk = this.objects.find(p => p.id === 'village-public');
        if (desk) this.lamp(desk.x,desk.z-1,'village-public-light',true);
      }
      for (let j = 0; j < 5; j++) { this.box(-3.8, 0.4, -7 + j * 1.5, 0.13, 0.85, 0.13, 0x8c8f71); this.box(-3.8, 0.5, -6.4 + j * 1.5, 0.1, 0.1, 1.5, 0x9c9a7b); }
    } else if (zone === 'forest') {
      for (const [x, z] of [[-11, -7], [11, -8], [-12, 7]]) this.positionFeature('mushroom-'+x+'-'+z, () => { this.cylinder(x, 0.7, z, 0.45, 1.4, 0x745d4a); const mush = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), this.material(0x64aca7, true)); mush.position.set(x, 1.4, z); this.root.add(mush); });
    } else if (zone === 'waterway') {
      for (const x of [-12, 12]) for (const z of [-8, -2, 5]) { this.cylinder(x, 2, z, 0.55, 4, 0x91a59c); this.box(x, 4.1, z, 1.5, 0.4, 1.5, 0xa5b1a2); this.obstacles.push({ x, z, w: 1.2, d: 1.2 }); }
      for (const x of [-9, 9]) { this.box(x, 4.9, -8.5, 4.6, 0.65, 1, 0x9ca99a); this.box(x - 2, 2.6, -8.5, 0.8, 5, 1, 0x82998d); this.box(x + 2, 2.6, -8.5, 0.8, 5, 1, 0x82998d); }
    } else if (zone === 'tower') {
      for (const x of [-12, 12]) for (const z of [-8, 0, 8]) { this.cylinder(x, 2.2, z, 0.65, 4.4, 0x919b9b); this.cylinder(x, 4.5, z, 0.9, 0.3, 0xb6b7a4); this.lamp(x, z, `spire-${x}-${z}`, true); this.obstacles.push({ x, z, w: 1.5, d: 1.5 }); }
      this.cylinder(0, 0.15, -7, 3.5, 0.3, 0x969c98, 12);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.035, 6, 48), this.material(0xe6ce91, true)); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.34, -7); this.root.add(ring);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; this.box(Math.cos(a) * 2.9, 0.35, -7 + Math.sin(a) * 2.9, 0.12, 0.05, 0.3, 0xe1ca94, this.root, true); }
    } else {
      this.outerLandmarks(zone, state);
    }
    // Distant floating ridgelines and the moon form a continuous backdrop beyond the diorama.
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const r = 46 + rng() * 15; const mountain = new THREE.Mesh(new THREE.ConeGeometry(8 + rng() * 9, 10 + rng() * 18, 5), this.material(new THREE.Color(art.mist).multiplyScalar(i % 2 ? 1.2 : 1.4).getHex())); mountain.position.set(Math.cos(a) * r, -10, Math.sin(a) * r); this.root.add(mountain); }
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(3.5, 24, 16), new THREE.MeshBasicMaterial({ color: zone === 'tower' ? 0xb7a8c0 : 0xeadfc0, fog: false })); this.moon.position.set(-24, 21, -37); this.root.add(this.moon);
    if (zone !== 'village') {
      const gateStart = this.root.children.length;
      this.gate = new THREE.Group(); this.root.add(this.gate);
      for (const x of [-2, 2]) this.box(x, 1.7, -9.8, 0.55, 3.4, 0.7, zone === 'forest' ? 0x685846 : 0x8c9d90);
      this.box(0, 3.5, -9.8, 4.7, 0.4, 0.9, zone === 'forest' ? 0x776244 : 0xa6b09a);
      if (zone === 'forest') {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2, 0.22, 6, 14, Math.PI), this.material(0x6d8a62));
        arch.position.set(0, 3.5, -9.8); arch.castShadow = true; this.root.add(arch);
        this.box(0, 3.1, -9.8, 0.08, 0.6, 0.08, 0x474037);
        this.cylinder(0, 2.73, -9.8, 0.35, 0.5, 0xba884d, 8);
        this.box(0, 2.42, -9.8, 0.14, 0.2, 0.14, 0xffca77, this.root, true);
        for (const x of [-2, 2]) {
          this.box(x, 1.1, -9.35, 0.38, 0.09, 0.06, 0xf5c684, this.root, true);
          this.box(x, 1.37, -9.35, 0.24, 0.09, 0.06, 0x89ceae, this.root, true);
        }
      }
      for (let i = -3; i <= 3; i++) this.box(i * 0.48, 1.7, -9.8, 0.06, 3, 0.06, 0x8fdbd4, this.gate, true);
      const exit = ZONES[zone].objects.find(o => o.kind === 'exit');
      const edit = exit && layoutItem(exit.id);
      if (exit && edit) {
        for (const part of this.root.children.slice(gateStart)) {
          part.position.x += edit.x - exit.x;
          part.position.z += edit.z - exit.z;
        }
      }
    }
    this.addGroundDetail(rng, zone);
    this.horizon(zone);
    for (const o of this.objects) {
      const start = this.root.children.length;
      if (o.kind === 'story' || o.kind === 'lore' || o.kind === 'herb' || o.kind === 'memory') {
        const art = artwork(o.id,o.label) ?? 'board';
        if (Object.hasOwn(storyActors,o.id)) this.sprite(storyActors[o.id],o.x,o.z,o.id);
        else {
          const group = new THREE.Group();
          group.position.set(o.x, 0, o.z);
          this.root.add(group);
          propModel(art, o.label, (x,y,z,w,h,d,color,roll,tilt) => {
            this.box(x,y,z,w,h,d,color,group).rotation.set(tilt,0,roll);
          });
        }
      }
      if (o.kind === 'lamp') this.lamp(o.x, o.z, o.id, true);
      if (o.kind === 'npc') {
        const actor = layoutItem(o.id)?.actor ?? o.id;
        if (Object.hasOwn(NPC_ART,actor)) this.sprite(actor, o.x, o.z, o.id, actor === 'child' ? 0.85 : 1);
      }
      if (o.kind === 'mechanism') {
        if (o.id.startsWith('beacon')) {
          this.lamp(o.x, o.z, o.id);
          const rootSeal = new THREE.Mesh(new THREE.RingGeometry(0.77, 0.87, 24), this.material(0xe7bd75, true));
          rootSeal.rotation.x = -Math.PI / 2;
          rootSeal.position.y = 0.1;
          this.lamps.get(o.id)!.add(rootSeal);
        }
        else {
          const dial = o.id.startsWith('dial');
          this.cylinder(o.x, 0.3, o.z, dial ? 0.7 : 0.28, 0.6, dial ? 0x364766 : 0x57686a);
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.1, 6, 12), this.material(dial ? 0xd8bb7e : 0xb3452a));
          wheel.rotation.x = -Math.PI / 2; wheel.position.set(o.x, 0.8, o.z); this.root.add(wheel);
          const g = new THREE.Group(); g.position.set(o.x, 0, o.z); this.root.add(g); this.lamps.set(o.id, g);
          if (dial) {
            this.box(0, .88, 0, .32, .32, .32, 0x85f6ff, g, true).rotation.z = Math.PI / 4;
            for (let n=0;n<8;n++) this.box(.51*Math.sin(n*Math.PI/4), .86, .51*Math.cos(n*Math.PI/4), .08,.09,.08,0xffdb8b,g,true);
            this.box(0,.86,-.38,.09,.09,.65,0x85f6ff,g,true);
          } else {
            for (let n=0;n<3;n++) this.box(0,.8,0,1.22,.1,.1,0xb3452a,g).rotation.y=n*Math.PI/3;
            this.box(.57,.98,0,.14,.35,.14,0xf9bf57,g);
          }
        }
      }
      if (o.kind === 'chest') { const g = new THREE.Group(); g.position.set(o.x, 0, o.z); this.root.add(g); this.box(0, 0.35, 0, 0.85, 0.6, 0.65, 0x876344, g); this.box(0, 0.7, 0, 0.9, 0.18, 0.7, 0xb58f59, g); this.box(0, 0.5, 0.36, 0.15, 0.2, 0.03, 0xe2c182, g); this.lamps.set(o.id, g); }
      if (o.kind === 'exit' || o.kind === 'back') { const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 32), new THREE.MeshBasicMaterial({ color: 0xf1d89c, transparent: true, opacity: 0.65, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(o.x, 0.12, o.z); this.root.add(ring); }
      const targets = this.root.children.slice(start);
      if (o.kind === 'clue' && this.lamps.has(o.id)) targets.push(this.lamps.get(o.id)!);
      for (const target of targets) target.userData.interactable = o.id;
    }
    this.player = this.sprite(state.leaderId, state.position.x, state.position.z, state.leaderId); this.companion = this.sprite(state.leaderId === 'lien' ? 'loren' : 'lien', state.position.x + 0.9, state.position.z + 0.8, state.leaderId === 'lien' ? 'loren' : 'lien');
    for (const e of ZONES[zone].encounters) if (!state.defeated.includes(e.id)) this.sprite(e.enemies[0], e.x, e.z, e.id, e.required ? 1.5 : 1.05);
    if (zone === 'tower') {
      for (const [i, o] of ZONES.tower.objects.filter(o => o.id.startsWith('dial')).entries()) {
        const dial = place(o);
        const start = new THREE.Vector3(dial.x, 0.9, dial.z);
        const direction = new THREE.Vector3(0, 0.9, -7).sub(start);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), this.material(0x9ee7e1, true));
        this.root.add(beam);
        this.beams.push({ mesh: beam, id: o.id, value: DIAL_ALIGNMENT[i], start, direction });
      }
    }
    this.highlightRing = new THREE.Mesh(new THREE.RingGeometry(0.62,0.72,32),new THREE.MeshBasicMaterial({color:0xffdd95,transparent:true,opacity:0.8,side:THREE.DoubleSide,depthWrite:false})); this.highlightRing.rotation.x=-Math.PI/2; this.highlightRing.visible=false; this.root.add(this.highlightRing);
    this.mergeScenery();
    this.addParticles(rng); this.sync(state);
    if (!keepCamera) {
      this.cameraFocus.set(0, 0, 0);
      this.interactionAngle = 0;
      this.interactionBlend = 0;
    }
  }
  // Fixed multipart landmarks share one translation with their collision footprints.
  private positionFeature(id: string, build: () => void) {
    const edit = layoutItem(id);
    if (edit?.removed) return;
    if (!edit) { build(); return; }
    const base = landmarks.find(p => p.id === id)!;
    this.transformScenery(edit,base.x,base.z,build);
  }
  private transformScenery(prop: MapItem, pivotX: number, pivotZ: number, build: () => void) {
    const start = this.root.children.length;
    const obstacleStart = this.obstacles.length;
    build();
    if (!prop.angle && !prop.scale && prop.x === pivotX && prop.z === pivotZ) return;
    const scale = prop.scale ?? 1;
    const angle = -(prop.angle ?? 0) * Math.PI / 180;
    const transform = new THREE.Matrix4().makeTranslation(prop.x,0,prop.z)
      .multiply(new THREE.Matrix4().makeRotationY(angle))
      .multiply(new THREE.Matrix4().makeScale(scale,scale,scale))
      .multiply(new THREE.Matrix4().makeTranslation(-pivotX,0,-pivotZ));
    for (const part of this.root.children.slice(start)) part.applyMatrix4(transform);
    for (const obstacle of this.obstacles.slice(obstacleStart)) {
      const center = new THREE.Vector3(obstacle.x,0,obstacle.z).applyMatrix4(transform);
      obstacle.x = center.x;
      obstacle.z = center.z;
      if (prop.angle === 90 || prop.angle === 270) [obstacle.w,obstacle.d] = [obstacle.d,obstacle.w];
      obstacle.w *= scale;
      obstacle.d *= scale;
    }
  }
  private buildLandmarks(zone: ZoneId, rng: () => number) {
    const props = sceneLandmarks(zone);
    for (const prop of props) {
      const {kind, x, z, id, label} = prop;
      const base = landmarks.find(l => l.id === id);
      const w = base?.w ?? 4, d = base?.d ?? 3;
      if (kind === 'house' || kind === 'tree' || kind === 'tower') {
        this.transformScenery(prop,x,z,() => {
          if (kind === 'house') this.house(x,z,w,d,base?.wall ?? 0xbba78d,base?.roof ?? 0x84564f,label,houseStyle(prop));
          else if (kind === 'tree') this.tree(x,z,base?.treeSize ?? 1.1,rng,base?.pine);
          else this.tower(x,z,id === 'village-tower' ? 6 : 9,label);
        });
      }
      if (kind === 'bridge') this.bridge(x,z,w,d);
      if (kind === 'river') {
        this.river(x,z,w,d);
        this.water.at(-1)!.userData.valve = id === 'canal--4' ? VALVES[0] : VALVES[1];
        if (zone !== 'waterway') continue;
        let start = z - d / 2;
        const end = z + d / 2;
        const bridges = props.filter(p => p.kind === 'bridge' && Math.abs(p.x-x) <= 0.5).sort((a,b) => a.z-b.z);
        for (const bridge of bridges) {
          const gap = Math.min(end, bridge.z - 1.4);
          if (gap > start) this.obstacles.push({x,z:(start+gap)/2,w:2,d:gap-start});
          start = Math.max(start, bridge.z+1.4);
        }
        if (end > start) this.obstacles.push({x,z:(start+end)/2,w:2,d:end-start});
      }
    }
  }
  private outerLandmarks(zone: ZoneId, state: GameState) {
    if (zone === 'station') {
      for (const x of [10.5, 12]) this.box(x, 0.15, 0, 0.12, 0.1, 24, 0x9b9b99);
      for (let z = -11; z < 12; z++) this.box(11.25, 0.06, z, 2.3, 0.12, 0.26, 0x5d4742);

      this.positionFeature('platform-car', () => {
        const open = state.flags.includes('C3-05');
        this.box(11.25, 0.53, -6, 2.3, 0.34, 5.1, lantern.ink);
        this.box(11.25, 1.58, -6, 2.1, 1.95, 5, 0x805e65);
        this.box(11.25, 2.68, -6, 2.38, 0.32, 5.28, 0x50576c);
        this.box(11.25, 2.88, -6, 1.8, 0.12, 5.04, 0x626475);
        this.box(11.25, 1.24, -6, 2.14, 0.062, 5.02, lantern.brass);
        for (const x of [10.18, 12.32]) {
          for (const z of [-7.65, -6.55, -5.45, -4.35]) {
            this.box(x, 1.86, z, 0.055, 0.71, 0.79, lantern.brass);
            this.box(x + Math.sign(x - 11.25) * 0.036, 1.86, z, 0.052, 0.53, 0.63, open ? lantern.bright : 0x3f5568, this.root, open);
          }
          for (const z of [-7.65, -4.35]) this.cylinder(x - Math.sign(x - 11.25) * 0.13, 0.46, z, 0.38, 0.2, lantern.ink).rotation.z = Math.PI / 2;
        }
        this.obstacles.push({x:11.25,z:-6,w:2.2,d:5.1});
      });
    } else if (zone === 'highland') {

      for (const [x, z] of [[-11,-6], [11,-5], [7,-8]]) {
        this.positionFeature('vane-'+x+'-'+z, () => {
          this.cylinder(x, 1.95, z, 0.34, 3.9, 0xadb5ad);
          this.box(x + 0.7, 3.65, z, 1.5, 0.14, 0.17, 0x8b7363);
          const vane = this.box(x + 1.03, 3.36, z, 0.54, 0.5, 0.13, 0x7ac3bf);
          vane.rotation.z = 0.37;
          this.cylinder(x, 3.98, z, 0.19, 0.15, lantern.brass);
          for (const offset of [0.23, 0.45, 0.67]) this.box(x + offset, 3.22 + offset * 0.36, z, 0.055, 0.64 - offset * 0.5, 0.055, lantern.brass);
          this.obstacles.push({x,z,w:0.8,d:0.8});
        });
      }
      const testing = state.flags.includes('C4-05') && !state.flags.includes('C4-06');
      const signal = this.objects.find(p => p.id === 'highland-signal')!;
      this.cylinder(signal.x, 0.17, signal.z, 1.6, 0.34, 0x86938d);
      this.box(signal.x, 1.25, signal.z, 0.14, 1.6, 0.14, testing ? 0xe88b70 : 0x83bab7, this.root, true);
    } else if (zone === 'archive') {
      for (const x of [-10.6, 10.6]) for (const z of [-7, -2, 3]) {
        this.positionFeature('shelf-'+x+'-'+z, () => {
          this.box(x, 1.55, z, 1.25, 3.1, 2.9, 0xaa9e88);
          const front = x - Math.sign(x) * 0.65;
          const bindings = [0x8b676b, 0x697986, 0xc6ad8a, 0x9382a3, 0x687e70];
          this.box(x, 3.13, z, 1.34, 0.12, 3.04, lantern.brass);
          for (let row = 0; row < 3; row++) {
            const y = 0.75 + row * 0.78;
            this.box(front, y, z, 0.08, 0.53, 2.72, 0x51465c);
            for (let i = 0; i < 9; i++) {
              const height = 0.32 + ((row * 2 + i) % 3) * 0.07;
              this.box(front - Math.sign(x) * 0.052, y - 0.24 + height / 2, z - 1.14 + i * 0.28,
                0.06, height, 0.19 + i % 2 * 0.045, bindings[(row + i + Math.abs(z)) % bindings.length]).castShadow = false;
            }
          }
          this.obstacles.push({x,z,w:1.25,d:2.9});
        });
      }
      const desk = this.objects.find(p => p.id === 'archive-desk')!;
      this.lamp(desk.x + 1, desk.z - 1, 'archive-desk-light', state.flags.includes('C5-05'));
    } else {
      for (const z of [-8, -2, 4, 9]) {
        this.positionFeature('arch-'+z, () => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.12, 6, 28, Math.PI), this.material(0x8278a4));
          ring.position.set(0, 1.6, z); this.root.add(ring);
          for (const x of [-3.15, 3.15]) {
            this.cylinder(x, 0.8, z, 0.18, 1.6, 0x8d7d9f);
            this.cylinder(x, 1.58, z, 0.23, 0.12, lantern.brass);
          }
          this.box(0, 4.72, z, 0.28, 0.28, 0.22, lantern.bright, this.root, true).rotation.z = Math.PI / 4;
        });
      }
      for (const sign of [-1, 1]) for (let z = -8; z <= 8; z += 2) this.box(sign * 9.5, 0.16, z, 0.6, 0.3, 1.45, 0x8d7ba4);
    }
  }
  private horizon(zone: ZoneId) {
    const random = seeded(334);
    const forest = areaArt[zone].grass;
    const count = forest ? 600 : 160;
    const far = new THREE.InstancedMesh(forest ? new THREE.ConeGeometry(1, 1, 7) : new THREE.BoxGeometry(), this.material(0x667797), count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2;
      const radius = (1 + random() * .85) / Math.max(Math.abs(Math.cos(a)) / 17, Math.abs(Math.sin(a)) / 14);
      const x = radius * Math.cos(a), z = radius * Math.sin(a);
      const high = z < -13 || x < -16;
      const h = 4 + random() * 11;
      dummy.position.set(x, (high ? 1.5 : -3.8) - h / 2 + random() * (high ? 6 : 3), z);
      dummy.scale.set(forest ? 2 : 4, h, forest ? 2 : 4);
      dummy.updateMatrix(); far.setMatrixAt(i,dummy.matrix);
      far.setColorAt(i,new THREE.Color(forest ? 0x478a96 : 0x9890bd).multiplyScalar(.25 + random() * .72));
    }
    this.root.add(far);
  }
  private addGroundDetail(rng: () => number, zone: ZoneId) {
    const art = areaArt[zone];
    const count = art.grass ? 2100 : 460;
    const geometry = art.grass ? new THREE.ConeGeometry(.07, .22, 4) : new THREE.BoxGeometry(0.18, 0.025, 0.1);
    const mesh = new THREE.InstancedMesh(geometry, this.material(art.detail), count);
    const dummy = new THREE.Object3D();
    const dark = new THREE.Color(0xa4a4a4), light = new THREE.Color(0xffffff);
    const hiddenAreas = [...this.obstacles, ...this.mapWater];
    let n = 0;
    for (let i = 0; i < count * 2 && n < count; i++) {
      const x = (rng() - 0.5) * 31, z = (rng() - 0.5) * 25;
      if (Math.abs(x) < 1.8 || z > 0.5 && z < 3.6 || hiddenAreas.some(area => Math.abs(x - area.x) < area.w / 2 + 0.2 && Math.abs(z - area.z) < area.d / 2 + 0.2)) continue;
      dummy.position.set(x, art.grass ? .075 : .02, z);
      dummy.rotation.set(art.grass ? rng() - .5 : 0, rng() * Math.PI * 2, 0);
      const flower = art.grass && i % 7 === 0;
      dummy.scale.setScalar(.5 + rng() * 1.25);
      if (flower) { dummy.scale.set(1.6,.45,1.6); dummy.position.y = .16; }
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      mesh.setColorAt(n++, flower ? new THREE.Color(i % 2 ? 4 : 1.2, 2, i % 2 ? 1 : 5) : i % 5 ? dark : light);
    }
    mesh.count = n; this.root.add(mesh);
  }
  private addParticles(rng: () => number) {
    const positions = new Float32Array(120 * 3); for (let i = 0; i < 120; i++) { positions[i * 3] = (rng() - 0.5) * 32; positions[i * 3 + 1] = rng() * 6 + 0.5; positions[i * 3 + 2] = (rng() - 0.5) * 26; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(positions, 3)); this.particles = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe5a0, size: 0.055, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); this.root.add(this.particles);
  }
  sync(state: GameState) {
    if (state.flags.includes('ending')) { this.scene.background = new THREE.Color('#697c88'); this.scene.fog = new THREE.FogExp2('#697c88', 0.012); this.sun.color.set(0xffdc9b); }
    if (this.gate) {
      const exit = ZONES[state.zone].objects.find(o => o.kind === 'exit');
      this.gate.visible = state.zone === 'tower' ? !skyAligned(state) : !!exit && !mediumDestination(state, exit.id);
    }
    const up = new THREE.Vector3(0, 1, 0);
    for (const { mesh, id, value, start, direction } of this.beams) {
      const angle = state.mechanisms[id] ?? 0;
      mesh.visible = angle !== 0;
      if (!mesh.visible) continue;
      const ray = direction.clone().applyAxisAngle(up, (angle - value) * Math.PI / 4);
      mesh.scale.y = ray.length();
      mesh.position.copy(start).addScaledVector(ray, 0.5);
      mesh.quaternion.setFromUnitVectors(up, ray.normalize());
    }
    if (state.zone === 'waterway') this.water.forEach(w => { w.position.y = riverHeight - valveLevel(state, w.userData.valve) * 0.012; });
    const collected = new Set(this.objects.filter(object => isCollected(state, object)).map(object => object.id));
    if (collected.size) {
      this.objects = this.objects.filter(object => !collected.has(object.id));
      for (const prop of this.root.children) {
        if (collected.has(prop.userData.interactable)) prop.visible = false;
      }
    }
    for (const [id, g] of this.lamps) {
      if (id.startsWith('beacon')) g.children.forEach(child => { if (child instanceof THREE.PointLight) child.intensity = state.mechanisms[id] ? 22 : 0; if (child instanceof THREE.Sprite) child.visible = !!state.mechanisms[id]; if (child instanceof THREE.Mesh && (child.material as THREE.MeshStandardMaterial).emissiveIntensity > 1) child.visible = !!state.mechanisms[id]; });
      if (id.startsWith('dial')) g.rotation.y = (state.mechanisms[id] ?? 0) * Math.PI / 2;
      if (id.startsWith('valve')) g.rotation.y = valveLevel(state, id) * Math.PI / 2;
    }
    for (const id of state.defeated) { const s = this.sprites.get(id); if (s) { s.visible = false; s.userData.shadow.visible = false; } }
    this.configure(state.settings.quality, state.settings.reducedMotion);
    this.renderer.shadowMap.needsUpdate = true;
  }
  setLeader(state: GameState) {
    if (this.battle) return;
    const leader = this.sprites.get(state.leaderId)!;
    const follower = this.sprites.get(state.leaderId === 'lien' ? 'loren' : 'lien')!;
    if (leader === this.player) return;
    const position = this.player.position.clone(); const trail = this.companion.position.clone();
    this.player = leader; this.companion = follower; leader.position.copy(position); follower.position.copy(trail);
    leader.material.map = this.texture(state.leaderId,0,this.direction); follower.material.map = this.texture(follower.userData.kind,0,this.direction);
  }
  // Fewer draw calls: parts that share a parent and a material become one mesh. Picking and sight-line checks work on
  // root children, so parts inside a group always merge, while loose root parts merge only when they lie flat on the ground.
  private mergeScenery() {
    const shared = new Set<THREE.Material>(this.materials.values());
    const box = new THREE.Box3();
    const flat = (mesh: THREE.Mesh) => {
      mesh.geometry.computeBoundingBox();
      return box.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrix).max.y <= 0.2;
    };
    const parents: THREE.Object3D[] = [];
    this.root.traverse(object => { if (object === this.root || object instanceof THREE.Group) parents.push(object); });
    for (const parent of parents) {
      const batches = new Map<string, THREE.Mesh[]>();
      for (const child of parent.children) {
        if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh || child.children.length || !child.visible
          || Array.isArray(child.material) || !shared.has(child.material) || Object.keys(child.userData).length) continue;
        child.updateMatrix();
        if (parent === this.root && !flat(child)) continue;
        const key = child.material.uuid + child.castShadow + child.receiveShadow + child.renderOrder;
        batches.set(key, [...batches.get(key) ?? [], child]);
      }
      for (const meshes of batches.values()) {
        if (meshes.length < 2) continue;
        const parts = meshes.map(mesh => {
          const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
          for (const name of Object.keys(part.attributes)) if (!['position', 'normal', 'uv'].includes(name)) part.deleteAttribute(name);
          return part.applyMatrix4(mesh.matrix);
        });
        const geometry = parts.every(part => part.attributes.normal && part.attributes.uv) ? mergeGeometries(parts) : null;
        for (const part of parts) part.dispose();
        if (!geometry) continue;
        const [first] = meshes;
        const merged = new THREE.Mesh(geometry, first.material);
        merged.castShadow = first.castShadow; merged.receiveShadow = first.receiveShadow; merged.renderOrder = first.renderOrder;
        for (const mesh of meshes) { mesh.geometry.dispose(); parent.remove(mesh); }
        parent.add(merged);
      }
    }
  }
  highlight(id: string | undefined) {
    if (!this.highlightRing) return;
    const object = this.objects.find(o => o.id === id); this.highlightRing.visible = !!object;
    if (object) this.highlightRing.position.set(object.x,0.14,object.z);
  }
  configure(quality: 'high' | 'low', reduced: boolean) {
    if (this.quality !== quality) { this.quality = quality; this.renderer.shadowMap.enabled = quality === 'high'; this.resize(); }
    this.reduced = reduced; if (this.particles) this.particles.visible = !reduced && quality === 'high';
  }
  get reducedBattleMotion() { return this.reduced || this.motionPreference.matches; }
  canWalk(x: number, z: number) { return Math.abs(x) < 14 && Math.abs(z) < 11 && !this.obstacles.some(o => Math.abs(x - o.x) < o.w / 2 + 0.25 && Math.abs(z - o.z) < o.d / 2 + 0.25); }
  showBattle(b: Battle) {
    this.root.visible = this.lanternLight.visible = false;
    this.arena.offset.y = ['forest','waterway','highland'].includes(b.zone) ? .501 : .001;
    this.scene.background = this.arena;
    this.scene.fog = null;
    this.cameraFocus.set(0,0,0);
    this.storyBlend = this.interactionAngle = this.interactionBlend = 0;
    this.battle = true; this.disposeGroup(this.actorRoot); this.sprites.clear(); this.combatFx = []; this.effects.forEach(e => e.sprite.material.map?.dispose()); this.effects = [];
    this.sprite('lien', -3.7, 3.7, 'lien', 1.65); this.sprite('loren', -.65, 5.2, 'loren', 1.65);
    b.enemies.forEach((e, i) => this.sprite(e.template, (b.enemies.length > 2 ? 2.25 : 3.4) + i * 1.45, .15 - i * 1.8, e.id, e.template === 'eclipse' ? 3 : b.encounter.required ? 2.5 : 1.8));
  }
  syncBattle(b: Battle) {
    for (const a of [...b.heroes, ...b.enemies]) {
      const s = this.sprites.get(a.id); if (!s) continue;
      s.userData.shadow.visible = a.hp > 0;
      if ('template' in a) {
        s.userData.kind = enemyArtKey(a.template, a.phase);
        s.userData.charging = a.charging && !a.broken;
        s.userData.broken = a.broken;
        s.userData.defeatedAt = a.hp > 0 ? undefined : s.userData.defeatedAt ?? this.clock.elapsedTime;
        if (a.hp <= 0 && this.reducedBattleMotion) s.material.opacity = 0.2;
      } else {
        s.material.opacity = a.hp > 0 ? 1 : 0.2;
        s.userData.guarding = a.hp > 0 && guarded(b, a.id);
      }
    }
  }
  numberEffect(id: string, amount: number, healing = false) {
    const target = this.sprites.get(id); if (!target) return;
    const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 64; const c = canvas.getContext('2d')!;
    c.font = 'bold 40px serif'; c.textAlign = 'center'; c.strokeStyle = '#15303b'; c.lineWidth = 6; c.strokeText(`${healing ? '+' : ''}${amount}`, 64, 46); c.fillStyle = healing ? '#b8e6be' : '#ffe4a4'; c.fillText(`${healing ? '+' : ''}${amount}`, 64, 46);
    const texture = new THREE.CanvasTexture(canvas); texture.magFilter = THREE.NearestFilter;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false })); sprite.scale.set(1.8, 0.9, 1); sprite.position.copy(target.position).add(new THREE.Vector3(0, 1.2, 0)); sprite.renderOrder = 100;
    this.actorRoot.add(sprite); this.effects.push({ sprite, start: this.clock.elapsedTime, y: sprite.position.y });
  }
  private combatTexture(effect: CombatVisual, phase: 'cast' | 'impact') {
    const key = `combat-${effect}-${phase}`; if (this.tex.has(key)) return this.tex.get(key)!;
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
    const c = canvas.getContext('2d')!;
    const colors: Record<CombatVisual, string> = { slash: '#e5b980', fire: '#ff9a56', star: '#9de7e1', resonance: '#ffcf83', heal: '#b6ecc5', roots: '#c6945e', shatter: '#88d5e7' };
    const pixel = (color: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color; c.fillRect(x, y, w, h);
    };
    if (effect === 'slash') {
      for (let y = 3; y <= 28; y++) {
        const curve = Math.round(Math.sqrt(169 - (y - 16) ** 2));
        const thickness = 1 + Math.floor(curve / 5);
        pixel(colors.slash, 14 + curve - thickness, y, thickness, 1);
        if (curve > 7) pixel('#fff2cd', 13 + curve, y, 1, 1);
      }
      pixel('#a66c67', 13, 6, 2, 4); pixel('#e5b980', 9, 10, 4, 2);
      pixel('#fff2cd', 6, 16, 8, 1); pixel('#e5b980', 10, 22, 5, 2);
    } else if (effect === 'shatter' || effect === 'resonance') {
      const accent = effect === 'shatter' ? '#556eab' : '#b26d51';
      for (let y = 3; y < 29; y++) {
        const edge = Math.round((13 - Math.abs(y - 16)) * 1.03);
        if (edge >= 0 && (effect !== 'shatter' || y < 12 || y > 18)) {
          pixel(accent, 15 - edge, y, 2, 1); pixel(colors[effect], 16 + edge, y, 2, 1);
        }
      }
      for (const [x, y, w, h] of [[3, 6, 3, 1], [25, 8, 3, 2], [6, 23, 3, 2], [23, 25, 4, 1]]) {
        pixel(colors[effect], x, y, w, h); pixel('#fff4d5', x + 1, y - 1, 1, 3);
      }
      pixel('#fff4d5', 16, 9, 1, 15); pixel(colors[effect], 10, 16, 13, 1);
    } else if (effect === 'heal') {
      pixel(colors.heal, 14, 8, 4, 16); pixel(colors.heal, 8, 14, 16, 4);
      pixel('#fff4d5', 15, 13, 2, 6); pixel('#fff4d5', 13, 15, 6, 2);
      for (const [x, y] of [[4, 10], [24, 6], [8, 25], [25, 22]]) {
        pixel('#6aa8a2', x, y, 3, 3); pixel(colors.heal, x + 1, y - 1, 1, 4);
      }
    } else if (effect === 'roots') {
      for (let x = 2; x < 30; x++) {
        const y = 7 + Math.floor((x - 16) ** 2 / 17);
        pixel('#7b5439', x, y, 1, 5);
        pixel(colors.roots, x, y, 1, 2);
      }
      pixel('#e4b77b', 2, 17, 4, 2); pixel('#e4b77b', 25, 14, 5, 2);
      for (const [x, y] of [[6, 9], [10, 17], [22, 13], [27, 21]]) pixel('#aa8059', x, y, 2, 2);
    } else if (effect === 'fire') {
      pixel('#c15f50', 8, 16, 16, 9); pixel(colors.fire, 10, 11, 13, 15);
      pixel(colors.fire, 13, 6, 6, 8); pixel('#ffca7c', 12, 16, 8, 9);
      pixel('#fff0b7', 15, 17, 3, 6); pixel(colors.fire, 22, 8, 2, 3);
      if (phase === 'impact') {
        for (const [x, y] of [[5, 13], [9, 5], [25, 9], [26, 19], [7, 24]]) pixel(colors.fire, x, y, 2, 3);
      }
    } else {
      for (let i = 0; i < 11; i++) {
        const width = 1 + Math.floor(i / 3);
        pixel(colors[effect], 16 - width, 5 + i, 2 * width + 1, 1);
        pixel(colors[effect], 16 - width, 27 - i, 2 * width + 1, 1);
        pixel(colors[effect], 5 + i, 16 - width, 1, 2 * width + 1);
        pixel(colors[effect], 27 - i, 16 - width, 1, 2 * width + 1);
      }
      pixel('#fff4d5', 14, 14, 5, 5);
      for (const [x, y] of [[7, 7], [24, 7], [7, 24], [24, 24]]) pixel(colors[effect], x, y, 2, 2);
    }
    const texture = new THREE.CanvasTexture(canvas); texture.magFilter = texture.minFilter = THREE.NearestFilter; texture.colorSpace = THREE.SRGBColorSpace; this.tex.set(key, texture); return texture;
  }
  private spawnCombatEffect(from: THREE.Vector3, to: THREE.Vector3, effect: CombatVisual, phase: 'cast' | 'impact', delay = 0) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.combatTexture(effect, phase), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    sprite.renderOrder = 20; sprite.position.copy(from); sprite.material.opacity = delay ? 0 : 1; this.actorRoot.add(sprite);
    const duration = phase === 'cast' ? enemyAttackTiming.impact / 1000 - delay : effect === 'resonance' ? .48 : .34;
    this.combatFx.push({ sprite, from: from.clone(), to: to.clone(), effect, phase, start: this.clock.elapsedTime + delay, duration });
  }
  attackEffect(source: string | undefined, target: string, effect: CombatEffect, move?: EnemyMove) {
    const attacker = source ? this.sprites.get(source) : undefined;
    const victim = this.sprites.get(target); if (!victim || this.reducedBattleMotion) return;
    const from = (attacker ?? victim).position.clone().add(new THREE.Vector3(0,0.4,0));
    const to = victim.position.clone().add(new THREE.Vector3(0,0.3,0));
    const actors = effect === 'resonance' ? [this.sprites.get('lien'), this.sprites.get('loren')] : [attacker];
    for (const actor of actors) {
      if (!actor) continue;
      const origin = actor.userData.restPosition as THREE.Vector3;
      const heading = victim.position.clone().sub(origin).setY(0).normalize();
      actor.userData.attack = { start: this.clock.elapsedTime, origin, heading, effect, move };
    }
    // Sword and root arcs belong to the strike beat; spell bolts travel out of the casting pose.
    if (effect !== 'slash') this.spawnCombatEffect(from, to, effect, 'cast', .085);
  }
  hitEffect(id: string, effect: CombatEffect, source?: string, stagger = false, sweeping = false) {
    const victim = this.sprites.get(id); if (!victim) return;
    const center = victim.position.clone().add(new THREE.Vector3(0,0.25,0));
    const attacker = source ? this.sprites.get(source) : undefined;
    const visual = stagger ? 'shatter' : sweeping && attacker?.userData.kind === 'guardian' ? 'roots' : effect;
    const from = center.clone();
    if ((visual === 'slash' || visual === 'roots') && attacker && !this.reducedBattleMotion) {
      from.lerp(attacker.position, .24);
    }
    this.spawnCombatEffect(from, center, visual, 'impact');
    if (effect !== 'heal' && !this.reducedBattleMotion) {
      const origin = victim.userData.restPosition as THREE.Vector3;
      const heading = attacker ? origin.clone().sub(attacker.userData.restPosition).setY(0).normalize() : new THREE.Vector3(1, 0, 0);
      victim.userData.flashUntil = this.clock.elapsedTime + 0.18;
      victim.userData.hit = { start: this.clock.elapsedTime, origin, heading, stagger };
    }
  }
  private animateEnemy(s: THREE.Sprite, motion: (typeof enemyMotions)[string], t: number, charge: boolean, still: boolean, screenRight: THREE.Vector3) {
    const { restPosition, restScale, attack, hit, defeatedAt, broken } = s.userData;
    const idle = motion.idle;
    const beat = (t + restPosition.x * 0.21) / idle.period;
    const pulse = (1 - Math.cos(beat * Math.PI * 2)) * .5;
    let frame: number = enemyPose.rest, lift = 0, tilt = 0, squash = 0;
    s.position.copy(restPosition);
    if (defeatedAt !== undefined) {
      const fall = still ? 1 : Math.min(1, (t - defeatedAt) / .32);
      frame = enemyPose.broken;
      s.material.opacity = 1 - fall * .8;
      if (!still) { tilt = -.28 * fall; squash = -.35 * fall; }
    } else if (attack && !still) {
      const progress = (t - attack.start) * 1000 / enemyAttackTiming.duration;
      const pose = enemyAttackPose(motion, progress, attack.move ?? 'strike');
      const sign = screenRight.dot(attack.heading) < 0 ? -1 : 1;
      frame = pose.frame; lift = pose.lift; tilt = sign * -pose.tilt; squash = pose.squash;
      s.position.addScaledVector(attack.heading, pose.advance);
    } else if (hit && !still) {
      const progress = Math.min(1, (t - hit.start) / .30);
      const recoil = (1 - progress) ** 2 * (hit.stagger ? 1.6 : 1);
      frame = hit.stagger ? enemyPose.broken : enemyPose.hit;
      s.position.addScaledVector(hit.heading, recoil * motion.recoil);
      tilt = (screenRight.dot(hit.heading) < 0 ? 1 : -1) * .21 * recoil;
      squash = -.18 * recoil;
    } else if (broken) {
      frame = enemyPose.broken;
      if (!still) { tilt = -.12; squash = -.14; }
    } else if (charge) {
      frame = enemyPose.ready;
      if (!still) { tilt = -.05 + pulse * .09; squash = pulse * .07; }
    } else if (!still) {
      frame = beat % 1 < .5 ? enemyPose.rest : enemyPose.idle;
      lift = pulse * (idle.lift ?? 0);
      tilt = Math.sin(beat * Math.PI * 2) * (idle.tilt ?? 0);
      squash = pulse * (idle.squash ?? 0);
    }
    s.scale.set(restScale.x * (1 - .46 * squash), restScale.y * (1 + squash), 1);
    s.position.y += lift + restPosition.y * squash;
    s.material.rotation = tilt;
    s.userData.pose = frame;
  }
  private faceActor(sprite: THREE.Sprite, still: boolean) {
    const { kind, pose, attack, restPosition } = sprite.userData;
    const focus = this.battle ? this.sprites.get('lien')?.position : this.player?.position;
    const dx = focus ? focus.x - restPosition.x : 0;
    const dz = focus ? focus.z - restPosition.z : 0;
    const close = dx * dx + dz * dz < 64;
    let direction: number = sprite.userData.facing ?? 0;
    if (!still) {
      if (attack?.heading.lengthSq()) direction = this.face(attack.heading.x, attack.heading.z);
      else if (this.battle) direction = 0;
      else if (close && (dx || dz)) direction = this.face(dx, dz);
      else direction = 0;
    }
    sprite.userData.facing = direction;
    sprite.material.map = this.texture(kind, pose ?? 0, direction);
  }
  project(position: Vec2, height = 1.4): { x: number; y: number } { const v = new THREE.Vector3(position.x, height, position.z).project(this.camera); return { x: (v.x + 1) * 50, y: (-v.y + 1) * 50 }; }
  pick(clientX: number, clientY: number): { position: Vec2; id?: string; building?: string } | undefined {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height || clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return;
    this.picker.setFromCamera(new THREE.Vector2(
      2 * (clientX - rect.left) / rect.width - 1,
      1 - 2 * (clientY - rect.top) / rect.height,
    ), this.camera);
    const scenery = this.root.children.filter(object =>
      object.visible && object !== this.highlightRing && !(object instanceof THREE.InstancedMesh) && !(object instanceof THREE.Points)
      && !(this.interactionBlend > 0.5 && this.interaction?.blockers.includes(object)),
    );
    const ground = this.picker.ray.intersectPlane(this.ground, new THREE.Vector3());
    const groundDistance = ground ? this.picker.ray.origin.distanceTo(ground) : Infinity;
    for (const hit of this.picker.intersectObjects([...scenery, ...this.sprites.values()])) {
      if (hit.distance > groundDistance + 1e-6) break;
      let object: THREE.Object3D | null = hit.object;
      let visible = true;
      let id: string | undefined;
      let building: string | undefined;
      while (object) {
        visible &&= object.visible;
        id ??= object.userData.interactable;
        building ??= object.userData.building;
        object = object.parent;
      }
      if (!visible) continue;
      if (hit.object instanceof THREE.Sprite && hit.uv) {
        const texture = hit.object.material.map!;
        const pixels = texture.image as HTMLCanvasElement;
        const x = THREE.MathUtils.clamp(Math.floor(hit.uv.x * pixels.width), 0, pixels.width - 1);
        const y = THREE.MathUtils.clamp(Math.floor((1 - hit.uv.y) * pixels.height), 0, pixels.height - 1);
        if (pixels.getContext('2d')!.getImageData(x, y, 1, 1).data[3] < 26) continue;
        id = [...this.sprites].find(([, sprite]) => sprite === hit.object)?.[0];
      }
      if (id || building || !ground) return { position: { x: hit.point.x, z: hit.point.z }, id, building };
      return { position: { x: ground.x, z: ground.z } };
    }
    if (ground) return { position: { x: ground.x, z: ground.z } };
  }
  screenDirection(dx: number, dz: number, matchScreenAngle = false) {
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const back = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 2);
    // Compensate for the tilted camera foreshortening movement along the screen's vertical axis.
    if (matchScreenAngle) dz /= back.y;
    back.y = 0; back.normalize();
    return { x: right.x * dx + back.x * dz, z: right.z * dx + back.z * dz };
  }
  focusInteraction(player: Vec2, object: Interactable) {
    this.endInteraction();
    const sprite = this.sprites.get(object.id);
    const height = sprite?.userData.restPosition.y ?? (object.kind === 'lamp' || object.id === 'bridge-lantern' ? 1.9 : 0.55);
    const center = new THREE.Vector3((player.x + object.x) / 2, 1, (player.z + object.z) / 2);
    const points = [
      new THREE.Vector3(player.x, 0.75, player.z),
      new THREE.Vector3(player.x, 1.35, player.z),
      new THREE.Vector3(object.x, height, object.z),
    ];
    if (sprite) points.push(new THREE.Vector3(object.x, height + sprite.userData.restScale.y * 0.25, object.z));
    const scenery = this.root.children.filter(candidate => candidate.visible && candidate !== this.highlightRing
      && candidate.userData.interactable !== object.id && !(candidate instanceof THREE.InstancedMesh) && !(candidate instanceof THREE.Points));
    this.root.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(undefined, undefined, 0, explorationOffset.length() - 0.12);
    const origin = new THREE.Vector3();
    let best: { angle: number; blockers: THREE.Object3D[]; score: number } | undefined;
    for (const degrees of interactionTurns) {
      const angle = THREE.MathUtils.degToRad(degrees);
      const offset = explorationOffset.clone().applyAxisAngle(upAxis, angle);
      const direction = offset.clone().normalize().negate();
      const right = new THREE.Vector3().crossVectors(direction, upAxis).normalize();
      const spread = Math.abs((player.x - object.x) * right.x + (player.z - object.z) * right.z);
      const anchors = [...points];
      if (sprite) {
        for (const side of [-1, 1]) anchors.push(points[2].clone().addScaledVector(right, side * sprite.userData.restScale.x * 0.22));
      }
      const blockers = new Set<THREE.Object3D>();
      let blockedPoints = 0;
      for (const point of anchors) {
        ray.set(origin.copy(point).add(offset), direction);
        let blocked = false;
        for (const hit of ray.intersectObjects(scenery)) {
          let part = hit.object;
          while (part.visible && part.parent && part.parent !== this.root) part = part.parent;
          if (!part.visible) continue;
          blockers.add(part);
          blocked = true;
        }
        if (blocked) blockedPoints++;
      }
      if (degrees === 0 && blockedPoints === 0) return;
      const score = blockedPoints * 10 + blockers.size + (sprite && spread < 0.9 ? 1 : 0);
      if (!best || score < best.score || score === best.score && best.angle === 0) {
        best = { angle, blockers: [...blockers], score };
      }
      if (score === 0) break;
    }
    if (best) this.interaction = { center, angle: best.angle, blockers: best.blockers, age: 0 };
  }
  get interactionRevealPending() {
    return this.interaction !== undefined && this.interaction.age < 0.42;
  }
  endInteraction() { this.interaction = undefined; }
  stageStory(shot?: StoryShot) {
    if (!shot?.effect || shot.effect !== this.story?.effect || shot.tone !== this.story?.tone) {
      this.storyStart = this.clock.getElapsedTime();
    }
    this.story = shot;
    if (!shot) {
      this.storyFx.visible = false;
      this.storyGlow.intensity = 0;
      this.sun.intensity = 2.7;
      this.sky.intensity = 1.9;
    }
  }
  private face(dx: number, dz: number) {
    const m = this.camera.matrixWorld.elements;
    const horizontal = dx * m[0] + dz * m[2];
    const vertical = dx * m[4] + dz * m[6];
    return Math.abs(horizontal) > Math.abs(vertical) ? horizontal > 0 ? 1 : 3 : vertical > 0 ? 2 : 0;
  }
  private storyLight(state: GameState, shot: StoryShot, t: number, dt: number, still: boolean) {
    const light = shot.tone && storyLighting[shot.tone];
    const anchor = shot.landmark ?? state.position;
    const age = still ? 1 : Math.max(0, t - this.storyStart);
    const blend = still ? 1 : 1 - Math.exp(-dt * 6);
    const tint = light ? light.color : 0xffdab0;
    this.sun.intensity = THREE.MathUtils.lerp(this.sun.intensity, light ? light.sun : 2.7, blend);
    this.sky.intensity = THREE.MathUtils.lerp(this.sky.intensity, light ? light.sky : 1.9, blend);
    this.storyGlow.color.setHex(tint);
    this.storyGlow.position.set(anchor.x, 2.9, anchor.z);
    this.storyGlow.intensity = THREE.MathUtils.lerp(this.storyGlow.intensity, light ? light.light : 0, blend);
    this.storyFx.visible = !!shot.effect;
    if (!shot.effect) return;
    this.storyFx.position.set(anchor.x, 0, anchor.z);
    const echo = shot.effect === 'echo';
    const dawn = shot.effect === 'dawn';
    const burst = shot.effect === 'burst';
    const travel = Math.min(1, age / (burst ? 0.7 : 1.45));
    this.starColumn.visible = dawn;
    if (dawn) {
      this.starColumn.scale.y = 0.12 + travel * 0.88;
      this.starColumn.position.y = 0.6 + 2.7 * this.starColumn.scale.y;
      this.starColumn.material.opacity = 0.18 * travel;
    }
    this.storyRings.forEach((ring, i) => {
      ring.visible = !echo && (!still || i === 0);
      ring.position.set(0, (dawn ? 0.36 : 0.16) + i * 0.035, 0);
      ring.scale.setScalar(0.65 + (dawn ? 5.7 : 3.3) * Math.max(0, travel - i * 0.18));
      ring.material.color.setHex(tint);
      ring.material.opacity = 0.44 - travel * 0.23 - i * 0.08;
    });
    this.storySparks.forEach((spark, i) => {
      spark.visible = !still || i < 6;
      const angle = i * 2.4 + (echo && !still ? age * 0.16 : 0);
      const radius = echo ? 0.45 + (i % 7) * 0.22 : (0.55 + i % 8 * 0.61) * (0.12 + travel * 0.88);
      spark.position.set(Math.cos(angle) * radius, 0.35 + (i % 6) * 0.25 + (dawn ? travel * (i % 9) * 0.72 : travel * 0.3), Math.sin(angle) * radius);
      spark.scale.setScalar(i % 4 === 0 ? 1.15 : 0.48);
      spark.material.color.setHex(i % 3 ? tint : 0xffecd2);
      spark.material.opacity = burst ? 0.86 - travel * 0.63 : 0.32 + travel * 0.46;
    });
    this.storyGhost.visible = !!shot.ghost;
    if (shot.ghost) {
      this.storyGhost.position.set(-0.45, 1.2 + (still ? 0 : Math.sin(age * 2) * 0.09), -0.55);
      this.storyGhost.material.color.setHex(tint);
      this.storyGhost.material.opacity = still ? 0.53 : Math.min(0.53, age * 1.5);
    }
  }
  render(state: GameState, moving: boolean, mode: string, dx = 0, dz = 0, atBridge = false) {
    if (window.devicePixelRatio !== this.deviceRatio) this.resize();
    const aspect = this.viewport.x / this.viewport.y;
    if (mode !== 'explore' && this.highlightRing) this.highlightRing.visible = false;
    if (this.highlightRing) this.highlightRing.scale.setScalar(this.reduced ? 1 : 1 + Math.sin(this.clock.elapsedTime * 3)*0.06);
    const t = this.clock.getElapsedTime(); this.bokeh.enabled = ['title', 'ending'].includes(mode) && !this.reduced; const dt = Math.min(0.05, t - this.lastTime); this.lastTime = t;
    if (this.interaction) this.interaction.age += dt;
    if (mode === 'explore' && this.interaction && (moving || this.interaction.age > 1.2)) this.endInteraction();
    const interaction = this.interaction;
    const shot = this.story;
    const still = this.reduced || ((shot || interaction || this.interactionBlend > 0.01) && this.motionPreference.matches);
    const actor = shot?.actor ? this.sprites.get(shot.actor) : undefined;
    const speaker = shot?.speaker ? this.sprites.get(shot.speaker) : undefined;
    const landmark = actor?.position ?? shot?.landmark;
    if (this.battle) {
      // Crop each 2:1 backdrop around the fighters' feet on ultrawide displays.
      this.arena.repeat.set(Math.min(1, aspect / 2), .498 * Math.min(1, 2 / aspect));
      this.arena.offset.y = (this.arena.offset.y >= .5 ? .501 : .001) + (.498 - this.arena.repeat.y) * .4;
      this.arena.offset.x = (1 - this.arena.repeat.x) * .5;
    } else if (this.player) {
      this.lanternLight.position.set(state.position.x + .55, 1.42, state.position.z + .6);
      this.lanternLight.intensity = still ? 13 : 13 + 1.1 * Math.sin(t * 5) + .8 * Math.sin(t * 9);
      this.player.position.set(state.position.x, 0.98 + (!this.reduced && moving ? Math.sin(t * 14) * 0.035 : 0), state.position.z);
      if (moving) {
        this.direction = this.face(dx, dz);
      }
      const frame = moving && !this.reduced ? Math.floor(t * 8) % 4 : 0;
      this.player.material.map = this.texture(state.leaderId, frame, this.direction);
      const desired = new THREE.Vector3(state.position.x + 1.35, .98, state.position.z - .25);
      if (!this.canWalk(desired.x, desired.z)) desired.set(state.position.x - 1.35, .98, state.position.z + .25);
      if (!this.canWalk(desired.x, desired.z)) desired.copy(this.player.position);
      if (shot && !still) {
        const right = this.camera.matrixWorld.elements;
        for (const side of [1, -1]) {
          const x = state.position.x + right[0] * 1.65 * side;
          const z = state.position.z + right[2] * 1.65 * side;
          if (this.canWalk(x, z)) { desired.set(x, 0.98, z); break; }
        }
      }
      this.companion.position.lerp(desired, 1 - Math.exp(-dt * 5));
      this.companion.material.map = this.texture(state.leaderId === 'lien' ? 'loren' : 'lien', frame, this.direction);
      if (shot && !still) {
        for (const [hero, partner] of [[this.player, this.companion], [this.companion, this.player]]) {
          const toward = speaker === hero ? (actor && actor !== hero ? actor.position : partner.position)
            : speaker?.position ?? landmark ?? partner.position;
          hero.material.map = this.texture(hero.userData.kind, shot.gesture === hero.userData.kind ? 4 : 0,
            this.face(toward.x - hero.position.x, toward.z - hero.position.z));
        }
      }
      for (const s of [this.player, this.companion]) s.userData.shadow.position.set(s.position.x, .15, s.position.z);
    }
    const reducedBattleMotion = this.reducedBattleMotion;
    const screenRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    for (const [id, s] of this.sprites) {
      if (!s.visible) continue;
      const { kind, attack, hit } = s.userData;
      const motion = enemyMotions[kind];
      if (motion) {
        if (attack && t - attack.start >= enemyAttackTiming.duration / 1000) delete s.userData.attack;
        if (hit && t - hit.start >= .30) delete s.userData.hit;
        this.animateEnemy(s, motion, t, s.userData.charging || id === 'forest-elite' && atBridge, reducedBattleMotion, screenRight);
      } else if (this.battle && (kind === 'lien' || kind === 'loren')) {
        const { restPosition, restScale, guarding } = s.userData;
        s.position.copy(restPosition);
        s.scale.copy(restScale);
        s.material.rotation = 0;
        if (hit && (reducedBattleMotion || t - hit.start >= .28)) delete s.userData.hit;
        if (attack && (reducedBattleMotion || (t - attack.start) * 1000 >= enemyAttackTiming.duration)) delete s.userData.attack;

        if (s.userData.hit) {
          const recoil = (1 - (t - hit.start) / .28) ** 2;
          s.position.addScaledVector(hit.heading, .38 * recoil);
          s.material.rotation = (screenRight.dot(hit.heading) < 0 ? .18 : -.18) * recoil;
        } else if (s.userData.attack) {
          const pose = heroAttackPose(kind, attack.effect, (t - attack.start) * 1000 / enemyAttackTiming.duration);
          const facing = screenRight.dot(attack.heading) < 0 ? 3 : 1;
          s.position.addScaledVector(attack.heading, pose.advance);
          s.position.y += pose.lift + restPosition.y * pose.squash;
          s.scale.set(restScale.x * (1 - pose.squash * .28), restScale.y * (1 + pose.squash), 1);
          s.material.rotation = (facing === 3 ? 1 : -1) * pose.tilt;
          s.material.map = this.texture(kind, pose.frame === enemyPose.strike ? 4 : 0, facing);
        } else {
          s.material.map = this.texture(kind, 0, 1);
          if (guarding && !reducedBattleMotion) {
            s.position.y -= .09;
            s.scale.y *= .92;
            s.material.rotation = .07;
          }
        }
      }
      if (this.battle) s.userData.shadow.position.set(s.position.x, .15, s.position.z);
      s.material.color.set(!reducedBattleMotion && s.userData.flashUntil > t ? 0xffa979 : 0xffffff);
    }
    let impactEmphasis = 0;
    this.combatFx = this.combatFx.filter(fx => {
      if (t < fx.start && !reducedBattleMotion) return true;
      const duration = reducedBattleMotion ? 0.06 : fx.duration;
      const p = reducedBattleMotion && fx.phase === 'cast' ? 1 : THREE.MathUtils.clamp((t - fx.start) / duration, 0, 1);
      if (p >= 1) { fx.sprite.removeFromParent(); fx.sprite.material.dispose(); return false; }
      if (this.battle && !reducedBattleMotion && fx.phase === 'impact'
        && (fx.effect === 'resonance' || fx.effect === 'shatter')) {
        impactEmphasis = Math.max(impactEmphasis, Math.sin(p * Math.PI));
      }
      const arc = fx.effect === 'slash' || fx.effect === 'roots';
      const travel = fx.phase === 'cast' ? p : arc && !reducedBattleMotion ? 1 - (1 - p) ** 3 : 1;
      fx.sprite.position.lerpVectors(fx.from, fx.to, travel);
      const size = fx.effect === 'resonance' ? 3.1 : fx.effect === 'roots' ? 2.65 : arc ? 1.85 : 1.55;
      fx.sprite.scale.setScalar(reducedBattleMotion ? .85 : fx.phase === 'cast' ? .55 + p * .68 : size * (.78 + p * .52));
      fx.sprite.material.opacity = fx.phase === 'cast' ? .85 * Math.sin(p * Math.PI * .82) : .9 * (1 - p);
      if (!reducedBattleMotion && arc) {
        const facing = screenRight.dot(fx.to) < screenRight.dot(fx.from) ? -1 : 1;
        fx.sprite.scale.x *= facing;
        fx.sprite.material.rotation = facing * (.48 - .96 * p);
      }
      return true;
    });
    this.effects = this.effects.filter(effect => {
      const age = t - effect.start; if (age > 0.9) { effect.sprite.removeFromParent(); effect.sprite.material.map?.dispose(); effect.sprite.material.dispose(); return false; }
      effect.sprite.position.y = effect.y + (reducedBattleMotion ? 0 : age * 1.6); effect.sprite.material.opacity = Math.min(1, (0.9 - age) * 3); return true;
    });
    if (this.particles && !this.reduced) this.particles.rotation.y = Math.sin(t * 0.04) * 0.08;
    this.water.forEach(w => { (w.material as THREE.MeshStandardMaterial).opacity = 0.8 + Math.sin(t * 0.8) * 0.05; });
    const follow = THREE.MathUtils.smoothstep(aspect, 0.75, 1.55);
    this.target.set(atBridge || this.battle ? 0 : state.position.x * (1 - .24 * follow), 0, atBridge ? -8.4 : this.battle ? -1.1 : state.position.z * (1 - .34 * follow));
    const baseHeight = atBridge ? Math.max(8.2, 4 / aspect) : this.battle ? Math.max(7.3, 8.2 / aspect) : Math.max(8.55, 6.3 / aspect);
    if (shot) this.storyLight(state, { ...shot, landmark }, t, dt, !!still);
    const cinematic = shot && !still;
    if (cinematic) {
      const lien = this.sprites.get('lien')!.position;
      const loren = this.sprites.get('loren')!.position;
      this.target.copy(lien).lerp(loren, 0.5);
      if (shot.focus === 'landmark' && landmark) this.target.set(landmark.x, actor ? actor.position.y * 0.8 : 1.25, landmark.z);
      if (shot.focus === 'speaker') {
        if (speaker?.visible) this.target.lerp(speaker.position, 0.78);
        else if (landmark) this.target.lerp(new THREE.Vector3(landmark.x, 1.25, landmark.z), 0.6);
      }
      const size = shot.wide ? 8.9 : shot.focus === 'party' ? 5.6 : 5;
      this.storyHeight = THREE.MathUtils.lerp(this.storyHeight, Math.max(size, (shot.wide ? 6.4 : 3.8) / aspect), 1 - Math.exp(-dt * 4));
    } else if (this.storyBlend < 0.01) this.storyHeight = baseHeight;
    this.storyBlend = still ? 0 : THREE.MathUtils.lerp(this.storyBlend, cinematic ? 1 : 0, 1 - Math.exp(-dt * 5));
    const turn = still ? 1 : 1 - Math.exp(-dt * (interaction ? 12 : 8));
    this.interactionBlend = THREE.MathUtils.lerp(this.interactionBlend, interaction ? 1 : 0, turn);
    this.interactionAngle = THREE.MathUtils.lerp(this.interactionAngle, interaction?.angle ?? 0, turn);
    if (interaction) this.target.copy(interaction.center);
    this.cameraFocus.lerp(this.target, interaction ? turn : still ? 1 : 1 - Math.exp(-dt * (cinematic ? 4.2 : atBridge ? 3.8 : 2.8)));
    const storyViewHeight = THREE.MathUtils.lerp(baseHeight, this.storyHeight, this.storyBlend);
    const height = THREE.MathUtils.lerp(storyViewHeight, Math.max(4.5, 3.8 / aspect), this.interactionBlend)
      * (1 - .035 * impactEmphasis * follow * (1 - this.storyBlend));
    const normalShift = Math.max(this.storyBlend * height * 0.24, this.battle ? height * 0.07 * (1 - follow) : 0);
    const shift = THREE.MathUtils.lerp(normalShift, height * 0.38, this.interactionBlend);
    this.camera.left = -height * aspect; this.camera.right = height * aspect;
    this.camera.top = height - shift; this.camera.bottom = -height - shift;
    this.camera.updateProjectionMatrix();
    const offset = new THREE.Vector3(atBridge ? 11 : 24 - this.storyBlend * 8, 28 - this.storyBlend * 5, 34);
    offset.lerp(explorationOffset, this.interactionBlend).applyAxisAngle(upAxis, this.interactionAngle);
    this.camera.position.copy(this.cameraFocus).add(offset); this.camera.lookAt(this.cameraFocus); this.camera.updateMatrixWorld();
    for (const sprite of this.sprites.values()) {
      const kind = sprite.userData.kind;
      if (sprite.visible && (Object.hasOwn(NPC_ART, kind) || enemyMotions[kind])) {
        this.faceActor(sprite, reducedBattleMotion);
      }
    }
    if (shot?.ghost && this.storyFx.visible) {
      const position = this.storyGhost.getWorldPosition(new THREE.Vector3());
      const direction = still ? 0 : this.face(state.position.x - position.x, state.position.z - position.z);
      this.storyGhost.material.map = this.texture(shot.ghost, 0, direction);
    }
    // A roof directly above both subjects can block every angle.
    const blockers = this.interactionBlend > 0.5 ? interaction?.blockers.filter(part => part.visible) ?? [] : [];
    if (blockers.length !== this.hiddenBlockers) { this.hiddenBlockers = blockers.length; this.renderer.shadowMap.needsUpdate = true; }
    for (const part of blockers) part.visible = false;
    try {
      if (this.quality === 'high') this.composer.render(); else this.renderer.render(this.scene, this.camera);
    } finally {
      for (const part of blockers) part.visible = true;
    }
  }
  resize(immediate = false) {
    const { width, height } = this.renderer.domElement.getBoundingClientRect();
    if (!width || !height) return;
    this.deviceRatio = window.devicePixelRatio;
    // Beyond two device pixels per CSS pixel the pixel art gains nothing, while fill cost grows with the square.
    const dpr = Math.min(this.deviceRatio, this.quality === 'high' ? 2 : 1.5);
    this.viewport.set(width, height);
    clearTimeout(this.resizeTimer);
    const resizeBuffers = () => {
      const pixelsWide = Math.floor(width * dpr);
      const pixelsHigh = Math.floor(height * dpr);
      const canvas = this.renderer.domElement;
      if (!immediate && canvas.width === pixelsWide && canvas.height === pixelsHigh && this.renderer.getPixelRatio() === dpr) return;
      this.renderer.setDrawingBufferSize(width, height, dpr);
      this.composer.setSize(pixelsWide, pixelsHigh);
    };
    if (immediate) resizeBuffers();
    else this.resizeTimer = setTimeout(resizeBuffers, 150);
  }
  private disposeGroup(g: THREE.Group) { g.traverse(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose(); if (o instanceof THREE.Sprite) o.material.dispose();
      if (o instanceof THREE.Mesh && !Array.isArray(o.material) && ![...this.materials.values()].includes(o.material as THREE.MeshStandardMaterial)) o.material.dispose(); if (o instanceof THREE.Points) (o.material as THREE.Material).dispose(); }); g.clear(); }
}
const ZONE_ORDER_INDEX: Record<ZoneId, number> = { village: 0, forest: 1, waterway: 2, tower: 3, station: 4, highland: 5, archive: 6, corridor: 7 };
