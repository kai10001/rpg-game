import { placedObjects, customId } from './map-layout';
import type { EnemyMove } from './enemy-motion';
import { ENEMIES, SKILLS, ALL_ZONES as ZONES, ZONE_ORDER, type GameState, type CombatEffect, type Hero, type ItemId, type Encounter, type Element, type HeroId, type Interactable, type ZoneId, type Vec2 } from './data';
import { MEDIUM_CHAPTERS, MEDIUM_NOTES } from './medium-content';
import { finishMediumStep, mediumObjects, mediumObjective } from './medium';
import { BEACONS, FIELD_CLUES, PUZZLE_BOARDS, VALVES, checkPuzzleBoard, choosePuzzleValue, waterDrained } from './puzzles';
export const levelFor = (xp: number) => [0, 20, 55, 100, 160, 225, 300, 380, 470].filter(n => xp >= n).length;
export const partyLevel = (state: GameState) => levelFor(state.xp);
export function isCollected(state: GameState, object: Interactable): boolean {
  return (object.kind === 'chest' || object.kind === 'herb' || object.kind === 'memory' || object.takeOnRead === true)
    && has(state, object.id);
}
export const areaObjects = (state: GameState) => {
  const objects = mediumObjects(state);
  const clue = FIELD_CLUES[state.zone];
  if (clue) objects.push(clue.point);
  return placedObjects(state.zone, objects).filter(object => !isCollected(state, object));
};
export function heroStats(id: HeroId, level: number, accessory: string | null = null, weapon = false): Hero {
  const mage = id === 'lien';
  const maxHp = (mage ? 92 : 125) + (level - 1) * 18 + (accessory === 'moon-charm' ? 25 : 0);
  const maxMp = (mage ? 28 : 20) + (level - 1) * 5 + (accessory === 'memory-charm' ? 10 : 0);
  return { id, name: mage ? '莉恩' : '洛恩', hp: maxHp, mp: maxMp, maxHp, maxMp, atk: (mage ? 15 : 19) + (level - 1) * 4 + (weapon ? 5 : 0), def: (mage ? 5 : 8) + (level - 1) * 2, speed: mage ? 11 : 8, accessory };
}
export function newGame(): GameState {
  return { version: 2, leaderId: 'lien', discoveredObjectIds: [], zone: 'village', position: { x: 0, z: 6 }, party: [heroStats('lien', 1), heroStats('loren', 1)], xp: 0, gold: 40, inventory: { potion: 5, ether: 3, revive: 2 }, flags: [], defeated: [], mechanisms: {}, checkpoint: { zone: 'village', position: { x: 0, z: 5 } }, playSeconds: 0, settings: { volume: 0.35, quality: 'high', reducedMotion: false, autoStopLowHp: true } };
}
export const has = (state: GameState, flag: string) => state.flags.includes(flag);
export const bridgeClueFlag = (hero: HeroId) => `bridge-clue-${hero}`;
export function completeBridgeQuest(state: GameState): GameState {
  if (!has(state, 'main-quest') || !(['lien', 'loren'] as const).some(hero => has(state, bridgeClueFlag(hero)))) return state;
  return grantFlag(state, 'bridge-reward', draft => { draft.inventory.ether++; draft.inventory.potion += 2; });
}
export function grantFlag(state: GameState, flag: string, reward?: (draft: GameState) => void): GameState {
  if (has(state, flag)) return state;
  const next = structuredClone(state); next.flags.push(flag); reward?.(next); return next;
}
export function refreshStats(state: GameState): void {
  state.party = state.party.map(h => {
    const next = heroStats(h.id, partyLevel(state), h.accessory, has(state, 'weapon-upgrade'));
    if (h.id === 'loren' && has(state, 'workshop-upgrade')) next.atk += 3;
    next.hp = h.hp <= 0 ? 0 : Math.min(next.maxHp, h.hp + Math.max(0, next.maxHp - h.maxHp));
    next.mp = Math.min(next.maxMp, h.mp + Math.max(0, next.maxMp - h.maxMp));
    return next;
  });
}
export function healParty(state: GameState): void { state.party.forEach(h => { h.hp = h.maxHp; h.mp = h.maxMp; }); }
export function applyItem(hero: Hero, item: ItemId): boolean {
  if (item === 'revive') { if (hero.hp > 0) return false; hero.hp = Math.ceil(hero.maxHp / 2); return true; }
  if (hero.hp <= 0) return false;
  if (item === 'potion') { if (hero.hp === hero.maxHp) return false; hero.hp = Math.min(hero.maxHp, hero.hp + 60); }
  else { if (hero.mp === hero.maxMp) return false; hero.mp = Math.min(hero.maxMp, hero.mp + 15); }
  return true;
}
export const getObjective = mediumObjective;
export const objective = (state: GameState) => getObjective(state).text;
export function discoverNearby(state: GameState): boolean {
  const added = areaObjects(state).filter(o => ['chest','herb','memory','lore','clue'].includes(o.kind) && !state.discoveredObjectIds.includes(o.id) && Math.hypot(o.x-state.position.x,o.z-state.position.z) <= 4).map(o => o.id);
  state.discoveredObjectIds.push(...added); return added.length > 0;
}
export function visibleMapObjects(state: GameState) {
  const targets = getObjective(state).targetIds;
  return areaObjects(state).filter(o => ['exit','back','lamp','npc'].includes(o.kind) || o.id.startsWith('sq') || o.id.startsWith('H') || targets.includes(o.id) || state.discoveredObjectIds.includes(o.id));
}
function objectsByDistance(state: GameState) {
  return areaObjects(state).map(object => ({ object, distance: Math.hypot(object.x - state.position.x, object.z - state.position.z) })).sort((a, b) => a.distance - b.distance);
}
export function explorationMarkers(state: GameState, nearest: ReturnType<typeof closestObject>) {
  const mainTargets = getObjective(state).targetIds;
  return objectsByDistance(state)
    .map(({ object, distance }) => ({ object, distance, active: object.id === nearest?.id, main: mainTargets.includes(object.id) }))
    .filter(({ object, distance, active, main }) => active || main || (distance <= 8 && (['npc', 'lamp'].includes(object.kind) || object.id.startsWith('sq') || object.id.startsWith('H') || state.discoveredObjectIds.includes(object.id))))
    .sort((a, b) => Number(b.active) - Number(a.active) || Number(b.main) - Number(a.main));
}
export const ECHOES = [
  { id: 'bell', name: '叩窗', source: '米菈的暗號，或完成橋上未響的鈴', effect: '全敵護盾 −1，破盾可打斷蓄力', line: '米菈敲響了窗框。' },
  { id: 'boat', name: '歸舟', source: '米菈的紙船，或完成紙船放流', effect: '全隊回復 35% 生命，不含倒地', line: '紙船載回一點燈火。' },
  { id: 'bread', name: '分食', source: '在森林與洛恩談心', effect: '全隊回復 10 MP，共鳴 +30', line: '還有半塊，留給你。' },
  { id: 'train', name: '末班車', source: '在灰港拿到無日期的車票', effect: '復甦一位同伴並回復 40% 生命', line: '桑榆替你留了一個位子。' },
  { id: 'wind', name: '逆風', source: '在高地為鳴鷲引路', effect: '全敵碎甲，持續三次行動', line: '高地的風掀開了甲片。' },
  { id: 'oath', name: '換班', source: '回村完成輪值安排', effect: '全隊防禦至下回合結束', line: '燈交給我。你歇一會。' },
] as const;
type Echo = typeof ECHOES[number]['id'];
export function knownEchoes(s: GameState) {
  const unlocked: Record<Echo, boolean> = {
    bell: has(s, 'P03') && !has(s,'paper-boat') || has(s, 'bridge-reward'),
    boat: has(s, 'paper-boat') || has(s, 'SQ11'),
    bread: has(s, 'H01'), train: has(s, 'C3-06'), wind: has(s, 'SQ05'), oath: has(s, 'C6-04'),
  };
  return ECHOES.filter(e => unlocked[e.id]);
}
const heavyMoves: Record<string, string> = {
  railkeeper: '鳴笛衝撞 · 全隊受擊', 'echo-rook': '掠風 · 奪走 6 MP',
  pagekeeper: '封頁 · 共鳴減半', 'oath-echo': '背誓 · 追擊低血量者', eclipse: '長夜 · 全隊受擊',
};
export const isHeavyRound = (round: number) => round % 3 === 0;
export const shouldStopAutoAttack = (heroes: Hero[], enabled: boolean) => enabled && heroes.some(h => h.hp * 10 <= h.maxHp * 3);
const guardian = (enemy: Enemy) => enemy.template === 'guardian';
export function revealedWeaknesses(enemy: Enemy): Element[] {
  if (!guardian(enemy)) return [enemy.weakness];
  return enemy.revealed.filter(element => element === enemy.weakness || (enemy.charging && element === 'slash'));
}
export function enemyThreat(battle: Battle, enemy: Enemy): boolean {
  return enemy.hp > 0 && !enemy.broken && battle.order.slice(battle.cursor).includes(enemy.id)
    && (guardian(enemy) ? enemy.charging : isHeavyRound(battle.round));
}
export function enemyIntent(battle: Battle, enemy: Enemy): string {
  if (enemy.hp <= 0) return '';
  if (enemy.broken) return enemy.recovering ? '破盾：趁恢復前追擊' : enemy.charging ? '破盾：橫掃已打斷' : '破盾：下次行動取消';
  if (guardian(enemy)) {
    if (enemy.charging) return enemyThreat(battle, enemy) ? '本回合根鬚橫掃！破盾可打斷' : '蓄力：下回合橫掃全隊';
    return battle.round % 3 === 2 && battle.order.slice(battle.cursor).includes(enemy.id) ? '本回合蓄力，將露出根鬚接縫' : '根鬚收攏：留意下一次蓄力';
  }
  const move = heavyMoves[enemy.template] ?? '重擊';
  const next = battle.round + Number(!battle.order.slice(battle.cursor).includes(enemy.id));
  return next === battle.round && isHeavyRound(next) ? `本回合${move}！` : `第 ${Math.ceil(next/3)*3} 回合${move}`;
}
export const guarded = (b: Battle, id: string) => b.guarding.includes(id) || (b.wardUntil ?? 0) >= b.round;
export function combatStatuses(battle: Battle, id: string): string[] {
  const enemy = battle.enemies.find(e => e.id === id);
  if (enemy) return enemy.hp <= 0 ? [] : [...(enemy.broken ? [enemy.recovering ? '破盾：在敵人下次行動前，受到傷害增加' : '破盾：跳過下次行動、受到傷害增加'] : []), ...(enemy.armor > 0 ? [`碎甲：防禦降低，剩 ${enemy.armor} 次敵方行動`] : [])];
  return [...((battle.wardUntil ?? 0) >= battle.round ? [`換班：全隊防禦至第 ${battle.wardUntil} 回合結束`] : battle.guarding.includes(id) ? ['防禦：減少傷害，直到下次出手'] : []), ...(battle.cover === id ? ['護衛：承受同伴下一次攻擊'] : [])];
}
export interface Enemy { id: string; template: string; name: string; hp: number; maxHp: number; atk: number; def: number; speed: number; weakness: Element; shield: number; maxShield: number; revealed: Element[]; charging: boolean; broken: boolean; recovering?: boolean; armor: number; phase: number; }
export interface Battle {
  echoes: Echo[]; echoUsed?: Echo; wardUntil?: number;
  zone: ZoneId; encounter: Encounter; heroes: Hero[]; enemies: Enemy[]; inventory: Record<ItemId, number>;
  order: string[]; cursor: number; round: number; resonance: number; guarding: string[]; cover: string | null;
  status: 'active' | 'victory' | 'defeat' | 'escaped'; log: string[];
}
export type Action = { kind: 'echo' | 'attack' | 'guard' | 'skill' | 'item' | 'resonance' | 'escape'; id?: string; target?: string };
export interface BattleEvent { source?: string; enemyMove?: EnemyMove; effect?: CombatEffect; text: string; target?: string; amount?: number; type: 'damage' | 'heal' | 'info' | 'break' }
export const currentActor = (b: Battle) => b.order[b.cursor];
export function startBattle(state: GameState, encounter: Encounter): Battle {
  const b: Battle = { echoes: knownEchoes(state).map(e => e.id), zone: state.zone, encounter: structuredClone(encounter), heroes: structuredClone(state.party), inventory: { ...state.inventory }, enemies: encounter.enemies.map((key, i) => {
    const e = ENEMIES[key]; const maxShield = key === 'guardian' ? 3 : 2;
    return { id: `enemy-${i}`, template: key, name: e.name, hp: e.hp, maxHp: e.hp, atk: e.atk, def: e.def, speed: e.speed, weakness: e.weakness, shield: maxShield, maxShield, revealed: [], charging: false, broken: false, armor: 0, phase: 1 };
  }), order: [], cursor: 0, round: 1, resonance: 0, guarding: [], cover: null, status: 'active', log: ['星燈與你同在。'] };
  b.order = turnOrder(b); return b;
}
export function turnOrder(b: Battle): string[] {
  return [...b.heroes, ...b.enemies].filter(a => a.hp > 0).sort((a, c) => c.speed - a.speed).map(a => a.id);
}
export function damage(atk: number, def: number, power = 1, vulnerable = false): number { return Math.max(1, Math.round((atk * power - def * 0.65) * (vulnerable ? 1.6 : 1))); }
function settle(b: Battle, events: BattleEvent[]): void {
  const boss = b.enemies.find(e => e.template === 'eclipse' && e.phase === 1 && e.hp <= 0);
  if (boss) { boss.phase = 2; boss.name = '守鐘人的最後長夜'; boss.hp = boss.maxHp = 610; boss.atk = 47; boss.weakness = 'fire'; boss.shield = 2; boss.broken = false; events.push({ type: 'info', text: '長夜尚未結束——守鐘人進入第二階段，弱點轉為火焰，護盾已恢復！' }); }
  if (b.enemies.every(e => e.hp <= 0)) b.status = 'victory';
  else if (b.heroes.every(h => h.hp <= 0)) b.status = 'defeat';
}
function nextTurn(b: Battle): void { b.cursor++; if (b.cursor >= b.order.length) { b.round++; b.order = turnOrder(b); b.cursor = 0; } }
function record(b: Battle, events: BattleEvent[]): void { b.log = [...b.log, ...events.map(e => e.text)].slice(-30); }
function loseShield(e: Enemy, events: BattleEvent[]) {
  if (--e.shield > 0) return;
  e.broken = true;
  events.push({ type: 'break', target: e.id, text: `${e.name}破盾！${e.charging ? '根鬚橫掃已打斷。' : '將失去下一次行動。'}` });
}
export function resolveAction(input: Battle, action: Action, level: number): { battle: Battle; events: BattleEvent[]; error?: string } {
  const b = structuredClone(input); const events: BattleEvent[] = []; const hero = b.heroes.find(h => h.id === currentActor(b));
  const fail = (error: string) => ({ battle: input, events: [], error });
  if (b.status !== 'active' || !hero || hero.hp <= 0) return fail('尚未輪到你行動。');
  if (action.kind === 'echo') {
    const echo = ECHOES.find(e => e.id === action.id);
    if (!echo || !b.echoes.includes(echo.id) || b.echoUsed) return fail('本場無法再喚起回聲。');
    const id = echo.id;
    const living = b.heroes.filter(h => h.hp > 0);
    if (id === 'train' && living.length === 2) return fail('同伴尚未倒下。');
    if (id === 'boat' && living.every(h => h.hp === h.maxHp)) return fail('目前無人受傷。');
    const standing = b.enemies.filter(e => e.hp && !e.broken);
    if (id === 'bell' && !standing.length) return fail('敵人已破盾。');
    b.echoUsed = id;
    if (id === 'bell') for (const e of standing) loseShield(e, events);
    if (id === 'wind') for (const e of b.enemies) if (e.hp) e.armor = 3;
    if (id === 'oath') b.wardUntil = b.round + 1;
    if (id === 'bread') {
      for (const h of living) h.mp = Math.min(h.maxMp, h.mp + 10);
      b.resonance = Math.min(100, b.resonance + 30);
    }
    if (id === 'boat' || id === 'train') {
      for (const h of b.heroes.filter(h => id === 'boat' ? h.hp > 0 : !h.hp)) {
        const amount = Math.min(h.maxHp - h.hp, Math.ceil(h.maxHp * (id === 'boat' ? .35 : .4)));
        h.hp += amount;
        events.push({ type:'heal', target:h.id, source:hero.id, amount, text:`${h.name}回復 ${amount} HP。` });
      }
    }
    events.push({type:'info',text:echo.line});
    record(b, events);
    return { battle:b, events };
  }
  const target = b.enemies.find(e => e.id === action.target && e.hp > 0) ?? b.enemies.find(e => e.hp > 0);
  const ally = b.heroes.find(h => h.id === action.target) ?? hero;
  let targets: Enemy[] = []; let power = 1; let element: Element | undefined; let armor = false;
  if (action.kind === 'escape') { if (b.encounter.required) return fail('這場戰鬥無法逃跑。'); b.status = 'escaped'; events.push({ type: 'info', text: '你們退回了安全的地方。' }); record(b, events); return { battle: b, events }; }
  b.guarding = b.guarding.filter(id => id !== hero.id); if (b.cover === hero.id) b.cover = null;
  if (action.kind === 'attack') { if (target) targets = [target]; element = hero.id === 'loren' ? 'slash' : 'star'; }
  if (action.kind === 'guard') { b.guarding.push(hero.id); hero.mp = Math.min(hero.maxMp, hero.mp + 4); events.push({ type: 'info', text: `${hero.name}守住陣線，恢復 4 點魔力。` }); }
  if (action.kind === 'skill') {
    const skill = SKILLS.find(s => s.id === action.id && s.owner === hero.id && s.level <= level);
    if (!skill) return fail('尚未學會這個技能。'); if (hero.mp < skill.cost) return fail('魔力不足，防禦可恢復魔力。');
    if (skill.effect === 'heal' && ally.hp <= 0) return fail('請使用甦醒之羽復甦同伴。');
    hero.mp -= skill.cost; power = skill.power; element = skill.element; armor = skill.effect === 'armor';
    if (skill.effect === 'heal') { const amount = Math.min(ally.maxHp - ally.hp, Math.round(hero.atk * power)); ally.hp += amount; events.push({ type: 'heal', source: hero.id, effect: 'heal', target: ally.id, amount, text: `${hero.name}的微光療癒，為${ally.name}恢復 ${amount} 點生命。` }); }
    else if (skill.effect === 'cover') { b.cover = hero.id; b.guarding.push(hero.id); events.push({ type: 'info', text: `${hero.name}立下守望誓約，保護同伴。` }); }
    else { targets = skill.target === 'all' ? b.enemies.filter(e => e.hp > 0) : target ? [target] : []; events.push({ type: 'info', text: `${hero.name}施放「${skill.name}」。` }); }
  }
  if (action.kind === 'item') {
    if (!['potion', 'ether', 'revive'].includes(action.id ?? '')) return fail('未知道具。');
    const item = action.id as ItemId; if (b.inventory[item] <= 0) return fail('道具不足。');
    if (!applyItem(ally, item)) return fail('目前無法對這名角色使用此道具。');
    b.inventory[item]--; events.push({ type: 'heal', source: hero.id, effect: 'heal', target: ally.id, text: `${hero.name}為${ally.name}使用了補給。` });
  }
  if (action.kind === 'resonance') {
    if (b.resonance < 100 || b.heroes.some(h => h.hp <= 0)) return fail('需要共鳴全滿，且兩名角色都能行動。');
    b.resonance = 0; power = 3.8; targets = b.enemies.filter(e => e.hp > 0); events.push({ type: 'info', text: '「一起，迎向黎明！」——聯手技・星燈破曉！' });
  }
  for (const e of targets) {
    const amount = damage(hero.atk, e.armor > 0 ? e.def / 2 : e.def, power, e.broken);
    e.hp = Math.max(0, e.hp - amount); if (armor) e.armor = Math.max(e.armor, 2);
    events.push({ type: 'damage', source: hero.id, effect: action.kind === 'resonance' ? 'resonance' : element, target: e.id, amount, text: `${e.name}受到 ${amount} 點傷害。` });
    if (element && (element === e.weakness || (guardian(e) && e.charging && element === 'slash')) && !e.broken && e.hp > 0) {
      if (guardian(e) && !e.revealed.includes(element)) {
        e.revealed.push(element); events.push({ type: 'info', text: `發現古橋守木的弱點：${element === 'slash' ? '斬擊（蓄力時）' : '火焰'}。` });
      }
      loseShield(e, events); b.resonance = Math.min(100, b.resonance + 8);
    }
  }
  if (action.kind !== 'resonance') b.resonance = Math.min(100, b.resonance + 14);
  settle(b, events); if (b.status === 'active') nextTurn(b); record(b, events); return { battle: b, events };
}
export function advanceEnemies(input: Battle): { battle: Battle; events: BattleEvent[] } {
  const b = structuredClone(input); const events: BattleEvent[] = [];
  for (let safety = 0; safety < 30 && b.status === 'active'; safety++) {
    const id = currentActor(b); const hero = b.heroes.find(h => h.id === id);
    if (hero && hero.hp > 0) break;
    const e = b.enemies.find(e => e.id === id);
    if (e && e.hp > 0) {
      if (e.recovering) {
        e.broken = false; e.recovering = false; e.shield = e.maxShield;
        events.push({ type: 'info', text: '古橋守木的根鬚重新合攏，護盾恢復。' });
      }
      if (e.broken) {
        e.charging = false;
        if (guardian(e)) e.recovering = true;
        else { e.broken = false; e.shield = e.maxShield; }
        events.push({ type: 'info', text: `${e.name}踉蹌著重整姿態，跳過行動。` });
      } else if ((guardian(e) && e.charging) || (['railkeeper','eclipse'].includes(e.template) && isHeavyRound(b.round))) {
        e.charging = false; if (guardian(e)) e.shield = e.maxShield;
        const living = b.heroes.filter(h => h.hp > 0);
        const protector = living.find(h => h.id === b.cover);
        for (const ally of living) {
          const target = protector && protector.hp > 0 && ally.id !== protector.id ? protector : ally;
          const amount = Math.max(1, Math.round(damage(e.atk, target.def, guardian(e) ? 1.65 : e.phase === 2 ? 1.9 : 1.35) * (guarded(b,target.id) ? 0.45 : 1)));
          target.hp = Math.max(0, target.hp - amount);
          events.push({ type: 'damage', source: e.id, enemyMove: 'sweep', effect: 'slash', target: target.id, amount, text: `${e.name}以${guardian(e) ? '根鬚橫掃' : e.template === 'railkeeper' ? '鳴笛衝撞' : '長夜'}攻擊${target.name}，造成 ${amount} 點傷害。` });
        }
        b.cover = null;
      } else if (guardian(e) && b.round % 3 === 2) {
        e.charging = true; e.shield = Math.min(e.shield, 2);
        events.push({ type: 'info', text: '古橋守木正在蓄力，根鬚接縫露出；下次行動將橫掃全隊。' });
      }
      else {
        const living = b.heroes.filter(h => h.hp > 0); let target = living[(b.round + b.cursor) % living.length];
        const strong = !guardian(e) && isHeavyRound(b.round);
        if (strong && e.template === 'oath-echo') target = living.reduce((a,h) => h.hp / h.maxHp < a.hp / a.maxHp ? h : a);
        if (b.cover && target.id !== b.cover) { target = b.heroes.find(h => h.id === b.cover && h.hp > 0) ?? target; b.cover = null; }
        const amount = Math.max(1, Math.round(damage(e.atk, target.def, strong ? 1.6 : 1) * (guarded(b,target.id) ? 0.45 : 1)));
        target.hp = Math.max(0, target.hp - amount);
        if (strong && !guarded(b,target.id)) {
          if (e.template === 'echo-rook') target.mp = Math.max(0, target.mp - 6);
          if (e.template === 'pagekeeper') b.resonance = Math.floor(b.resonance / 2);
        }
        events.push({ type: 'damage', source: e.id, enemyMove: strong ? 'heavy' : 'strike', effect: ['wisp', 'moth'].includes(e.template) ? 'star' : 'slash', target: target.id, amount, text: `${e.name}${strong ? (heavyMoves[e.template]?.split(' · ')[0] ?? '蓄力重擊') : '攻擊'}${target.name}，造成 ${amount} 點傷害。` });
      }
      if (e.armor > 0) e.armor--;
    }
    settle(b, events); if (b.status === 'active') nextTurn(b);
  }
  record(b, events); return { battle: b, events };
}
export const earnsVictoryRewards = (state: GameState, encounter: Encounter) =>
  !state.defeated.includes(encounter.id) && !(encounter.id === 'eclipse' && has(state, 'legacy-eclipse-reward'));

export function finishBattle(state: GameState, battle: Battle): GameState {
  const next = structuredClone(state); next.party = structuredClone(battle.heroes); next.inventory = { ...battle.inventory };
  if (battle.status !== 'victory' || next.defeated.includes(battle.encounter.id)) return next;
  next.defeated.push(battle.encounter.id);
  if (earnsVictoryRewards(state, battle.encounter)) {
    for (const key of battle.encounter.enemies) { next.xp += ENEMIES[key].xp; next.gold += ENEMIES[key].gold; }
    if (battle.encounter.required) {
      next.inventory.potion += 2; next.inventory.ether += 2; next.inventory.revive++;
      if (battle.encounter.id === 'forest-elite') next.flags.push('weapon-upgrade');
    }
  }
  refreshStats(next);
  next.party.forEach(h => { h.hp = Math.min(h.maxHp, Math.max(1, h.hp) + Math.ceil(h.maxHp * 0.2)); h.mp = Math.min(h.maxMp, h.mp + 3); });
  return next;
}
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
const finite = (n: unknown, min = 0, max = 1e7): n is number => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
export function validSave(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false;
  const s = value as GameState;
  if (![s.flags, s.defeated].every(a => Array.isArray(a) && a.every(v => typeof v === 'string'))) return false;
  const zones = Object.keys(ZONES);
  if (!['lien','loren'].includes(s.leaderId) || !Array.isArray(s.discoveredObjectIds) || !s.discoveredObjectIds.every(id => typeof id === 'string' && customId.test(id) || Object.values(ZONES).some(z => z.objects.some(o => o.id === id)) || MEDIUM_NOTES.some(([note]) => note === id))) return false;
  if (s.version !== 2 || !zones.includes(s.zone) || !finite(s.position?.x, -14, 14) || !finite(s.position?.z, -11, 11)) return false;
  if (!Array.isArray(s.party) || s.party.length !== 2 || s.party[0]?.id !== 'lien' || s.party[1]?.id !== 'loren') return false;
  if (!s.party.every(h => h.name === (h.id === 'lien' ? '莉恩' : '洛恩') && [h.hp, h.mp, h.maxHp, h.maxMp, h.atk, h.def, h.speed].every(n => finite(n, 0, 10000)) && h.maxHp > 0 && h.hp <= h.maxHp && h.mp <= h.maxMp && [null, 'moon-charm', 'memory-charm'].includes(h.accessory))) return false;
  if (!finite(s.xp) || !finite(s.gold) || !finite(s.playSeconds) || !s.inventory || !['potion', 'ether', 'revive'].every(k => Number.isInteger(s.inventory[k as ItemId]) && finite(s.inventory[k as ItemId]))) return false;
  if (!s.mechanisms || typeof s.mechanisms !== 'object' || !Object.values(s.mechanisms).every(n => Number.isInteger(n) && finite(n, 0, 3))) return false;
  if (!s.checkpoint || !zones.includes(s.checkpoint.zone) || !finite(s.checkpoint.position?.x, -14, 14) || !finite(s.checkpoint.position?.z, -11, 11)) return false;
  return !!s.settings && finite(s.settings.volume, 0, 1) && ['low', 'high'].includes(s.settings.quality) && typeof s.settings.reducedMotion === 'boolean' && typeof s.settings.autoStopLowHp === 'boolean';
}
function upgradeOriginalRoute(state: GameState) {
  const forestWon = state.defeated.includes('forest-elite');
  const waterWon = state.defeated.includes('water-elite');
  const passedBridge = forestWon || waterWon || [state.zone, state.checkpoint.zone].some(zone => zone === 'waterway' || zone === 'tower');
  const passedGate = passedBridge || has(state, 'visited-forest') || state.zone !== 'village' || state.checkpoint.zone !== 'village';
  const scenes = new Set<string>();
  if (has(state, 'intro') || has(state, 'main-quest') || passedGate) scenes.add('P00');
  if (has(state, 'main-quest') || passedGate) scenes.add('P01');
  if (passedGate) {
    for (const id of ['P02', 'P03', 'P04', 'P05']) scenes.add(id);
    const bells = PUZZLE_BOARDS[0];
    bells.answer.forEach((value, index) => choosePuzzleValue(state, bells, index, value));
    checkPuzzleBoard(state, bells);
  }
  if (passedBridge) {
    for (const id of ['C1-01', 'C1-02', 'C1-03', 'C1-04', 'C1-05', 'C1-06']) scenes.add(id);
    for (const beacon of BEACONS) state.mechanisms[beacon] = 1;
  } else if (state.defeated.includes('f1')) scenes.add('C1-01');
  if (waterWon || has(state, 'loren-memory') || VALVES.some(id => state.mechanisms[id] || state.mechanisms[`flow-${id}`])) scenes.add('C2-01');
  if (waterWon || waterDrained(state)) {
    scenes.add('C2-02');
    for (const valve of VALVES) state.mechanisms[valve] = 1;
  }
  if (has(state, 'loren-memory')) scenes.add('C2-03');
  if (waterWon) scenes.add('C2-04');
  for (const chapter of MEDIUM_CHAPTERS) {
    for (const step of chapter.groups.flat()) {
      if (scenes.has(step.scene) || step.scene === 'C1-02' && state.mechanisms[step.target] === 1) finishMediumStep(state, step);
    }
  }
  if (state.defeated.includes('eclipse')) {
    state.defeated = state.defeated.filter(id => id !== 'eclipse');
    state.flags.push('legacy-eclipse-reward');
  }
  state.flags = state.flags.filter(flag => flag !== 'ending');
  if (state.checkpoint.zone === 'tower') state.checkpoint = { zone: 'waterway', position: { x: 0, z: 8.5 } };
  if (state.zone === 'tower') {
    state.zone = 'waterway';
    state.position = { x: 0, z: 8.5 };
  }
  refreshStats(state);
}
export function migrateSave(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const s = value as Record<string, unknown>;
  if (s.version !== 1) return value;
  const settings = s.settings;
  const upgraded = {
    ...s, version: 2,
    ...(!Object.hasOwn(s, 'leaderId') ? { leaderId: 'lien' } : {}),
    ...(!Object.hasOwn(s, 'discoveredObjectIds') ? { discoveredObjectIds: [] } : {}),
    settings: settings && typeof settings === 'object' && !Array.isArray(settings)
      ? { ...settings, ...(!Object.hasOwn(settings, 'autoStopLowHp') ? { autoStopLowHp: true } : {}) } : settings,
  };
  if (!validSave(upgraded)) return value;
  const state = structuredClone(upgraded);
  if (has(state, 'medium-campaign')) state.flags = state.flags.filter(flag => flag !== 'medium-campaign');
  else {
    if (![state.zone, state.checkpoint.zone].every(zone => (ZONE_ORDER as readonly ZoneId[]).includes(zone))) return value;
    upgradeOriginalRoute(state);
  }
  return state;
}
export function saveGame(storage: StorageLike, slot: 'auto' | 'manual', state: GameState): string | null {
  try { storage.setItem(`starlight:${slot}`, JSON.stringify(state)); return null; } catch { return '瀏覽器無法儲存進度。你仍可繼續遊玩，請勿關閉此頁。'; }
}
export function loadGame(storage: StorageLike, slot: 'auto' | 'manual'): { state?: GameState; error?: string } {
  try { const raw = storage.getItem(`starlight:${slot}`); if (!raw) return { error: '此欄位尚無存檔。' }; const value: unknown = migrateSave(JSON.parse(raw)); return validSave(value) ? { state: value } : { error: '存檔格式無效或版本不相容。可嘗試另一個存檔。' }; }
  catch { return { error: '無法讀取存檔。可嘗試另一個存檔，或開始新旅程。' }; }
}
export function closestObject(state: GameState, targetId?: string) {
  return objectsByDistance(state).find(({ object, distance }) => distance < 2.2 && (!targetId || object.id === targetId))?.object;
}

// Keep the search on the player's half-unit grid so the first step never snaps across a wall.
export function approachRoute(start: Vec2, goal: Vec2, open: (x:number,z:number) => boolean) {
  const cells = [{ ...start, via: -1 }];
  const key = (x:number,z:number) => Math.round(x * 2) + 60 * Math.round(z * 2);
  const seen = new Set([key(start.x, start.z)]);
  for (let i = 0; i < cells.length; i++) {
    const {x,z} = cells[i];
    if (Math.hypot(goal.x - x, goal.z - z) <= 1.55) {
      const path: Vec2[] = [];
      for (let j = i; j > 0; j = cells[j].via) path.push(cells[j]);
      return path.reverse();
    }
    for (const dx of [-.5, 0, .5]) for (const dz of [-.5, 0, .5]) {
      const nx = x + dx, nz = z + dz;
      if (Math.abs(nx) >= 14 || Math.abs(nz) >= 11 || seen.has(key(nx,nz)) || !open(nx,nz)) continue;
      if (dx && dz && (!open(nx,z) || !open(x,nz))) continue;
      seen.add(key(nx,nz));
      cells.push({x:nx,z:nz,via:i});
    }
  }
}
