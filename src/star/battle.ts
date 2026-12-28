import {
  heroes,
  stats,
  moves,
  items,
  drink,
  type State,
  type Condition,
  type Element,
  type Move,
} from './state';
import { rankOf } from './mastery';
import { entryFor, decision } from './voyages';
import { affinity, ranks, groups, tactics, planFor } from './formations';
import { bosses, chapterBattles } from './campaign';
import { harmony } from './links';
import type { HeroId } from './state';
const basic: Record<HeroId, Element> = {
  lien: '星光',
  loren: '斬擊',
  sefi: '突刺',
  keel: '斬擊',
  ido: '雷電',
  frey: '冰霜',
};
export type Monster = [
  name: string,
  hp: number,
  atk: number,
  speed: number,
  shield: number,
  weak: Element[],
  art?: string,
];
export const foes: Record<string, Monster> = {
  ...ranks,
  brine: ['鳴沙甲', 152, 34, 9, 3, ['突刺', '冰霜']],
  drifter: ['擺渡幽光', 180, 31, 10, 3, ['星光', '突刺'], 'wisp'],
  mud: ['淤泥之靈', 260, 42, 9, 3, ['火焰', '斬擊']],
  warden: ['沉星守衛', 1050, 54, 8, 4, ['突刺', '火焰']],
  soot: ['煤煙蛾', 205, 39, 14, 3, ['星光', '雷電'], 'moth'],
  porter: ['查票員', 335, 46, 11, 4, ['突刺', '斬擊'], 'sentinel'],
  railkeeper: ['巡軌人', 1480, 64, 10, 4, ['火焰', '斬擊']],
  signal: ['號誌燈', 138, 33, 6, 2, ['冰霜', '突刺']],
  crow: ['逐風鴉', 255, 49, 15, 3, ['突刺', '雷電'], 'raven'],
  beast: ['霜背獸', 540, 59, 10, 4, ['火焰', '星光'], 'frostback'],
  gale: ['迴音鳴鷲', 2090, 72, 16, 4, ['雷電', '突刺'], 'echo-rook'],
  blot: ['洇墨怪', 350, 52, 10, 3, ['雷電', '冰霜'], 'wisp'],
  bookMoth: ['蠹紙蛾', 352, 51, 13, 3, ['火焰', '斬擊'], 'moth'],
  inkblot: ['洇墨怪', 435, 52, 10, 3, ['雷電', '冰霜'], 'inkblot'],
  pagekeeper: ['白頁典守', 2520, 82, 12, 5, ['冰霜', '火焰']],
  starCrow: ['銜星鴉', 470, 63, 16, 3, ['突刺', '雷電'], 'raven'],
  ghost: ['誓約殘影', 1020, 71, 14, 4, ['星光', '斬擊'], 'oath-echo'],
  oilSlime: ['噬油泥', 490, 66, 10, 3, ['冰霜', '火焰'], 'mud'],
  eclipse: ['無光守鐘人', 3530, 93, 13, 5, ['斬擊', '突刺']],
  slime: ['露珠軟泥', 78, 18, 6, 2, ['火焰']],
  moth: ['月塵蛾', 65, 16, 14, 2, ['斬擊', '雷電']],
  raven: ['霧羽鴉', 104, 23, 13, 3, ['突刺', '星光']],
  wisp: ['溪谷幽光', 102, 24, 9, 3, ['斬擊', '冰霜']],
  root: ['迷途樹靈', 134, 26, 7, 3, ['火焰', '雷電']],
  sentinel: ['青苔衛兵', 115, 23, 6, 3, ['斬擊', '火焰']],
  giant: ['無眠的巡林者', 385, 32, 8, 4, ['火焰', '星光'], 'sentinel'],
  guardian: ['古橋守木', 640, 31, 7, 4, ['火焰', '斬擊'], 'guardian'],
  vine: ['守木根鬚', 70, 17, 5, 2, ['斬擊', '火焰'], 'root'],
};
export const encounters: Record<string, string[]> = {
  ...groups,
  shells: ['brine', 'brine'],
  ferry: ['drifter', 'drifter'],
  silt: ['mud', 'brine'],
  warden: ['warden'],
  smoke: ['soot', 'soot', 'drifter'],
  stowaway: ['soot', 'soot'],
  porter: ['porter', 'soot'],
  railkeeper: ['railkeeper', 'signal', 'signal'],
  windPack: ['crow', 'crow', 'soot'],
  frost: ['beast', 'crow'],
  cliffFlock: ['crow', 'crow'],
  gale: ['gale'],
  bookMoths: ['bookMoth', 'bookMoth'],
  spill: ['inkblot', 'inkblot'],
  pagekeeper: ['pagekeeper'],
  starCrows: ['starCrow', 'starCrow'],
  remnant: ['ghost', 'blot'],
  oilSlimes: ['oilSlime', 'oilSlime'],
  eclipse: ['eclipse'],
  lesson: ['slime'],
  nest: ['moth', 'slime'],
  raven: ['raven', 'moth'],
  echo: ['wisp', 'sentinel'],
  root: ['root', 'raven'],
  giant: ['giant'],
  guardian: ['guardian'],
};
export const required = (id: string) => id === 'guardian' || id === 'lesson' || chapterBattles.includes(id);
export function spoils(id: string) {
  if (entryFor(id)) return { xp: 15, gold: 25, piece: -1 };
  const pieces: Record<string, number> = {
    guardian: 14,
    raven: 11,
    giant: 12,
    warden: 24,
    railkeeper: 25,
    gale: 26,
    pagekeeper: 27,
    eclipse: 31,
  };
  if (bosses.includes(id)) return { xp: 90, gold: 95, piece: pieces[id] };
  return { xp: required(id) ? 60 : 26, gold: required(id) ? 65 : 35, piece: pieces[id] ?? -1 };
}
export const echoes = (s: State) => [
  s.flags.includes('boat') ? '歸舟' : '叩窗',
  ...(s.flags.includes('lunch') ? ['分食'] : []),
  ...(s.flags.includes('stay') ? ['等候'] : s.flags.includes('rush') ? ['直達'] : []),
];
export const effects: Record<string, string> = {
  等候: '復甦所有倒下的隊員，回復 40% 生命',
  直達: '全敵護盾 −2',
  歸舟: '全隊回復 35% 生命',
  叩窗: '全敵護盾 −1',
  分食: '全隊魔力 +10，共鳴 +30',
};
type Fighter = {
  id: string;
  name: string;
  art: string;
  kind: string;
  hp: number;
  max: number;
  atk: number;
  def: number;
  speed: number;
  weak: Element[];
  shield: number;
  cap: number;
  broken: boolean;
  charge: number;
  status: Partial<Record<Condition, number>>;
  guard: boolean;
  spent: boolean;
  energy: number;
};
export type Battle = {
  id: string;
  state: State;
  team: Fighter[];
  enemies: Fighter[];
  queue: string[];
  round: number;
  phase: number;
  meter: number;
  cover: string;
  used: boolean;
  rewardedBreak?: boolean;
  result: 'win' | 'loss' | 'escape' | '';
  log: string[];
};
export type Command = {
  kind: 'attack' | 'skill' | 'item' | 'guard' | 'echo' | 'duo' | 'escape' | 'enemy';
  index?: number;
  target?: string;
  boost?: number;
};
export type Hit = {
  from: string;
  partner?: string;
  to: string;
  amount: number;
  effect: string;
  broken?: boolean;
};
const base = { guard: false, energy: 1, spent: false, broken: false, charge: 0 };
function monster(kind: string, i: number): Fighter {
  const [name, hp, atk, speed, cap, weak, art] = foes[kind];
  return {
    ...base,
    kind,
    id: 'e' + i,
    name:
      kind === 'signal'
        ? i === 1
          ? '左側號誌'
          : '右側號誌'
        : kind === 'vine'
          ? i === 1
            ? '左側根鬚'
            : '右側根鬚'
          : name,
    hp,
    max: hp,
    atk,
    speed,
    cap,
    shield: cap,
    weak,
    art: art ?? kind,
    def: 5,
    status: {},
  };
}
export const fighters = (b: Battle) => [...b.team, ...b.enemies];
export const actor = (b: Battle) => fighters(b).find((h) => h.id === b.queue[0])!;
export const order = (b: Battle) =>
  fighters(b)
    .filter((h) => h.hp > 0)
    .sort((a, c) => c.speed - a.speed)
    .map((h) => h.id);
export function fight(state: State, id: string): Battle {
  const team = state.active.map((key) => {
    const h = state.roster.find((a) => a.id === key)!;
    const values = stats(state, h);
    return {
      ...base,
      ...values,
      id: key,
      kind: 'hero',
      art: heroes[key][2],
      name: heroes[key][0],
      max: values.hp,
      hp: h.hp,
      cap: 0,
      shield: 0,
      weak: [],
      status: {},
    };
  });
  const b: Battle = {
    id,
    state: structuredClone(state),
    team,
    enemies: encounters[id].map(monster),
    queue: [],
    round: 1,
    phase: 1,
    meter: 0,
    cover: '',
    used: false,
    result: '',
    log: [],
  };
  const vows = (a: number, i: number) => state.flags.includes(decision(a, i));
  if (vows(0, 0)) b.meter += 15;
  if (vows(0, 1))
    for (const h of b.state.roster)
      if (state.active.includes(h.id) && h.hp) h.mp = Math.min(stats(state, h).mp, h.mp + 6);
  if (vows(2, 0)) for (const h of team) h.energy++;
  if (vows(4, 0)) for (const t of b.enemies) t.shield = Math.max(1, t.shield - 1);
  if (vows(4, 1)) b.meter += 35;
  const extra = state.flags.filter((f) => /^tell(5|11|17|23|29)$/.test(f)).length;
  if (extra && chapterBattles.includes(id) && !entryFor(id))
    for (const f of b.enemies) {
      f.hp = f.max = Math.round(f.max * (1 + extra * 0.24));
      f.atk += extra * 13;
    }
  b.queue = order(b);
  return b;
}
const nextRound = (b: Battle, f: Fighter) => b.round + Number(!b.queue.includes(f.id));
export function intent(b: Battle, f: Fighter) {
  const round = nextRound(b, f);
  if (f.broken) return '破盾';
  if (f.status.凍結) return '凍結';
  if (f.charge) return f.status.沉默 ? '沉默' : '橫掃';
  const field = planFor(b.id, b.phase);
  if (f === b.enemies[0]) {
    if (field === 5 && round % 2 === 0) return '蓄力';
    if (field === 4 && round % 2 === 0) return f.status.沉默 ? '沉默' : '回春';
    if (field === 1 && round % 2 === 0) return '汲取';
  }
  if (bosses.includes(f.kind) && (b.phase === 3 || round % (b.phase === 2 ? 2 : 3) === 0)) return '蓄力';
  if (f.kind === 'guardian' && (b.phase === 3 || round % 2 === 0)) return '蓄力';
  return round % 3 === 0 ? '重擊' : '普攻';
}
const targetOf = (b: Battle, f: Fighter) => {
  const live = b.team.filter((t) => t.hp > 0);
  const round = nextRound(b, f);
  return live.find((t) => t.id === b.cover) ?? live[(round + Number(f.id.slice(1))) % live.length];
};
export function warning(b: Battle, f: Fighter) {
  const next = intent(b, f);
  switch (next) {
    case '破盾':
    case '凍結':
      return next + ' · 跳過行動';
    case '沉默':
      return '沉默 · 施法中斷';
    case '回春':
      return '回春 · 敵方全體 +12%';
    case '蓄力':
      return f.kind === 'eclipse' && b.phase===3 ? '連續蓄力 · 保留星能破盾' : '準備蓄力';
    case '橫掃':
      if (f.kind === 'eclipse') return '全隊橫掃 · 破盾打斷或防禦';
      return f.kind === 'gale'
        ? '橫掃 · 防禦可保住魔力'
        : f.kind === 'pagekeeper'
          ? '橫掃 · 每人未防禦扣 12 共鳴'
          : '蓄力 · 即將橫掃全隊';
    default:
      return next + ' → ' + targetOf(b, f)?.name;
  }
}
export function act(input: Battle, c: Command) {
  const b = structuredClone(input),
    hits: Hit[] = [];
  const fail = (error: string) => ({ battle: input, hits: [] as Hit[], error });
  const a = actor(b);
  if (b.result || !a || (a.kind === 'hero') === (c.kind === 'enemy')) return fail('尚未輪到此角色');
  const hero = b.state.roster.find((h) => h.id === a.id);
  const living = () => b.team.filter((f) => f.hp > 0);
  const enemies = () => b.enemies.filter((f) => f.hp > 0);
  const f = enemies().find((h) => h.id === c.target) ?? enemies()[0];
  const ally = b.team.find((h) => h.id === c.target) ?? a;
  const unit = b.state.roster.find((h) => h.id === ally.id);
  const index = c.index ?? 0,
    boost = c.boost ?? 0;
  if (
    !Number.isInteger(boost) ||
    boost < 0 ||
    boost > Math.min(3, a.energy) ||
    (boost && !['attack', 'skill'].includes(c.kind))
  )
    return fail('星能不足');
  const field = planFor(b.id, b.phase),
    vow = (arc: number, side: number) => b.state.flags.includes(decision(arc, side));
  const log = (text: string) => b.log.push(text);
  const damage = (t: Fighter, d: number, effect: string) => {
    t.hp = Math.max(0, Math.min(t.max, t.hp - d));
    hits.push({ from: a.id, to: t.id, amount: d, effect });
  };
  const shield = (t: Fighter, n: number) => {
    if (t.broken || !t.hp) return;
    t.shield = Math.max(0, t.shield - n);
    if (!t.shield) {
      t.broken = true;
      if (vow(1, 0) && !b.rewardedBreak) {
        b.meter = Math.min(100, b.meter + 20);
        b.rewardedBreak = true;
      }
      t.charge = 0;
      hits.push({ from: a.id, to: t.id, amount: 0, effect: '破盾', broken: true });
      log(t.name + ' 破盾！攻勢中斷');
    }
  };
  const free = c.kind === 'echo';
  if (!hero) {
    if (a.status.燃燒) damage(a, 8, '燃燒');
    const next = intent(b, a);
    if (a.hp && next === '破盾') {
      a.broken = false;
      a.shield = a.cap;
      log(a.name + ' 踉蹌，略過行動');
    } else if (a.hp && next === '凍結') {
      log(a.name + ' 被凍結');
    } else if (a.hp) {
      if (next === '沉默') {
        a.charge = 0;
        log('沉默打斷施法');
      } else if (next === '回春') {
        for (const t of enemies())
          if (t.hp < t.max) damage(t, -Math.min(t.max - t.hp, Math.ceil(t.max * 0.12)), '治療');
        log(a.name + ' · 回春');
      } else if (next === '蓄力') {
        a.charge = 1;
        log(a.kind === 'guardian' ? '根鬚蓄力！破盾或斬斷根鬚來打斷' : a.name + '蓄力 · 破盾或沉默可中斷');
      } else {
        const target = targetOf(b, a);
        const sweep = next === '橫掃';
        for (const t of sweep ? living() : [target]) {
          const factor =
            (sweep ? 2 : next === '重擊' ? 1.45 : 1) *
            (a.status.虛弱 ? 0.65 : 1) *
            (t.guard ? (vow(2, 1) ? 0.22 : 0.4) : 1);
          const dealt = Math.max(2, Math.round((a.atk - t.def * 0.55) * factor));
          damage(t, dealt, sweep ? '橫掃' : '斬擊');
          if (next === '汲取' && !t.guard && a.hp < a.max)
            damage(a, -Math.min(a.max - a.hp, dealt * 2), '治療');
          if (t.guard) {
            const targetMember = b.state.roster.find((h) => h.id === t.id)!;
            b.meter = Math.min(100, b.meter + 5 * rankOf(targetMember, 'loren', 1));
          }
          if (sweep && !t.guard) {
            if (a.kind === 'gale') {
              const h = b.state.roster.find((u) => u.id === t.id)!;
              h.mp = Math.max(0, h.mp - 9);
            }
            if (a.kind === 'pagekeeper') b.meter = Math.max(0, b.meter - 12);
          }
          if (a.kind === 'raven' && !t.guard) t.status.虛弱 = 2;
        }
        if (a === b.enemies[0] && field === 3)
          a.weak = affinity[(affinity.findIndex((t) => t.join() === a.weak.join()) + 1) % 6];
        a.charge = 0;
        log(
          a.name +
            (sweep
              ? a.kind === 'gale'
                ? ' · 奪魔風暴'
                : a.kind === 'pagekeeper'
                  ? ' · 抹去共鳴'
                  : ' · 橫掃全隊'
              : ' → ' + target.name),
        );
      }
    }
  } else if (free) {
    const name = echoes(b.state)[index];
    if (!name || b.used) return fail('回聲已用');
    if (name === '歸舟' && living().every((t) => t.hp === t.max)) return fail('全隊生命已滿');
    if (name === '叩窗' && enemies().every((t) => t.broken)) return fail('敵人皆已破盾');
    if (name === '等候' && living().length === b.team.length) return fail('沒有倒下的隊員');
    if (name === '直達' && enemies().every((t) => t.broken)) return fail('敵人皆已破盾');
    if (name === '等候') for (const h of b.team) if (!h.hp) damage(h, -Math.ceil(h.max * 0.4), '治療');
    if (name === '直達') for (const t of enemies()) shield(t, 2);
    b.used = true;
    log('喚起回聲 · ' + name);
    if (name === '歸舟')
      for (const t of living())
        if (t.hp < t.max) damage(t, -Math.min(t.max - t.hp, Math.ceil(t.max * 0.35)), '治療');
    if (name === '叩窗') for (const t of enemies()) shield(t, 1);
    if (name === '分食') {
      for (const h of b.state.roster)
        if (living().some((t) => t.id === h.id)) h.mp = Math.min(stats(b.state, h).mp, h.mp + 10);
      b.meter = Math.min(100, b.meter + 30);
    }
  } else {
    a.guard = !!a.status.護衛;
    if (!a.guard && b.cover === a.id) b.cover = '';
    if (c.kind === 'escape') {
      if (required(b.id)) return fail('無法離開必要戰鬥');
      b.result = 'escape';
    } else if (c.kind === 'item') {
      if (!unit || !drink(b.state, unit, index)) return fail('無法對此人使用');
      if (index !== 1) damage(ally, ally.hp - unit.hp, '治療');
      log(items[index] + ' → ' + ally.name);
    } else if (c.kind === 'guard') {
      a.guard = true;
      const mp = vow(1, 1) ? 9 : 4;
      hero.mp = Math.min(stats(b.state, hero).mp, hero.mp + mp);
      log(a.name + ' 防禦 · MP +' + mp);
    } else {
      const duo = c.kind === 'duo';
      if (duo && (b.meter < 100 || living().length < 2)) return fail('需要滿共鳴及兩位同伴');
      const partner = duo ? living().find((t) => t !== a && (!c.target || c.target === t.id)) : undefined;
      const link = partner && harmony(a.id, partner.id);
      if (duo && !link) return fail('請選擇另一位可行動的隊員');
      const skill: Move =
        c.kind === 'skill'
          ? moves[hero.id][index]
          : link
            ? {
                name: link.name,
                power: link.power,
                mp: 0,
                element: link.element,
                effect: 'all',
                status: link.status,
              }
            : { name: '攻擊', power: 1, mp: 0, element: basic[hero.id] };
      if (!skill || (c.kind === 'skill' && !hero.learned.includes(index)) || hero.mp < skill.mp)
        return fail('尚未習得或魔力不足');
      hero.mp -= skill.mp;
      a.energy -= boost;
      if (boost) a.spent = true;
      log(a.name + (partner ? ' × ' + partner.name : '') + ' · ' + skill.name + (boost ? ' ★' + boost : ''));
      if (skill.effect === 'cover') {
        b.cover = a.id;
        a.guard = true;
        a.status.護衛 = 1 + boost;
      } else if (skill.effect === 'haste') {
        const other = living().find((t) => t !== a && (!c.target || t.id === c.target));
        if (!other) return fail('需要一名可行動的隊友');
        b.queue.splice(1, 0, other.id);
        log(other.name + ' 獲得額外行動');
        b.meter += 10 * boost + rankOf(hero, 'keel', 0) * 7;
      } else if (skill.effect === 'heal') {
        if (!unit || !ally.hp || ally.hp === ally.max) return fail('請選擇受傷的同伴');
        damage(
          ally,
          -Math.min(
            ally.max - ally.hp,
            45 + boost * 22 + (vow(3, 1) ? 32 : 0) + Math.ceil(ally.max * rankOf(hero, 'lien', 1) * 0.07),
          ),
          '治療',
        );
        const spread = rankOf(hero, 'ido', 1) * 12;
        if (spread)
          for (const h of living())
            if (h !== ally && h.hp < h.max) damage(h, -Math.min(h.max - h.hp, spread), '治療');
      } else
        for (const t of skill.effect === 'all' ? enemies() : [f]) {
          const chain = !!(
            (skill.status === '碎甲' && t.status.燃燒) ||
            (skill.effect === 'delay' && t.status.凍結) ||
            (skill.element === '星光' && t.status.感電)
          );
          const armor = t.status.碎甲 ? 0.5 : 1;
          let power =
            skill.power *
            (1 + boost * 0.52) *
            (t.broken ? 1.6 : 1) *
            (chain ? 1.45 : 1) *
            (a.status.虛弱 ? 0.72 : 1);
          if (chain && vow(3, 0)) power *= 1.3;
          const weak = t.weak.includes(skill.element!);
          if (weak) power *= 1 + 0.1 * rankOf(hero, 'sefi', 0);
          if (t.status.燃燒 && skill.element === '火焰') power *= 1 + 0.18 * rankOf(hero, 'lien', 0);
          if (t.status.碎甲) power *= 1 + 0.16 * rankOf(hero, 'loren', 0);
          if (t.status.沉默) power *= 1 + 0.18 * rankOf(hero, 'keel', 1);
          if (t.broken) power *= 1 + 0.2 * rankOf(hero, 'frey', 1);
          if (skill.element === '雷電') b.meter += rankOf(hero, 'ido', 0) * 3;
          if (t === b.enemies[0]) {
            if (field === 0 && enemies().length > 1) power *= 0.4;
            if (
              field === 2 &&
              !t.broken &&
              !t.weak.includes(skill.element!) &&
              !chain &&
              skill.effect !== 'all'
            ) {
              damage(a, Math.min(Math.ceil(a.max * 0.1), a.hp - 1), '鏡甲');
              log('鏡甲反擊 · 瞄準弱點');
            }
          }
          if (t.kind === 'railkeeper' && enemies().some((u) => u.kind === 'signal')) power *= 0.45;
          if (t.kind === 'guardian' && b.phase === 2 && enemies().some((u) => u.kind === 'vine'))
            power *= 0.6;
          damage(
            t,
            Math.max(1, Math.round((partner ? (a.atk + partner.atk) / 2 : a.atk) * power - t.def * armor)),
            skill.element!,
          );
          if (partner) hits.at(-1)!.partner = partner.id;
          if (link?.effect === 'shield') shield(t, 1);
          if (chain) {
            log('連攜爆發！');
            delete t.status.燃燒;
            delete t.status.凍結;
            delete t.status.感電;
          }
          if (skill.status) {
            // Repeated control spells cannot indefinitely cancel late bosses.
            if (bosses.includes(t.kind) && skill.status === '凍結' && !t.broken) log('首領抵抗凍結 · 先破盾');
            else t.status[skill.status] = skill.status === '凍結' ? 1 : 2;
          }
          if (skill.effect === 'delay' && b.queue.includes(t.id)) {
            b.queue.splice(b.queue.indexOf(t.id), 1);
            b.queue.push(t.id);
          }
          if (weak || chain) {
            const extra = weak
              ? (b.round === 1 ? rankOf(hero, 'sefi', 1) : 0) +
                (skill.element === '冰霜' ? rankOf(hero, 'frey', 0) : 0)
              : 0;
            shield(t, 1 + Number(chain) + Number(boost >= 2) + extra);
          }
        }
      if (link?.effect === 'mend') {
        for (const t of living())
          if (t.hp < t.max) damage(t, -Math.min(t.max - t.hp, Math.ceil(t.max * 0.2)), '治療');
      } else if (link?.effect === 'restore') {
        for (const h of b.state.roster)
          if (living().some((t) => t.id === h.id)) h.mp = Math.min(stats(b.state, h).mp, h.mp + 12);
      }
    }
    b.meter = c.kind === 'duo' ? 0 : Math.min(100, b.meter + 16);
  }
  const boss = b.enemies[0];
  if (b.id.startsWith('stand') && boss.hp && boss.hp <= boss.max / 2 && b.phase === 1) {
    b.phase = 2;
    boss.charge = 0;
    boss.weak = affinity[(Number(b.id.slice(5)) + 2) % 6];
    log('轉陣 · ' + tactics[planFor(b.id, 2)]);
  }
  if (bosses.includes(boss.kind) && boss.hp) {
    if (b.phase === 1 && boss.hp <= boss.max * 0.5) {
      b.phase = 2;
      boss.weak = (
        {
          warden: ['星光', '斬擊'],
          railkeeper: ['雷電', '突刺'],
          gale: ['冰霜', '斬擊'],
          pagekeeper: ['突刺', '星光'],
          eclipse: ['火焰', '冰霜', '雷電'],
        } as Record<string, Element[]>
      )[boss.kind];
      if (boss.kind === 'eclipse') boss.art = 'eclipse-after';
      boss.charge = 0;
      log(boss.name + ' · 弱點轉換，蓄力加快');
    }
    if (boss.kind === 'eclipse' && b.phase === 2 && boss.hp <= boss.max * 0.22) {
      b.phase = 3;
      boss.weak = ['星光', '斬擊', '突刺'];
      boss.cap = 3;
      boss.shield = Math.min(boss.shield, 3);
      boss.charge = 0;
      log('最後一響 · 守鐘人開始連續蓄力');
    }
  }
  if (boss.kind === 'railkeeper' && !boss.hp) for (const t of b.enemies) t.hp = 0;
  if (boss.kind === 'guardian' && boss.hp > 0) {
    if (b.phase === 1 && boss.hp <= boss.max * 0.65) {
      b.phase = 2;
      boss.weak = ['突刺', '星光'];
      boss.charge = 0;
      b.enemies.push(monster('vine', 1), monster('vine', 2));
      log('古橋守木展開根鬚 · 核心減傷');
    }
    if (boss.charge && hits.some((h) => b.enemies.some((t) => t.id === h.to && t.kind === 'vine' && !t.hp))) {
      boss.charge = 0;
      log('根鬚斷裂，蓄力中斷');
    }
    if (b.phase === 2 && boss.hp <= boss.max * 0.3) {
      b.phase = 3;
      boss.weak = ['火焰', '斬擊', '星光'];
      boss.cap = 2;
      boss.shield = Math.min(boss.shield, boss.cap);
      boss.charge = 0;
      log('核心暴露 · 當心連續蓄力！');
    }
  }
  if (boss.kind === 'guardian' && !boss.hp) for (const t of b.enemies) t.hp = 0;
  for (const t of b.team) b.state.roster.find((h) => h.id === t.id)!.hp = t.hp;
  if (!enemies().length) b.result = 'win';
  if (!living().length) b.result = 'loss';
  if (!free) {
    for (const k of Object.keys(a.status) as Condition[]) if (!--a.status[k]!) delete a.status[k];
    b.queue.shift();
    b.queue = b.queue.filter((id) => fighters(b).some((t) => t.id === id && t.hp));
    if (!b.queue.length && !b.result) {
      b.round++;
      b.queue = order(b);
      for (const t of living()) {
        if (!t.spent) t.energy = Math.min(5, t.energy + 1);
        t.spent = false;
      }
    }
  }
  return { battle: b, hits, error: '' };
}

// Auto attacks never spend MP, consumables, or the party's shared resonance.
export function autoAttack(b: Battle): Command {
  const who = actor(b),
    element = basic[who.id as HeroId],
    plan = planFor(b.id, b.phase);
  const score = (t: Fighter) => {
    const protectedTarget =
      t === b.enemies[0] &&
      (plan === 0 || t.kind === 'railkeeper' || (t.kind === 'guardian' && b.phase === 2));
    const weak = t.weak.includes(element);
    return (
      (protectedTarget ? -100 : 0) +
      (t.broken ? 8 : weak ? (t.charge ? 20 : 6) : 0) +
      (t.hp <= who.atk - 5 ? 15 : 0) -
      t.hp / t.max
    );
  };
  const target = b.enemies.filter((t) => t.hp).sort((a, c) => score(c) - score(a))[0];
  return { kind: 'attack', target: target.id, boost: Math.min(who.energy, 3) };
}
