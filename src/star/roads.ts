import { cases, clues } from './inquiry';
import { arcOf, reachId, section, stops, voyages, type Reach } from './voyages';
import type { MapDefinition, MapId, Site, Structure } from './maps';
import { runeName } from './runes';

export const districts: Record<Reach, MapDefinition> = {};
export const fronts = ['碎潮', '灰燼', '冰鳴', '烏墨', '暮月'];
export const patrol = ['泥甲', '燐蛾', '哨鴉', '追憶靈', '無面衛', '落木'];
export const sentries = ['引路人', '扭曲殘像', '未眠巨像', '司夜人', '斷弦獸', '守門者'];
export const shapes = ['sentinel', 'moth', 'raven', 'wisp', 'oath-echo', 'root'];
export function formation(n: number, hard: boolean) {
  const a = arcOf(n),
    i = (n + a * 2 + (hard ? 3 : 0)) % 6;
  return { name: fronts[a] + (hard ? sentries : patrol)[i], art: shapes[i], i };
}
const point = (id: string, name: string, x: number, z: number, art: string, to?: MapId): Site => ({
  id,
  name,
  x,
  z,
  art,
  layer: 0,
  ...(to ? { to } : {}),
});
const walkways = [
  [-6, 6, 0, 0],
  [6, -6, -6, 6],
  [0, -6, 6, -6],
  [-6, 0, 6, 6],
  [6, 6, -6, 0],
  [0, 0, -6, -6],
];
export function channel(n: number, x: number, z: number, extended = false) {
  const [south, north, west, east] = walkways[n % 6],
    offset = arcOf(n);
  const plank = (p: number, gap: number) => Math.abs(p - gap) <= 1 || (extended && Math.abs(p) <= 1);
  // A central street stays open perpendicular to the canals. The outer crossings change by district.
  if (n % 3 !== 1 && Math.abs(z) === 3)
    return !plank(x, z > 0 ? south : north) && !(n % 3 === 2 && Math.abs(x) > 8);
  if (n % 3 !== 0 && Math.abs(x) === 3)
    return !plank(z, x > 0 ? east : west) && !(n % 3 === 2 && Math.abs(z) > 8);
  return (
    offset > 0 &&
    Math.abs(z) === 9 &&
    Math.abs(x) > 0 &&
    Math.abs(x) < 9 &&
    Math.abs(x + 6 - offset * 2) > 1 &&
    !extended
  );
}
export const bridges = stops.map((_, n) => 'middle' + n);
const plans = [
  [0, 1, 5, 4, 2, 3],
  [1, 3, 4, 0, 5, 2],
  [4, 0, 3, 2, 1, 5],
  [5, 4, 2, 3, 0, 1],
  [2, 5, 1, 4, 3, 0],
  [3, 2, 0, 1, 5, 4],
];
for (const [n, [name, artifact]] of stops.entries()) {
  const v = section(n),
    i = n % 6,
    a = arcOf(n),
    id = reachId(n);
  const back = i ? reachId(n - 1) : v.hub;
  const sign = a % 2 ? -1 : 1;
  const anchors = [
    [-7, 6],
    [-7, 0],
    [7, 0],
    [7, -6],
    [-7, -6],
    [7, 6],
  ];
  const sites: Site[] = [
    point('backWay' + n, i ? stops[n - 1][0] : '返回起點', 0, 11, 'gate', back),
    point('hearth' + n, '旅途星燈', 2, 7, 'lamp'),
    point('see' + n, artifact, -1, 7, 'note'),
    point('tell' + n, v.speaker + '的回音', 1, -7, 'note'),
  ];
  if (i < 5) sites.push(point('ahead' + n, stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)));
  else sites.push(point('depart' + n, '返航燈', 0, -11, 'gate'));
  const loc = (key: string, label: string, slot: number, art: string) => {
    const [x, z] = anchors[plans[(i + a) % 6][slot]];
    sites.push(point(key + n, label, x * sign, z, art));
  };
  loc('first', runeName(n, 0), 0, 'gong');
  loc('middle', runeName(n, 1) + ' · 架橋', 1, 'wheel');
  loc('last', runeName(n, 2), 2, 'gong');
  for (const hard of [false, true]) {
    const foe = formation(n, hard);
    loc(hard ? 'stand' : 'raid', foe.name, hard ? 4 : 3, foe.art);
  }
  loc('stash', '補給匣', 5, 'box');
  if (cases[n]) {
    const q = cases[n];
    for (const [j, k] of clues.entries()) {
      const [x, z] = [
        [-9, 7],
        [10, -6],
        [-9, -2],
      ][j];
      sites.push(point(k + n, q.clues[j][0], x * sign, z, 'note'));
    }
    sites.push(point('deduce' + n, q.name, 0, 0, 'gong'));
  }
  // Structures are set on blocks between streets. Keep the six landing squares free.
  const solids: Structure[] = [];
  const styles: Structure[4][][] = [
    ['house', 'tower', 'rock'],
    ['tower', 'house', 'table'],
    ['tree', 'rock', 'house'],
    ['shelf', 'table', 'tower'],
    ['tower', 'rock', 'tree'],
  ];
  for (const [j, [x, z]] of [
    [-10, -5],
    [10, 4],
    [-5, 8],
    [5, -8],
    [-5, -5],
    [5, 5],
    [-5, 1],
    [5, -1],
    [-10, 1],
    [10, -1],
  ].entries()) {
    if ((j + i) % 4 === 0) continue;
    const kind = styles[a][(i + j) % 3];
    solids.push([x * sign, z, j < 2 ? 3 : 2, j < 2 ? 3 : 1, kind]);
  }
  districts[id] = {
    name,
    sub: v.name + ' · ' + (i + 1) + ' / 6',
    region: v.region,
    w: 12,
    d: 11,
    inside: false,
    entry: { x: 0, z: 10, layer: 0 },
    solids,
    sites,
  };
}
export function addRoads(maps: Record<MapId, MapDefinition>) {
  for (const [a, v] of voyages.entries()) {
    const [x, z] = v.entrance;
    maps[v.hub].sites.push(point('embark' + a, stops[a * 6][0], x, z, 'gate', reachId(a * 6)));
  }
}
