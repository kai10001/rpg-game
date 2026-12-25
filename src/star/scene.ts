import { glenFloor, span, riverWork, winch, lens, ruinGate } from './glen';
import { lensIds } from './story';
import { forestDetails, forestFloor } from './forest';
import { cobbles, footpath, northGate, sluiceWheel, squareLamp, villageStreets } from './village';
import { room, fixture } from './interiors';
import { patrol } from './patrol';
import { artwork } from '../prop-art';
import { propModel } from '../prop-model';
import type { Facade } from '../scenery';
import { exterior, mooring } from './exteriors';
import { avenue, furnish, northGateProp } from './landmarks';
import { castFrame } from './cast';
import * as T from 'three';
import { pixelTexture, nearestTexture } from '../sprites';
import {
  maps,
  cell,
  steps,
  stairLane,
  landing,
  pier,
  height,
  water,
  riverbed,
  yardTypes,
  neighbor,
  key as tileKey,
  type Cell,
  type Site,
  type MapId,
} from './maps';
import { heroes, type State } from './state';
import { bosses } from './campaign';
import { encounters } from './battle';

const vector = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const pixels = new Map<string, T.Texture>();
export function texture(name: string, frame = 0, dir = 0) {
  const key = name + frame + dir;
  if (!pixels.has(key)) {
    const sprite = castFrame(name, frame, dir);
    pixels.set(key, sprite ? nearestTexture(sprite) : pixelTexture(name, frame, dir));
  }
  return pixels.get(key)!;
}
function paint(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!);
  return nearestTexture(canvas);
}
const glow = paint(128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.16, '#ffffff88');
  g.addColorStop(0.5, '#ffffff24');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const tiles = ['stone', 'moss', 'pine', 'wood', 'brick', 'slate', 'red', 'path', 'shingles'].map((_, i) =>
  paint(48, (c) => {
    const r = random(i + 70);
    c.fillStyle = ['#424556', '#36524f', '#243f43', '#3c2933', '#463e47', '#182641', '#351c2c', '#655551', '#796e6d'][i];
    c.fillRect(0, 0, 48, 48);
    const color = ['#818184', '#467261', '#284d48', '#90614c', '#91807b', '#435676', '#9b4d43', '#846d57', '#ffffff'][i];
    if ([0, 3, 4, 5, 6, 8].includes(i)) {
      const h = [16, 0, 0, 8, 6, 24, 24, 0, 24][i],
        w = i === 3 ? 48 : i === 0 ? 24 : i >= 5 ? 4 : 12;
      for (let y = 0; y < 48; y += h)
        for (let x = (y / h) % 2 ? -w / 2 : 0; x < 48; x += w) {
          c.fillStyle = color;
          c.globalAlpha = 0.59 + r() * 0.41;
          c.fillRect(x, y, w - 1, h - 1);
          c.fillStyle = '#f4e6ca45';
          c.fillRect(x, y, w - 1, i >= 5 ? 4 : 1);
          c.fillStyle = '#0d192352';
          c.fillRect(x, y + 1, 1, h - 2);
        }
    }
    c.globalAlpha = 1;
    for (let n = 0; n < 700; n++) {
      c.fillStyle = r() < 0.5 ? '#e2f1d6' + ([1, 2, 7].includes(i) ? '22' : '10') : '#06162d27';
      c.fillRect((r() * 48) | 0, (r() * 48) | 0, 1 + ((r() * 3) | 0), i === 3 ? 1 : 1 + ((r() * 2) | 0));
    }
  }),
);
const firs = [0, 1, 2, 3].map((k) =>
  paint(144, (c) => {
    const r = random(187 + k),
      palette = ['#0a1829', '#102a37', '#173d45', '#235251', '#387062', '#609075', '#a3ae75'];
    c.fillStyle = '#241d2a';
    c.fillRect(68, 30, 8, 114);
    c.fillStyle = '#755044';
    c.fillRect(68, 42, 2, 102);
    for (let j = 0; j < 14; j++) {
      const w = 54 - j * 3.8;
      for (let n = 0; n < 170; n++) {
        const u = r() * 2 - 1,
          x = 72 + u * w,
          y = 87 - j * 6.25 + Math.abs(u) * w * 0.5 + r() * 10;
        const bright = Math.min(6, Math.max(0, Math.floor(n / 55 + r() * 2.1 - u + j / 16)));
        c.fillStyle = palette[bright];
        c.fillRect(x | 0, (y - n / 18) | 0, 2 + ((r() * 5) | 0), 2 + ((r() * 6) | 0));
      }
    }
  }),
);
const cat = paint(24, (c) => {
  c.fillStyle = '#111426';
  c.fillRect(7, 11, 10, 12);
  c.fillRect(5, 5, 14, 10);
  c.fillRect(5, 2, 3, 4);
  c.fillRect(16, 2, 3, 4);
  c.fillRect(15, 20, 7, 3);
  c.fillRect(21, 15, 2, 7);
  c.fillStyle = '#ffcc73';
  c.fillRect(7, 9, 3, 2);
  c.fillRect(14, 9, 3, 2);
});
const boxGeo = new T.BoxGeometry(),
  flat = new T.PlaneGeometry();
const cube = new T.Object3D();
const ray = new T.Raycaster();
const normal = vector(0, 1, 0);
type Batch = { m: T.Matrix4[]; colors: T.Color[] };
type Prop = { obj: T.Group; box: T.Box3; faded: boolean; obscured?: Site[] };
const yaw = 0.29;
const eyeLevel = 1.9;
export class Scene {
  renderer: T.WebGLRenderer;
  scene = new T.Scene();
  camera = new T.OrthographicCamera(-10, 10, 7, -7, 0.1, 150);
  light = new T.PointLight(0xffbb6b, 10, 6);
  focus = new T.Vector3();
  angle = yaw;
  group = new T.Group();
  blockers: Prop[] = [];
  hero!: T.Sprite;
  friend!: T.Sprite;
  followers: T.Sprite[] = [];
  private footprints: Cell[] = [];
  private clockwork?: T.Group;
  private propBounds = new Map<string, ReturnType<typeof propModel>>();
  actors = new Map<string, T.Sprite>();
  sparks!: T.Points;
  clock = 0;
  map: MapId = 'square';
  waterMat!: T.ShaderMaterial;
  low = false;
  private ratio = 0;
  private resizeTimer = 0;
  private viewHeight = 15;
  private wheel?: T.Group;
  private facing = 0;
  private walkers: T.Sprite[] = [];
  private beams: T.Mesh[] = [];
  private pulse: T.Sprite[] = [];
  private shadow!: T.Mesh;
  private sun = new T.DirectionalLight(0xffe7bd, 2.05);
  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false });
    this.renderer.shadowMap.type = T.PCFShadowMap;
    this.sun.position.set(-12, 19, 9);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 65 });
    this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.normalBias = 0.035;
    this.scene.add(this.group, this.light, this.sun, new T.HemisphereLight(0xc8e2ff, 0x9876ac, 1.5));
    const resize = () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.resize(), 150);
    };
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    new ResizeObserver(resize).observe(canvas);
  }
  resize() {
    this.ratio = window.devicePixelRatio;
    this.renderer.setPixelRatio(this.low ? Math.min(this.ratio, 1.35) : this.ratio);
    this.renderer.setSize(
      this.canvas.clientWidth || innerWidth,
      this.canvas.clientHeight || innerHeight,
      false,
    );
  }
  config(low: boolean) {
    this.low = low;
    this.renderer.shadowMap.enabled = !low;
    this.sun.castShadow = !low;
    this.resize();
    if (this.sparks) this.sparks.visible = !low;
  }
  private billboard(
    parent: T.Group,
    tex: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color = 0xffffff,
    shine = false,
  ) {
    const mat = new T.SpriteMaterial({
      map: tex,
      color,
      depthWrite: !shine,
      alphaTest: shine ? 0 : 0.31,
      blending: shine ? T.AdditiveBlending : T.NormalBlending,
    });
    const s = new T.Sprite(mat);
    s.position.set(x, y, z);
    s.scale.set(w, h, 1);
    parent.add(s);
    if (shine) s.renderOrder = 4;
    return s;
  }
  private halo(parent: T.Group, x: number, y: number, z: number, size: number, color = 0xff963c) {
    return this.billboard(parent, glow, x, y, z, size, size, color, true);
  }
  private scenery = '';
  build(s: State, sites: Site[], snap = true, styles?:Record<string,Facade>) {
    // Only pickups, encounters and these mechanisms change the geometry between conversations.
    const key = [
      s.location.map,
      s.active.length,
      ...sites.map((p) => p.id),
      ...s.flags.filter((id) =>
        [
          'lift',
          'seal',
          'shortcut',
          'weir',
          'bell', 'roof', 'flame', 'stone', 'boat', 'cure',
          'lunch', 'riddle',
          ...lensIds,
          'sluice',
          'shunt',
          'organ',
          'orrery',
          'sunrise',
        ].includes(id),
      ),
    ].join('/');
    if (!snap && this.scenery === key) {
      for (const npc of this.actors.values())
        if (npc.userData.art !== 'cat') npc.material.map = texture(npc.userData.art);
      return;
    }
    this.scenery = key;
    this.group.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points) o.material.dispose();
      if (o instanceof T.InstancedMesh) o.dispose();
      if (o instanceof T.Points) o.geometry.dispose();
    });
    this.group.clear();
    this.blockers = [];
    this.actors.clear();
    this.propBounds.clear();
    this.wheel = undefined;
    this.clockwork = undefined;
    this.followers = [];
    this.footprints = [];
    this.walkers = [];
    this.beams = [];
    this.pulse = [];
    const id = (this.map = s.location.map),
      m = maps[id],
      forest = m.region === 'forest',
      inside = m.inside;
    const reach = id.startsWith('reach') ? Number(id.slice(5)) : -1;
    const rng = random(m.d * 267 + (reach + 1) * 103);
    const sky = {
      village: 0x2d435d,
      forest: 0x163045,
      tide: 0x092d4c,
      rail: 0x533846,
      wind: 0x7087a7,
      ink: 0x191831,
      eclipse: 0x25173b,
    };
    const sun = {
      village: 0xffe7bd,
      forest: 0xffe7bd,
      tide: 0x9bf1ff,
      rail: 0xffc587,
      wind: 0xd5eeff,
      ink: 0xfbc784,
      eclipse: 0xc3a4ff,
    };
    this.scene.background = new T.Color(inside ? 0x101324 : sky[m.region]);
    this.sun.color.set(s.flags.includes('sunrise') && id === 'square' ? 0xffc89c : sun[m.region]);
    this.sun.intensity = s.flags.includes('sunrise') && id === 'square' ? 3.45 : 2.05;
    this.scene.fog = new T.Fog(this.scene.background, 44, 67);
    const ground = (x: number, z: number, l = 0) => height(id, cell(x, z, l));
    const batches = new Map<T.Group, Map<number, Batch>>();
    const box = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      col: number,
      mat = -1,
      parent = this.group,
      tilt = 0,
      roll = 0,
    ) => {
      if (!batches.has(parent)) batches.set(parent, new Map());
      const batch = batches.get(parent)!;
      if (!batch.has(mat)) batch.set(mat, { m: [], colors: [] });
      const a = batch.get(mat)!;
      cube.position.set(x, y, z);
      cube.rotation.set(tilt, 0, roll);
      cube.scale.set(w, h, d);
      cube.updateMatrix();
      a.m.push(cube.matrix.clone());
      a.colors.push(new T.Color(col));
    };
    const prop = () => {
      const obj = new T.Group();
      this.group.add(obj);
      this.blockers.push({ obj, box: new T.Box3(), faded: false });
      return obj;
    };
    const tree = (x: number, z: number, h: number, back = false) => {
      const parent = back ? this.group : prop();
      const y = ground(x, z);
      this.billboard(
        parent,
        firs[Math.floor(rng() * 4)],
        x,
        y + h * 0.48,
        z,
        h * 0.92,
        h,
        back ? 0x7194ab : forest ? 0xa0e5d4 : 0xb4c9d4,
      );
      box(x, y + 0.5, z, 0.34, 1.25, 0.36, 0x513739, -1, parent);
      if (!back)
        this.blockers
          .at(-1)!
          .box.set(vector(x - h * 0.23, y, z - 0.5), vector(x + h * 0.23, y + h * 0.83, z + 0.5));
    };
    const warm = 0xffcb78;
    const light = (x:number, y:number, z:number, size:number, color:number) => this.halo(this.group,x,y,z,size,color);
    const lantern = (x: number, z: number, y = ground(x, z), blue = false) => {
      box(x, y + 0.12, z, 0.46, 0.24, 0.46, 0x555269);
      box(x, y + 0.92, z, 0.11, 1.74, 0.11, 0x493037);
      box(x, y + 1.88, z, 0.31, 0.53, 0.31, blue ? 0x91ffff : 0xffefb4, -2);
      for (let j of [-1, 1]) box(x, y + 1.88 + j * 0.29, z, 0.45, 0.09, 0.45, 0x443239);
      box(x, y + 2.28, z, 0.2, 0.15, 0.2, 0x98714f);
      this.halo(this.group, x, y + 1.87, z + 0.1, 3.7, blue ? 0x5cefff : 0xff9f37);
      this.halo(this.group, x, y + 0.17, z + 0.08, 3, blue ? 0x207785 : 0x8d4219);
    };
    this.waterMat = new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, eclipse: { value: m.region === 'eclipse' ? 1 : 0 } },
      vertexShader: `varying vec3 p;
      void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader: `varying vec3 p;uniform float time; uniform float eclipse;
      void main(){float a=sin(p.z*28.+cos(p.x*5.+time)*1.5+time*1.6)+sin(p.x*6.+time*.7+p.z*20.);
      float b=smoothstep(1.44,1.95,a);float g=pow(max(0.,cos(p.x*2.+p.z*1.1+a*.7)),10.);
      vec3 lake=vec3(.025,.132,.19)+vec3(.12,.56,.57)*b+vec3(.33,.17,.06)*g*.6;
      vec3 sky=vec3(.1,.06,.23)+vec3(.36,.24,.58)*b+vec3(.5,.31,.3)*g;
      gl_FragColor=vec4(mix(lake,sky,eclipse),1.);}`,
    });
    for (let x = -m.w - 3; x <= m.w + 3; x++)
      for (let z = -m.d - 4; z <= m.d + 3; z++) {
        const outside = Math.abs(x) > m.w || Math.abs(z) > m.d;
        if (outside && inside) continue;
        const y = ground(x, z),
          stairs = steps(id) && z < -4 && z >= -7 && stairLane(id, x, s.flags);
        if (water(id, x, z, s.flags)) {
          const low = id === 'square' && s.flags.includes('weir');
          box(x, y - (low ? 0.65 : 0.19), z, 1.01, 0.22, 1.01, 0xffffff, -3);
          continue;
        }
        if (id === 'trail' && (!stairs || x === 10)) {
          forestFloor(box, x, y, z, rng);
          continue;
        }
        if (id === 'glen') {
          glenFloor(box, x, z, rng);
          continue;
        }
        const village = id === 'square';
        const path = village && footpath(x, z);
        const mud = village && riverbed(x, z);
        const paved = village ? cobbles(x, z) : Math.abs(x) < 2 || Math.abs(z - 1) <= 1;
        const timber =
          pier(id, x, z) || landing(id, x, z) ||
          (id.startsWith('reach') && water(id, x, z)) ||
          inside ||
          (id === 'quay' && (z === -5 || z === 1));
        const tile = timber
          ? 3
          : stairs || (id === 'arch' && paved)
            ? 0
            : paved
              ? forest
                ? 7
                : 0
              : forest
                ? 2
                : 1;
        if (stairs) {
          for (let j = 0; j < 3; j++)
            box(x, y - 0.95 - j * 0.2 + 0.2, z + (j - 1) / 3, 1, 1.9, 0.34, 0xffedd7, 0);
        } else if (!inside && !timber && m.region !== 'forest' && m.region !== 'village') {
          const floor = { tide: 0x8dbac9, wind: 0xe0f5ff, rail: 0xae8670, eclipse: 0x8671af, ink: 0x685277 };
          const material =
            m.region === 'wind' && !paved
              ? -1
              : m.region === 'tide' && !paved
                ? 4
                : m.region === 'rail' && !paved
                  ? 3
                  : 0;
          box(x, y - 1, z, 1.005, 2, 1.005, paved ? 0xdedbe6 : floor[m.region], material);
          if (m.region === 'wind' && !paved && rng() > 0.64) box(x, y + 0.03, z, 0.87, 0.11, 0.74, 0xeef9ff);
        } else if (inside) box(x, -0.18, z, 1.005, 0.36, 1.005, m.region === 'ink' ? 0xb2bedb : 0xffffff, tile);
        else if (mud || (path && !paved)) box(x, y - 1, z, 1.005, 2, 1.005, mud ? 0x909494 : 0xf4e1c8, 7);
        else box(x, y - 1, z, 1.005, 2, 1.005, 0xffffff, tile);
        if (!inside && (forest || m.region === 'village') && !paved && !path && !mud && !timber && rng() > 0.42) {
          const a = x + rng() - 0.5,
            b = z + rng() - 0.5;
          for (let j = 0; j < 5; j++)
            box(
              a + rng() * 0.34,
              y + 0.1,
              b + rng() * 0.3,
              0.042,
              0.14 + rng() * 0.2,
              0.06,
              j === 0 ? (forest ? 0x64fdea : 0xf9c58a) : 0x5c8665,
              j === 0 ? -2 : -1,
            );
          if (forest && rng() > 0.68) this.halo(this.group, a, y + 0.2, b, 1.1, 0x1e987c);
        }
      }
    if (id === 'trail') {
      forestDetails(box,light,s.flags);
      for(const x of [-12,-9,-6,4,7,8,12]) tree(x,15.1+rng(),2.8+rng()*1.9,true);
    }
    if (id === 'square') {
      mooring(-9.67, 8.68, s.flags.includes('weir') ? -0.54 : -0.08, 1, box);
      villageStreets(box, s.flags);
      for (const x of [-7,-4,3,6,10,13]) tree(x, 13.45 + rng(), 2.45 + rng(), true);
      // One paper boat by the wheel until the captain gives it away.
      if (!s.flags.includes('boat')) propModel('boat','',(a,h,v,w,t,d,c,roll,tilt) =>
        box(-9.77+a*0.63,h*0.63-(s.flags.includes('weir')?0.55:0.08),3.04+v,w*0.63,t*0.63,d*0.63,c,-1,this.group,tilt,roll));
      for (const [i, art] of ['resident-a', 'apprentice'].entries()) {
        const npc = this.billboard(this.group, texture(art), 0, 0.95, i ? 8 : 2, 1.37, 1.78);
        const start = patrol(i, this.clock);
        npc.position.set(start.x, .86, start.z);
        npc.userData.art = art;
        npc.userData.distance = 0;
        this.walkers.push(npc);
      }
    }
    if (id === 'arch') {
      for (const side of [-1, 1]) {
        for (let z = -8; z <= -2; z++) {
          box(side * 2.38, 0.49, z, 0.38, 0.96, 0.38, 0xb4bdc1, 4);
          box(side * 2.38, 0.98, z, 0.55, 0.17, 1, 0x837977);
        }
        lantern(side * 2, -8, 0, true);
        lantern(side * 2, -2, 0, s.flags.includes('seal'));
      }
      if (!s.flags.includes('lift')) box(0, 0.52, -0.4, 2.8, 1.04, 0.86, 0xada9a6, 4);
      if (!s.flags.includes('seal'))
        for (let i = 0; i < 11; i++) this.halo(this.group, (i - 5) * 0.4, 0.65, 0, 1.25, 0x906350);
    }
    if (inside) {
      const lot = m.lot ?? (id === 'home' ? 'square:-6:-3' : id === 'inn' ? 'square:6:-3' : undefined);
      room(id, m, box, (x, y, z, size, c) => this.halo(this.group, x, y, z, size, c), lot ? styles?.[lot] : undefined);
    } else {
      if (m.region === 'village' || forest || m.region === 'wind')
        for (let i = 0; i < 130; i++) {
          const side = i % 3,
            x = side === 0 ? (rng() - 0.5) * (m.w * 2 + 18) : (side === 1 ? -1 : 1) * (m.w + 1 + rng() * 6);
          const z = side === 0 ? -m.d - 1 - rng() * 9 : (rng() - 0.5) * m.d * 2;
          if (id === 'trail' && Math.abs(x)<=2.2) continue;
          if (id === 'glen' && (Math.abs(x+4)<1.6 || Math.abs(z)<2)) continue;
          if (id === 'square' && Math.abs(x) <= 3 && z >= -16) continue;
          const nearBank = (id === 'square' || id === 'trail' || id === 'glen') && side !== 0 && Math.abs(x) < m.w + 4;
          tree(x, z, nearBank ? 2 + rng() * 2 : 3 + rng() * 7, true);
        }
      for (let i = 0; i < 34; i++) {
        const x = rng() * 64 - 32,
          z = -m.d - rng() * 12 - 7;
        const h = 9 + rng() * 14;
        box(x, 0, z, 4, h, 6, sky[m.region]);
        if (!forest && m.region !== 'village')
          for (let j = 0; j < 6; j++)
            box(x + rng() * 3 - 1.5, rng() * h * 0.4, z + 3.1, 0.2, 0.32, 0.06, warm, -2);
      }
      for (let i = -m.d + 2; i < m.d; i += 5) {
        const x = i % 2 ? 2.36 : -2.36;
        if (id !== 'square' && id !== 'trail' && id !== 'glen' && !water(id, Math.round(x), i)) lantern(x, i, ground(0, i), forest || m.region === 'tide');
      }
      if (steps(id) && id !== 'trail')
        for (const side of [-1, 1]) {
          for (let x = 3; x <= m.w; x++) if (!stairLane(id,side*x)) box(side * x, 0.83, -5.5, 1, 1.82, 2.15, 0xaba9bd, 4);
          for (let i = 0; i < 4; i++) box(side * 2.5, 0.5 + i * 0.5, -4 - i, 0.3, 1, 0.3, 0x705145);
        }
    }
    // Landmarks use the same instanced tile batches and world coordinates as the walkable map.
    if (id === 'quay') {
      mooring(-3.35, 5.7, -0.08, -1, box);
      mooring(3.35, -1.98, -0.08, 1, box);
    }
    if (!inside && m.region === 'tide') {
      for (const side of [-1, 1]) {
        const x = side * (id === 'quay' ? 2.12 : 1.36);
        for (let z = -9; z <= 9; z++) {
          if (!water(id, side * (id === 'quay' ? 3 : 2), z, s.flags)) continue;
          box(x, 0.08, z, 0.26, 0.22, 1, 0x91a5b4, 4);
          if (z % 2 === 0) box(x, 0.46, z, 0.16, 0.84, 0.16, 0xca8857);
          if (z % 4 === 0) {
            box(x, 0.94, z, 0.22, 0.3, 0.22, 0x86ffed, -2);
            this.halo(this.group, x, 1, z, 2.9, 0x249bbd);
          }
        }
        for (let j = 0; j < 55; j++) {
          const z = rng() * 18 - 9,
            x = side * (id === 'quay' ? 2.7 + rng() * 1.5 : 2 + rng() * 8);
          if (!water(id, Math.round(x), Math.round(z), s.flags)) continue;
          box(x, -0.03, z, 0.15, 0.055, 0.12, j % 3 ? 0x42ad98 : 0xffd9aa, -2, this.group, 0, 0.13);
        }
      }
      if (id === 'locks') {
        for (const side of [-1, 1]) {
          for (let i = 0; i < 6; i++) box(side * (2.1 + i), 0.25, 0, 0.26, 1.24, 0.54, 0xa79687, 4);
          for (let i = 0; i < 3; i++) box(side * 4.6, i * 0.3, 0, 6, 0.12, 0.24, 0xeac186);
        }
        if (!s.flags.includes('sluice'))
          for (let i = -5; i <= 5; i++) box(i * 0.3, 0.64, 0, 0.17, 1.38, 0.34, 0x808ca3);
      }
    }
    if (id === 'station' || (reach >= 6 && reach < 12)) {
      if (id === 'station') {
        for (let i = -12; i <= 12; i++) {
          if (Math.abs(i) < 2 || i === 11) continue;
          box(i, 0.043, -0.75, 0.89, 0.04, 0.17, 0xf6bd5d);
        }
      }
      for (const z of [-2.65, -1.35]) box(0, 0.07, z, 29, 0.09, 0.11, 0xb7a89b);
      for (let j = -17; j <= 17; j++) box(j * 0.85, 0.02, -2, 0.2, 0.06, 2.05, 0x553b39);
      for (let j = -2; j <= 2; j++) {
        const x = j * 6.6;
        box(x, 1.88, reach >= 0 ? -13 : -10.3, 6.38, 2.75, 2.2, j % 2 ? 0x623448 : 0x225462);
        box(x, 3.4, reach >= 0 ? -13 : -10.3, 6.5, 0.37, 2.6, 0x2b3045);
        for (const y of [0.82, 2.91]) box(x, y, reach >= 0 ? -11.87 : -9.17, 6.38, 0.09, 0.1, 0xffc471, -2);
        for (let i = -2; i <= 2; i++) {
          box(
            x + i * 1.16,
            2.14,
            reach >= 0 ? -11.86 : -9.16,
            0.79,
            0.86,
            0.12,
            i === 0 ? 0xf0ab61 : 0xffda89,
            -2,
          );
          box(x + i * 1.16, 2.14, reach >= 0 ? -11.74 : -9.04, 0.05, 0.9, 0.06, 0x573635);
        }
        for (const side of [-1, 1])
          box(x + side * 2, 0.32, reach >= 0 ? -12.7 : -10, 0.86, 0.77, 1.9, 0x171b26);
      }
    }
    if (id === 'train') {
      for (let x = -12; x <= 12; x += 3) {
        box(x, 2.04, -4.36, 2.39, 1.79, 0.08, 0x552a26);
        box(x, 2.03, -4.29, 2.12, 1.54, 0.06, 0x4684a2, -2);
        for (let i = 0; i < 8; i++)
          box(x + rng() * 1.85 - 0.93, 1.45 + rng() * 1.2, -4.24, 0.14, 0.042, 0.05, 0xffe3ac, -2);
        box(x, 2.04, -4.17, 0.075, 1.56, 0.09, 0x674431);
        if (x < 9) {
          for (const side of [-1, 1]) box(x + side * 1.18, 2.15, -4.18, 0.34, 1.6, 0.19, 0x842839);
          box(x, 3.2, -4.21, 1.04, 0.14, 0.16, 0xffd287, -2);
          this.halo(this.group, x, 3.15, -4.04, 2.3, 0xff9833);
        }
      }
      box(0, 0.04, 0, 27, 0.04, 2.65, 0x712034);
      for (const side of [-1, 1]) box(0, 0.068, side * 1.22, 27, 0.04, 0.065, warm, -2);
    }
    if (id === 'pipes' || id === 'ridge' || (reach >= 12 && reach < 18)) {
      for (let i = -9; i <= 9; i++) {
        const h = 2 + Math.cos(i * 1.44) + Math.abs(i) * 0.37,
          z = -m.d - 0.85;
        const x = i * 0.85;
        box(x, ground(x, z) + h / 2, z, 0.6, h, 0.7, 0xc59253);
        box(x - 0.15, ground(x, z) + h / 2, z + 0.36, 0.095, h, 0.05, 0xffe9bf);
        box(x, ground(x, z) + h - 0.35, z + 0.36, 0.5, 0.28, 0.045, 0x513747);
        if (s.flags.includes('organ')) this.halo(this.group, x, ground(x, z) + h, z, 2, 0xffb957);
      }
    }
    if (m.region === 'ink' && !inside) {
      for (let x = -m.w; x <= m.w; x += 2) {
        if (Math.abs(x) < 1) continue;
        for (let j = 0; j < 7; j++) {
          box(x, 0.12 + j * 0.53, -m.d + 0.1, 2, 0.085, 0.6, 0x68362d);
          for (let k = 0; k < 10; k++) {
            const h = 0.27 + rng() * 0.2;
            box(
              x - 0.9 + k * 0.19,
              0.17 + j * 0.53 + h * 0.5,
              -m.d + 0.11,
              0.17,
              h,
              0.36,
              [0xba7155, 0x30948b, 0xb68954, 0x713951, 0x586198][Math.floor(rng() * 5)],
            );
          }
        }
      }
    }
    if (!inside && m.region === 'eclipse') {
      const g = (this.clockwork = new T.Group());
      g.position.set(0, 4.9, -m.d - 1);
      this.group.add(g);
      for (let j = 0; j < 96; j++) {
        const a = (j * Math.PI) / 48;
        for (const r of [3.6, 4.5])
          box(Math.sin(a) * r, Math.cos(a) * r, 0, 0.34, 0.068, 0.12, warm, -2, g, 0, -a);
        if (j % 2 === 0)
          box(
            Math.sin(a) * 4.06,
            Math.cos(a) * 4.06,
            0,
            0.092,
            j % 8 === 0 ? 0.84 : 0.33,
            0.14,
            j % 8 === 0 ? 0xbaffff : warm,
            -2,
            g,
            0,
            -a,
          );
        if (j % 8 === 0) this.halo(g, Math.sin(a) * 4, Math.cos(a) * 4, 0, 1.8, 0xff9a40);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        box(Math.sin(a) * 0.98, Math.cos(a) * 0.98, 0, 6.2, 0.061, 0.06, 0x79d3ff, -2, g, 0, -a);
      }
      this.halo(this.group, 0, 4.9, -m.d, 13, 0xc84dd6);
      for (const side of [-1, 1]) {
        if (reach < 0)
          for (let z = -9; z <= 9; z += 3) {
            const x = side * 2.45;
            box(x, 0.32, z, 0.55, 0.63, 0.58, 0x9a8396, 4);
            box(x, 0.64, z, 0.58, 0.1, 0.62, 0xc99b60);
            box(x, 0.92, z, 0.26, 0.37, 0.3, 0xd6b8ff, -2, this.group, 0, 0.785);
            this.halo(this.group, x, 1, z, 2.7, 0xab78fa);
            if (z === 9) continue;
            box(x, 0.51, z + 1.5, 0.09, 0.08, 2.6, 0xcf9e74);
          }
        for (let i = 0; i < 50; i++) {
          const x = side * (3.2 + rng() * 6),
            z = rng() * 6 - 3,
            y = rng() * 1.7;
          const h = 0.08 + rng() * 0.1;
          box(x, y, z, 0.043, h * 2, 0.055, warm, -2);
          box(x, y, z, h, 0.044, 0.054, warm, -2);
          if (i % 8 === 0) this.halo(this.group, x, y, z, 1.2, 0xf48a42);
        }
      }
      for (const z of [-7, 0, 7])
        for (let i = 0; i < 36; i++) {
          const a = (i * Math.PI) / 18;
          box(
            Math.sin(a) * 1.05,
            0.024,
            z + Math.cos(a) * 1.05,
            0.11,
            0.026,
            0.08,
            i % 3 ? 0xd59565 : 0xffeba8,
            -2,
          );
          if (i % 9 === 0)
            box(
              Math.sin(a) * 0.57,
              0.03,
              z + Math.cos(a) * 0.57,
              i % 18 ? 0.77 : 0.07,
              0.024,
              i % 18 ? 0.07 : 0.77,
              warm,
              -2,
            );
        }
      for (let i = -10; i <= 10; i++)
        for (const side of [-1, 1]) box(side * 1.44, 0.011, i, 0.047, 0.02, 1, warm, -2);
    }
    if (reach >= 0)
      avenue(
        reach,
        box,
        (x, y, z, size, c) => this.halo(this.group, x, y, z, size, c),
        (x, z) => !water(id, x, z, s.flags),
      );
    for (const structure of m.solids) {
      const [x, z, w, d, type] = structure;
      if (inside || yardTypes.has(type)) {
        const piece = prop();
        fixture(id, structure, box, piece, (a, h, v, size, c) => this.halo(piece, a, h, v, size, c));
        piece.position.y = ground(x, z);
        continue;
      }
      if (reach >= 0 && w === 2 && (Math.abs(z) >= 4 || type !== 'tree')) {
        furnish(reach, structure, box, prop());
        continue;
      }
      const y = ground(x, z);
      if (type === 'tree') {
        tree(x, z, 4 + w);
        if ((id === 'trail' || id === 'glen') && w > 1) {
          tree(x-.91,z+.67,3.4);
          tree(x+1.02,z-.65,4.1);
        }
      }
      else if (type === 'house' || type === 'tower') {
        const building = prop();
        const top = exterior(id, structure, box, building,
          (u, h, v, size, color) => this.halo(building, u, h, v, size, color),
          styles?.[id + ':' + x + ':' + z], s.flags.includes('cure'));
        if (id === 'trail') this.blockers.at(-1)!.obscured = sites.filter(p => p.id === 'raven');
        const edge = Math.floor(d / 2) + 0.5;
        this.blockers.at(-1)!.box.set(
          vector(x - w / 2 - 0.28, y, z - edge),
          vector(x + w / 2 + 0.28, y + top, z + edge - 0.22),
        );
      }
      else if (type === 'rock') {
          for (let j = 0; j < 6; j++) {
            const a = x + (rng() - 0.5) * w * 0.6,
              b = z + (rng() - 0.5) * d * 0.65,
              h = 0.5 + rng() * 0.8;
            const tilt = (rng() - 0.5) * 0.6;
            box(a, y + h * 0.34, b, w * 0.42, h, d * 0.48, 0x475359, -1, this.group, tilt, -tilt);
            box(a, y + h * 0.81, b, w * 0.43, 0.12, d * 0.49, 0x849578, 1, this.group, tilt, -tilt);
          }
      } else {
        box(x, y + 0.5, z, w, 1, d, 0xa57a56, 3);
        if (type === 'shelf')
          for (let j = 0; j < 3; j++) box(x, y + 1.1 + j * 0.45, z, w, 0.4, d, 0x865039, 3);
      }
    }
    if (id === 'glen') {
      riverWork(box, light, s.flags);
      for (let x = -8; x < 8; x++) {
        const a = ground(x, 0, 1), b = ground(x+1, 0, 1);
        span(box, prop(), x, a, b);
        this.blockers.at(-1)!.box.set(vector(x, Math.min(a,b)-.35, -.8), vector(x+1, Math.max(a,b)+.75, .8));
      }
    }
    for (const site of sites) {
      const { x, z, art, id: key, layer } = site,
        y = ground(x, z, layer);
      if (site.detail || ['lamp', 'lens', 'gate', 'gong', 'box', 'note', 'herb', 'wheel'].includes(art)) {
        if (key === 'shortcut') {
          winch(box,light,x,y,z,s.flags.includes(key));
          continue;
        }
        if (key === 'ruin') {
          ruinGate(box,light,x,z,s.flags);
          this.propBounds.set(key,{height:3.4,radius:1});
          continue;
        }
        if (id === 'trail' && site.to) {
          if (site.to === 'square' || site.to === 'glen') {
            for (const side of [-1,1]) {
              box(x+side*1.36,y+.59,z,.24,1.18,.22,0x533336);
              box(x+side*1.36,y+1.02,z,.26,.21,.24,0xdeac57);
            }
          }
          continue;
        }
        if (key === 'plaque' || key === 'bell') {
          northGateProp(key, x, y, z, box, s.flags);
          continue;
        }
        if(key==='north'){
          northGate(x,y,z,box,light,s.flags);
          continue;
        }
        if (key === 'well' && x === 0 && z === 1) {
          const lamp = prop();
          squareLamp(x, z - 1,
            (a,h,v,w,t,d,c,m,_,tilt,roll) => box(a,h,v,w,t,d,c,m,lamp,tilt,roll),
            (a,h,v,size,c) => this.halo(lamp,a,h,v,size,c));
          continue;
        }
        const echo = /^tell\d+$/.test(key) && Object.values(heroes).find(([name])=>site.name.startsWith(name));
        if(echo) this.billboard(this.group,texture(echo[2]),x,y+.94,z,1.5,1.88,0x7beafa).material.opacity=.78;
        else if(site.detail||art==='note'||art==='gong'||art==='herb'||key==='sluice'||key==='box2'){
          const model = site.detail?.model ?? artwork(key,site.name) ?? 'paper';
          const cached = key === 'box2' && x === 10 && z === -10;
          const bounds = propModel(model, site.name, (dx,dy,dz,w,h,d,color,roll,tilt) => {
            // The bag rests on the lip of the hollow, without the display stand.
            if (cached && dy < .62) return;
            if (key === 'lunch' && s.flags.includes('lunch') && dy > .95) return;
            box(x+dx, y+dy-(cached ? .41 : 0), z+dz-(cached ? .32 : 0), w,h,d,color,-1,this.group,tilt,roll);
          });
          if (cached) bounds.height -= .41;
          this.propBounds.set(key, bounds);
          if ((id === 'trail' || id === 'glen') && !s.flags.includes(key)) {
            const herb = art === 'herb';
            light(x, y+bounds.height*.73,z+.18,herb?1.68:1.95,herb?0x59ffcc:0xffb43e);
            box(x, y+bounds.height+.23, z,.105,.105,.105,herb?0xacfaff:0xffda7d,-2,undefined,0,.785);
          }
          continue;
        }
        else if (art === 'lens') {
          const n = lensIds.indexOf(key), on = s.flags.includes(key);
          // Mount both east-west mirrors on the far rail, clear of the walking line.
          const railZ = n < 2 ? z - .6 : z;
          lens(box, x, y, railZ, on);
          this.propBounds.set(key,{height:2.18,radius:.58});
          const rod = new T.Mesh(
            boxGeo,
            new T.MeshBasicMaterial({ color: on ? 0xffdf7d : 0x67f5ff, transparent: true, opacity: 0.77 }),
          );
          if (on) {
            const next = sites.find(t => t.id === (lensIds[n+1] ?? 'ruin'))!;
            const start = vector(x,y+1.6,railZ), end = this.point(next);
            if (next.id === 'mirror2') end.z -= .6;
            end.y += 1.6;
            if (next.id === 'ruin') end.x += 1.38;
            rod.scale.set(.055,.055,start.distanceTo(end));
            rod.position.copy(start).lerp(end,.5);
            rod.lookAt(end);
          } else {
            rod.userData = { n, x, y: y + 1.6, z: railZ };
            this.beams.push(rod);
          }
          this.group.add(rod);
          this.pulse.push(this.halo(this.group, x, y + 1.6, railZ + 0.2, 3.1, on ? 0xffaa35 : 0x5fdfdf));
          continue;
        } else if (art === 'lamp') lantern(x, z, y, true);
        else if (art === 'gate') {
          for (const i of [-1, 1]) {
            const offset = i * 0.78;
            box(id === 'train' ? x : x + offset, y + 0.42, id === 'train' ? z + offset : z, 0.21, 0.88, 0.21, 0xbb8859);
          }
          this.halo(this.group, x, y + 0.3, z, 1.9, 0xe89e40);
        } else if (art === 'wheel') {
          const g = (this.wheel = new T.Group());
          this.group.add(g);
          if (key === 'weir') {
            sluiceWheel(x, y, z, box, g, s.flags.includes('weir'));
            continue;
          }
          g.position.set(x, y + 1, z);
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            box(0, 0, 0, 0.08, 2, 0.16, 0x783621, -1, g, 0, a);
            box(Math.cos(a) * 1.04, Math.sin(a) * 1.04, 0, 0.16, 0.56, 0.49, 0x9e5a39, -1, g, 0, a);
          }
        } else if (art === 'box') {
          box(x, y + 0.37, z, 0.94, 0.71, 0.6, 0x9c4025);
          box(x, y + 0.48, z, 0.99, 0.12, 0.66, warm, -2);
          if (key === 'bank' || key === 'box3') {
            for (const side of [-1, 1]) box(x + side * .34, y + .37, z, .09, .73, .63, 0x654033);
            box(x, y + .44, z + .34, .21, .24, .06, 0xffd570);
            box(x, y + .47, z + .38, .08, .09, .03, 0x493329);
          }
        }
        this.halo(this.group, x, y + 0.75, z, 1.82, 0xff922a);
      } else {
        const h =
          art === 'cat'
            ? 0.78
            : key === 'guardian' || bosses.includes(key)
              ? 3.9
              : encounters[key]
                ? 2.1
                : 1.88;
        const npc = this.billboard(
          this.group,
          art === 'cat' ? cat : texture(art),
          x,
          y + h * 0.5,
          z,
          h * 0.82,
          h,
        );
        npc.userData.base = y + h * 0.5;
        npc.userData.art = art;
        this.actors.set(key, npc);
      }
    }
    for (const [parent, parts] of batches)
      for (const [mat, data] of parts) {
        const material =
          mat === -3
            ? this.waterMat
            : mat === -2
              ? new T.MeshBasicMaterial()
              : new T.MeshLambertMaterial({ map: tiles[mat] ?? null });
        const mesh = new T.InstancedMesh(boxGeo, material, data.m.length);
        data.m.forEach((a, i) => {
          mesh.setMatrixAt(i, a);
          mesh.setColorAt(i, data.colors[i]);
        });
        mesh.castShadow = mat !== -2 && mat !== -3;
        mesh.receiveShadow = mesh.castShadow;
        parent.add(mesh);
      }
    // Furnishings have different silhouettes even when their collision footprints match.
    for (const blocker of this.blockers) {
      if (!blocker.box.isEmpty()) continue;
      if (inside || id === 'trail' || id === 'glen') {
        // Candle glow is wider than the furniture and cannot hide an actor.
        blocker.obj.updateMatrixWorld();
        for (const child of blocker.obj.children)
          if (child instanceof T.Mesh) blocker.box.expandByObject(child);
        if (blocker.box.max.y < eyeLevel) continue;
      } else blocker.box.setFromObject(blocker.obj);
      const sight = new T.Ray(vector(0,0,0), vector(Math.sin(yaw), .82, Math.cos(yaw)).normalize());
      blocker.obscured = sites.filter(site => {
        const h = this.propBounds.get(site.id)?.height ?? (id === 'square' || id === 'trail' || id === 'glen' ? this.actors.get(site.id)?.scale.y : undefined);
        if (!h) return false;
        sight.origin.copy(this.point(site));
        sight.origin.y += h / 2;
        // The bird flies in front of its nest. Only the lodge should fade on approach.
        if (id === 'trail' && site.id === 'raven') return false;
        return sight.intersectsBox(blocker.box);
      });
    }
    this.hero = this.billboard(this.group, texture(heroes[s.active[0]][2]), 0, 0, 0, 1.61, 2);
    this.friend = this.billboard(this.group, texture(heroes[s.active[1]][2]), 0, 0, 0, 1.53, 1.91);
    for (const id of s.active.slice(2))
      this.followers.push(this.billboard(this.group, texture(heroes[id][2]), 0, 0, 0, 1.53, 1.91));
    this.shadow = new T.Mesh(
      flat,
      new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, color: 0x04050b }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.scale.set(2.3, 1.4, 1);
    this.group.add(this.shadow);
    const particles = new T.BufferGeometry();
    particles.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Array.from({ length: 230 }, () => [rng() * 32 - 16, rng() * 5, rng() * 28 - 14]).flat(),
        3,
      ),
    );
    this.sparks = new T.Points(
      particles,
      new T.PointsMaterial({
        color: forest ? 0x82ffcb : 0xffd186,
        size: 0.058,
        transparent: true,
        opacity: 0.78,
      }),
    );
    this.sparks.visible = !this.low;
    this.group.add(this.sparks);
    if (snap) {
      this.focus.set(s.location.x, height(this.map, s.location) + 1, s.location.z);
      this.angle = yaw;
      this.facing = 0;
    }
  }

  private point(p: Cell) {
    return vector(p.x, height(this.map, p), p.z);
  }
  siteHeight(id: string) {
    return this.actors.get(id)?.scale.y ?? this.propBounds.get(id)?.height ?? (id === 'plaque' ? 2.2 : id === 'bell' ? 1.82 : 1.28);
  }
  project(p: Cell, rise = 0) {
    const q = this.point(p);
    q.y += rise;
    q.project(this.camera);
    return { x: ((q.x + 1) * this.canvas.clientWidth) / 2, y: ((1 - q.y) * this.canvas.clientHeight) / 2 };
  }
  pick(clientX: number, clientY: number, sites: Site[]) {
    const r = this.canvas.getBoundingClientRect();
    const x = clientX - r.left,
      y = clientY - r.top;
    ray.setFromCamera(new T.Vector2((x / r.width) * 2 - 1, 1 - (y / r.height) * 2), this.camera);
    const at = [...sites].sort(
      (a, b) => ray.ray.origin.distanceTo(this.point(a)) - ray.ray.origin.distanceTo(this.point(b)),
    );
    for (const site of at) {
      const radius = this.propBounds.get(site.id)?.radius;
      const h = this.siteHeight(site.id),
        p = this.project(site, h / 2);
      const pixel = r.height / this.viewHeight;
      if (
        Math.abs(x - p.x) < Math.max(14, pixel * (radius ?? (site.id === 'bell' || site.id === 'plaque' ? 0.88 : h * 0.32))) &&
        Math.abs(y - p.y) < Math.max(14, pixel * (h * 0.5 + (radius ?? 0) * 0.45))
      )
        return site;
    }
    // The lamp and wheel stand behind or beside their accessible controls.
    for (const site of at) {
      const unit = r.height / this.viewHeight;
      if (site.id === 'well' && site.x === 0 && site.z === 1) {
        const lamp = this.project(cell(0, 0), 1.65);
        if (Math.abs(x - lamp.x) < unit * .74 && Math.abs(y - lamp.y) < unit * 1.46) return site;
      }
      if (site.id === 'weir' && this.wheel) {
        const wheel = this.project({ ...site, x: this.wheel.position.x }, .85);
        if (Math.hypot(x - wheel.x, y - wheel.y) < unit * 1.26) return site;
      }
    }
    // The facade is set back from the walkable tile. Accept a tap on the door itself too.
    for (const site of at) {
      if (!site.to || !(maps[site.to].lot || site.to === 'home' || site.to === 'inn')) continue;
      const door = this.project({ ...site, z: site.z - 1.25 }, 1.2);
      const unit = r.height / this.viewHeight;
      if (Math.abs(x - door.x) < unit * 0.66 && Math.abs(y - door.y) < unit) return site;
    }
    for (const level of [3.2, 2.46, 1.8, 1.64, 1.2, 0.82, 0.6, 0]) {
      const q = ray.ray.intersectPlane(new T.Plane(normal, -level), new T.Vector3());
      if (!q) continue;
      const p = cell(Math.round(q.x), Math.round(q.z), 0);
      if (this.map === 'glen' && level > 0 && p.z === 0 && Math.abs(p.x) <= 7) p.layer = 1;
      if (Math.abs(height(this.map, p) - level) < 0.01) return p;
    }
  }
  render(s: State, from: Cell, t: number, dt: number, look?: Site, speaker?: string) {
    if (this.ratio !== devicePixelRatio) this.resize();
    const still = s.settings.still,
      now = (this.clock += still ? 0 : dt);
    const p = s.location,
      dir = this.point(p).lerp(this.point(from), 1 - t);
    const target = look ? this.point(look) : dir;
    if (look && dir.distanceTo(target) < 0.1) dir.x -= 1;
    const toward = look ? target.clone().sub(dir) : this.point(p).sub(this.point(from));
    if (toward.length() > 0.1)
      this.facing = Math.abs(toward.x) > Math.abs(toward.z) ? (toward.x > 0 ? 1 : 3) : toward.z > 0 ? 0 : 2;
    const walk = t < 1 && !still,
      frame = walk ? Math.floor(now * 10) % 4 : 0;
    this.hero.position.copy(dir);
    this.hero.position.y += 0.96 + (walk ? 0.06 : 0.022) * Math.sin(now * (walk ? 15 : 3));
    this.friend.position.copy(dir);
    this.friend.position.x += toward.x > 0 ? -1.02 : 1.02;
    this.friend.position.y += 0.93;
    this.friend.position.z += 0.45;
    this.shadow.position.copy(dir);
    this.shadow.position.y += 0.04;
    this.light.position.copy(dir).add(vector(-0.3, 1.48, 0.61));
    this.light.intensity = 11 + Math.sin(now * 6);
    if (this.clockwork) this.clockwork.rotation.z = now * (s.flags.includes('orrery') ? 0.13 : 0.032);
    if (this.wheel)
      this.wheel.rotation.z = this.map !== 'square' || s.flags.includes('weir') ? now * 0.5 : 0;
    this.waterMat.uniforms.time.value = now;
    for (const [i, o] of this.walkers.entries()) {
      const path = patrol(i, now);
      // Keep the passing side until the player clears the lane.
      const separation = Math.hypot(dir.x - path.x, dir.z - path.z);
      if (separation > 2.2) o.userData.side = 0;
      else if (!o.userData.side) o.userData.side = i === 0 || dir.z >= path.z ? -1 : 1; // Bench south of the west lane.
      const offset = o.userData.side * Math.min(1.12, Math.max(0, 2.2 - separation));
      const z = still ? path.z : T.MathUtils.damp(o.position.z, path.z + offset, 9, dt);
      const moved = Math.hypot(path.x - o.position.x, z - o.position.z);
      o.position.set(path.x, .86, z);
      o.userData.distance += moved;
      const step = !still && (path.walking || moved > .003)
        ? 1 + Math.floor(o.userData.distance * 8 / 1.04) % 8 : 0;
      o.material.map = texture(o.userData.art, step, path.direction);
    }
    for (const b of this.beams) {
      const { x, y, z, n } = b.userData;
      const a = (s.dials[6 + n] * Math.PI) / 2,
        len = 1.55;
      b.scale.set(0.066, 0.055, len);
      b.rotation.y = -a;
      b.position.set(x + (Math.sin(a) * len) / 2, y, z - (Math.cos(a) * len) / 2);
    }
    this.pulse.forEach((v, i) => (v.material.opacity = 0.73 + Math.sin(now * 3 + i) * 0.24));
    this.sparks.position.set(0.8 * Math.sin(now * 0.32), 0.43 * Math.cos(now), 0.35 * Math.sin(now * 0.4));
    for (const obj of this.actors.values()) {
      obj.position.y = obj.userData.base + Math.sin(now * 2 + obj.position.x) * 0.045;
    }
    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
    const ease = still ? 1 : 1 - Math.exp(-dt * 7);
    const talking = !!speaker || !!look;
    const blocked = (v: T.Vector3, angle: number, box: T.Box3) =>
      new T.Ray(
        v.clone().add(vector(0, 0.88, 0)),
        vector(Math.sin(angle), 0.82, Math.cos(angle)).normalize(),
      ).intersectsBox(box);
    const separation = (a: number) => toward.x * Math.cos(a) - toward.z * Math.sin(a);
    const desired = look
      ? ([yaw, -0.52, 1.1, -1.48, 1.85, -2.4, 3.1].find(
          (a) =>
            Math.abs(separation(a)) > 0.77 &&
            !this.blockers.some((b) => blocked(target, a, b.box) || blocked(dir, a, b.box)),
        ) ?? Math.atan2(-toward.z, toward.x) % Math.PI)
      : yaw;
    this.angle += (desired - this.angle) * ease;
    const side = separation(desired) > 0 ? 1 : -1;
    const face = look ? (side === 1 ? 1 : 3) : this.facing;
    this.hero.material.map = texture(heroes[s.active[0]][2], frame, face);
    this.friend.material.map = texture(heroes[s.active[1]][2], frame, face);
    const map = maps[this.map];
    if (this.followers.length || map.inside || this.map === 'square' || this.map === 'trail' || this.map === 'glen') {
      // Follow actual tiles around corners and across ramps. Start on adjacent walkable tiles after a transfer.
      if (!this.footprints.length) {
        const directions = map.inside
          ? [[1, 0], [-1, 0], [0, 1], [0, -1]]
          : [[0, 1], [1, 0], [-1, 0], [0, -1]];
        this.footprints.push(from);
        for (let i = 0; i < 7; i++) {
          const last = this.footprints.at(-1)!;
          const n = directions
            .map(([dx, dz]) => neighbor(this.map, last, dx, dz, s.flags))
            .find((tile) => tile && !this.footprints.some((q) => tileKey(q) === tileKey(tile)));
          this.footprints.push(n ?? last);
        }
      }
      if (tileKey(this.footprints[0]) !== tileKey(p)) {
        this.footprints.unshift(p);
        this.footprints.length = 8;
      }
      const party = [this.friend, ...this.followers];
      for (const [i, unit] of party.entries()) {
        unit.visible = !look || i === 0;
        if (look) continue;
        const lag = (i + 1) * 1.65 + 1 - t,
          n = Math.floor(lag);
        const q = this.point(this.footprints[n]),
          old = this.point(this.footprints[n + 1]);
        const direction = q.clone().sub(old);
        const facing =
          Math.abs(direction.x) > Math.abs(direction.z) ? (direction.x > 0 ? 1 : 3) : direction.z > 0 ? 0 : 2;
        unit.position.copy(q.lerp(old, lag - n));
        unit.position.y += 0.95 + (walk ? Math.sin(now * 15 + i) * 0.07 : 0);
        unit.material.map = texture(heroes[s.active[i + 1]][2], frame, facing);
        if (
          unit.position.distanceTo(this.hero.position) < 0.55 ||
          party.slice(0, i).some((a) => a.position.distanceTo(unit.position) < 0.55)
        )
          unit.visible = false;
      }
    }
    if (look) {
      this.friend.position.x = dir.x - side * 1.12 * Math.cos(this.angle);
      this.friend.position.z = dir.z + side * 1.12 * Math.sin(this.angle);
      const npc = this.actors.get(look.id);
      if (npc && look.art !== 'cat' && !encounters[look.id])
        npc.material.map = texture(look.art, 0, 4 - face);
    }
    const focus = dir.clone().lerp(target, 0.58);
    if (speaker && !still) {
      const partner = speaker === heroes[s.active[1]][0];
      const point = partner ? this.friend.position : speaker === heroes[s.active[0]][0] ? dir : target;
      focus.x += (point.x - focus.x) * 0.36;
      focus.z += (point.z - focus.z) * 0.36;
    }
    focus.y += talking ? -0.36 : 1.2;
    if (map.inside && !talking) {
      // Keep the room in view when entering along the cutaway edge.
      const limit = Math.max(0, map.w - Math.min(4, aspect * 3));
      focus.x = T.MathUtils.clamp(focus.x, -limit, limit);
      focus.z = T.MathUtils.clamp(focus.z, 2 - map.d, map.d - 3);
    }
    this.focus.lerp(focus, ease);
    for (const b of this.blockers) {
      const hide =
        (!talking && !!b.obscured?.some(site => Math.hypot(site.x-dir.x, site.z-dir.z) < (this.map==='trail'?5:4))) ||
        ((talking || !map.inside || b.box.max.y >= eyeLevel) && blocked(dir, this.angle, b.box)) ||
        (!!look && (blocked(target, this.angle, b.box) || blocked(this.friend.position, this.angle, b.box)));
      // Stacked translucent roof tiles can still hide the cast in close-ups.
      b.obj.visible = !(talking && hide);
      if (hide === b.faded) continue;
      b.faded = hide;
      b.obj.children.forEach((o) => {
        if (o instanceof T.Sprite || o instanceof T.Mesh) {
          o.material.transparent = true;
          o.material.opacity = hide ? 0.035 : 1;
          o.material.depthWrite = !hide && o.material.blending !== T.AdditiveBlending;
          o.material.needsUpdate = true;
        }
      });
    }
    this.viewHeight +=
      ((talking ? Math.max(8.5, 6 / aspect) : Math.max(maps[this.map].inside ? 11.6 : 14.7, 9.3 / aspect)) -
        this.viewHeight) *
      ease;
    const h = this.viewHeight / 2;
    Object.assign(this.camera, { top: h, bottom: -h, right: h * aspect, left: -h * aspect });
    this.camera.updateProjectionMatrix();
    this.camera.position
      .copy(this.focus)
      .add(vector(Math.sin(this.angle) * 31, 25.42, Math.cos(this.angle) * 31));
    this.camera.lookAt(this.focus);
    this.renderer.render(this.scene, this.camera);
  }
}
