import { isFacade, type Facade } from './scenery';
import { ALL_ZONES, ENEMIES, type ZoneId, type Interactable } from './data';
import { MEDIUM_NOTES, MEDIUM_POINTS, MEDIUM_QUESTS, MEDIUM_ROUTE, MEDIUM_TALKS, MEDIUM_TEXT } from './medium-content';
import { FIELD_CLUES } from './puzzles';
import { NPC_ART } from './character-art';
import projectLayout from './map-layout.json';

export const kinds = {
  npc: '人物', lamp: '星燈', mechanism: '機關', chest: '寶箱', herb: '草藥', memory: '記憶',
  exit: '出口', back: '返回點', lore: '環境故事', clue: '線索', story: '事件', enemy: '遭遇',
  house: '建築', tree: '樹木', tower: '鐘塔', bridge: '橋梁', river: '水域', feature: '地標',
};
export type Kind = keyof typeof kinds;
export interface MapItem {
  zone: ZoneId; id: string; kind: Kind; label: string; x: number; z: number;
  enemies?: string[]; removed?: boolean; text?: string; actor?: string; facade?: Facade; scale?: number; angle?: number;
}
export const houseStyle = (p:MapItem) => p.facade ?? (p.id==='waiting-room' ? 'station' : p.id==='workshop' ? 'studio' : undefined);
export const canTransform = (kind: Kind) => ['house','tower','tree','feature'].includes(kind);
export type Layout = { version: 1; items: MapItem[] };
export const storageKey = 'starlight-map-layout-v1';
export const customId = /^map-[0-9a-f]{32}$/;
export const addKinds: Kind[] = ['house', 'tree', 'tower', 'chest', 'lamp', 'npc', 'story', 'enemy'];
export const terrainKinds: Kind[] = ['house','tower','tree','bridge','river','feature'];

type Landmark = { zone: ZoneId; kind: Kind; id: string; x: number; z: number; label: string; w: number; d: number; wall?: number; roof?: number; treeSize?: number; pine?: boolean };
export const landmarks: Landmark[] = [];
function landmark(zone: ZoneId, kind: Kind, id: string, x: number, z: number, label: string, w: number, d: number, wall?: number, roof?: number) {
  landmarks.push({zone,kind,id,x,z,label,w,d,wall,roof});
}
landmark('village','house','west-house',-7.2,0,'西側民宅',4.6,3.8,0xbba78d,0x84564f);
landmark('village','house','east-house',6.4,-2,'東側民宅',4,3.4,0xa8aca0,0x4b6472);
landmark('village','house','southwest-house',-7,8.8,'西南民宅',4.2,3,0xb7a384,0x745153);
landmark('village','house','southeast-house',7.5,8.8,'東南民宅',3.8,3,0xbaaf98,0x566c71);
landmark('village','tower','village-tower',-6,-7.2,'村中鐘塔',3.8,3.8);
landmark('village','river','village-river',12,0,'村東河流',3.1,26);
landmark('village','bridge','village-bridge',12,2.1,'村東橋',4.5,2.6);
for (const [index,[x,z]] of [[-11,-6],[-12,3],[4,-8],[10,-8],[-13,9],[15,8],[15,-8]].entries()) landmark('village','tree','village-tree-'+index,x,z,'村樹 '+(index+1),1,1);
// Preserve the trees from the original seeded forest as individually editable landmarks.
const forestTrees: [number, number, number, boolean][] = [
  [-4.83,-4.25,1.374,true], [-8.09,-10.55,1.171,false], [-6.82,-1.12,1.304,true],
  [12.15,-4.74,1.161,false], [-9.77,-6.87,1.327,false], [-4.02,-9.06,1.129,false],
  [5.98,-11.26,1.044,false], [-6.28,8.38,1.377,false], [14.13,8.88,1.104,false],
  [-9.51,11.51,1.157,false], [-13.41,10.43,1.053,true], [10.41,-8.97,1.039,false],
  [-6.77,-2.44,1.098,false], [-3.68,9.48,1.271,false], [13.28,4.63,.873,false],
  [-13.53,5.29,.959,false], [-14.11,-7.32,1.101,false], [-4.18,8.84,1.124,true],
  [9.36,8.97,.992,true], [-12.16,-5.16,.918,true], [12.47,-.98,1.244,false],
  [3.21,-8.71,1.186,false], [-9.36,10.99,1,false], [13.03,-2.31,.852,true],
];
for (const [i,[x,z,treeSize,pine]] of forestTrees.entries()) {
  landmarks.push({zone:'forest',kind:'tree',id:'forest-tree-'+i,label:(pine ? '松樹 ' : '林木 ')+(i+1),x,z,w:1,d:1,treeSize,pine});
}
landmark('forest','river','forest-river',0,-9.2,'林間橫河',32,2.6);
landmark('forest','bridge','forest-bridge',0,-9.2,'古橋',3.2,3.1);
for (const x of [-4,4]) {
  const side = x < 0 ? '西' : '東';
  landmark('waterway','river','canal-'+x,x,0,side+'水渠',2.2,26);
  for (const z of [-6,0,6]) landmark('waterway','bridge', 'crossing-'+x+'-'+z,x,z,side+'渠橋 '+z,3.2,2.6);
}
landmark('station','house','waiting-room',-10,-1,'灰港驛站候車室',4,5,0xb79d8b,0x6c5559);
landmark('highland','house','workshop',-10,7.8,'風鳴高地修聲棚',4.2,3.5,0xa19583,0x667f90);
landmark('tower','tower','eclipse-spire',7,-9,'月蝕鐘塔',3.8,3.8);

landmark('village','feature','market-stall',6.5,4.8,'商攤',2.9,1.9);
landmark('village','feature','village-crystal',-1,0,'廣場晶石台',3.1,3.1);
landmark('station','feature','platform-car',11.25,-6,'月台車廂',2.3,5.1);
for (const x of [-10.6,10.6]) for (const z of [-7,-2,3]) landmark('archive','feature', 'shelf-'+x+'-'+z,x,z,'檔案書櫃',1.25,2.9);
for (const z of [-8,-2,4,9]) landmark('corridor','feature','arch-'+z,0,z,'迴廊拱門',6.3,.4);
for (const [x,z] of [[-11,-6],[11,-5],[7,-8]]) landmark('highland','feature','vane-'+x+'-'+z,x,z,'聲簧風標',1.45,.8);
for (const [x,z] of [[-11,-7],[11,-8],[-12,7]]) landmark('forest','feature','mushroom-'+x+'-'+z,x,z,'發光巨菇',1.6,1.6);

export const catalog: MapItem[] = MEDIUM_ROUTE.flatMap(zone => {
  const objects: Interactable[] = [...ALL_ZONES[zone].objects, ...(MEDIUM_POINTS[zone] ?? []),
    ...MEDIUM_QUESTS.flatMap(q => q.stops.filter(s => s.zone === zone).map(s => s.point))];
  const clue = FIELD_CLUES[zone];
  if (clue) objects.push(clue.point);
  for (const [id,region,x,z] of MEDIUM_NOTES) if (region === zone) objects.push({ id,x,z,label:MEDIUM_TEXT[id].title,kind:'lore' });
  for (const [id,region,x,z] of MEDIUM_TALKS) if (region === zone) objects.push({ id,x,z,label:'談心 · '+MEDIUM_TEXT[id].title,kind:'story' });
  return [
    ...objects.map(({id,kind,x,z,label}) => ({id,kind,x,z,zone,label:id === 'tower-exit' ? '鐘塔舊梯 · 通往灰港' : id === 'tower-back' ? '返回眠鐘迴廊' : label})),
    ...ALL_ZONES[zone].encounters.map(({id,x,z,enemies}) => ({id,x,z,enemies,zone,kind:'enemy' as const,label:ENEMIES[enemies[0]].name})),
    ...landmarks.filter(l => l.zone === zone).map(({zone,kind,id,x,z,label}) => ({zone,kind,id,x,z,label})),
  ];
});
const originals = new Map(catalog.map(point => [point.id, point]));
export const original = (id: string) => originals.get(id);
const requiredEncounters = new Set(MEDIUM_ROUTE.flatMap(zone => ALL_ZONES[zone].encounters.filter(e => e.required).map(e => e.id)));
export function fixedEncounter(id: string) { return id === 'f1' || requiredEncounters.has(id); }
export function removable(item: MapItem) {
  return !original(item.id) || terrainKinds.includes(item.kind) || item.kind === 'chest' || item.kind === 'enemy' && !fixedEncounter(item.id);
}
export function parseLayout(text: string): Layout {
  const data = JSON.parse(text);
  if (data?.version !== 1 || !Array.isArray(data.items) || data.items.length > 3000) throw Error('不支援的地圖格式或物件數量。');
  const seen = new Set<string>();
  const items = data.items.map((p: MapItem) => {
    if (!p || typeof p.id !== 'string' || seen.has(p.id) || !MEDIUM_ROUTE.includes(p.zone) || !Object.hasOwn(kinds,p.kind)) throw Error('物件 ID、類型或區域無效。');
    seen.add(p.id);
    const base = original(p.id);
    if (base ? base.zone !== p.zone || base.kind !== p.kind : !customId.test(p.id) || !addKinds.includes(p.kind)) throw Error('未知物件或不相容的類型。');
    const scenic = terrainKinds.includes(p.kind);
    if (!Number.isFinite(p.x) || !Number.isFinite(p.z) || Math.abs(p.x) > (scenic ? 16 : 13.9) || Math.abs(p.z) > (scenic ? 13 : 10.9)) throw Error('物件超出地圖範圍。');
    if (typeof p.label !== 'string' || !p.label.trim() || p.label.length > 80) throw Error('名稱需為 1–80 字。');
    if (p.removed !== undefined && (typeof p.removed !== 'boolean' || p.removed && !removable(p))) throw Error('此物件與劇情相連，需保留。');
    if (p.kind === 'enemy' && (!Array.isArray(p.enemies) || !p.enemies.length || p.enemies.length > 3 || !p.enemies.every(e => typeof e === 'string' && Object.hasOwn(ENEMIES,e)) || fixedEncounter(p.id) && String(p.enemies) !== String(base?.enemies))) throw Error('遭遇編組無效。');
    if (p.scale !== undefined && (!canTransform(p.kind) || !Number.isFinite(p.scale) || p.scale < .25 || p.scale > 3)) throw Error('尺寸倍率需介於 0.25 與 3 之間。');
    if (p.angle !== undefined && (!canTransform(p.kind) || ![0,90,180,270].includes(p.angle))) throw Error('旋轉角度無效。');
    const hasText = !base && (p.kind === 'npc' || p.kind === 'story');
    if (hasText && (typeof p.text !== 'string' || !p.text.trim() || p.text.length > 1500)) throw Error('對話或告示需為 1–1500 字。');
    if (!base && p.kind === 'npc' && (typeof p.actor !== 'string' || !Object.hasOwn(NPC_ART,p.actor))) throw Error('未知的人物外觀。');
    if (p.facade !== undefined && (p.kind !== 'house' || !isFacade(p.facade))) throw Error('未知的建築樣式。');
    return {...(p.facade ? {facade:p.facade} : {}),...(p.scale && p.scale !== 1 ? {scale:p.scale} : {}),...(p.angle ? {angle:p.angle} : {}),...(hasText ? {text:p.text!.trim(),actor:p.kind === 'npc' ? p.actor : undefined} : {}),id:p.id,zone:p.zone,kind:p.kind,label:p.label.trim(),x:p.x,z:p.z,...(p.kind === 'enemy' ? {enemies:[...p.enemies!]} : {}), ...(p.removed ? {removed:true} : {})};
  });
  return {version:1,items};
}
export const defaultLayout = () => parseLayout(JSON.stringify(projectLayout));
export function loadLayout(): Layout {
  const saved = localStorage.getItem(storageKey);
  return saved === null ? defaultLayout() : parseLayout(saved);
}
export function zoneItems(layout: Layout, zone: ZoneId) {
  const items = new Map(catalog.filter(p => p.zone === zone).map(p => [p.id,p]));
  for (const edit of layout.items) if (edit.zone === zone) {
    if (edit.removed) items.delete(edit.id);
    else items.set(edit.id,edit);
  }
  return [...items.values()];
}
let active = new Map<string, MapItem>();
export const layoutItem = (id: string) => active.get(id);
export function place<T extends Interactable>(point: T): T {
  const edit = active.get(point.id);
  return edit ? {...point,x:edit.x,z:edit.z,label:edit.label} : point;
}
export function sceneLandmarks(zone: ZoneId) {
  return zoneItems({version:1,items:[...active.values()]},zone).filter(p => terrainKinds.includes(p.kind));
}
export function applyLayout(layout: Layout) {
  active = new Map(layout.items.map(p => [p.id,p]));
  for (const zone of MEDIUM_ROUTE) {
    const data = ALL_ZONES[zone];
    data.encounters = zoneItems(layout,zone).filter(p => p.kind === 'enemy').map(p => ({
      id:p.id,x:p.x,z:p.z,enemies:p.enemies!,label:p.label,required:requiredEncounters.has(p.id) || undefined,
    }));
  }
}
export function placedObjects(zone: ZoneId, objects: Interactable[]) {
  if (!active.size) return objects;
  const placed = objects.filter(p => !active.get(p.id)?.removed).map(place);
  for (const p of active.values()) if (p.zone === zone && !original(p.id) && !p.removed && (p.kind === 'chest' || p.kind === 'lamp' || p.kind === 'npc' || p.kind === 'story')) {
    placed.push({id:p.id,x:p.x,z:p.z,label:p.label,kind:p.kind});
  }
  return placed;
}

// Collision footprints mirror World.build so the editor can warn without WebGL; editor-qa.js compares both.
export type Footprint = { x: number; z: number; w: number; d: number };
const featureSolids: [RegExp, number, number][] = [
  [/^village-crystal$/,3.1,3.1], [/^platform-car$/,2.2,5.1], [/^vane-/,.8,.8], [/^shelf-/,1.25,2.9],
];
const pillars: Partial<Record<ZoneId, Footprint[]>> = {
  waterway: [-12,12].flatMap(x => [-8,-2,5].map(z => ({x,z,w:1.2,d:1.2}))),
  tower: [-12,12].flatMap(x => [-8,0,8].map(z => ({x,z,w:1.5,d:1.5}))),
};
export function footprints(layout: Layout, zone: ZoneId): Footprint[] {
  const props = zoneItems(layout,zone).filter(p => terrainKinds.includes(p.kind));
  const solids: Footprint[] = [];
  for (const p of props) {
    const base = landmarks.find(l => l.id === p.id);
    let size: number[] | undefined;
    if (p.kind === 'house') size = [(base?.w ?? 4)+.4,(base?.d ?? 3)+.4];
    else if (p.kind === 'tree') size = [.8*(base?.treeSize ?? 1.1),.8*(base?.treeSize ?? 1.1)];
    else if (p.kind === 'tower') size = [3.8,3.8];
    else if (p.kind === 'feature') size = featureSolids.find(([id]) => id.test(p.id))?.slice(1) as number[] | undefined;
    if (size) {
      const [w,d] = p.angle === 90 || p.angle === 270 ? [size[1],size[0]] : size;
      solids.push({x:p.x,z:p.z,w:w*(p.scale ?? 1),d:d*(p.scale ?? 1)});
    }
    if (p.kind === 'river' && zone === 'waterway') {
      const d = base?.d ?? 3, end = p.z+d/2;
      let start = p.z-d/2;
      for (const bridge of props.filter(b => b.kind === 'bridge' && Math.abs(b.x-p.x) <= .5).sort((a,b) => a.z-b.z)) {
        const gap = Math.min(end,bridge.z-1.4);
        if (gap > start) solids.push({x:p.x,z:(start+gap)/2,w:2,d:gap-start});
        start = Math.max(start,bridge.z+1.4);
      }
      if (end > start) solids.push({x:p.x,z:(start+end)/2,w:2,d:end-start});
    }
  }
  return [...solids,...(pillars[zone] ?? [])];
}
export const entry = {x:0,z:8.5};
/** IDs of interactables and encounters the party cannot walk up to from the zone entry. An empty-string ID means the entry itself is blocked. */
export function unreachable(layout: Layout, zone: ZoneId): string[] {
  const solids = footprints(layout,zone);
  const open = (x: number, z: number) => Math.abs(x) < 14 && Math.abs(z) < 11 && !solids.some(o => Math.abs(x-o.x) < o.w/2+.25 && Math.abs(z-o.z) < o.d/2+.25);
  const targets = zoneItems(layout,zone).filter(p => !terrainKinds.includes(p.kind));
  if (!open(entry.x,entry.z)) return ['',...targets.map(p => p.id)];
  const step = .5, cols = 57, key = (x: number, z: number) => Math.round((z+11)/step)*cols+Math.round((x+14)/step);
  const seen = new Set([key(entry.x,entry.z)]), cells = [[entry.x,entry.z]];
  for (let i = 0; i < cells.length; i++) {
    const [x,z] = cells[i];
    for (const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]) {
      const nx = x+dx, nz = z+dz;
      if (open(nx,nz) && !seen.has(key(nx,nz))) { seen.add(key(nx,nz)); cells.push([nx,nz]); }
    }
  }
  return targets.filter(p => {
    const reach = p.kind !== 'enemy' ? 2.2 : fixedEncounter(p.id) ? 1.55 : .95;
    return !cells.some(([x,z]) => Math.hypot(x-p.x,z-p.z) < reach);
  }).map(p => p.id);
}
