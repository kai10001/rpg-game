import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { act, actor, fight, order, spoils, warning, type Battle, type Command } from './battle';
import { readLayout, maps, ids, key, route, cell, neighbor, pos, open, interactionRange } from './maps';
import {
  valid,
  milestone,
  restore,
  equip,
  fresh,
  member,
  stats,
  reward,
  read,
  write,
  saveKey,
  saveSlots,
  points,
} from './state';
import { answer, script, goal, waypoint } from './story';

import { cases, clues } from './inquiry';
import { entryFor, conversation, reachId, section, arcOf, chosen, stops, decision, voyages } from './voyages';
import { puzzleFor, advice, startRune, moveRune, solvedRune, validRune } from './runes';
test('所有地圖地形可達、回程出口與主線指引一致', () => {
  const layout = readLayout('{"version":2,"placements":{}}');
  assert.equal(ids.length, 86);
  for (const k of ids) {
    const m = maps[k];
    assert.ok(open(k, m.entry, []));
    for (const v of m.sites) if (v.to) assert.ok(maps[v.to].sites.some((p) => p.to === k));
  }
  const s = fresh();
  s.flags.push('elder', 'mira');
  assert.equal(goal(s)[0], 'roof');
  assert.equal(waypoint(layout, s)?.id, 'door');
  s.location = pos('inn');
  assert.equal(waypoint(layout, s)?.id, 'street');
  assert.throws(() => readLayout('{"version":1,"placements":{}}'));
  assert.throws(() =>
    readLayout('{"version":2,"placements":{"elder":{"map":"square","x":-6,"z":-3,"layer":0}}}'),
  );
});
function checkPaths(id: (typeof ids)[number], flags: string[] = []) {
  const m = maps[id];
  const seen = new Set([key(m.entry)]), queue = [m.entry];
  for (const p of queue) {
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = neighbor(id, p, x, z, flags);
      if (!q || seen.has(key(q))) continue;
      seen.add(key(q));
      queue.push(q);
    }
  }
  for (let x = -m.w; x <= m.w; x++)
    for (let z = -m.d; z <= m.d; z++) {
      const q = cell(x, z);
      if (open(id, q, flags)) assert.ok(seen.has(key(q)), m.name + key(q));
    }
  return seen;
}
test('霧鐘村退水前後街道與各入口連通，河床匣子只在退水後出現一次', () => {
  const s = fresh(), town = maps.square;
  const bank = town.sites.find(p => p.id === 'bank')!;
  for (const low of [false, true]) {
    if (low) s.flags.push('weir');
    const seen = checkPaths('square', s.flags);
    assert.equal(water('square', bank.x, bank.z, s.flags), !low);
    assert.equal(gone(s, bank), !low);
    for (const site of town.sites)
      assert.equal(seen.has(key(site)), site !== bank || low, site.name);
  }
  s.flags.push('bank');
  assert.ok(gone(s, bank));
});
test('舊村落配置與移位後的居民相撞時，讀檔保留自訂位置附近的空格', () => {
  const raw = JSON.stringify({ version: 2, placements: { cat: pos('square', cell(-2, 2)) } });
  assert.throws(() => readLayout(raw));
  const moved = readLayout(raw, true).placements.cat;
  assert.equal(Math.abs(moved.x + 2) + Math.abs(moved.z - 2), 1);
});
test('室內動線連通，能從客席側隔著櫃檯交談', () => {
  for (const id of ids) {
    const m = maps[id];
    if (!m.inside) continue;
    const seen = checkPaths(id);
    for (const site of m.sites) assert.ok(seen.has(key(site)), site.name);
    for (const site of m.sites.filter(p => p.id === 'host' || p.id === 'inkMarket')) {
      const front = cell(site.x, site.z + 2);
      assert.ok(open(id, front) && !open(id, cell(site.x, site.z + 1)));
      assert.deepEqual(route(id, front, site, [], interactionRange(site)), []);
    }
  }
});
test('舊配置避開新家具，編輯時仍拒絕重疊或越界', () => {
  const layout = (x: number) => JSON.stringify({ version: 2, placements: { roof: pos('home', cell(x, 3)) } });
  assert.throws(() => readLayout(layout(-4)));
  assert.throws(() => readLayout(layout(-8), true));
  const moved = readLayout(layout(-4), true).placements.roof;
  assert.ok(open('home', moved));
  assert.equal(Math.abs(moved.x + 4) + Math.abs(moved.z - 3), 1);
});
test('橋下祕藏、橋上反射鏡與封印的樓層不可互穿', () => {
  const over = cell(0, 0, 1),
    under = cell(0, 0);
  const path = route('glen', under, over, [])!;
  assert.ok(path.length > 10);
  assert.ok(path.some((p) => Math.abs(p.x) === 8));
  assert.notEqual(key(under), key(over));
  assert.ok(!neighbor('glen', over, 0, 1, []));
  assert.ok(!route('arch', maps.arch.entry, cell(0, -6), []));
  assert.ok(route('arch', maps.arch.entry, cell(0, -6), ['seal']));
  assert.ok(!route('square', cell(0, 5), cell(-13, 1), []));
  assert.ok(route('square', cell(0, 5), cell(-13, 1), ['weir']));
});
test('機關有前置條件，解謎與獎勵不重複', () => {
  const s = fresh();
  s.dials = [0, 1, 2, 1, 0, 1, 1, 0, 3];
  assert.ok(!answer(s, 'bell'));
  s.flags.push('roof', 'stone', 'flame');
  for (const id of ['bell', 'weir', 'mirror1', 'mirror2', 'mirror3']) assert.ok(answer(s, id));
  assert.ok(reward(s, 'bank', 4, 10, 13));
  assert.ok(!reward(s, 'bank', 4, 10, 13));
  assert.deepEqual(s.inventory, [13]);
  assert.equal(s.gold, 75);
});
test('六人隊伍、四人戰位與裝備、技能點驗證', () => {
  const s = fresh();
  s.roster.push(member('ido'), member('frey'), member('keel'), member('sefi'));
  s.active.push('ido', 'keel');
  restore(s);
  assert.ok(valid(s));
  assert.equal(fight(s, 'guardian').team.length, 4);
  s.inventory.push(2, 5);
  const [a, b] = s.roster;
  assert.ok(equip(s, a, 0, -1));
  assert.ok(!equip(s, b, 0, 0));
  assert.ok(equip(s, a, 0, 0));
  const def = stats(s, a).def;
  assert.ok(equip(s, a, 1, 2));
  assert.equal(stats(s, a).def, def + 3);
  assert.ok(!equip(s, b, 1, 2));
  assert.ok(!equip(s, b, 0, 5));
  assert.equal(points(s, a), 1);
  a.learned.push(2, 3);
  assert.ok(!valid(s));
  a.learned.pop();
  assert.ok(valid(s));
  s.bag[0] = -1;
  assert.ok(!valid(s));
});
test('V3 四個存檔獨立、損壞與封鎖不覆蓋 V2', () => {
  const map = new Map([['starlight:auto', 'original']]);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: (k: string, v: string) => map.set(k, v), getItem: (k: string) => map.get(k) ?? null },
  });
  try {
    const s = fresh();
    for (const slot of saveSlots) {
      assert.ok(write(s, slot));
      assert.deepEqual(read(slot), s);
    }
    const old = { ...s, visited: [...s.visited, 'inn'], location: pos('inn', cell(-2, -1)),
      checkpoint: pos('inn', cell(-4, -1)) };
    const raw = JSON.stringify(old);
    map.set(saveKey('auto'), raw);
    const moved = read('auto');
    assert.ok(moved && typeof moved === 'object' && valid(moved));
    assert.equal(moved.location.map, 'inn');
    assert.equal(moved.checkpoint.map, 'inn');
    assert.equal(map.get(saveKey('auto')), raw);
    old.location = pos('square', cell(4, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    const recovered = read('auto');
    assert.ok(recovered && typeof recovered === 'object' && open('square', recovered.location));
    old.visited.push('trail');
    old.location = pos('trail', cell(-8, 6));
    old.checkpoint = pos('trail', cell(-3, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    const trail = read('auto');
    assert.ok(trail && typeof trail === 'object' && valid(trail));
    assert.ok(open('trail', trail.location) && open('trail', trail.checkpoint));
    old.visited.push('glen');
    old.location = pos('glen', cell(-2, -1));
    old.checkpoint = pos('glen', cell(6, 0));
    old.flags = ['shortcut'];
    map.set(saveKey('auto'), JSON.stringify(old));
    const glen = read('auto');
    assert.ok(glen && typeof glen === 'object' && valid(glen));
    assert.equal(glen.location.map, 'glen');
    glen.location = pos('glen', cell(2, 2));
    assert.ok(write(glen));
    assert.deepEqual(read('auto'), glen);
    old.location.x = 99;
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.equal(read('auto'), 'damaged');
    map.set(saveKey('auto'), '{');
    assert.equal(read('auto'), 'damaged');
    assert.deepEqual(read('1'), s);
    assert.equal(map.get('starlight:auto'), 'original');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw Error('blocked');
      },
    });
    assert.equal(read('1'), 'blocked');
    assert.ok(!write(s));
  } finally {
    Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
test('劇本場次、角色與十四首原創音檔', () => {
  const source = readFileSync('STAR.md', 'utf8');
  assert.ok(script(source).mira.pages.length > 3);
  assert.throws(() => script(source.replace('莉恩｜', '不明人物｜')));
  for (const song of [
    'star',
    'bell',
    'square',
    'bread',
    'duel',
    'grove',
    'wood',
    'lost',
    'tide',
    'rail',
    'wind',
    'ink',
    'eclipse',
    'dawn',
  ])
    assert.ok(readFileSync('src/assets/score/' + song + '.mp3').length > 200000);
});
function perform(b: Battle, c: Command) {
  const r = act(b, c);
  assert.equal(r.error, '');
  return r.battle;
}
test('回聲不消耗行動，星能強化與削盾、燃燒、連攜', () => {
  const initial = fight(fresh(), 'guardian');
  let b = perform(initial, { kind: 'echo' });
  assert.equal(actor(b).id, 'lien');
  assert.equal(b.enemies[0].shield, 3);
  assert.ok(act(b, { kind: 'echo' }).error);
  assert.ok(act(b, { kind: 'skill', index: 0, boost: 2 }).error);
  const cmd: Command = { kind: 'skill', index: 0, boost: 1 };
  const predicted = act(b, cmd);
  b = perform(b, cmd);
  assert.deepEqual(predicted.battle, b);
  assert.equal(b.state.roster[0].mp, 30);
  assert.equal(b.team[0].energy, 0);
  b = perform(b, { kind: 'skill', index: 0 });
  assert.ok(b.enemies[0].broken);
  assert.ok(b.log.includes('連攜爆發！'));
  b = perform(b, { kind: 'enemy' });
  assert.equal(b.round, 2);
  assert.equal(b.team[0].energy, 0);
  assert.equal(b.team[1].energy, 2);
  assert.equal(initial.team[0].energy, 1);
  assert.equal(initial.enemies[0].hp, 640);
});
test('倒下同伴可復甦、必要戰鬥禁止逃離、一般戰鬥可離開', () => {
  const s = fresh();
  s.roster[1].hp = 0;
  const b = fight(s, 'lesson');
  assert.ok(act(b, { kind: 'escape' }).error);
  const r = perform(b, { kind: 'item', index: 2, target: 'loren' });
  assert.ok(r.team[1].hp > 0);
  assert.equal(r.state.bag[2], 0);
  assert.equal(perform(fight(s, 'giant'), { kind: 'escape' }).result, 'escape');
  const doomed = fight(s, 'lesson');
  doomed.team[0].hp = 1;
  doomed.queue = ['e0'];
  assert.equal(perform(doomed, { kind: 'enemy' }).result, 'loss');
});
test('以主線最低經驗通過守木三階段，無須刷怪', () => {
  const s = fresh();
  s.xp = 150;
  restore(s);
  let b = fight(s, 'guardian');
  const phases = new Set<number>();
  for (let i = 0; i < 100 && !b.result; i++) {
    phases.add(b.phase);
    const h = actor(b);
    if (h.kind !== 'hero') {
      b = perform(b, { kind: 'enemy' });
      continue;
    }
    const hurt = b.team.find((t) => t.hp < 48 && t.hp > 0);
    const root = b.enemies.find((t) => t.kind === 'vine' && t.hp);
    const canCast = b.state.roster.find((t) => t.id === h.id)!.mp >= 3;
    b = perform(
      b,
      b.meter === 100 && b.team.every((t) => t.hp)
        ? { kind: 'duo' }
        : hurt && b.state.bag[0]
          ? { kind: 'item', target: hurt.id }
          : { kind: canCast ? 'skill' : 'attack', index: 0, boost: Math.min(h.energy, 3), target: root?.id },
    );
  }
  assert.deepEqual([...phases], [1, 2, 3]);
  assert.equal(b.result, 'win');
});
test('行動順序與防禦重試不會污染探索隊伍', () => {
  const s = fresh(),
    b = fight(s, 'nest');
  assert.equal(order(b)[0], 'e0');
  const after = perform(b, { kind: 'enemy' });
  assert.ok(after.team.some((t) => t.hp < t.max));
  assert.deepEqual(fight(s, 'nest'), b);
});

test('洛恩在莉恩之後下令也能接續出手，額外行動不重置強化消耗', () => {
  const s = fresh();
  s.roster[1].learned.push(3);
  let b = perform(fight(s, 'guardian'), { kind: 'attack', boost: 1 });
  b = perform(b, { kind: 'skill', index: 3 });
  assert.equal(actor(b).id, 'lien');
  b = perform(b, { kind: 'attack' });
  b = perform(b, { kind: 'enemy' });
  assert.equal(b.team[0].energy, 0);
});
test('守木轉階段不立即橫掃，破盾仍會中斷蓄力', () => {
  let b = fight(fresh(), 'guardian');
  b.enemies[0].hp = 420;
  b.queue = ['lien', 'e0'];
  b.round = 2;
  b = perform(b, { kind: 'attack' });
  assert.equal(b.phase, 2);
  assert.equal(b.enemies[0].charge, 0);
  b = perform(b, { kind: 'enemy' });
  assert.equal(b.enemies[0].charge, 1);
  assert.ok(b.team.every((t) => t.hp === t.max));
  b.enemies[0].shield = 1;
  b = perform(b, { kind: 'attack' });
  assert.ok(b.enemies[0].broken);
  assert.equal(b.enemies[0].charge, 0);
});
test('預覽魔力補給不顯示零傷害，也不消耗實際庫存', () => {
  const b = fight(fresh(), 'nest');
  b.queue = ['lien'];
  b.state.roster[0].mp = 2;
  const result = act(b, { kind: 'item', index: 1, target: 'lien' });
  assert.equal(result.error, '');
  assert.equal(result.hits.length, 0);
  assert.equal(result.battle.state.roster[0].mp, 20);
  assert.equal(b.state.bag[1], 2);
});

test('首訪時間與章末紀錄鎖定，舊進度仍可讀取', () => {
  const s = fresh();
  s.seconds = 42;
  milestone(s, 'trail');
  s.seconds = 58;
  milestone(s, 'trail');
  milestone(s, 'arch');
  s.seconds = 190;
  milestone(s, 'ending');
  s.seconds = 250;
  milestone(s, 'ending');
  assert.deepEqual(s.journey, { trail: 42, arch: 58, ending: 190, losses: 0, hints: 0 });
  assert.ok(valid(s));
  s.journey!.hints = -1;
  assert.ok(!valid(s));
  s.journey!.hints = 0;
  s.journey!.ending = 999;
  assert.ok(!valid(s));
  delete s.journey;
  assert.ok(valid(s));
});
test('戰利品來自同一份獎勵資料，勝利不可重領', () => {
  const s = fresh(),
    { xp, gold, piece } = spoils('guardian');
  assert.equal(spoils('lesson').piece, -1);
  assert.ok(reward(s, 'guardian', xp, gold, piece));
  assert.ok(!reward(s, 'guardian', xp, gold, piece));
  assert.equal(s.gold, 130);
  assert.equal(s.xp, 60);
  assert.deepEqual(s.inventory, [14]);
});
test('預告與實際目標、重擊、護衛和凍結一致', () => {
  const s = fight(fresh(), 'guardian');
  s.queue = ['e0'];
  s.round = 3;
  assert.equal(warning(s, s.enemies[0]), '重擊 → 洛恩');
  assert.equal(act(s, { kind: 'enemy' }).hits[0].to, 'loren');
  s.cover = 'lien';
  assert.equal(warning(s, s.enemies[0]), '重擊 → 莉恩');
  assert.equal(act(s, { kind: 'enemy' }).hits[0].to, 'lien');
  s.enemies[0].status.凍結 = 1;
  assert.match(warning(s, s.enemies[0]), /凍結/);
  assert.equal(act(s, { kind: 'enemy' }).hits.length, 0);
});
test('歸舟只顯示實際回復量，不對滿血角色跳數字', () => {
  const s = fresh();
  s.flags.push('boat');
  s.roster[1].hp -= 3;
  const r = act(fight(s, 'guardian'), { kind: 'echo' });
  assert.deepEqual(
    r.hits.map((h) => [h.to, h.amount]),
    [['loren', -3]],
  );
});

import { devices, changeBoard, isDevice, solved, validBoard, type DeviceId } from './devices';
import { complete, objectives, personal, locked, gates, chapterBattles, bosses, epilogue } from './campaign';
import { moves, recruit, swapIn, livingLeader, level } from './state';
import { encounters, echoes, required } from './battle';
import { gone } from './story';

const solutions: Record<DeviceId, number[]> = {
  sluice: [0, 3, 4, 3, 0, 3, 4],
  shunt: [0, 2, 1],
  organ: [0, 2, 1, 3, 2],
  catalog: [2, 0, 3, 1],
  orrery: [0, 4, 2],
};
test('新機關可按提示解開，保存中途狀態，拒絕越界與不守恆的紀錄', () => {
  const s = fresh();
  assert.ok(valid(s));
  for (const id of Object.keys(solutions) as DeviceId[]) {
    let v: number[] = devices[id].initial;
    assert.ok(!solved(id, v));
    for (const i of solutions[id]) {
      const copy = [...v];
      v = changeBoard(id, v, i);
      assert.ok(validBoard(id, v));
      s.boards = { [id]: v };
      assert.ok(valid(JSON.parse(JSON.stringify(s))));
      assert.notDeepEqual(v, copy);
    }
    assert.ok(solved(id, v));
  }
  for (const boards of [
    { sluice: [8, 5, 0] },
    { organ: [4] },
    { catalog: [2, 2] },
    { shunt: [2, 2, 1, 0] },
    { orrery: [3, 2, 1, 0, 1] },
    { unknown: [] },
  ]) {
    assert.ok(!valid({ ...s, boards }));
  }
  assert.ok(!route('locks', maps.locks.entry, cell(0, -4), []));
  assert.ok(route('locks', maps.locks.entry, cell(0, -4), ['sluice']));
});
test('新區域劇情與所有關鍵點可到達，未觸發的必要戰不會提早接觸', () => {
  const s = fresh(),
    layout = readLayout('{"version":2,"placements":{}}');
  s.flags.push('ending');
  s.location = pos('arch', cell(0, -9));
  const all = ids.flatMap((map) => maps[map].sites.map((p) => ({ ...p, map })));
  assert.equal(new Set(all.map((v) => v.id)).size, all.length);
  const tales = script(readFileSync('STAR.md', 'utf8'));
  for (const id of [...Object.values(epilogue), 'stay', 'rush', 'homecoming'])
    assert.ok(tales[id].pages.length > 1);
  for (const [id] of objectives) {
    assert.equal(goal(s)[0], id);
    const t = all.find((p) => p.id === id)!;
    const mark = waypoint(layout, s)!;
    if (t.map !== s.location.map) {
      assert.equal(mark.to, t.map);
      assert.ok(s.flags.includes(gates[t.map]!));
      s.location = pos(t.map);
    }
    assert.equal(waypoint(layout, s)?.id, id);
    assert.ok(route(t.map, s.location, t, s.flags, 1.42));
    assert.ok(!locked(s, id) && !gone(s, t));
    const step = entryFor(id);
    if (step && !puzzleFor(id)) assert.ok(conversation(s, step.n, step.beat).length > 0);
    if (!isDevice(id) && !step) assert.ok(tales[id].pages.length > 0);
    if (chapterBattles.includes(id)) {
      assert.ok(encounters[id] && required(id));
      assert.ok(gone({ ...s, flags: [] }, t));
    }
    reward(s, id);
    if (encounters[id]) assert.ok(gone(s, t));
    s.location = pos(t.map, t);
    const e = entryFor(id);
    if (e?.beat === 'tell' && e.n % 6 === 5) s.location = pos(section(e.n).hub);
  }
  assert.equal(goal(s)[0], '');
});
test('六人各有六招與專屬裝備，招募和支線不重複發放，候補替換任意位置', () => {
  const s = fresh();
  for (const q of personal) {
    assert.ok(recruit(s, q.id));
    assert.ok(!recruit(s, q.id));
    assert.ok(!complete(s, q.end));
    assert.ok(complete(s, q.start));
    assert.ok(complete(s, q.end));
    assert.ok(!complete(s, q.end));
    assert.ok(s.inventory.includes(q.piece));
  }
  assert.equal(s.xp, 100);
  assert.ok(s.roster.every((h) => moves[h.id].length === 6 && h.equipment[0] >= 0));
  assert.ok(valid(s));
  assert.deepEqual(s.active, ['lien', 'loren', 'sefi', 'keel']);
  assert.ok(!swapIn(s, 'sefi', 2));
  assert.ok(!swapIn(s, 'ido', 4));
  assert.ok(swapIn(s, 'ido', 0) && swapIn(s, 'frey', 1));
  assert.equal(
    fight(s, 'eclipse')
      .team.map((h) => h.id)
      .join(),
    'ido,frey,sefi,keel',
  );
  s.roster.find((h) => h.id === 'ido')!.hp = 0;
  livingLeader(s);
  assert.equal(s.active[0], 'frey');
  assert.ok(valid(JSON.parse(JSON.stringify(s))));
});
test('車票回聲僅限一次，等候復甦上陣隊員、直達破盾、兩者互斥', () => {
  const s = fresh();
  recruit(s, 'sefi');
  recruit(s, 'keel');
  recruit(s, 'ido');
  s.flags.push('stay');
  s.roster[0].hp = 0;
  s.roster[1].hp = 0;
  s.roster[4].hp = 0;
  const start = fight(s, 'railkeeper');
  const b = perform(start, { kind: 'echo', index: 1 });
  assert.ok(b.team.every((t) => t.hp > 0));
  assert.equal(b.state.roster[4].hp, 0);
  assert.ok(act(b, { kind: 'echo' }).error);
  assert.deepEqual(start.queue, b.queue);
  s.flags = ['rush'];
  assert.deepEqual(echoes(s), ['叩窗', '直達']);
  const r = perform(fight(s, 'railkeeper'), { kind: 'echo', index: 1 });
  assert.deepEqual(
    r.enemies.map((t) => t.shield),
    [2, 0, 0],
  );
});
test('四人可指定額外行動隊友，不得指定自己或倒下的隊員', () => {
  const s = fresh();
  recruit(s, 'sefi');
  recruit(s, 'keel');
  const b = fight(s, 'railkeeper');
  assert.equal(actor(b).id, 'keel');
  assert.ok(act(b, { kind: 'skill', index: 1, target: 'keel' }).error);
  const after = perform(b, { kind: 'skill', index: 1, target: 'loren' });
  assert.equal(actor(after).id, 'loren');
  assert.equal(after.queue.filter((id) => id === 'loren').length, 2);
});
test('鳴鷲與典守橫掃的附加效果受防禦阻擋，守鐘人確實換形', () => {
  for (const id of ['gale', 'pagekeeper']) {
    const s = fresh();
    s.xp = 960;
    restore(s);
    const b = fight(s, id);
    b.enemies[0].charge = 1;
    b.queue = ['e0'];
    b.meter = 90;
    b.team[1].guard = true;
    const after = perform(b, { kind: 'enemy' });
    if (id === 'gale') {
      assert.equal(after.state.roster[0].mp, s.roster[0].mp - 9);
      assert.equal(after.state.roster[1].mp, s.roster[1].mp);
    } else assert.equal(after.meter, 78);
  }
  let b = fight(fresh(), 'eclipse');
  b.queue = ['lien', 'loren', 'e0'];
  b.enemies[0].hp = 1700;
  b = perform(b, { kind: 'attack' });
  assert.equal(b.phase, 2);
  assert.equal(b.enemies[0].art, 'eclipse-after');
  b.enemies[0].hp = 780;
  b = perform(b, { kind: 'attack' });
  assert.equal(b.phase, 3);
  assert.equal(b.enemies[0].cap, 3);
});
test('第一章舊進度直通黎明，僅主線經驗、不用商店或支線裝備', () => {
  let s = fresh();
  s.xp = 210;
  s.flags = ['intro', 'bell', 'lunch', 'guardian', 'ending', 'tap'];
  restore(s);
  for (const [id] of objectives) {
    if (id === 'ticket') reward(s, 'stay');
    if (!encounters[id]) {
      assert.ok(complete(s, id, id.startsWith('deduce') ? cases[Number(id.slice(6))].solution : 0), id);
      continue;
    }
    restore(s); // rest at a star lamp
    let b = fight(s, id);
    for (let i = 0; i < 160 && !b.result; i++) {
      const h = actor(b),
        unit = b.state.roster.find((v) => v.id === h.id);
      if (!unit) b = perform(b, { kind: 'enemy' });
      else if (b.meter === 100 && b.team.filter((v) => v.hp).length > 1) b = perform(b, { kind: 'duo' });
      else
        b = perform(b, {
          kind: unit.mp >= moves[unit.id][0].mp ? 'skill' : 'attack',
          boost: Math.min(h.energy, 3),
          target: b.enemies.filter((t) => t.hp).at(-1)!.id,
        });
    }
    assert.equal(b.result, 'win', id);
    if (bosses.includes(id)) assert.ok(b.phase >= 2);
    const prize = spoils(id);
    s = b.state;
    reward(s, id, prize.xp, prize.gold, prize.piece);
    assert.ok(valid(s));
  }
  assert.equal(s.roster.length, 6);
  assert.equal(s.active.length, 4);
  assert.ok(s.flags.includes('sunrise'));
  assert.equal(level(s), 40);
});

import { harmonies, harmony } from './links';
test('十五組雙人聯手皆可雙向施放，保留搭檔的行動，不可指定候補', () => {
  const s = fresh();
  for (const q of personal) recruit(s, q.id);
  assert.equal(harmonies.length, 15);
  const names = new Set<string>();
  for (const h of s.roster)
    for (const p of s.roster) {
      if (h === p) continue;
      const link = harmony(h.id, p.id)!;
      names.add(link.name);
      const rest = s.roster.filter((x) => x !== h && x !== p);
      s.active = [h.id, p.id, rest[0].id, rest[1].id];
      const b = fight(s, 'railkeeper');
      b.queue = [h.id, p.id, 'e0'];
      b.meter = 100;
      b.team[0].hp = 1;
      b.state.roster.find((x) => x.id === h.id)!.mp = 0;
      assert.ok(act(b, { kind: 'duo', target: rest[2].id }).error);
      const r = act(b, { kind: 'duo', target: p.id });
      assert.equal(r.error, '');
      assert.equal(actor(r.battle).id, p.id);
      assert.equal(r.hits.filter((hit) => hit.partner === p.id).length, 3);
      assert.equal(r.battle.meter, 0);
      if (link.effect === 'mend') assert.ok(r.battle.team[0].hp > 1);
      if (link.effect === 'restore') assert.equal(r.battle.state.roster.find((x) => x.id === h.id)!.mp, 12);
      if (link.effect === 'shield') assert.ok(r.battle.enemies[0].shield < 4);
    }
  assert.equal(names.size, 15);
});

import { autoAttack } from './battle';
import { planFor } from './formations';
import { water, sites } from './maps';
test('九十面封印各有解，讀回任一中途步驟後均可依提示完成', () => {
  const count = [0, 0, 0, 0, 0, 0],
    seen = new Set();
  for (const [id] of objectives) {
    const p = puzzleFor(id);
    if (!p) continue;
    count[p.kind]++;
    seen.add(JSON.stringify(p));
    let v = startRune(p);
    assert.ok(!solvedRune(p, v), id);
    assert.ok(!validRune(id, [99, -3]));
    for (let i = 0; i < 200 && !solvedRune(p, v); i++) {
      const next = advice(p, v);
      assert.ok(next >= 0, id);
      v = moveRune(p, v, next);
      assert.ok(validRune(id, JSON.parse(JSON.stringify(v))), id);
    }
    assert.ok(solvedRune(p, v), id);
  }
  assert.deepEqual(count, [15, 15, 15, 15, 15, 15]);
  assert.equal(seen.size, 90);
  const s = fresh();
  s.runes = { first0: startRune(puzzleFor('first0')!) };
  assert.ok(valid(s));
  s.runes.first0[2] = 8;
  assert.ok(!valid(s));
});
test('三十段旅程可提早調查機關，修好的橋能通行，事件及抉擇不重複', () => {
  const s = fresh();
  s.flags.push('ending');
  for (const [id] of objectives) {
    const e = entryFor(id);
    if (e) {
      const { n, beat } = e,
        map = reachId(n);
      if (beat === 'see') {
        assert.ok(locked(s, 'first' + n));
        assert.ok(!complete(s, 'tell' + n));
      }
      if (beat === 'middle') {
        const extra = [];
        for (let z = -11; z <= 11; z++)
          for (let x = -12; x <= 12; x++) {
            if (water(map, x, z) && !water(map, x, z, [id]) && open(map, cell(x, z), [id]))
              extra.push(cell(x, z));
          }
        assert.ok(extra.length > 0, id);
        assert.ok(extra.some((p) => route(map, maps[map].entry, p, [id])));
      }
      if (beat === 'tell' && n % 6 === 2) assert.ok(!complete(s, id));
      if (beat === 'deduce') assert.ok(!complete(s, id, (cases[n].solution + 1) % 3));
      assert.ok(complete(s, id, beat === 'deduce' ? cases[n].solution : 1));
      if (beat === 'see') assert.ok(!locked(s, 'last' + n));
      assert.ok(!complete(s, id, 0));
    } else reward(s, id);
  }
  assert.equal(Object.keys(s.splitTimes!).length, 30);
  for (const [a, v] of voyages.entries()) {
    assert.equal(chosen(s, a), v.paths[1]);
    assert.ok(!s.flags.includes(decision(a, 0)));
    assert.ok(conversation(s, 6 * a + 3, 'see').some(([, line]) => line === v.paths[1][2]));
  }
});
test('舊版已通過分歧點的玩家不被拉回，新增入口避開舊地圖的自訂位置', () => {
  const s = fresh();
  s.flags.push('ending', 'hunt', 'chalk');
  assert.equal(goal(s)[0], 'ferry');
  s.flags.push(...['ferry', 'sluice', 'warden', 'roster', 'bardReturn']);
  assert.equal(goal(s)[0], 'see6');
  const layout = readLayout(
    JSON.stringify({ version: 2, placements: { quayLight: pos('quay', cell(2, 1)) } }),
  );
  const door = sites(layout, 'quay').find((t) => t.id === 'embark0')!;
  assert.notEqual(key(door), key(cell(2, 1)));
  assert.ok(route('quay', maps.quay.entry, door, []));
});
test('戰術預告與攻擊實效，鏡甲、汲取、防禦、回春、變相、蓄力與轉陣', () => {
  const b = fight(fresh(), 'raid0');
  b.queue = ['lien', 'loren', 'e0'];
  assert.notEqual(autoAttack(b).target, 'e0');
  const hit = (target: string) => act(b, { kind: 'attack', target }).hits[0].amount;
  assert.ok(hit('e0') < hit('e1'));
  const mirror = fight(fresh(), 'raid2');
  mirror.queue = ['loren', 'lien', 'e0'];
  const old = mirror.team[1].hp;
  assert.ok(perform(mirror, { kind: 'attack' }).team[1].hp < old);
  for (const n of [1, 3, 4, 5]) {
    const r = fight(fresh(), 'raid' + n);
    r.round = 2;
    r.queue = ['e0', 'lien'];
    r.enemies[0].hp = 10;
    const next = perform(r, { kind: 'enemy' });
    if (n === 1 || n === 4) {
      assert.ok(next.enemies[0].hp > 10);
      if (n === 1) r.team.forEach((t) => (t.guard = true));
      else r.enemies[0].status.沉默 = 1;
      assert.equal(perform(r, { kind: 'enemy' }).enemies[0].hp, 10);
    } else if (n === 3) assert.notDeepEqual(next.enemies[0].weak, r.enemies[0].weak);
    else assert.ok(next.enemies[0].charge);
  }
  const r = fight(fresh(), 'stand3');
  r.enemies[0].hp = 100;
  r.queue = ['loren', 'e0'];
  const after = perform(r, { kind: 'attack' });
  assert.notEqual(planFor(r.id), planFor(r.id, after.phase));
});
test('約定在開戰及行動時生效，防禦、破盾與回復有正確上限', () => {
  const s = fresh();
  for (const a of voyages.keys()) reward(s, decision(a, 0));
  let b = fight(s, 'raid0');
  assert.equal(b.meter, 15);
  assert.equal(b.team[0].energy, 2);
  assert.equal(b.enemies[0].shield, b.enemies[0].cap - 1);
  b.queue = ['loren', 'lien', 'e0'];
  b.enemies[0].shield = 1;
  b.enemies[0].weak = ['斬擊'];
  assert.equal(perform(b, { kind: 'attack' }).meter, 51);
  s.flags = voyages.map((_, a) => decision(a, 1));
  s.roster[0].mp = 0;
  s.roster[0].hp = 1;
  b = fight(s, 'raid0');
  b.queue = ['lien', 'e0'];
  assert.equal(b.meter, 35);
  assert.equal(b.state.roster[0].mp, 6);
  assert.equal(perform(b, { kind: 'guard' }).state.roster[0].mp, 15);
  assert.equal(perform(b, { kind: 'skill', index: 1 }).team[0].hp, 78);
});

import { cost, specialize, paths } from './mastery';
test('十樁實地推理任意順序勘查，少一條線索不能提交，答錯可以重來', () => {
  for (const [key, q] of Object.entries(cases)) {
    const s = fresh(),
      n = Number(key),
      id = 'deduce' + n;
    s.flags.push(gates[reachId(n)]!, 'see' + n);
    for (const k of [...clues].reverse()) {
      assert.ok(locked(s, id));
      assert.ok(complete(s, k + n));
    }
    assert.ok(!locked(s, id));
    assert.ok(!complete(s, id, (q.solution + 2) % 3));
    assert.ok(complete(s, id, q.solution));
    assert.ok(!complete(s, id, q.solution));
  }
});
test('六人專精路線互斥、消耗點數與上限，破盾和預覽使用同一效果', () => {
  const s = fresh();
  s.xp = 2340;
  for (const q of personal) recruit(s, q.id);
  restore(s);
  for (const h of s.roster) {
    const start = points(s, h);
    assert.equal(paths[h.id].length, 2);
    assert.ok(!specialize(h, 1, 1));
    for (let i = 1; i <= 5; i++) {
      assert.ok(specialize(h, 1, points(s, h)));
      assert.equal(points(s, h), start - cost(i));
      assert.ok(!specialize(h, 0, points(s, h)));
    }
    assert.ok(!specialize(h, 1, 100));
    assert.ok(valid(s));
  }
  const b = fight(s, 'eclipse');
  b.queue = ['sefi', 'e0'];
  assert.ok(act(b, { kind: 'attack' }).battle.enemies[0].broken);
  b.round = 2;
  assert.equal(perform(b, { kind: 'attack' }).enemies[0].shield, 4);
  s.roster[0].mastery!.rank = 0;
  assert.ok(!valid(s));
  s.roster[0].mastery!.rank = 6;
  assert.ok(!valid(s));
});

test('巡夜簿直填不覆寫題目，清空和越界數字均有處理', () => {
  const p = puzzleFor('first1')!,
    v = startRune(p),
    blank = v.indexOf(0);
  assert.deepEqual(
    moveRune(
      p,
      v,
      v.findIndex((x) => x > 0),
      0,
    ),
    v,
  );
  assert.deepEqual(moveRune(p, v, blank, p.size + 1), v);
  const w = moveRune(p, v, blank, 4);
  assert.equal(w[blank], 4);
  assert.deepEqual(moveRune(p, w, blank, 0), v);
});

import { Group } from 'three';
import { houses, yardTypes, relocateFurnishedPosition } from './maps';
import { exterior } from './exteriors';
import { fixture, room } from './interiors';
import { fronts } from './buildings';
import { artwork, storyActors } from '../prop-art';
import { decorate, facades, type Facade } from '../scenery';
import { catalog, parseLayout } from '../map-layout';

test('新版房舍與塔樓都有對應的立面與有效的模型尺寸', () => {
  const buildings = new Set<string>();
  for (const id of ids) for (const structure of maps[id].solids) {
    const [x, z, w, , kind] = structure;
    if (w <= 2 || (kind !== 'house' && kind !== 'tower')) continue;
    const lot = [id, x, z].join(':');
    buildings.add(lot);
    assert.ok(fronts[lot], lot);
    const top = exterior(id, structure, (a, b, c, width, height, depth) => {
      assert.ok([a, b, c, width, height, depth].every(Number.isFinite), lot);
      assert.ok(Math.min(width, height, depth) > 0, lot);
    }, new Group(), () => {});
    assert.ok(Number.isFinite(top) && top > 0, lot);
  }
  assert.deepEqual(buildings, new Set(Object.keys(fronts)));
});

test('每棟房舍都有可來回的門，室內物件不重疊且能調查', () => {
  const reached = new Set<string>();
  const layout = readLayout('{"version":2,"placements":{}}');
  const state = fresh();
  for (const id of ids)
    for (const [x, z, w, d, kind] of maps[id].solids) {
      if (w <= 2 || (kind !== 'house' && kind !== 'tower')) continue;
      const lot = [id, x, z].join(':');
      const door = maps[id].sites.find((s) => s.to && s.x === x && s.z === z + Math.floor(d / 2) + 1);
      assert.ok(door?.to, lot);
      const room = maps[door.to];
      assert.equal(room.name, fronts[lot][0]);
      assert.ok(room.inside && !reached.has(door.to));
      reached.add(door.to);
      if (id === 'locks') assert.ok(!route(id, maps[id].entry, door, []));
      assert.ok(route(id, maps[id].entry, door, ['sluice']), lot);
      const back = room.sites.find((s) => s.to === id)!;
      state.location = pos(door.to, back);
      assert.equal(waypoint(layout, state)?.id, back.id);
      if (!room.lot) continue;
      assert.equal(room.lot, lot);
      const item = room.sites.find((s) => s.detail);
      assert.ok(item?.detail?.text && route(door.to, back, item, []), lot);
      const occupied = new Set<string>();
      for (const [a, b, width, depth] of room.solids)
        for (let i = 0; i < width; i++)
          for (let j = 0; j < depth; j++) {
            const u = a + i - (width - 1) / 2,
              v = b + j - (depth - 1) / 2;
            assert.ok(
              Number.isInteger(u) && Number.isInteger(v) && Math.abs(u) <= room.w && Math.abs(v) <= room.d,
              lot,
            );
            const tile = key(cell(u, v));
            assert.ok(!occupied.has(tile), lot + tile);
            occupied.add(tile);
          }
    }
  assert.equal(reached.size, Object.keys(fronts).length);
});

test('每間新增室內的家具都能產生可見模型', () => {
  for (const id of ids) {
    const map = maps[id];
    if (!map.lot) continue;
    let count = 0;
    const box = (x: number, y: number, z: number, w: number, h: number, d: number) => {
      assert.ok([x, y, z, w, h, d].every(Number.isFinite) && Math.min(w, h, d) > 0, map.name);
      count++;
    };
    room(id, map, box, () => {});
    assert.ok(count > 0, map.name);
    for (const piece of map.solids) {
      count = 0;
      fixture(id, piece, box, new Group(), () => {});
      assert.ok(count > 0, map.name + piece[4]);
    }
  }
});

test('既有自訂地圖讓出新門口，編輯器仍會拒絕重疊', () => {
  const raw = JSON.stringify({ version: 2, placements: { elder: pos('square', cell(10, 8)) } });
  assert.throws(() => readLayout(raw));
  const moved = readLayout(raw, true).placements.elder;
  assert.ok(open('square', moved));
  assert.equal(Math.abs(moved.x - 10) + Math.abs(moved.z - 8), 1);
});

test('庭院擺設上的舊位置可移到通路，編輯時仍不可重疊', () => {
  for (const id of ids) {
    const m = maps[id];
    if (m.inside) continue;
    for (const [x, z, , , kind] of m.solids) {
      if (!yardTypes.has(kind)) continue;
      const p = pos(id, cell(Math.round(x), Math.round(z)));
      assert.ok(!open(id, p));
      relocateFurnishedPosition(p, m.sites);
      assert.ok(open(id, p) && route(id, m.entry, p, []), id + key(p));
    }
  }
  const layout = (z: number) => JSON.stringify({ version: 2, placements: { elder: pos('square', cell(-8, z)) } });
  assert.throws(() => readLayout(layout(0)));
  assert.throws(() => readLayout(layout(-3), true));
  assert.ok(open('square', readLayout(layout(0), true).placements.elder));
});

test('both editor formats keep house styles and reject invalid or misplaced styles', () => {
  const house = catalog.find(p=>p.kind==='house')!;
  const legacy=(p:object,facade:string)=>parseLayout(JSON.stringify({version:1,items:[{...p,facade}]}));
  const building=houses('square')[0].key;
  const atlas=(key:string,value:unknown)=>readLayout(JSON.stringify({version:2,placements:{},facades:{[key]:value}}));
  const models=new Set<string>();
  for (const style of Object.keys(facades) as Facade[]) {
    assert.equal(legacy(house,style).items[0].facade,style);
    assert.equal(atlas(building,style).facades?.[building],style);
    const parts:unknown[]=[];
    decorate(style,4,3,2.8,(...args)=>parts.push(args));
    assert.ok(parts.length);
    models.add(JSON.stringify(parts));
  }
  assert.equal(models.size,Object.keys(facades).length);
  assert.throws(()=>legacy(house,'constructor'));
  assert.throws(()=>legacy(catalog.find(p=>p.kind==='tree')!,'mill'));
  assert.throws(()=>atlas('square:0:0','mill'));
  assert.throws(()=>atlas(building,['inn']));
});
test('story props, clues and puzzles have artwork in both campaigns',()=>{
  for(const p of catalog.filter(p=>['story','lore','herb','memory'].includes(p.kind)))
    assert.ok(Object.hasOwn(storyActors,p.id)||artwork(p.id,p.label),p.label);
  for(const m of Object.values(maps))for(const p of m.sites)
    if(['gong','herb','note'].includes(p.art)&&!/^tell\d+$/.test(p.id))
      assert.ok(artwork(p.id,p.name),p.name);
  for(const [name,model] of [['婆婆的茶桌','tea'],['紙船','boat'],['未用完的燈芯','wick'],['巡燈表','board']])
    assert.equal(artwork('map-custom',name),model);
});

import { propModel } from '../prop-model';

test('every physical story item builds solid, finite geometry with usable pick bounds', () => {
  function check(id: string, name: string) {
    const art = artwork(id, name);
    assert.ok(art, name);
    let parts = 0;
    const bounds = propModel(art, name, (...args) => {
      assert.ok(args.every(Number.isFinite), name);
      assert.ok(args.slice(3, 6).every(size => size > 0), name);
      parts++;
    });
    assert.ok(parts >= 2 && bounds.height > 0 && bounds.radius > 0, name);
  }
  for (const p of catalog)
    if (['story', 'lore', 'herb', 'memory'].includes(p.kind) && !Object.hasOwn(storyActors, p.id))
      check(p.id, p.label);
  for (const map of Object.values(maps))
    for (const p of map.sites)
      if ((['note', 'gong', 'herb'].includes(p.art) || ['sluice', 'box2'].includes(p.id)) &&
          !/^tell\d+$/.test(p.id) && !['plaque', 'bell'].includes(p.id))
        check(p.id, p.name);
});

import { patrol, forestPatrol } from './patrol';

test('both villagers walk continuously, stop and turn without teleporting', () => {
  for (const index of [0, 1]) {
    const poses = new Set<string>();
    let last = patrol(index, 0);
    for (let frame = 1; frame <= 900; frame++) {
      const next = patrol(index, frame / 60);
      for (const offset of index ? [-1, 0, 1] : [-1, 0])
        assert.ok(open('square', cell(Math.round(next.x), next.z + offset)));
      const dx = next.x - last.x;
      assert.ok(Math.abs(dx) < .021);
      if (dx) assert.equal(next.direction, dx > 0 ? 1 : 3);
      poses.add(next.walking ? String(next.direction) : 'rest');
      last = next;
    }
    assert.equal(poses.size, 3);
  }
});

test('螢光森林兩岸、獵舍和山徑全程相通，取回行囊後可抄繩梯回泉邊', () => {
  const trail = maps.trail, ledge = cell(10, -7), spring = cell(10, -4);
  for (const flags of [[], ['box2']]) {
    const seen = checkPaths('trail', flags);
    for (const p of trail.sites) assert.ok(seen.has(key(p)), p.name);
    const path = route('trail', ledge, spring, flags)!;
    assert.ok(flags.length ? path.length === 3 : path.length > 15);
    assert.equal(open('trail', cell(10, -5), flags), flags.length === 1);
  }
  const layout = JSON.stringify({ version: 2, placements: { herb1: pos('trail', cell(-8, 6)) } });
  assert.throws(() => readLayout(layout));
  assert.ok(open('trail', readLayout(layout, true).placements.herb1));
});

test('森林遭遇在各自棲地內移動，兩種採集與主線路徑均可避開支線戰鬥', () => {
  const point = (id: string) => maps.trail.sites.find(p => p.id === id)!;
  const safe = [['lesson', 'herb1'], ['herb1', 'herb2'], ['lunch', 'riddle'], ['riddle', 'east']]
    .flatMap(([a,b]) => route('trail', point(a), point(b), [], interactionRange(point(b)))!);
  for (const id of ['lesson', 'nest', 'raven']) {
    const home = point(id);
    let moved = false;
    for (let i = 0; i < 600; i++) {
      const {x,z} = forestPatrol(id, home, i / 30)!;
      moved ||= Math.hypot(x - home.x, z - home.z) > .5;
      assert.ok(open('trail', cell(Math.round(x), Math.round(z))), id);
      if (id !== 'lesson') assert.ok(safe.every(p => Math.hypot(p.x-x,p.z-z) >= 1.1), id);
      else assert.ok(Math.hypot(x, z - 8) < 1.1);
    }
    assert.ok(moved);
  }
});

test('螢光溪谷的橋面、橋底各有入口，放下繩梯後才可直通南北兩岸', () => {
  for (const flags of [[], ['shortcut']]) {
    const seen = checkPaths('glen', flags);
    for (const p of maps.glen.sites) assert.ok(seen.has(key(p)), p.name);
    for (let x = -7; x <= 7; x++) assert.ok(seen.has(key(cell(x, 0, 1))));
    const across = route('glen', cell(2, -3), cell(2, 3), flags)!;
    assert.ok(flags.length ? across.length === 6 : across.length > 15);
    assert.ok(across.every(p => !p.layer));
    assert.ok(!open('glen', cell(-6, 0), flags));
    const box = maps.glen.sites.find(p => p.id === 'box3')!;
    const below = route('glen', maps.glen.entry, box, flags)!;
    assert.ok(below.some(p => p.z === 1 && p.x === (flags.length ? 2 : -4)));
  }
  const layout = JSON.stringify({ version: 2, placements: { herb3: pos('glen', cell(-9, 0)) } });
  assert.throws(() => readLayout(layout));
  assert.ok(open('glen', readLayout(layout, true).placements.herb3));
});

test('溪谷幽光沿回水灣漂移，巡林者守在哨棚前，依序調鏡可避開兩場遭遇', () => {
  const point = (id: string) => maps.glen.sites.find(p => p.id === id)!;
  const safe = [maps.glen.entry];
  for (const id of ['mirror1', 'mirror2', 'mirror3', 'shortcut', 'ruin']) {
    const target = point(id);
    safe.push(...route('glen', safe.at(-1)!, target, [], interactionRange(target))!);
  }
  for (const id of ['echo', 'giant']) {
    const home = point(id);
    let moved = false;
    for (let i = 0; i < 360; i++) {
      const { x, z } = forestPatrol(id, home, i / 30)!;
      moved ||= Math.hypot(x - home.x, z - home.z) > .5;
      assert.ok(open('glen', cell(Math.round(x), Math.round(z))), id);
      assert.ok(safe.every(p => p.layer || Math.hypot(p.x - x, p.z - z) >= 1.1), id);
    }
    assert.ok(moved);
  }
});
