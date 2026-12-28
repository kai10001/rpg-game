import { cost, validMastery } from './mastery';
import { validRune } from './runes';
import { streetIndex, relocateFurnishedPosition, ids, maps, open, pos, type WorldPosition, type MapId } from './maps';

import { isDevice, validBoard, type Boards } from './devices';

export const heroes = {
  lien: ['莉恩', '守燈人', 'lien'],
  loren: ['洛恩', '失憶騎士', 'loren'],
  sefi: ['瑟菲', '霧林獵手', 'sefi'],
  keel: ['凱爾', '流浪旅人', 'keel'],
  ido: ['伊朵', '調律師', 'ido'],
  frey: ['芙蕾', '禁書學者', 'frey'],
} as const;
export type HeroId = keyof typeof heroes;
export const slots = ['武器', '防具', '頭部', '飾品 A', '飾品 B'];
export const attributes = ['攻擊', '防禦', '生命', '魔力', '速度'];
export const items = ['月露藥', '星泉水', '復甦花'];
export const costs = [12, 14, 30];
type Piece = [
  name: string,
  slot: number,
  stat: number,
  add: number,
  price: number,
  rank: number,
  owner?: HeroId,
];
export const gear: Piece[] = [
  ['銅燈', 0, 0, 2, 0, 0, 'lien'],
  ['刻名古劍', 0, 0, 2, 0, 0, 'loren'],
  ['旅人斗篷', 1, 1, 3, 25, 0],
  ['厚棉帽', 2, 2, 14, 24, 0],
  ['風鈴墜', 3, 4, 2, 24, 0],
  ['琉璃提燈', 0, 0, 6, 60, 1, 'lien'],
  ['灰港長劍', 0, 0, 6, 60, 1, 'loren'],
  ['獵人外衣', 1, 1, 5, 48, 1],
  ['苔紋指環', 3, 3, 8, 36, 1],
  ['守夜人的帽子', 2, 1, 4, 0, 1],
  ['月露護符', 3, 2, 32, 0, 2],
  ['渡鴉羽飾', 3, 4, 5, 0, 2],
  ['守林人鎖甲', 1, 1, 9, 0, 2],
  ['鏡湖耳環', 3, 0, 5, 0, 2],
  ['星火之冠', 2, 3, 18, 0, 3],
  ['母親的手套', 3, 1, 3, 0, 1],
  ['柳木短弓', 0, 0, 4, 0, 1, 'sefi'],
  ['拆信刀', 0, 0, 4, 0, 1, 'keel'],
  ['青銅音叉', 0, 0, 5, 0, 1, 'ido'],
  ['白頁手札', 0, 0, 5, 0, 1, 'frey'],
  ['歸巢弓', 0, 0, 12, 0, 2, 'sefi'],
  ['銀翼短刃', 0, 0, 12, 0, 2, 'keel'],
  ['雙聲音叉', 0, 0, 13, 0, 2, 'ido'],
  ['母親的食譜', 0, 0, 13, 0, 2, 'frey'],
  ['潮汐斗篷', 1, 1, 11, 0, 2],
  ['列車長的懷錶', 3, 4, 6, 0, 2],
  ['迴音耳墜', 3, 3, 24, 0, 2],
  ['墨羽冠', 2, 2, 55, 0, 2],
  ['晨曦提燈', 0, 0, 15, 140, 3, 'lien'],
  ['故鄉之劍', 0, 0, 15, 140, 3, 'loren'],
  ['留星石', 3, 0, 9, 0, 3],
  ['第十三盞燈', 3, 2, 100, 0, 3],
];
export const ranks = ['一般', '精良', '稀有', '傳說'];
export type Element = '斬擊' | '突刺' | '火焰' | '冰霜' | '雷電' | '星光';
export type Condition = '燃燒' | '凍結' | '感電' | '沉默' | '虛弱' | '碎甲' | '護衛';
export type Move = {
  name: string;
  mp: number;
  power: number;
  element?: Element;
  status?: Condition;
  effect?: 'heal' | 'cover' | 'delay' | 'haste' | 'all';
};
export const moves: Record<HeroId, Move[]> = {
  lien: [
    { name: '引火', mp: 3, power: 1.15, element: '火焰', status: '燃燒' },
    { name: '掌心微光', mp: 4, power: 0, effect: 'heal' },
    { name: '碎星雨', mp: 7, power: 1.2, element: '星光', effect: 'all' },
    { name: '霜花', mp: 6, power: 1.25, element: '冰霜', status: '凍結' },
    { name: '流電', mp: 5, power: 1.45, element: '雷電', status: '感電' },
    { name: '焚夜', mp: 8, power: 1.4, element: '火焰', effect: 'all' },
  ],
  loren: [
    { name: '破甲斬', mp: 3, power: 1.2, element: '斬擊', status: '碎甲' },
    { name: '替身護衛', mp: 2, power: 0, effect: 'cover' },
    { name: '碎岩重擊', mp: 5, power: 1.75, element: '斬擊', effect: 'delay' },
    { name: '急行號令', mp: 3, power: 0, effect: 'haste' },
    { name: '封聲刺', mp: 5, power: 1.4, element: '突刺', status: '沉默' },
    { name: '弧月', mp: 7, power: 1.4, element: '斬擊', effect: 'all' },
  ],
  sefi: [
    { name: '穿林箭', mp: 3, power: 1.25, element: '突刺', effect: 'delay' },
    { name: '絆足索', mp: 4, power: 1.1, element: '突刺', status: '虛弱' },
    { name: '霜翎', mp: 6, power: 1.25, element: '冰霜', status: '凍結' },
    { name: '逐風箭雨', mp: 8, power: 1.2, element: '突刺', effect: 'all' },
    { name: '獵戶星', mp: 8, power: 2, element: '星光' },
    { name: '燎原', mp: 10, power: 1.24, element: '火焰', effect: 'all', status: '燃燒' },
  ],
  keel: [
    { name: '奪影', mp: 3, power: 1.25, element: '斬擊', status: '沉默' },
    { name: '偷天換日', mp: 4, power: 0, effect: 'haste' },
    { name: '拆封', mp: 4, power: 1.3, element: '突刺', status: '碎甲' },
    { name: '驟雨', mp: 7, power: 1.35, element: '斬擊', effect: 'all' },
    { name: '夜行列車', mp: 8, power: 2, element: '突刺', effect: 'delay' },
    { name: '閃電手', mp: 9, power: 1.2, element: '雷電', effect: 'all', status: '感電' },
  ],
  ido: [
    { name: '迴音', mp: 3, power: 1.3, element: '雷電', status: '感電' },
    { name: '搖籃曲', mp: 4, power: 0, effect: 'heal' },
    { name: '休止符', mp: 5, power: 1.3, element: '星光', status: '沉默' },
    { name: '行板', mp: 5, power: 0, effect: 'haste' },
    { name: '風雷合奏', mp: 9, power: 1.4, element: '雷電', effect: 'all' },
    { name: '安魂歌', mp: 10, power: 1.25, element: '星光', effect: 'all', status: '虛弱' },
  ],
  frey: [
    { name: '冬至', mp: 5, power: 1.3, element: '冰霜', status: '凍結' },
    { name: '書頁風暴', mp: 6, power: 1.18, element: '斬擊', effect: 'all' },
    { name: '燒盡', mp: 5, power: 1.45, element: '火焰', status: '燃燒' },
    { name: '刪節號', mp: 5, power: 1.25, element: '冰霜', status: '碎甲' },
    { name: '白夜', mp: 10, power: 1.55, element: '冰霜', effect: 'all' },
    { name: '最後一頁', mp: 12, power: 2.35, element: '星光' },
  ],
};
export type Member = {
  id: HeroId;
  hp: number;
  mp: number;
  equipment: number[];
  learned: number[];
  mastery?: { side: number; rank: number };
};
export type Settings = {
  music: number;
  fx: number;
  ambient: number;
  low: boolean;
  still: boolean;
  safe: boolean;
  large: boolean;
};
export type Journey = {
  trail?: number;
  arch?: number;
  ending?: number;
  hints: number;
  losses: number;
};
export interface GameStateV3 {
  version: 3;
  location: WorldPosition;
  checkpoint: WorldPosition;
  visited: MapId[];
  flags: string[];
  roster: Member[];
  active: HeroId[];
  xp: number;
  gold: number;
  bag: number[];
  inventory: number[];
  dials: number[];
  settings: Settings;
  seconds: number;
  journey?: Journey;
  boards?: Boards;
  runes?: Record<string, number[]>;
  splitTimes?: Record<string, number>;
}
export type State = GameStateV3;
export const level = (s: State) => Math.min(40, 1 + Math.floor(s.xp / 60));
export const points = (s: State, h: Member) =>
  level(s) +
  Number(s.flags.includes('bell')) +
  Number(s.flags.includes('guardian')) -
  h.learned.length +
  2 -
  cost(h.mastery?.rank ?? 0);
export function stats(s: State, h: Member) {
  const n = level(s),
    mage = ['lien', 'frey', 'ido'].includes(h.id);
  const values = [
    (mage ? 16 : 19) + n * 3,
    (mage ? 5 : 8) + n * 2,
    (mage ? 86 : 118) + n * 13,
    (mage ? 29 : 18) + n * 4,
    mage ? 12 : 10,
  ];
  const roles: Record<HeroId, number[]> = {
    lien: [0, 0, 0, 0, 0],
    loren: [0, 0, 0, 0, 0],
    sefi: [1, -2, -18, 5, 5],
    keel: [-1, -1, -12, 8, 7],
    ido: [0, 1, 12, 4, 2],
    frey: [4, 0, -3, 10, -3],
  };
  roles[h.id].forEach((v, i) => (values[i] += v));
  for (const index of h.equipment) if (index !== -1) values[gear[index][2]] += gear[index][3];
  const [atk, def, hp, mp, speed] = values;
  return { atk, def, hp, mp, speed };
}
export const member = (id: HeroId): Member => ({
  id,
  hp: 1,
  mp: 0,
  equipment: [id === 'lien' ? 0 : id === 'loren' ? 1 : -1, -1, -1, -1, -1],
  learned: moves[id].length > 1 ? [0, 1] : [0],
});
const startingGear: Partial<Record<HeroId, number>> = { sefi: 16, keel: 17, ido: 18, frey: 19 };
export const livingLeader = (s: State) => {
  const i = s.active.findIndex((id) => s.roster.find((h) => h.id === id)?.hp);
  if (i > 0) [s.active[0], s.active[i]] = [s.active[i], s.active[0]];
};
export function recruit(s: State, id: HeroId) {
  const gearId = startingGear[id];
  if (gearId === undefined || s.roster.some((h) => h.id === id)) return false;
  const h = member(id);
  s.roster.push(h);
  if (s.active.length < 4) s.active.push(id);
  if (!s.inventory.includes(gearId)) s.inventory.push(gearId);
  equip(s, h, 0, gearId);
  const m = stats(s, h);
  h.hp = m.hp;
  h.mp = m.mp;
  return true;
}
export function swapIn(s: State, reserve: HeroId, position: number) {
  if (!s.active[position] || s.active.includes(reserve) || !s.roster.find((h) => h.id === reserve)?.hp)
    return false;
  s.active[position] = reserve;
  livingLeader(s);
  return true;
}
export function restore(s: State) {
  for (const h of s.roster) {
    const max = stats(s, h);
    h.hp = max.hp;
    h.mp = max.mp;
  }
}
export function fresh(): State {
  const location = pos('square');
  const s: State = {
    version: 3,
    location,
    checkpoint: { ...location },
    visited: ['square'],
    flags: [],
    roster: [member('lien'), member('loren')],
    active: ['lien', 'loren'],
    xp: 0,
    gold: 65,
    bag: [4, 2, 1],
    inventory: [],
    dials: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    seconds: 0,
    journey: { hints: 0, losses: 0 },
    settings: { music: 42, fx: 55, ambient: 33, low: false, still: false, safe: true, large: false },
  };
  restore(s);
  return s;
}
export function milestone(s: State, id: 'trail' | 'arch' | 'ending') {
  if (s.journey && s.journey.ending === undefined) s.journey[id] ??= s.seconds;
}
export const equipped = (s: State, id: number) => s.roster.some((h) => h.equipment.includes(id));
export function equip(s: State, h: Member, slot: number, id: number) {
  const p = gear[id];
  if (
    !s.roster.includes(h) ||
    !slots[slot] ||
    (id !== -1 &&
      (!p ||
        ![0, 1, ...s.inventory].includes(id) ||
        equipped(s, id) ||
        p[1] !== Math.min(slot, 3) ||
        (p[6] && p[6] !== h.id)))
  )
    return false;
  h.equipment[slot] = id;
  const cap = stats(s, h);
  h.hp = Math.min(cap.hp, h.hp);
  h.mp = Math.min(cap.mp, h.mp);
  return true;
}
export function drink(s: State, h: Member, i: number) {
  if (!s.bag[i] || !items[i] || (i === 2) !== (h.hp === 0)) return false;
  const max = stats(s, h);
  if (i === 1 ? h.mp === max.mp : h.hp === max.hp) return false;
  if (i === 1) h.mp = Math.min(max.mp, h.mp + 18);
  else h.hp = Math.min(max.hp, h.hp + (i === 2 ? Math.ceil(max.hp * 0.45) : 65));
  s.bag[i]--;
  return true;
}
export function reward(s: State, flag: string, xp = 0, gold = 0, piece = -1) {
  if (s.flags.includes(flag)) return false;
  s.flags.push(flag);
  s.xp += xp;
  s.gold += gold;
  if (piece >= 0 && !s.inventory.includes(piece)) s.inventory.push(piece);
  return true;
}
export function valid(s: State) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
  const unique = (a: unknown[]) => Array.isArray(a) && new Set(a).size === a.length;
  if (
    !s ||
    s.version !== 3 ||
    (s.runes !== undefined &&
      (!s.runes ||
        typeof s.runes !== 'object' ||
        Array.isArray(s.runes) ||
        !Object.entries(s.runes).every(([id, v]) => validRune(id, v)))) ||
    (s.splitTimes !== undefined &&
      (!s.splitTimes ||
        typeof s.splitTimes !== 'object' ||
        Array.isArray(s.splitTimes) ||
        !Object.entries(s.splitTimes).every(([n, t]) => nat(+n) && +n < 30 && nat(t) && t <= s.seconds))) ||
    (s.boards !== undefined &&
      (!s.boards ||
        typeof s.boards !== 'object' ||
        Array.isArray(s.boards) ||
        !Object.entries(s.boards).every(([id, v]) => isDevice(id) && validBoard(id, v)))) ||
    ![s.gold, s.xp, s.seconds].every(nat) ||
    (s.journey !== undefined &&
      (!s.journey ||
        !nat(s.journey.hints) ||
        !nat(s.journey.losses) ||
        [s.journey.trail, s.journey.arch, s.journey.ending].some(
          (t) => t !== undefined && (!nat(t) || t > s.seconds),
        ))) ||
    !unique(s.flags) ||
    !s.flags.every((f) => typeof f === 'string' && f.length < 64) ||
    !unique(s.visited) ||
    !s.visited.every((id) => ids.includes(id)) ||
    ![s.location, s.checkpoint].every(
      (p) => p && s.visited.includes(p.map) && [0, 1].includes(p.layer) && open(p.map, p, s.flags),
    ) ||
    !Array.isArray(s.bag) ||
    s.bag.length !== 3 ||
    !s.bag.every(nat) ||
    !unique(s.inventory) ||
    !s.inventory.every((i) => nat(i) && i >= 2 && gear[i]) ||
    !Array.isArray(s.dials) ||
    s.dials.length !== 9 ||
    !s.dials.every((v, i) => nat(v) && v < (i < 3 ? 3 : i < 6 ? 2 : 4)) ||
    !s.settings ||
    !Object.entries(fresh().settings).every(([k, v]) => {
      const x = s.settings[k as keyof Settings];
      return typeof v === 'boolean' ? typeof x === 'boolean' : typeof x === 'number' && nat(x) && x <= 100;
    })
  )
    return false;
  if (
    !Array.isArray(s.roster) ||
    s.roster.length < 2 ||
    s.roster.length > 6 ||
    !unique(s.active) ||
    s.active.length !== Math.min(4, s.roster.length)
  )
    return false;
  const owned = new Set([...s.inventory, 0, 1]);
  const roster = new Set<HeroId>();
  for (const h of s.roster) {
    if (
      !h ||
      !Object.hasOwn(heroes, h.id) ||
      roster.has(h.id) ||
      !Array.isArray(h.equipment) ||
      h.equipment.length !== 5 ||
      !unique(h.learned) ||
      !h.learned.every((i) => nat(i) && moves[h.id][i]) ||
      !validMastery(h.mastery) ||
      points(s, h) < 0
    )
      return false;
    roster.add(h.id);
    for (const [slot, index] of h.equipment.entries()) {
      if (index === -1) continue;
      const g = gear[index];
      if (!owned.delete(index) || g[1] !== Math.min(3, slot) || (g[6] && g[6] !== h.id)) return false;
    }
    const m = stats(s, h);
    if (!nat(h.hp) || !nat(h.mp) || h.hp > m.hp || h.mp > m.mp) return false;
  }
  return (
    roster.has('lien') &&
    roster.has('loren') &&
    s.active.every((id) => roster.has(id)) &&
    s.roster.some((h) => s.active.includes(h.id) && h.hp > 0)
  );
}
export const saveSlots = ['auto', '1', '2', '3'];
export const saveKey = (slot: string) => 'starlight:v3:' + slot;
export function read(slot: string): State | null | 'damaged' | 'blocked' {
  try {
    const raw = localStorage.getItem(saveKey(slot));
    if (raw === null) return null;
    try {
      const state = JSON.parse(raw);
      for (const p of [state.location, state.checkpoint])
        if (p && ids.includes(p.map))
          relocateFurnishedPosition(p, maps[p.map].sites, false, streetIndex(p.map) >= 0 || p.map === 'glen' || p.map === 'arch' || p.map === 'quay' || p.map === 'locks' || p.map === 'station' || p.map === 'train' || p.map === 'ridge' || p.map === 'pipes' || p.map === 'stacks' || p.map === 'vault' || p.map === 'dial' || p.map === 'spire' ? state.flags : []);
      return valid(state) ? state : 'damaged';
    } catch {
      return 'damaged';
    }
  } catch {
    return 'blocked';
  }
}
export function write(s: State, slot = 'auto') {
  try {
    if (!saveSlots.includes(slot) || !valid(s)) return false;
    localStorage.setItem(saveKey(slot), JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
export const titleOf = (s: State) =>
  maps[s.location.map].name + '　Lv.' + level(s) + '　' + Math.floor(s.seconds / 60) + ' 分';
