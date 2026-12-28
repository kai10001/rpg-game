import { freightFloor, freightYard, freightCrane, freightProp } from './freight';
import { waitingFloor, waitingHall, waitingSeats, waitingProp } from './waiting';
import { switchFloor, switchDetails, switchDesk, switchProp } from './switchyard';
import { mintFloor, mintDetails, mintPress, mintProp } from './mint';
import { spireFloor, spireHall, spireProp } from './spire';
import { dialFloor, dialHall, dialProp } from './dial';
import { vaultHall, vaultProp } from './vault';
import { stacksHall, stacksProp } from './stacks';
import { capeFloor, capeWorks, capeProp, capeClouds } from './cape';
import { ridgeDetails, ridgeFloor, snowPine } from './ridge';
import { trainDetails, coachProp } from './train';
import { stationDetails, stationFloor, carOrder, consoleModel } from './station';
import { lockFloor, lockWorks, tanks } from './locks';
import { capacity, devices } from './devices';
import { baggageDetails, baggageFloor, baggagePile, baggageProp } from './baggage';
import { coalDetails, coalFloor, coalProp } from './coal';
import { driftwood, dykeDetails, dykeFloor, dykeProp } from './dyke';
import { whaleDetails, whaleFloor, whaleProp } from './whale';
import { rainDetails, rainFloor, rainProp, rainRack } from './rain';
import { nurseryBed, nurseryDetails, nurseryFloor, nurseryProp } from './nursery';
import { hornDetails, hornFrame, hornFloor, hornProp } from './horn';
import { marketDetails, marketFloor, marketProp } from './market';
import { quayFloor, quayDetails, tidalWater } from './quay';
import { archFloor, archWater, bridge, relief, sealLamp } from './arch';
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
  streetIndex,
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
  private coats: T.Group[] = [];
  private basin?: T.Group;
  private bucket?: T.Group;
  private freightTrain?: T.Group;
  private shoeBrush?: T.Group;
  private blueTrunk?: T.Group;
  private belt?: T.Group;
  private punch?: T.Group;
  private prints: T.Group[] = [];
  private ropeLoop?: T.Group;
  private shoal?: T.Group;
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
      s.location.map === 'dial' ? s.boards?.orrery?.join(',') : '',
      s.location.map === 'stacks' ? s.boards?.catalog?.join(',') : '',
      s.location.map === 'pipes' ? s.boards?.organ?.join(',') : '',
      s.location.map === 'locks' ? s.boards?.sluice?.join(',') : '',
      s.location.map === 'station' ? s.boards?.shunt?.join(',') : '',
      ...sites.map((p) => p.id),
      ...s.flags.filter((id) =>
        [
          'guardian',
          'lift',
          'seal',
          'shortcut',
          'tell5', 'chalk', 'ferry', 'quayBridge', 'vow0-0', 'vow0-1',
          'weir',
          'bell', 'roof', 'flame', 'stone', 'boat', 'cure',
          'lunch', 'riddle',
          ...lensIds,
          'sluice', 'warden', 'roster', 'kennel',
          'shunt', 'stamp', 'vow1-0', 'vow1-1', 'stay', 'rush',
          'porter', 'post', 'ticket', 'cargoBrake', 'railkeeper', 'whistle',
          'lakeWinch', 'windNote', 'vow2-0', 'vow2-1',
          'proof', 'pagekeeper', 'ledger', 'flour', 'blind',
          'scholar', 'shelfLatch', 'catalog', 'vow3-0', 'vow3-1',
          'organ', 'windValve', 'flute', 'gale', 'reply',
          'oath', 'tell24', 'tell25', 'tell26', 'tell27', 'tell28', 'tell29', 'vow4-0', 'vow4-1', 'remnant', 'skyCache', 'orrery',
          'see11', 'raid11', 'first11', 'middle11', 'last11', 'stand11', 'tell11', 'peachesLoaded',
          'see10', 'traceA10', 'traceB10', 'traceC10', 'deduce10', 'first10', 'middle10', 'last10', 'raid10', 'stand10', 'tell10', 'warmPair', 'shoesHome',
          'see9', 'raid9', 'first9', 'middle9', 'stand9', 'last9', 'tell9', 'flagStopped',
          'see8', 'first8', 'raid8', 'middle8', 'last8', 'stand8', 'tell8', 'mintRefund',
          'see7', 'traceA7', 'traceB7', 'traceC7', 'deduce7', 'first7', 'middle7', 'last7', 'tell7', 'bellsHome',
          'see6', 'first6', 'middle6', 'last6', 'tell6', 'paperLantern',
          'see5', 'first5', 'middle5', 'last5', 'rescueKnot',
          'see4', 'traceA4', 'traceB4', 'traceC4', 'deduce4', 'first4', 'middle4', 'last4', 'lateSalmon',
          'see3', 'first3', 'middle3', 'last3', 'tell3', 'fittedCoat',
          'see2', 'first2', 'middle2', 'last2', 'seedDew',
          'traceA1', 'traceB1', 'traceC1', 'deduce1', 'first1', 'middle1', 'last1', 'tell1', 'hornReply',
          'first0', 'middle0', 'last0', 'tell0', 'fedCat',
          'lastFire', 'westPawl', 'eastPawl', 'eclipse', 'sunrise',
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
    this.coats = [];
    this.basin = undefined;
    this.bucket = undefined;
    this.freightTrain = undefined;
    this.shoeBrush = undefined;
    this.blueTrunk = undefined;
    this.belt = undefined;
    this.punch = undefined;
    this.prints = [];
    this.ropeLoop = undefined;
    this.shoal = undefined;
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
    const dockFloor = [marketFloor, hornFloor, nurseryFloor, rainFloor, whaleFloor, dykeFloor, coalFloor, baggageFloor, mintFloor, switchFloor, waitingFloor, freightFloor][reach];
    const dock = !!dockFloor;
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
      if (id === 'ridge' || id === 'pipes') return snowPine(box,parent,x,y,z,h);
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
      defines: id === 'arch' && s.flags.includes('guardian') ? { CITY: 1 } : {},
      fragmentShader: id === 'pipes' ? capeClouds : id === 'arch' ? archWater : id === 'quay' || id === 'locks' || id === 'station' || dock ? tidalWater : `varying vec3 p;uniform float time; uniform float eclipse;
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
        if (dock) {
          dockFloor(box,x,z,s.flags);
          continue;
        }
        if (id === 'spire') {
          spireFloor(box,x,z,s.flags);
          continue;
        }
        if (id === 'dial') {
          dialFloor(box,x,z,s.flags);
          continue;
        }
        if (id === 'vault') {
          box(x, y/2-.16, z, 1.002, y+.32, 1.002, z>0 ? 0x956146 : (x+z)%2 ? 0x4c4760 : 0x42415b, z>0 ? 3 : 4);
          continue;
        }
        if (id === 'pipes') {
          capeFloor(box,x,z,s.flags,rng);
          continue;
        }
        if (id === 'ridge') {
          ridgeFloor(box,x,y,z,stairs,s.flags,rng);
          continue;
        }
        if (water(id, x, z, s.flags)) {
          if (id === 'quay' || id === 'locks' || id === 'station') continue;
          const low = id === 'square' && s.flags.includes('weir');
          box(x, y - (low ? 0.65 : 0.19), z, 1.01, 0.22, 1.01, 0xffffff, -3);
          continue;
        }
        if (id === 'trail' && (!stairs || x === 10)) {
          forestFloor(box, x, y, z, rng);
          continue;
        }
        if (id === 'station') {
          stationFloor(box,x,z,s.flags.includes('shunt'));
          continue;
        }
        if (id === 'locks') {
          lockFloor(box,x,z);
          continue;
        }
        if (id === 'quay') {
          quayFloor(box, x, z);
          continue;
        }
        if (id === 'arch') {
          archFloor(box, x, z, rng);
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
          inside;
        const tile = timber
          ? 3
          : stairs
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
      box(0, -.19, -23.5, 58, .22, 14, 0xffffff, -3);
      bridge(box, light, s.flags);
    }
    if (reach === 10) waitingHall(box,light,s.flags);
    else if (inside) {
      const lot = m.lot ?? (id === 'home' ? 'square:-6:-3' : id === 'inn' ? 'square:6:-3' : undefined);
      room(id, m, box, (x, y, z, size, c) => this.halo(this.group, x, y, z, size, c), lot ? styles?.[lot] : undefined);
    } else {
      if (m.region === 'village' || forest || (m.region === 'wind' && id !== 'pipes'))
        for (let i = 0; i < 130; i++) {
          const side = i % 3,
            x = side === 0 ? (rng() - 0.5) * (m.w * 2 + 18) : (side === 1 ? -1 : 1) * (m.w + 1 + rng() * 6);
          const z = side === 0 ? -m.d - 1 - rng() * 9 : (rng() - 0.5) * m.d * 2;
          if (id === 'ridge' && (i%2 || Math.abs(x)<3 || z>10)) continue;
          if (id === 'trail' && Math.abs(x)<=2.2) continue;
          if (id === 'arch' && z < 0 && (Math.abs(x) < 11 || Math.abs(x) < 14 && z > -12)) continue;
          if (id === 'glen' && (Math.abs(x+4)<1.6 || Math.abs(z)<2)) continue;
          if (id === 'square' && Math.abs(x) <= 3 && z >= -16) continue;
          const nearBank = (id === 'square' || forest) && side !== 0 && Math.abs(x) < m.w + 4;
          tree(x, z, nearBank ? 2 + rng() * 2 : 3 + rng() * 7, true);
        }
      for (let i = 0; id !== 'arch' && id !== 'quay' && id !== 'locks' && id !== 'station' && id !== 'ridge' && id !== 'pipes' && id !== 'dial' && id !== 'spire' && !dock && i < 34; i++) {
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
        if (id !== 'square' && id !== 'quay' && id !== 'locks' && id !== 'station' && id !== 'ridge' && id !== 'pipes' && id !== 'dial' && id !== 'spire' && !dock && !forest && !water(id, Math.round(x), i)) lantern(x, i, ground(0, i), forest || m.region === 'tide');
      }
      if (id === 'square')
        for (const side of [-1, 1]) {
          for (let x = 3; x <= m.w; x++) if (!stairLane(id,side*x)) box(side * x, 0.83, -5.5, 1, 1.82, 2.15, 0xaba9bd, 4);
          for (let i = 0; i < 4; i++) box(side * 2.5, 0.5 + i * 0.5, -4 - i, 0.3, 1, 0.3, 0x705145);
        }
    }
    // Landmarks use the same instanced tile batches and world coordinates as the walkable map.
    if (id === 'quay') {
      quayDetails(box, light, s.flags);
      mooring(-2.69, -2.54, -.08, 1, box, false);
      mooring(3.55, 1.25, -.08, -1, box);
      // The shoal swims at eye level, over what used to be a street.
      this.shoal = new T.Group();
      this.group.add(this.shoal);
      for (let i = 0; i < 9; i++) {
        const x = i*.4, z = Math.sin(i*5)*.74, y = 1.78 + .31*Math.cos(i*4);
        box(x,y,z,.22,.11,.075,0xb2f6ff,-2,this.shoal);
        for (const k of [-1, 1])
          box(x-.151,y+k*.048,z,.125,.048,.055,0x5cbad9,-2,this.shoal,0,-k*.63);
        box(x+.068,y,z+.037,.032,.035,.018,0x234265,-1,this.shoal);
      }
    }
    if (id === 'locks') lockWorks(box,light,s.flags);
    if (reach === 0) {
      marketDetails(box, light, s.flags);
      mooring(-10.52, 4.9, -.08, 1, box);
      mooring(-1.13, 2.37, -.08, 1, box, false);
    }
    if (reach === 1) {
      hornDetails(box,light,s.flags);
      mooring(-9.53,6.81,-.08,1,box,false);
      mooring(9.61,6.55,-.08,-1,box);
    }
    if (reach === 2) {
      nurseryDetails(box,light,s.flags);
      mooring(-3.74,7.74,-.08,1,box,false);
      mooring(-11.47,-4.82,-.08,1,box);
    }
    if (reach === 3) {
      rainDetails(box,light,s.flags);
      mooring(-1.51,-5.83,-.08,-1,box,false);
      mooring(11.27,-5.62,-.08,-1,box);
    }
    if (reach === 4) {
      this.shoal = new T.Group();
      this.group.add(this.shoal);
      whaleDetails(box,light,s.flags,this.shoal);
      mooring(-9.51,7.34,-.08,1,box);
      mooring(-11.36,-6.26,-.08,1,box,false);
    }
    if (reach === 5) {
      dykeDetails(box,light,s.flags);
      mooring(-10.52,6.14,-.08,1,box);
      mooring(10.49,-6.28,-.08,-1,box,false);
    }
    if (id === 'station') stationDetails(box,light,s.flags,s.boards?.shunt);
    if (reach === 11) {
      this.freightTrain = new T.Group();
      this.group.add(this.freightTrain);
      freightYard(box,light,s.flags,this.freightTrain,prop);
      this.freightTrain.position.x = s.flags.includes('see11') || s.settings.still ? 0 : -1.52;
      this.freightTrain.updateMatrixWorld();
    }
    if (reach >= 6 && reach <= 9) {
      if (reach === 9) switchDetails(box,light,s.flags);
      else if (reach === 8) mintDetails(box,light,s.flags);
      else if (reach === 7) {
        this.belt = new T.Group();
        this.group.add(this.belt);
        baggageDetails(box,light,s.flags,this.belt);
      } else coalDetails(box,light,s.flags);
      for (let j = -2; j <= 2; j++) {
        const x = j * 6.6;
        if(dock && j===0){
          for(const side of [-1,1]){
            box(side*2.04,1.87,-13,2.28,2.75,2.2,0x225462);
            box(side*1.78,2.15,-11.86,.86,.91,.11,0xffd781,-2);
            box(side*.92,1.71,-11.83,.09,2.52,.09,0xe4ad62);
          }
          box(0,3.4,-13,6.5,.37,2.6,0x2b3045);
          box(0,2.96,-11.85,1.87,.23,.13,0xffac53,-2);
          for(let k=0;k<3;k++)box(0,.09+k*.17,-11.57-k*.23,1.82,.18,.26,0xb28b68);
          continue;
        }
        box(x, 1.88, -13, 6.38, 2.75, 2.2, j % 2 ? 0x623448 : 0x225462);
        box(x, 3.4, -13, 6.5, 0.37, 2.6, 0x2b3045);
        for (const y of [0.82, 2.91]) box(x, y, -11.87, 6.38, 0.09, 0.1, 0xffc471, -2);
        for (let i = -2; i <= 2; i++) {
          box(
            x + i * 1.16,
            2.14,
            -11.86,
            0.79,
            0.86,
            0.12,
            i === 0 ? 0xf0ab61 : 0xffda89,
            -2,
          );
          box(x + i * 1.16, 2.14, -11.74, 0.05, 0.9, 0.06, 0x573635);
        }
        for (const side of [-1, 1])
          box(x + side * 2, 0.32, -12.7, 0.86, 0.77, 1.9, 0x171b26);
      }
    }
    if (id === 'train') trainDetails(box,light,s.flags);
    if (id === 'ridge') {
      this.wheel = new T.Group();
      this.group.add(this.wheel);
      ridgeDetails(box,light,this.wheel,s.flags);
    }
    if (id === 'vault') vaultHall(box,light,s.flags);
    if (id === 'stacks') {
      stacksHall(box,light,s.flags);
      if (!s.flags.includes('catalog')) fixture(id,[0,-8,3,1,'shelf'],box,prop(),light);
    }
    if (id === 'pipes') capeWorks(box,light,s.flags);
    if (reach >= 12 && reach < 18) {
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
    if (id === 'spire') {
      this.clockwork = new T.Group();
      this.group.add(this.clockwork);
      spireHall(box,light,s.flags,this.clockwork);
    }
    else if (id === 'dial') dialHall(box,light,s.flags);
    else if (!inside && m.region === 'eclipse') {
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
    if (reach >= 0 && !dock)
      avenue(
        reach,
        box,
        (x, y, z, size, c) => this.halo(this.group, x, y, z, size, c),
        (x, z) => !water(id, x, z, s.flags),
      );
    for (const structure of m.solids) {
      const [x, z, w, d, type] = structure;
      if (type === 'well' || type === 'partition') {
        const frame = prop();
        if (type === 'well') {
          this.bucket = new T.Group();
          this.bucket.position.set(x,2.42,z);
          this.group.add(this.bucket);
        }
        hornFrame(box,frame,x,z,type === 'well' ? this.bucket : undefined,s.flags);
        continue;
      }
      if (reach === 11 && type === 'controls') {
        freightCrane(box,prop(),x,z,s.flags);
        continue;
      }
      if (reach === 10 && (type === 'controls' || type === 'drying' || type === 'bench' && z === 3)) {
        waitingSeats(box,prop(),x,z,s.flags);
        continue;
      }
      if (reach === 9 && type === 'controls') {
        switchDesk(box,prop(),x,z,s.flags);
        continue;
      }
      if (reach === 8 && type === 'press') {
        mintPress(box,prop(),x,z,s.flags);
        continue;
      }
      if (reach === 7 && type === 'luggage' && w === 5) {
        baggagePile(box, prop());
        continue;
      }
      if (reach === 5 && type === 'timber' && z === 2) {
        driftwood(box,prop(),x,z,s.flags.includes('raid5'));
        continue;
      }
      if (reach === 3 && type === 'drying') {
        const cloth = prop();
        rainRack(box,cloth,x,z,s.flags);
        this.coats.push(cloth);
        continue;
      }
      if (reach === 2 && type === 'herbBed') {
        nurseryBed(box,prop(),x,z,s.flags);
        continue;
      }
      if (inside || yardTypes.has(type)) {
        const piece = prop();
        fixture(id, structure, box, piece, (a, h, v, size, c) => this.halo(piece, a, h, v, size, c));
        piece.position.y = ground(x, z);
        continue;
      }
      if ((reach === 0 && type === 'table') || (reach >= 0 && !dock && w === 2 && (Math.abs(z) >= 4 || type !== 'tree'))) {
        furnish(reach, structure, box, prop());
        continue;
      }
      const y = ground(x, z);
      if (type === 'tree') {
        tree(x, z, id === 'pipes' ? (z === 6 ? 2.05 : 2.42) : id === 'arch' ? 3.3 : 4 + w);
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
        if (id === 'dial' && z===6) this.blockers.at(-1)!.obscured = sites.filter(p =>
          x<0 ? ['remnant','oldGrip'].includes(p.id) : ['starCrows','skyCache'].includes(p.id));
        if (id === 'station') this.blockers.at(-1)!.obscured = sites.filter(p =>
          x===9 ? ['stamp','baggageClerk'].includes(p.id) : x===-7 && ['teller','toTrain'].includes(p.id));
        if (id === 'quay' && z === 5) this.blockers.at(-1)!.obscured = sites.filter(p => p.id === 'chalk');
        if (id === 'trail') this.blockers.at(-1)!.obscured = sites.filter(p => p.id === 'raven');
        const edge = Math.floor(d / 2) + 0.5;
        this.blockers.at(-1)!.box.set(
          vector(x - w / 2 - 0.28, y, z - edge),
          vector(x + w / 2 + 0.28, y + top, z + edge - 0.22),
        );
      }
      else if (type === 'rock' && (id === 'ridge' || id === 'pipes')) {
        for(let i=0;i<w;i++){
          const u=x+i-(w-1)/2, h=1+.38*Math.cos(i*3);
          box(u,y+h/2,z,.99,h,.9,0x607790);
          box(u,y+h,z,.99,.16,.9,0xe6f4ff);
        }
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
        const baggageDesk = key === 'inspect-room-reach7-10--5';
        if (dock || baggageDesk) {
          if (key === 'see2') {
            this.basin = new T.Group();
            this.group.add(this.basin);
          }
          if (key === 'see5') {
            this.ropeLoop = new T.Group();
            this.group.add(this.ropeLoop);
          }
          if (key === 'see6') {
            this.punch = new T.Group();
            this.group.add(this.punch);
            for (let i = 0; i < 7; i++) {
              const step = new T.Group(), x = (i % 2 ? .13 : -.13), z = 5.31 - i*.76;
              this.group.add(step);
              this.prints.push(step);
              box(x,.024,z,.18,.036,.24,0x90c5d1,-1,step);
              box(x,.024,z+.19,.14,.036,.094,0x90c5d1,-1,step);
            }
          }
          if (key === 'see7') {
            this.blueTrunk = new T.Group();
            this.group.add(this.blueTrunk);
          }
          if (key === (s.flags.includes('see10') ? 'traceB10' : 'see10') && !s.flags.includes('deduce10')) {
            this.shoeBrush = new T.Group();
            this.group.add(this.shoeBrush);
          }
          const h = reach === 11 ? freightProp(box,light,key,x,z,s.flags)
            : reach === 10 ? waitingProp(box,light,key,x,z,s.flags,this.shoeBrush)
            : reach === 9 ? switchProp(box,light,key,x,z,s.flags)
            : reach === 8 ? mintProp(box,light,key,x,z,s.flags)
            : reach === 7 || baggageDesk ? baggageProp(box,light,key,x,z,s.flags,this.blueTrunk)
            : reach === 6 ? coalProp(box,light,key,x,z,s.flags,this.punch)
            : reach === 5 ? dykeProp(box,light,key,x,z,s.flags,this.ropeLoop)
            : reach === 4 ? whaleProp(box,light,key,x,z,s.flags)
            : reach === 3 ? rainProp(box,light,key,x,z,s.flags)
            : reach === 2 ? nurseryProp(box,light,key,x,z,s.flags,this.basin)
            : (reach === 0 ? marketProp : hornProp)(box,light,key,x,z,s.flags);
          if (h) {
            this.propBounds.set(key,{height:h,radius:.76});
            continue;
          }
        }
        if (id === 'spire') {
          const h = spireProp(box,light,key,x,y,z,s.flags);
          if (h) {
            this.propBounds.set(key,{height:h,radius:key==='lastFire'?1.1:.7});
            continue;
          }
        }
        if (id === 'dial') {
          const h = dialProp(box, light, key, x, y, z, s.flags, s.boards?.orrery);
          if (h) {
            this.propBounds.set(key,{height:h,radius:key==='orrery'?1.32:.76});
            continue;
          }
        }
        if (id === 'vault') {
          const h = vaultProp(box,light,key,x,y,z,s.flags);
          if (h) {
            this.propBounds.set(key,{height:h,radius:.78});
            continue;
          }
        }
        if (id === 'stacks') {
          const h = stacksProp(box,light,key,x,z,s.flags,s.boards?.catalog ?? []);
          if (h) {
            this.propBounds.set(key,{height:h,radius:key==='catalog'?1.46:.65});
            continue;
          }
        }
        if (id === 'pipes') {
          const h = capeProp(box,light,key,x,y,z,s.flags,s.boards?.organ ?? []);
          if (h) {
            this.propBounds.set(key,{height:h,radius:key==='organ'?1.15:.72});
            continue;
          }
        }
        if (key === 'mural') {
          relief(box, light, x, z);
          this.propBounds.set(key, { height: 3.36, radius: 1.75 });
          continue;
        }
        if (key === 'seal') {
          sealLamp(box, light, x, z, s.flags.includes('seal'));
          continue;
        }
        if (key === 'memory') {
          if (s.flags.includes('guardian')) {
            box(x, .61, z, .35, .35, .35, 0xffffc0, -2, undefined, 0, Math.PI/4);
            this.pulse.push(this.halo(this.group, x, .61, z, 3.5, 0x92e1ff));
            if (s.flags.includes('boat')) propModel('boat', '', (a,h,v,w,t,d,c,roll,tilt) => {
              if (h > .2) box(x+a,h-.27,z-1.1+v,w,t,d,c,-1,this.group,tilt,roll);
            });
          }
          continue;
        }
        if (id === 'train' && coachProp(box,light,key,x,z,s.flags)) {
          this.propBounds.set(key,{height:key==='post'?2.24:1.72,radius:.57});
          continue;
        }
        if (key === 'shunt') {
          consoleModel(box,light,x,z,carOrder(s.flags,s.boards?.shunt),s.flags.includes(key));
          this.propBounds.set(key,{height:1.54,radius:1.04});
          continue;
        }
        if (key === 'toLocks' && x === -10 && z === 6) {
          light(x, .29, z, 1.67, 0x57dfd5);
          continue;
        }
        if (key === 'toTrain' && x===-10 && z===-8) {
          this.propBounds.set(key,{height:2.51,radius:.72});
          if(s.flags.includes('shunt'))light(x,1,z-.58,2.31,0x3ceacc);
          continue;
        }
        if (key === 'stamp' && !s.flags.includes(key)) {
          for(let i=0;i<7;i++){
            const u=x-.35+i*.128;
            box(u,.94,z+.28,.114,.048,.12,0xd3e2ee,-2);
          }
          box(x+.32,.93,z-.12,.47,.06,.28,0xffecc5);
          box(x+.32,.98,z-.1,.086,.04,.08,0xae3339);
        }
        if (key === 'sluice') {
          const done = s.flags.includes(key);
          tanks(box,light,x,z,done ? devices.sluice.goal : s.boards?.sluice ?? devices.sluice.initial,capacity,done);
          this.propBounds.set(key, { height: 2, radius: 1.26 });
          continue;
        }
        if (key === 'kennel') {
          // On the red line marked in the watch room, move the kennel onto the worktable.
          for (const a of [-.67,.67]) for (const d of [-.36,.36]) box(x+a,.33,z+d,.12,.7,.12,0x543537);
          box(x,.71,z,1.67,.13,1.04,0xb97e49,3);
          for(let j=0;j<7;j++)box(x-.49,.81+j*.073,z+.44,.62,.057,.086,0xeab875,-1,undefined,0,j%2?.042:-.042);
          for (let j=0;j<5;j++) box(x+.83,.26+j*.29,z,.14,.12,.18,j===2?0xec3526:0xe3cf92);
        }
        if (key === 'roster') {
          box(x,.73,z,2.39,.11,.85,0x9d663c,3);
          for (const a of [-1,1]) {
            box(x+a*.85,.36,z,.16,.72,.64,0x523330);
            for(let j=0;j<4;j++) box(x+a*.84,.82+j*.059,z,.43,.054,.53,j%2?0xdac899:0x973c31);
          }
        }
        if (key === 'underground') {
          this.propBounds.set(key, { height: 3.5, radius: 1.28 });
          continue;
        }
        if (key === 'ridgeLog') {
          box(x,y+1.54,z,.45,3.08,.21,0x63323b);
          box(x,y+1.58,z+.12,.32,2.94,.06,0xffe4b6);
          for(let j=0;j<12;j++) box(x-.06,y+.26+j*.23,z+.16,j%3?.13:.23,.047,.046,0x482739);
          box(x,y+2.83,z+.19,.58,.16,.09,0xbc2132);
          box(x,y+3.15,z,.61,.19,.42,0xfaffff);
          box(x,y+3.51,z,.17,.17,.17,0xffd05d,-2,undefined,0,.785);
          this.propBounds.set(key,{height:3.25,radius:.47});
          continue;
        }
        if (key === 'shortcut' || key === 'quayBridge' || key === 'lakeWinch') {
          winch(box,light,x,y,z,s.flags.includes(key));
          continue;
        }
        if (id === 'ridge' && site.to && !key.startsWith('enter-')) {
          this.propBounds.set(key,{height:1.36,radius:.79});
          light(x,y+.22,z,2,key==='toPipes' && !s.flags.includes('windNote')?0x6886ce:0x4fffe3);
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
        else if(site.detail||art==='note'||art==='gong'||art==='herb'||key==='box2'){
          const model = site.detail?.model ?? artwork(key,site.name) ?? 'paper';
          const cached = key === 'box2' && x === 10 && z === -10;
          const bounds = propModel(model, site.name, (dx,dy,dz,w,h,d,color,roll,tilt) => {
            // The bag rests on the lip of the hollow, without the display stand.
            if (cached && dy < .62 || key === 'roster' && dy < .65) return;
            if (key === 'lunch' && s.flags.includes('lunch') && dy > .95) return;
            box(x+dx, y+dy+(key === 'kennel' ? .78 : 0)-(cached ? .41 : 0), z+dz-(cached ? .32 : 0), w,h,d,color,-1,this.group,tilt,roll);
          });
          if (key === 'chalk') {
            // The little hand lamp only shines after Loren has read the inscription.
            const lit = s.flags.includes(key);
            box(x+.42, .46, z+.096, .12, .14, .04, 0xe9c6a3);
            for (let i=-2; i<=2; i++) box(x+.42+i*.031, .56, z+.096, .019, .12-.022*Math.abs(i), .038, 0xe9c6a3);
            box(x+.42, .46, z+.123, .062, .078, .02, lit ? 0x92ffff : 0x525077, -2);
            if (lit) light(x+.42,.46,z+.15,1.38,0x43d9fa);
          }
          if (cached) bounds.height -= .41;
          if (key === 'kennel') bounds.height += .78;
          this.propBounds.set(key, bounds);
          if ((forest || id === 'quay' || id === 'locks' || id === 'station' || id === 'train' || id === 'ridge' || id === 'pipes' || id === 'stacks' || id === 'vault' || id === 'dial' || id === 'spire') && !s.flags.includes(key)) {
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
            box(key === 'toRidge' ? x : x + offset, y + 0.42, key === 'toRidge' ? z + offset : z, 0.21, 0.88, 0.21, 0xbb8859);
          }
          if(key==='toRidge' && !s.flags.includes('whistle')){
            box(x,.71,z,.14,.12,1.56,0xf15336,-2);
          } else this.halo(this.group, x, y + 0.3, z, 1.9, key==='toRidge' ? 0x84fffa : 0xe89e40);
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
          if (key === 'bank' || key === 'skyCache' || key === 'snowKit' || key === 'waxKit' || key === 'inkCase' || key === 'capeKit' || key === 'railKit' || key === 'coalKit' || key === 'saltCache' || key === 'box3' || key === 'dredgeKit' || key === 'bridgeKit') {
            for (const side of [-1, 1]) box(x + side * .34, y + .37, z, .09, .73, .63, 0x654033);
            if (key === 'snowKit' || key === 'waxKit' || key === 'inkCase' || key === 'capeKit' || key === 'railKit' || key === 'bridgeKit' || key === 'dredgeKit') {
              box(x, y+.74, z, .48, .05, .12, 0xffefc9);
              box(x, y+.74, z, .12, .05, .45, 0xffefc9);
            }
            box(x, y + .44, z + .34, .21, .24, .06, 0xffd570);
            box(x, y + .47, z + .38, .08, .09, .03, 0x493329);
          }
        }
        this.halo(this.group, x, y + 0.75, z, 1.82, 0xff922a);
      } else {
        if (key === 'ferry' && x === -1 && z === -3) {
          this.propBounds.set(key, { height: 2.25, radius: .65 });
          for (const side of [-1, 1]) {
            const bow = -2.54 + side * 1.22;
            this.billboard(this.group, texture(art), -2.69, 1.06, bow, 1.12, 1.43);
            this.pulse.push(this.halo(this.group, -2.69, 1.13, bow, 2.3, 0x6dffff));
          }
          continue;
        }
        const h =
          art === 'cat'
            ? 0.78
            : key === 'guardian' || key === 'stand5' || key === 'stand11' || bosses.includes(key)
              ? 3.9
              : key === 'stand7' || key === 'stand9' ? 3.18 : encounters[key]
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
        if (key === 'stand7') {
          const tags = new T.Group();
          npc.add(tags);
          for (const side of [-1,1]) {
            box(side*.094,.03,.42,.092,.127,.027,0xffe6b2,-1,tags,0,side*.16);
            box(side*.094,.06,.44,.023,.019,.031,0x714033,-1,tags);
          }
        }
        if (key === 'fishCat') {
          box(x+.47,.08,z+.21,.51,.16,.39,0x87dbea);
          box(x+.47,.17,z+.21,.42,.04,.31,0x283446);
          if (s.flags.includes('fedCat')) {
            box(x+.47,.21,z+.21,.36,.036,.04,0xffecd1);
            for (let i=-1;i<=1;i++) box(x+.47+i*.096,.21,z+.21,.032,.035,.17,0xffecd1);
          }
        }
        if (key === 'breadEcho' || key === 'netEcho') {
          npc.material.color.set(0x9af6ff);
          npc.material.opacity = .82;
        }
        if (key === 'guardian' && !s.flags.includes('seal')) npc.material.color.set(0x798295);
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
      if (inside || forest || dock || id === 'dial' || id === 'spire' || id === 'ridge' || id === 'pipes' || id === 'quay' || id === 'locks' || id === 'station') {
        // Candle glow is wider than the furniture and cannot hide an actor.
        blocker.obj.updateMatrixWorld();
        for (const child of blocker.obj.children)
          if (child instanceof T.Mesh) blocker.box.expandByObject(child);
        if (blocker.box.max.y < eyeLevel) continue;
      } else blocker.box.setFromObject(blocker.obj);
      const sight = new T.Ray(vector(0,0,0), vector(Math.sin(yaw), .82, Math.cos(yaw)).normalize());
      blocker.obscured = sites.filter(site => {
        const h = this.propBounds.get(site.id)?.height ?? (id === 'square' || forest || dock || id === 'stacks' || id === 'vault' || id === 'dial' || id === 'spire' || id === 'ridge' || id === 'pipes' || id === 'quay' || id === 'locks' || id === 'station' ? this.actors.get(site.id)?.scale.y : undefined);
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
        color: id === 'reach6' ? 0xa6a1ad : id === 'ridge' || id === 'pipes' ? 0xe5faff : forest ? 0x82ffcb : 0xffd186,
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
    if ('id' in p && p.id === 'ferry' && p.x === -1 && p.z === -3) q.x = -2.69;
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
      if (site.id === 'ferry' && site.x === -1 && site.z === -3) {
        for (const dz of [-1.22, 0, 1.22]) {
          const boat = this.project(cell(-2.69, -2.54 + dz), .83);
          if (Math.hypot(x - boat.x, y - boat.y) < unit * .86) return site;
        }
      }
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
    const summit = look?.id === 'sunrise';
    const cab = look?.id === 'tell11' || look?.id === 'see11';
    const front = look?.id === 'mural' || summit || cab;
    if (front) dir.z = target.z + 1;
    else if (look && dir.distanceTo(target) < 0.1) dir.x -= 1;
    if (summit) dir.x = target.x - 0.55;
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
    this.coats.forEach((cloth,i) => { cloth.rotation.x = still ? 0 : .13*Math.sin(now*1.7 + i*1.2); });
    if (this.basin) this.basin.position.y = still ? 0 : .056*Math.sin(now*2.1);
    if (this.bucket) this.bucket.rotation.z = still ? 0 : .09*Math.sin(now*2.4);
    if (this.freightTrain && look?.id === 'see11') {
      const train = this.freightTrain.position;
      train.x = still ? 0 : Math.min(0, train.x + dt * 1.25);
    }
    if (this.shoeBrush) {
      const stroke = still ? 0 : Math.sin(now*5);
      this.shoeBrush.position.set(stroke*.34, Math.abs(stroke)*.075, 0);
    }
    if (this.blueTrunk) {
      const phase = now % 8;
      // Slip one notch at a time, then get hauled back up until the receipt is found.
      const drop = s.flags.includes('deduce7') ? 0 : still ? .6 : phase > 7 ? phase - 7 :
        1 - (.25 * Math.floor(phase/2) + Math.min(.25, (phase%2)*.74));
      this.blueTrunk.position.set(0,drop,-drop*.41);
    }
    if (this.belt) this.belt.position.z = still || !s.flags.includes('first7') ? 0 : 1.5 - now % 3;
    if (this.punch) {
      const beat = still || s.flags.includes('tell6') ? 0 : now % 10;
      this.punch.position.y = beat < 7 ? -.083*Math.max(0, 1 - Math.abs(beat%1 - .5)*6) : 0;
      this.prints.forEach((step,i) => { step.visible = beat < i+.5; });
    }
    if (this.ropeLoop) {
      const beat = now % 5;
      this.ropeLoop.position.x = still || beat >= 1.8 || s.flags.includes('tell5') ? 0 : .22*Math.sin(beat*Math.PI/.6)**2;
    }
    if (this.shoal && this.map === 'reach4') {
      const speed = s.flags.includes('first4') ? 1.89 : 1.04;
      this.shoal.position.set(still ? -4 : (now * speed + 12) % 27 - 16, -.103 + .019*Math.sin(now*3), -1 + .29*Math.sin(now*1.4));
    } else if (this.shoal) this.shoal.position.set((now * .97 + 18) % 32 - 18, Math.sin(now * 1.8) * .15, 2 + Math.sin(now * .65));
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
    if (this.map === 'pipes' || this.map === 'ridge' || this.map === 'reach6') {
      const snow = this.sparks.geometry.getAttribute('position');
      if (!still && this.sparks.visible) {
        for (let i = 0; i < snow.count; i++) {
          const x = snow.getX(i) + dt * ((this.map === 'pipes' ? 3.4 : 1.35) + .42 * Math.sin(now+i));
          const y = snow.getY(i) - dt * (this.map === 'reach6' ? 3.8 + i%5*.41 : .6 + i%5*.11);
          snow.setXY(i,x > 16 ? x-32 : x,y < 0 ? y+7 : y);
        }
        snow.needsUpdate = true;
      }
    } else this.sparks.position.set(0.8 * Math.sin(now * 0.32), 0.43 * Math.cos(now), 0.35 * Math.sin(now * 0.4));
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
    const desired = front ? yaw : look
      ? ([yaw, -0.52, 1.1, -1.48, 1.85, -2.4, 3.1].find(
          (a) =>
            Math.abs(separation(a)) > 0.77 &&
            !this.blockers.some((b) => blocked(target, a, b.box) || blocked(dir, a, b.box)),
        ) ?? Math.atan2(-toward.z, toward.x) % Math.PI)
      : yaw;
    this.angle += (desired - this.angle) * ease;
    const side = separation(desired) > 0 ? 1 : -1;
    const face = front ? 2 : look ? (side === 1 ? 1 : 3) : this.facing;
    this.hero.material.map = texture(heroes[s.active[0]][2], frame, face);
    this.friend.material.map = texture(heroes[s.active[1]][2], frame, face);
    const map = maps[this.map];
    if (this.followers.length || this.map === 'reach11' || this.map === 'reach9' || this.map === 'reach8' || this.map === 'reach7' || this.map === 'reach6' || this.map === 'reach5' || map.inside || this.map === 'square' || this.map === 'quay' || this.map === 'locks' || this.map === 'station' || this.map === 'pipes' || this.map === 'ridge' || this.map === 'dial' || this.map === 'spire' || map.region === 'forest') {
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
          ((streetIndex(this.map) >= 0 || this.map === 'pipes' || this.map === 'ridge' || this.map === 'dial' || this.map === 'spire' || this.map === 'train') && [...this.actors.values()].some(a => a.position.distanceTo(unit.position) < .76)) ||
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
    focus.y += summit ? 1.32 : front ? .28 : talking ? -0.36 : 1.2;
    if (map.inside && !talking) {
      // Keep the room in view when entering along the cutaway edge.
      const limit = Math.max(0, map.w - Math.min(4, aspect * 3));
      focus.x = T.MathUtils.clamp(focus.x, -limit, limit);
      focus.z = T.MathUtils.clamp(focus.z, 2 - map.d, map.d - 3);
    }
    if (cab) focus.set(-.56, 1.18, 3.04);
    this.focus.lerp(focus, ease);
    const sightRange = this.map === 'dial' ? 5.5 : this.map === 'trail' ? 5 : 4;
    for (const b of this.blockers) {
      const hide =
        (!talking && !!b.obscured?.some(site => Math.hypot(site.x-dir.x, site.z-dir.z) < sightRange)) ||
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
      ((talking ? Math.max(summit ? 12 : 8.5, 6 / aspect) : Math.max(maps[this.map].inside ? 11.6 : 14.7, 9.3 / aspect)) -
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
