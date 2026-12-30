import { errands, shifts, vigilArt, vigilFoes, vigilHands, vigilHints, vigilReports, vigilVisit } from './vigil';
import { vigilArena } from './vigil-art';
import { recipeFoes, recipeHands, recipeSprites, recipeVisit } from './recipe';
import { recipeArena, flourArena, alleyArena, courtArena } from './ink-arena';
import { trainFlags } from './train';
import { trainArena } from './train-arena';
import { spireArena } from './spire-arena';
import { vaultArena } from './vault-arena';
import { capeArena } from './cape-arena';
import { ridgeArena } from './ridge-arena';
import { carOrder } from './station';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { act, actor, fight, order, spoils, warning, type Battle, type Command } from './battle';
import { readLayout, maps, ids, key, route, cell, height, neighbor, pos, open, interactionRange } from './maps';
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
  assert.equal(ids.length, 87);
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
test('守夜六站的常設便道、機關捷徑、工作動線與巡邏都能通行', () => {
  for (let n = 24; n <= 29; n++) {
    const id = reachId(n),
      map = maps[id],
      shift = shifts[n];
    const point = (k: string) => map.sites.find((p) => p.id === k + n)!;
    assert.equal(point('backWay').to, n === 24 ? 'dial' : reachId(n - 1));
    if (n === 29) assert.ok(point('depart').x < 0);
    else assert.equal(point('ahead').to, reachId(n + 1));
    assert.equal(new Set(map.sites.map(key)).size, map.sites.length);
    assert.equal(shift.locals.length, n === 25 ? 0 : 3);
    const before = route(id, point('middle'), point('tell'), [])!;
    const after = route(id, point('middle'), point('tell'), ['middle' + n])!;
    assert.ok(before.length - after.length >= 8, map.name);
    assert.ok(after.some((p) => !open(id, p, [])));
    for (const flags of [[], ['middle' + n]]) {
      const cells = checkPaths(id, flags);
      for (const p of map.sites) {
        assert.ok(cells.has(key(p)), p.id);
        if (!vigilFoes.includes(p.id) && !vigilHands.includes(p.id)) continue;
        const track = new Set<string>();
        for (let i = 0; i < 480; i++) {
          const walker = forestPatrol(p.id, p, i / 16)!;
          const q = cell(Math.round(walker.x), Math.round(walker.z));
          track.add(key(q));
          assert.ok(cells.has(key(q)), p.id + key(q));
          assert.equal(height(id, q), height(id, p));
          assert.ok(!map.sites.some((t) => t !== p && key(t) === key(q)), p.id + key(q));
        }
        assert.ok(track.size >= 3, p.id);
      }
    }
  }
});

test('一人領鐘和全城接力都能查杯耳、依倒影靠岸、點亮第十三席並開西門', () => {
  for (const side of [0, 1]) {
    const s = fresh();
    s.flags.push('oath');
    for (let n = 24; n <= 29; n++) {
      const map = reachId(n);
      s.location = pos(map);
      const site = (k: string) => maps[map].sites.find((p) => p.id === k + n)!;
      assert.ok(locked(s, 'middle' + n) && gone(s, site('tell')));
      assert.ok(complete(s, 'see' + n));
      if (n === 27) assert.equal(conversation(s, n, 'see')[0][1], section(n).paths[side][2]);
      // The three mechanisms remain independent of clue order and optional errands.
      for (const k of ['middle', 'last', 'first']) {
        assert.ok(vigilHints[k + n] && vigilReports[k + n]);
        assert.ok(complete(s, k + n));
        assert.ok(!gone(s, site(k)));
      }
      if (n === 25 || n === 28) {
        assert.ok(gone(s, site('raid')));
        for (const k of ['traceB', 'traceC', 'traceA']) {
          assert.ok(!complete(s, 'deduce' + n, cases[n].solution));
          assert.ok(complete(s, k + n));
          assert.ok(!gone(s, site(k)));
        }
        assert.ok(!complete(s, 'deduce' + n, 2));
        assert.ok(complete(s, 'deduce' + n, n === 25 ? 0 : 1));
      }
      for (const k of ['raid', 'stand']) {
        const p = site(k);
        assert.ok(!gone(s, p) && gone(s, site('tell')));
        assert.equal(fight(s, p.id).enemies[0].art, p.art);
        assert.ok(vigilArt.includes(p.art) && vigilArena(p.id).includes('data-vigil="' + p.id + '"'));
        reward(s, p.id);
        assert.ok(gone(s, p));
      }
      assert.ok(!gone(s, site('tell')));
      if (n === 26) assert.ok(!complete(s, 'tell26'));
      assert.ok(complete(s, 'tell' + n, side));
      assert.ok(gone(s, site('tell')));
    }
    assert.equal(chosen(s, 4), section(29).paths[side]);
    assert.ok(route('dial', maps.dial.entry, maps.dial.sites.find((p) => p.id === 'remnant')!, s.flags));
    assert.ok(!errands.some((e) => s.flags.includes(e.done)));
  }
});

test('守夜人的六件小事可分開或接續辦理，跨圖回訪只給一次謝禮', () => {
  const all = ids.flatMap((m) => maps[m].sites);
  const visit = (id: string, flags: string[]) => {
    const p = all.find((s) => s.id === id)!;
    const v = vigilVisit(p, flags)!;
    assert.ok(v.line.length > 0);
    if (v.flag) flags.push(v.flag);
    return v;
  };
  const chain: string[] = [];
  for (const task of errands) {
    for (const flags of [[], chain]) {
      assert.equal(visit(task.target, flags).flag, undefined);
      assert.equal(visit(task.source, flags).flag, task.found);
      assert.equal(visit(task.source, flags).flag, undefined);
      const result = visit(task.target, flags);
      assert.equal(result.item, task.item);
      assert.equal(result.flag, task.done);
      assert.equal(visit(task.target, flags).item, undefined);
      assert.equal(visit(task.source, flags).flag, undefined);
      if (flags === chain && task.target === 'warmShelf') assert.match(result.line, /錫甲蟲/);
      if (flags === chain && task.target === 'lowWick') assert.match(result.line, /湯杓/);
    }
  }
  assert.equal(chain.length, 12);
  assert.match(visit('wrapHand', chain).line, /睡著/);
  assert.match(visit('pierAunt', chain).line, /鐘匠/);
  assert.notEqual(visit('doorSinger', ['vow4-1']).line, visit('doorSinger', ['vow4-0']).line);
});

test('書脊橋、菜園與食堂都有常通的步道，縫頁、浮板和送餐板能分別縮短路程', () => {
  for(const [n,before,after,x,z] of [[21,25,5,0,2],[22,30,10,-5,-4],[23,13,5,-2,-2]]) {
    const map=reachId(n), m=maps[map];
    const site=(id:string)=>m.sites.find(p=>p.id===id)!;
    assert.equal(site('backWay'+n).to,reachId(n-1));
    if(n<23) assert.equal(site('ahead'+n).to,reachId(n+1));
    else assert.equal(site('depart23').art,'gate');
    for(const flags of [[],['middle'+n]]) {
      const seen=checkPaths(map,flags);
      for(const p of m.sites) assert.ok(seen.has(key(p)),p.id);
      assert.equal(open(map,cell(x,z),flags),!!flags.length);
      const steps=route(map,site('middle'+n),site('tell'+n),flags)!;
      assert.equal(steps.length,flags.length?after:before);
      assert.equal(steps.some(p=>p.x===x && p.z===z),!!flags.length);
      for (const p of m.sites.filter(p=>recipeFoes.includes(p.id)||recipeHands.includes(p.id))) {
        for(let i=0;i<240;i++) {
          const loc=forestPatrol(p.id,p,i/10)!;
          const at=cell(Math.round(loc.x),Math.round(loc.z));
          assert.ok(open(map,at,flags),p.id);
          assert.equal(height(map,at),height(map,p));
          if(recipeHands.includes(p.id)) assert.ok(at.z>=6);
          if(recipeFoes.includes(p.id)) assert.ok(at.z<=1);
        }
      }
    }
  }
  assert.equal(maps.reach22.sites.find(p=>p.to?.startsWith('room-'))?.to,'room-reach22--10-4');
  assert.equal(maps.reach23.sites.find(p=>p.to?.startsWith('room-'))?.to,'room-reach23-10--5');
});
test('兩種食譜都能縫回書脊橋、辨識北畦，再與師傅共餐。支線不擋主線',()=>{
  for(const side of [0,1]) {
    const s=fresh();
    s.flags.push('tell20',decision(3,side));
    assert.equal(conversation(s,21,'see')[0][1],section(21).paths[side][2]);
    for(const n of [21,22,23]) {
      s.location=pos(reachId(n));
      const site=(id:string)=>maps[reachId(n)].sites.find(p=>p.id===id)!;
      const hidden=(id:string)=>gone(s,site(id+n));
      assert.ok(hidden('tell') && locked(s,'middle'+n));
      assert.ok(complete(s,'see'+n) && complete(s,'last'+n));
      if(n===22) {
        assert.ok(site('traceA22').x>0 && site('traceB22').z>0 && site('traceC22').z<0);
        for(const suffix of ['C','A','B']) {
          assert.ok(!complete(s,'deduce22',2));
          assert.ok(complete(s,'trace'+suffix+'22'));
        }
        assert.ok(!complete(s,'deduce22',0) && !complete(s,'deduce22',1) && hidden('raid'));
        assert.ok(complete(s,'deduce22',2) && hidden('raid'));
      }
      assert.ok(complete(s,'middle'+n) && complete(s,'first'+n));
      assert.ok(!hidden('raid') && hidden('stand'));
      for(const id of ['raid'+n,'stand'+n]) {
        assert.ok(!gone(s,site(id)) && hidden('tell'));
        assert.equal(fight(s,id).enemies[0].art,recipeSprites[recipeFoes.indexOf(id)]);
        assert.ok(recipeArena(id).includes(id));
        reward(s,id);
        assert.ok(gone(s,site(id)));
      }
      assert.ok(!hidden('tell') && complete(s,'tell'+n) && hidden('tell'));
      assert.ok(!hidden('first') && !hidden('see'));
    }
    assert.equal(chosen(s,3),section(23).paths[side]);
    assert.equal(section(23).hub,'stacks');
  }
});
test('半枚書籤、第二個春天與圖畫餐牌可跨區回訪，獎勵各領一次',()=>{
  const flags:string[]=[];
  const visit=(id:string)=>{
    const p=ids.flatMap(k=>maps[k].sites).find(p=>p.id===id)!;
    const reply=recipeVisit(p,flags)!;
    if(reply.flag) flags.push(reply.flag);
    return reply;
  };
  for(const id of ['halfSun','spareFurrow','sunOrder','quietDiner']) assert.equal(visit(id).flag,undefined);
  visit('lostTab');
  assert.equal(visit('halfSun').item,0);
  assert.match(visit('soupHost').line,/半張票/);
  visit('inspect-room-reach22--10-4');
  assert.equal(visit('spareFurrow').item,2);
  assert.match(visit('bowlPage').line,/三片新葉/);
  visit('inspect-room-reach23-10--5');
  assert.equal(visit('quietDiner').item,undefined);
  assert.match(visit('sunOrder').line,/菜園送來/);
  assert.equal(visit('quietDiner').item,1);
  for(const id of ['halfSun','spareFurrow','quietDiner']) assert.equal(visit(id).item,undefined);
  assert.deepEqual(flags,['tabFound','tabHome','spareSeed','secondSpring','sunMenu','sunPlate','sunServed']);
});
test('麥粉印刷間的收料、晾紙和校樣間都有安全動線，橫橋能縮短送紙路程', () => {
  const m = maps.reach20;
  const site = (id:string) => m.sites.find(p => p.id === id)!;
  const door = 'enter-room-reach20-10--5';
  assert.equal(site(door).to, 'room-reach20-10--5');
  assert.equal(site('backWay20').to, 'reach19');
  assert.equal(site('ahead20').to, 'reach21');
  for (const id of ['see20','pressBaker','flourRunner','proofChild','proofClip','first20']) {
    assert.ok(route('reach20',m.entry,site(id),[])!.every(p => p.z >= 2),id);
  }
  assert.ok(route('reach20',site('proofClip'),site(door),[])!.every(p => p.x>=5 && p.z>=-3));
  for (const flags of [[],['middle20']]) {
    const seen = checkPaths('reach20',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)),p.id);
    const path = route('reach20',site('middle20'),site('last20'),flags)!;
    assert.equal(path.length, flags.length ? 10 : 20);
    assert.ok(path.some(p => p.x===0 && p.z===(flags.length ? -2 : -8)));
    for (const id of ['flourRunner','raid20','stand20']) {
      for (let i=0;i<180;i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        const tile = cell(Math.round(p.x),Math.round(p.z));
        assert.ok(open('reach20',tile,flags),id);
        assert.equal(height('reach20',tile),height('reach20',site(id)));
        if (id==='flourRunner') assert.equal(tile.z,7);
        if (id==='raid20') assert.ok(tile.x<=-5 && tile.z<=-3);
        if (id==='stand20') assert.ok(tile.x>=3 && tile.z<=-5);
      }
    }
  }
});
test('印刷間可提前校對，冷卻後才出現哨鴉，封版必須二選一才能上書脊橋', () => {
  for (const side of [0,1]) {
    const s = fresh();
    s.location = pos('reach20');
    const hidden = (id:string) => gone(s,maps.reach20.sites.find(p => p.id===id)!);
    assert.ok(locked(s,'see20'));
    s.flags.push('tell19');
    assert.ok(locked(s,'first20') && complete(s,'see20'));
    assert.ok(complete(s,'last20') && complete(s,'middle20') && hidden('raid20'));
    assert.ok(complete(s,'first20') && !hidden('raid20') && hidden('stand20'));
    assert.equal(fight(s,'raid20').enemies[0].art,'cindercrow');
    assert.match(flourArena(false),/ovens/);
    reward(s,'raid20');
    assert.ok(!hidden('stand20') && hidden('tell20'));
    assert.equal(fight(s,'stand20').enemies[0].art,'pagekiln');
    assert.match(flourArena(true),/editions/);
    reward(s,'stand20');
    assert.ok(!hidden('tell20') && !complete(s,'tell20') && locked(s,'see21'));
    assert.ok(complete(s,'tell20',side) && hidden('tell20') && !locked(s,'see21'));
    assert.ok(!complete(s,'tell20',1-side) && !hidden('see20') && !hidden('last20'));
    assert.equal(chosen(s,3),section(20).paths[side]);
  }
});
test('活字巷的鋪面、飯攤與線索在安全區，開通送版橋後能從東邊直上試印臺', () => {
  const m = maps.reach19;
  const site = (id:string) => m.sites.find(p => p.id === id)!;
  const door = 'enter-room-reach19--10-4';
  assert.equal(site(door).to, 'room-reach19--10-4');
  assert.equal(site('backWay19').to, 'reach18');
  assert.equal(site('ahead19').to, 'reach20');
  for (const id of [door,'see19','traceA19','traceB19','traceC19','deduce19','sortMaster','riceSeller','warmSort']) {
    const steps = route('reach19',m.entry,site(id),[])!;
    assert.ok(steps.every(p => p.x <= 5 && p.z >= 2), id);
  }
  for (const flags of [[], ['middle19']]) {
    const seen = checkPaths('reach19',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)),p.id);
    const path = route('reach19',site('middle19'),site('last19'),flags)!;
    assert.equal(path.length,flags.length ? 7 : 37);
    if (flags.length) assert.ok(path.every(p => p.x===6));
    else assert.ok(path.some(p => p.x===-7 && p.z===0));
    for (const id of ['sortRunner','raid19','stand19']) {
      for (let i=0;i<180;i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        const tile = cell(Math.round(p.x),Math.round(p.z));
        assert.ok(open('reach19',tile,flags),id);
        assert.equal(height('reach19',tile),height('reach19',site(id)));
        if (id==='sortRunner') assert.equal(tile.z,8);
        if (id==='raid19') {
          assert.ok(tile.x>=6 && tile.z>=4);
          assert.ok(Math.hypot(p.x-site('riceSeller').x,p.z-site('riceSeller').z) > 1.1);
        }
        if (id==='stand19') assert.ok(tile.x<=-3 && tile.z<=-5);
      }
    }
  }
});
test('活字巷可先排機關、亂序找線索，重試鏡像排字後能完成兩場遭遇及拓印', () => {
  const s = fresh();
  s.location = pos('reach19');
  const hidden = (id:string) => gone(s,maps.reach19.sites.find(p => p.id===id)!);
  assert.ok(locked(s,'see19'));
  s.flags.push('tell18');
  assert.ok(locked(s,'first19') && complete(s,'see19'));
  assert.ok(complete(s,'last19') && complete(s,'middle19'));
  for (const clue of ['traceC19','traceB19','traceA19']) {
    assert.ok(!complete(s,'deduce19',1) && complete(s,clue) && !hidden(clue));
  }
  assert.ok(!complete(s,'deduce19',0) && !complete(s,'deduce19',2) && hidden('raid19'));
  assert.ok(complete(s,'deduce19',1) && !hidden('raid19'));
  assert.equal(fight(s,'raid19').enemies[0].art,'pastemoth');
  assert.match(alleyArena(false),/paste-rack/);
  reward(s,'raid19');
  assert.ok(hidden('stand19') && complete(s,'first19') && !hidden('stand19'));
  assert.equal(fight(s,'stand19').enemies[0].art,'cordfang');
  assert.match(alleyArena(true),/cord-rack/);
  assert.ok(hidden('tell19') && !complete(s,'tell19'));
  reward(s,'stand19');
  assert.ok(!hidden('tell19') && locked(s,'see20'));
  assert.ok(complete(s,'tell19') && hidden('tell19') && !locked(s,'see20'));
});
test('墨雨庭的晾頁廊與攔墨柵各有階梯，浮蓮橋可縮短兩岸的送書路', () => {
  const m = maps.reach18;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  assert.equal(site('backWay18').to, 'stacks');
  assert.equal(site('ahead18').to, 'reach19');
  for (const flags of [[], ['middle18']]) {
    const seen = checkPaths('reach18',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.id);
    const crossing = route('reach18',site('middle18'),cell(4,1),flags)!;
    assert.equal(crossing.length,flags.length ? 8 : 22);
    for (const id of ['pageTurner','raid18','stand18']) {
      for(let i=0;i<180;i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        const tile = cell(Math.round(p.x),Math.round(p.z));
        assert.ok(open('reach18',tile,flags),id);
        assert.equal(height('reach18',tile),height('reach18',site(id)));
        if (id==='pageTurner') assert.ok(tile.x <= -5);
        else assert.ok(tile.x >= 3 && tile.z <= 0);
      }
    }
  }
  for (const id of ['courtClerk','waitingCook','jadeLeaf','plumLeaf','last18']) {
    assert.ok(route('reach18',m.entry,site(id),[])!.every(p => p.x <= 3),id);
  }
  // The catchment is equidistant from either flight. Check both approaches explicitly.
  for (const side of [-1,1]) {
    const steps = route('reach18',cell(7*side,1),site('tell18'),[])!;
    assert.ok(steps.some(p => p.x===7*side && p.z===-4));
    assert.ok(steps.every(p => p.x*side >= 0));
  }
});
test('墨雨庭允許先接字再架橋，兩次巡邏與接字盆按劇情出現，完成後才能進活字巷', () => {
  const s = fresh();
  s.location = pos('reach18');
  s.flags.push('scholar');
  const hidden = (id:string) => gone(s,maps.reach18.sites.find(p => p.id===id)!);
  assert.ok(locked(s,'last18') && hidden('raid18') && hidden('tell18'));
  assert.ok(complete(s,'see18') && complete(s,'last18') && complete(s,'middle18'));
  assert.ok(hidden('raid18') && !hidden('last18') && !hidden('middle18'));
  assert.ok(complete(s,'first18') && !hidden('raid18') && hidden('stand18'));
  assert.equal(fight(s,'raid18').enemies[0].art,'inkcrab');
  assert.match(courtArena(false),/ink-sluice/);
  reward(s,'raid18');
  assert.ok(!hidden('stand18') && !complete(s,'tell18'));
  assert.equal(fight(s,'stand18').enemies[0].art,'inkwatch');
  assert.match(courtArena(true),/moon-door/);
  reward(s,'stand18');
  assert.ok(!hidden('tell18') && locked(s,'see19'));
  assert.ok(complete(s,'tell18') && !locked(s,'see19') && hidden('tell18'));
  assert.ok(!hidden('see18') && !complete(s,'tell18'));
});
test('靜雷隘口的西坡通往哨屋與隘頂，東橋開通後可直上北崖', () => {
  const m = maps.reach17;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  assert.equal(site('enter-room-reach17--10--5').to, 'room-reach17--10--5');
  for (const flags of [[], ['middle17']]) {
    const seen = checkPaths('reach17',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)),p.id);
    const steps = route('reach17',site('middle17'),cell(6,-4),flags)!;
    if (flags.length) assert.equal(steps.length,4);
    else assert.ok(steps.some(t => t.x===-3 && t.z===-6));
    for (const id of ['passPatrol','raid17','stand17']) {
      for(let i=0;i<120;i++) {
        const p = forestPatrol(id,site(id),i/8)!;
        const tile = cell(Math.round(p.x),Math.round(p.z));
        assert.ok(open('reach17',tile,flags),id);
        assert.equal(height('reach17',tile),height('reach17',site(id)));
        if (id!=='passPatrol') assert.ok(tile.x>2);
      }
    }
  }
});
test('隘口白旗收到隘頂後才能回信，兩種警報都能完成高地旅程', () => {
  for(const side of [0,1]) {
    const s=fresh();
    s.location=pos('reach17');
    s.flags.push('tell16',decision(2,side));
    const hidden=(id:string)=>gone(s,maps.reach17.sites.find(p=>p.id===id)!);
    assert.ok(hidden('raid17') && complete(s,'see17') && !hidden('raid17'));
    const spirit = fight(s,'raid17');
    assert.equal(spirit.enemies[0].art,'snowecho');
    assert.match(ridgeArena(spirit),/pass-flags/);
    reward(s,'raid17');
    assert.ok(complete(s,'middle17') && hidden('stand17'));
    assert.ok(complete(s,'first17') && !hidden('stand17'));
    assert.equal(fight(s,'stand17').enemies[0].art,'passguide');
    reward(s,'stand17');
    assert.ok(hidden('tell17') && !complete(s,'tell17'));
    assert.ok(complete(s,'last17') && !hidden('tell17') && complete(s,'tell17'));
    assert.ok(hidden('tell17') && !complete(s,'tell17') && s.flags.includes(decision(2,side)));
  }
});
test('雪松修理站兩翼可繞經南院，搭橋後直通試音廊，巡邏各守一側', () => {
  const m = maps.reach16;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const door = 'enter-room-reach16-10-4';
  assert.equal(site(door).to, 'room-reach16-10-4');
  for (const id of [door, 'cedarMaster', 'sledKid', 'redSled', 'see16', 'traceA16', 'traceB16', 'traceC16', 'deduce16']) {
    assert.ok(route('reach16', m.entry, site(id), [])!.every(p => p.z >= 1), id);
  }
  for (const flags of [[], ['middle16']]) {
    const seen = checkPaths('reach16', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (let x = -2; x <= 2; x++) assert.equal(seen.has(key(cell(x, -4))), !!flags.length);
    const cross = route('reach16', site('middle16'), site('last16'), flags)!;
    if (flags.length) assert.equal(cross.length, 7);
    else assert.ok(cross.some(p => p.z >= 1));
  }
  for (const id of ['raid16', 'stand16', 'cedarHand']) {
    const home = site(id);
    for (let i = 0; i < 160; i++) {
      const p = forestPatrol(id, home, i / 10)!;
      const tile = cell(Math.round(p.x), Math.round(p.z));
      assert.ok(open('reach16', tile), id);
      if (id === 'cedarHand') assert.ok(tile.z >= 1);
      else assert.ok(tile.z < 0 && (id === 'raid16' ? tile.x <= -3 : tile.x >= 3), id);
    }
  }
});
test('雪松修理站可亂序查證音叉，選對左鉤短齒後才能完成兩翼遭遇', () => {
  const s = fresh();
  s.location = pos('reach16');
  const hidden = (id: string) => gone(s, maps.reach16.sites.find(p => p.id === id)!);
  assert.ok(locked(s, 'see16'));
  s.flags.push('tell15');
  assert.ok(!complete(s, 'first16') && complete(s, 'see16'));
  const traces = ['traceC16', 'traceA16', 'traceB16'];
  for (const id of traces) assert.ok(!complete(s, 'deduce16', 2) && complete(s, id));
  assert.ok(!complete(s, 'deduce16', 0) && !complete(s, 'deduce16', 1));
  assert.ok(complete(s, 'deduce16', 2) && hidden('raid16'));
  assert.ok(complete(s, 'first16') && !hidden('raid16'));
  const crow = fight(s, 'raid16');
  assert.equal(crow.enemies[0].art, 'forkcrow');
  assert.ok(ridgeArena(crow).includes('copper-roost'));
  reward(s, 'raid16');
  assert.ok(hidden('raid16') && complete(s, 'middle16') && hidden('stand16'));
  assert.ok(complete(s, 'last16') && !hidden('stand16') && hidden('tell16'));
  const guard = fight(s, 'stand16');
  assert.equal(guard.enemies[0].art, 'cedarguard');
  assert.ok(ridgeArena(guard).includes('test-pipes'));
  reward(s, 'stand16');
  assert.ok(hidden('stand16') && !hidden('tell16') && locked(s, 'see17'));
  assert.ok(complete(s, 'tell16') && !locked(s, 'see17'));
  for (const id of traces) assert.ok(!hidden(id) && !complete(s, id));
});
test('迴風洗衣場由東階登北岸，架橋後直達西岸，巡邏避開送洗動線', () => {
  const m = maps.reach15;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const stops = ['see15', 'hearth15', 'linenRunner', 'washKeeper', 'seamChild', 'clothTags'];
  assert.ok(height('reach15', site('middle15')) < height('reach15', site('last15')));
  for (const flags of [[], ['middle15']]) {
    const seen = checkPaths('reach15', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach15', site('middle15'), site('last15'), flags)!;
    assert.equal(cross.length === 7, !!flags.length);
    for (let z = 0; z <= 2; z++) {
      for (let x = -m.w; x <= m.w; x++) {
        assert.equal(seen.has(key(cell(x, z))), x === 7 || (x === -5 && !!flags.length));
      }
      assert.ok(cross.some(p => p.x === (flags.length ? -5 : 7) && p.z === z));
    }
    const safe = [m.entry, ...stops.flatMap(id => route('reach15', m.entry, site(id), flags)!)];
    for (const id of ['raid15', 'stand15', 'linenRunner']) {
      const home = site(id);
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, home, i / 10)!;
        const tile = cell(Math.round(p.x), Math.round(p.z));
        assert.ok(open('reach15', tile, flags), id);
        assert.ok(id === 'stand15' ? tile.z <= -1 : tile.z >= 3, id);
        if (id !== 'linenRunner') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
});
test('南岸燐蛾戰沿用烘燈狀態，北岸斷弦獸守著舊索', () => {
  const s = fresh();
  s.location = pos('reach15');
  const lit = (id: string) => ridgeArena(fight(s, id)).match(/#ffdf79/g)?.length ?? 0;
  assert.equal(lit('raid15'), 1);
  s.flags.push('first15');
  assert.equal(lit('raid15'), 3);
  assert.equal(lit('stand15'), 0);
  for (const id of ['raid15', 'stand15'])
    assert.equal(fight(s, id).enemies[0].art, maps.reach15.sites.find(p => p.id === id)!.art);
});
test('迴風洗衣場承接觸板或光鏡的約定，三處機關可亂序修復', () => {
  for (const side of [0, 1]) {
    const s = fresh();
    s.location = pos('reach15');
    s.flags.push('tell14', decision(2, side));
    const hidden = (id: string) => gone(s, maps.reach15.sites.find(p => p.id === id)!);
    assert.deepEqual(conversation(s, 15, 'see')[0], ['旁白', voyages[2].paths[side][2]]);
    assert.ok(hidden('raid15') && !complete(s, 'middle15') && complete(s, 'see15'));
    assert.ok(!hidden('raid15') && hidden('stand15'));
    reward(s, 'raid15');
    const seals = ['first15', 'middle15', 'last15'];
    for (const id of side ? seals.reverse() : seals) {
      assert.ok(hidden('stand15') && complete(s, id) && !complete(s, id));
    }
    assert.ok(hidden('raid15') && !hidden('stand15') && hidden('tell15'));
    reward(s, 'stand15');
    assert.ok(hidden('stand15') && !hidden('tell15') && locked(s, 'see16'));
    assert.ok(complete(s, 'tell15') && hidden('tell15') && !locked(s, 'see16'));
  }
});
test('雲鐘分臺北側石橋常通，跨谷橋直達東臺，巡邏避開南側及西側住戶', () => {
  const m = maps.reach14;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const door = 'enter-room-reach14--10--5';
  assert.equal(site(door).to, 'room-reach14--10--5');
  const stops = ['backWay14', 'see14', 'hearth14', 'first14', 'middle14', 'bellRunner', 'bellKeeper', 'flagChild', door];
  for (const flags of [[], ['middle14']]) {
    const seen = checkPaths('reach14', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach14', site('middle14'), site('raid14'), flags)!;
    assert.equal(cross.length === 8, !!flags.length);
    assert.equal(cross.some(p => p.x === 0 && p.z === -6), !flags.length);
    for (let x = -2; x <= 2; x++) {
      assert.ok(seen.has(key(cell(x, -6))));
      assert.equal(seen.has(key(cell(x, 1))), !!flags.length);
    }
    const safe = [m.entry, ...stops.flatMap(id => route('reach14', m.entry, site(id), flags)!)];
    for (const id of ['raid14', 'stand14', 'bellRunner']) {
      const home = site(id);
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, home, i / 10)!;
        assert.ok(open('reach14', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'bellRunner') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
});
test('雲鐘分臺先送飯再看銅環時，巡燈員的旗已經升起', () => {
  const s = fresh();
  assert.match(conversation(s, 14, 'see')[0][1], /半截/);
  s.flags.push('lunchSent');
  assert.match(conversation(s, 14, 'see')[0][1], /一短、一長/);
});
test('雲鐘分臺架橋後依次遭遇泥甲與司夜人，最後的銅線只能接往一座臺', () => {
  for (const side of [0, 1]) {
    const s = fresh();
    s.location = pos('reach14');
    s.flags.push('tell13');
    const hidden = (id: string) => gone(s, maps.reach14.sites.find(p => p.id === id)!);
    assert.ok(!complete(s, 'first14') && complete(s, 'see14'));
    assert.ok(complete(s, 'first14') && hidden('raid14'));
    assert.ok(complete(s, 'middle14') && !hidden('raid14') && hidden('stand14'));
    reward(s, 'raid14');
    assert.ok(hidden('raid14') && !hidden('stand14'));
    reward(s, 'stand14');
    assert.ok(hidden('stand14') && hidden('tell14') && complete(s, 'last14'));
    assert.ok(!hidden('tell14') && !complete(s, 'tell14') && locked(s, 'see15'));
    assert.ok(complete(s, 'tell14', side) && !complete(s, 'tell14', 1 - side));
    assert.ok(hidden('tell14') && !locked(s, 'see15'));
    assert.equal(chosen(s, 2), voyages[2].paths[side]);
  }
});
test('羊毛梯田三層相通，兩坡能繞路，中橋縮短上坡路程，巡邏避開織坊與南坡住戶', () => {
  const m = maps.reach13;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const middle = site('middle13'), upper = site('stand13');
  assert.ok(height('reach13', m.entry) < height('reach13', middle));
  assert.ok(height('reach13', middle) < height('reach13', upper));
  assert.equal(site('enter-room-reach13-10-4').to, 'room-reach13-10-4');
  const detour = route('reach13', middle, upper, [])!;
  for (const flags of [[], ['middle13']]) {
    const seen = checkPaths('reach13', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const x of [-7, 7]) {
      assert.ok(seen.has(key(cell(x, -3))));
      assert.deepEqual(neighbor('reach13', cell(x, -3), 0, -1, flags), cell(x, -4));
    }
    const cross = route('reach13', middle, upper, flags)!;
    assert.equal(cross.length < detour.length, !!flags.length);
    assert.equal(cross.some(p => p.x === 0 && p.z === -4), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 3).flatMap(p => route('reach13', m.entry, p, flags)!);
    for (const id of ['raid13', 'stand13', 'woolHand']) {
      const home = site(id);
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, home, i / 10)!;
        const tile = cell(Math.round(p.x), Math.round(p.z));
        assert.ok(open('reach13', tile, flags), id);
        assert.equal(height('reach13', tile), height('reach13', home), id);
        if (id !== 'woolHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
});
test('羊毛梯田可亂序查證並重看毛線線索，選對黑線後才引出敵人', () => {
  const s = fresh();
  s.location = pos('reach13');
  s.flags.push('tell12');
  const hidden = (id: string) => gone(s, maps.reach13.sites.find(p => p.id === id)!);
  assert.ok(complete(s, 'see13'));
  const traces = ['traceC13', 'traceA13', 'traceB13'];
  for (const id of traces) {
    assert.ok(!complete(s, 'deduce13', 0) && hidden('raid13') && complete(s, id));
  }
  assert.ok(!complete(s, 'deduce13', 1) && !complete(s, 'deduce13', 2) && hidden('raid13'));
  assert.ok(complete(s, 'deduce13', 0) && !hidden('raid13'));
  reward(s, 'raid13');
  assert.ok(hidden('raid13') && complete(s, 'first13') && hidden('stand13'));
  assert.ok(complete(s, 'middle13') && !hidden('stand13'));
  reward(s, 'stand13');
  assert.ok(hidden('stand13') && hidden('tell13') && complete(s, 'last13'));
  assert.ok(!hidden('tell13') && complete(s, 'tell13') && !locked(s, 'see14'));
  for (const id of traces) assert.ok(!hidden(id) && !complete(s, id));
});
test('凍湖樂池南北岸皆能繞行，架橋後可直達西岸，巡邏避開南岸居民', () => {
  const m = maps.reach12;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle12']]) {
    const seen = checkPaths('reach12', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const z of [-4, 4]) assert.ok(seen.has(key(cell(0, z))));
    const cross = route('reach12', site('middle12'), site('last12'), flags)!;
    assert.equal(cross.length === 12, !!flags.length);
    assert.equal(cross.some(p => p.x === 0 && p.z === 0), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 5).flatMap(p => route('reach12', m.entry, p, flags)!);
    for (const id of ['raid12', 'stand12', 'iceHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach12', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'iceHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
});
test('凍湖樂池循鼓聲引出無面衛與殘像，聽完伊朵的回音才能前往羊毛梯田', () => {
  const s = fresh();
  s.flags.push('whistle');
  assert.ok(locked(s, 'see12') && complete(s, 'tuner'));
  s.location = pos('reach12');
  const hidden = (id: string) => gone(s, maps.reach12.sites.find(p => p.id === id)!);
  assert.ok(!complete(s, 'first12') && complete(s, 'see12') && hidden('raid12'));
  assert.ok(complete(s, 'first12') && !hidden('raid12'));
  reward(s, 'raid12');
  assert.ok(hidden('raid12') && complete(s, 'middle12') && hidden('stand12'));
  assert.ok(complete(s, 'last12') && !hidden('stand12') && hidden('tell12'));
  reward(s, 'stand12');
  assert.ok(hidden('stand12') && !hidden('tell12') && locked(s, 'see13'));
  assert.ok(complete(s, 'tell12') && hidden('tell12') && !locked(s, 'see13'));
});
test('逆行貨臺保留兩端通路，接板橫跨車鉤，巡邏避開南側裝貨區', () => {
  const m = maps.reach11;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle11']]) {
    const seen = checkPaths('reach11',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)),p.name);
    const cross = route('reach11',site('middle11'),site('last11'),flags)!;
    assert.equal(cross.length, flags.length ? 11 : 17);
    assert.ok(seen.has(key(cell(-8,1))) && seen.has(key(cell(6,1))));
    assert.equal(cross.some(p => p.x === 1 && p.z === 1), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 4).flatMap(p => route('reach11',m.entry,p,flags)!);
    for (const id of ['raid11','stand11','freightHand']) {
      for (let i=0; i<160; i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        assert.ok(open('reach11',cell(Math.round(p.x),Math.round(p.z)),flags),id);
        if (id !== 'freightHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1),id);
      }
    }
  }
});
test('逆行貨臺能先接橋再查車次，清除燐蛾並修復三處設備後才引出斷弦獸', () => {
  const s = fresh();
  s.location = pos('reach11');
  s.flags.push('tell10');
  const hidden = (id: string) => gone(s,maps.reach11.sites.find(p => p.id === id)!);
  assert.ok(!complete(s,'middle11') && complete(s,'see11') && !hidden('raid11'));
  for (const id of ['middle11','last11','first11']) {
    assert.ok(complete(s,id) && !complete(s,id) && hidden('stand11'));
  }
  reward(s,'raid11');
  assert.ok(hidden('raid11') && !hidden('stand11') && hidden('tell11') && !complete(s,'tell11'));
  reward(s,'stand11');
  assert.ok(!hidden('tell11') && complete(s,'tell11') && hidden('tell11') && !complete(s,'tell11'));
});
test('過夜候車室三張長椅朝南且刷柄在二、三號之間，送炭橋縮短值夜動線', () => {
  const m = maps.reach10;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const seats = m.solids.filter(([,z,,,kind]) => kind === 'bench' && z === 3);
  assert.deepEqual(seats.map(([x])=>x), [-4,0,4]);
  const handle = site('traceB10');
  assert.ok(handle.x > seats[1][0] && handle.x < seats[2][0] && handle.z > seats[1][1]);
  assert.equal(site('tell10').x, seats[2][0]);
  for (const flags of [[], ['middle10']]) {
    const seen = checkPaths('reach10',flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)),p.name);
    const cross = route('reach10',site('middle10'),site('raid10'),flags)!;
    assert.equal(cross.length, flags.length ? 10 : 14);
    assert.ok(seen.has(key(cell(-8,-2))) && seen.has(key(cell(8,-2))));
    assert.equal(cross.some(p => p.x === 0 && p.z === -2), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 0).flatMap(p => route('reach10',m.entry,p,flags)!);
    for (const id of ['raid10','stand10','nightSweeper']) {
      for (let i=0; i<160; i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        assert.ok(open('reach10',cell(Math.round(p.x),Math.round(p.z)),flags),id);
        if (id !== 'nightSweeper') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1),id);
      }
    }
  }
});
test('過夜候車室座次可亂序查證，答錯不驚動值夜間，完成後可重看線索', () => {
  const s = fresh();
  s.location = pos('reach10');
  s.flags.push('tell9');
  const hidden = (id: string) => gone(s,maps.reach10.sites.find(p => p.id === id)!);
  assert.ok(complete(s,'see10') && !complete(s,'deduce10',1));
  for (const id of ['traceC10','traceA10','traceB10','middle10','last10','first10']) {
    assert.ok(hidden('raid10') && complete(s,id) && !hidden(id) && !complete(s,id));
  }
  assert.ok(!complete(s,'deduce10',2) && !complete(s,'deduce10',0) && hidden('raid10'));
  assert.ok(complete(s,'deduce10',1) && !hidden('deduce10') && !hidden('raid10'));
  assert.ok(hidden('stand10') && !complete(s,'tell10'));
  reward(s,'raid10');
  assert.ok(hidden('raid10') && !hidden('stand10') && hidden('tell10'));
  reward(s,'stand10');
  assert.ok(!hidden('tell10') && complete(s,'tell10') && hidden('tell10') && !locked(s,'see11'));
});
test('紅磚轉轍房保留南北繞路，跨線橋能抄近路，巡邏避開夜班學徒的通道', () => {
  const m = maps.reach9;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle9']]) {
    const seen = checkPaths('reach9', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach9',site('middle9'),site('stand9'),flags)!;
    assert.equal(cross.length, flags.length ? 9 : 15);
    assert.ok(seen.has(key(cell(0,-7))) && seen.has(key(cell(0,3))));
    assert.equal(cross.some(p => p.x === 0 && p.z === -3), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 4 || p.x >= 8 || p.id === 'signalOne')
      .flatMap(p => route('reach9',m.entry,p,flags)!);
    for (const id of ['raid9','stand9','switchHand']) {
      for (let i=0; i<160; i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        assert.ok(open('reach9',cell(Math.round(p.x),Math.round(p.z)),flags),id);
        if (id !== 'switchHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1),id);
      }
    }
  }
});
test('轉轍房可先蓋通車印，排除落木與巨像後才露出踏板', () => {
  const s = fresh();
  s.location = pos('reach9');
  s.flags.push('tell8');
  const hidden = (id: string) => gone(s,maps.reach9.sites.find(p => p.id === id)!);
  assert.ok(hidden('raid9') && !complete(s,'first9'));
  for (const id of ['see9','last9','middle9','first9']) {
    assert.ok(complete(s,id) && !hidden(id) && !complete(s,id));
  }
  assert.ok(!hidden('raid9') && hidden('stand9') && !complete(s,'tell9'));
  reward(s,'raid9');
  assert.ok(hidden('raid9') && !hidden('stand9') && hidden('tell9'));
  reward(s,'stand9');
  assert.ok(hidden('stand9') && !hidden('tell9') && complete(s,'tell9') && hidden('tell9') && !locked(s,'see10'));
});
test('零錢鑄所兩座固定橋可繞行，運錢橋縮短路程，巡邏不干擾找零', () => {
  const m = maps.reach8;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle8']]) {
    const seen = checkPaths('reach8', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach8', site('middle8'), site('last8'), flags)!;
    assert.equal(cross.length, flags.length ? 11 : 19);
    for (const z of [-2,-1]) {
      assert.ok(seen.has(key(cell(-7,z))) && seen.has(key(cell(9,z))));
      assert.equal(cross.some(p => p.z === z && p.x === 0), !!flags.length);
    }
    const safe = m.sites.filter(p => p.z >= 3).flatMap(p => route('reach8', m.entry, p, flags)!);
    for (const id of ['raid8','stand8','mintHand']) {
      for (let i=0; i<160; i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        assert.ok(open('reach8',cell(Math.round(p.x),Math.round(p.z)),flags),id);
        if (id !== 'mintHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1),id);
      }
    }
  }
});
test('零錢鑄所機關可亂序修復，兩本帳只容一次抉擇', () => {
  for (const side of [0,1]) {
    const s = fresh();
    s.location = pos('reach8');
    s.flags.push('tell7');
    const hidden = (id: string) => gone(s,maps.reach8.sites.find(p => p.id === id)!);
    assert.ok(!complete(s,'last8'));
    for (const id of ['see8','last8','middle8','first8']) {
      assert.ok(hidden('raid8') && complete(s,id) && !hidden(id) && !complete(s,id));
    }
    assert.ok(!hidden('raid8') && hidden('stand8'));
    reward(s,'raid8');
    assert.ok(hidden('raid8') && !hidden('stand8') && hidden('tell8'));
    reward(s,'stand8');
    assert.ok(!hidden('tell8') && !complete(s,'tell8') && complete(s,'tell8',side));
    assert.ok(hidden('tell8') && !complete(s,'tell8',1-side) && !locked(s,'see9'));
    assert.ok(s.flags.includes('vow1-'+side) && !s.flags.includes('vow1-'+(1-side)));
  }
});
test('行李山分揀帶兩端皆可繞行，滑槽接橋後縮短跨庫路線，旅客調查不會碰上巡邏', () => {
  const m = maps.reach7;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle7']]) {
    const seen = checkPaths('reach7', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach7', site('middle7'), site('last7'), flags)!;
    assert.equal(cross.length, flags.length ? 8 : 14);
    assert.ok(seen.has(key(cell(0,-8))) && seen.has(key(cell(0,6))));
    assert.equal(cross.some(p => p.z === -3 && p.x === 0), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 3 || p.to === 'room-reach7-10--5' || ['traceC7','bellGran'].includes(p.id))
      .flatMap(p => route('reach7',m.entry,p,flags)!);
    for (const id of ['raid7','stand7','trunkHand']) {
      for (let i=0; i<160; i++) {
        const p = forestPatrol(id,site(id),i/10)!;
        assert.ok(open('reach7',cell(Math.round(p.x),Math.round(p.z)),flags),id);
        if (id !== 'trunkHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1),id);
      }
    }
  }
  const old = JSON.stringify({version:2,placements:{traceB7:pos('reach7',cell(0,3)),last7:pos('reach7',site('bellCart'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old,true);
  assert.ok(open('reach7',placements.traceB7));
  assert.notEqual(key(placements.last7),key(site('bellCart')));
});
test('行李山可亂序核票，答錯不開戰，證物和機關完成後可再查', () => {
  const s = fresh();
  s.location = pos('reach7');
  s.flags.push('tell6');
  const hidden = (id: string) => gone(s, maps.reach7.sites.find(p => p.id === id)!);
  assert.ok(complete(s,'see7') && !complete(s,'deduce7',2));
  for (const id of ['traceC7','traceA7','traceB7','last7','middle7','first7']) {
    assert.ok(hidden('raid7') && complete(s,id) && !hidden(id) && !complete(s,id));
  }
  assert.ok(!complete(s,'deduce7',0) && hidden('raid7'));
  assert.ok(complete(s,'deduce7',2) && !hidden('deduce7') && !hidden('raid7'));
  assert.ok(hidden('stand7') && !complete(s,'tell7'));
  reward(s,'raid7');
  assert.ok(hidden('raid7') && !hidden('stand7') && hidden('tell7'));
  reward(s,'stand7');
  assert.ok(!hidden('tell7') && complete(s,'tell7') && hidden('tell7') && !locked(s,'see8'));
});
test('煤雨街的西平交道始終通行，貨軌橋縮短北口路線，巡邏避開通勤街', () => {
  const m = maps.reach6;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle6']]) {
    const seen = checkPaths('reach6', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach6', site('middle6'), site('raid6'), flags)!;
    assert.equal(cross.length, flags.length ? 6 : 22);
    assert.ok(seen.has(key(cell(-7,-2))) && seen.has(key(cell(-6,-2))));
    assert.equal(cross.some(p => p.z === -2 && p.x >= 2), !!flags.length);
    const safe = m.sites.filter(p => p.z >= 0).flatMap(p => route('reach6',m.entry,p,flags)!);
    for (const id of ['raid6','stand6','coalHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach6',cell(Math.round(p.x),Math.round(p.z)),flags), id);
        if (id !== 'coalHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z) > 1.1), id);
      }
    }
  }
  const old = JSON.stringify({version:2,placements:{first6:pos('reach6',cell(5,4)),middle6:pos('reach6',cell(2,-2))}});
  assert.throws(() => readLayout(old));
  for (const p of Object.values(readLayout(old,true).placements)) assert.ok(open('reach6',p));
});
test('煤雨街的票根隨清水浮出，解印可亂序，回音等兩場戰鬥結束才出現', () => {
  const s = fresh();
  s.location = pos('reach6');
  s.flags.push('bardReturn');
  const hidden = (id: string) => gone(s, maps.reach6.sites.find(p => p.id === id)!);
  assert.ok(hidden('wetStar') && !complete(s,'middle6'));
  for (const id of ['see6','last6','middle6','first6']) {
    assert.ok(hidden('raid6') && complete(s,id) && !hidden(id) && !complete(s,id));
  }
  assert.ok(!hidden('wetStar') && reward(s,'wetStar') && hidden('wetStar') && !reward(s,'wetStar'));
  assert.ok(!hidden('raid6') && hidden('stand6') && !complete(s,'tell6'));
  reward(s,'raid6');
  assert.ok(hidden('raid6') && !hidden('stand6') && hidden('tell6'));
  reward(s,'stand6');
  assert.ok(!hidden('tell6') && complete(s,'tell6') && hidden('tell6') && !locked(s,'see7'));
});
test('退潮堤兩岸可繞行，纜橋縮短一半路程，退潮後舊堤露出', () => {
  const m = maps.reach5;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle5'], ['middle5','tell5']]) {
    const seen = checkPaths('reach5', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const cross = route('reach5', site('middle5'), cell(5,0), flags)!;
    assert.equal(cross.length, flags.includes('middle5') ? 8 : 16);
    assert.equal(seen.has(key(cell(-8,-5))), flags.includes('tell5'));
    const safe = m.sites.filter(p => p.to || ['see5','hearth5','lineHand','rollKeeper','knotBoy'].includes(p.id))
      .flatMap(p => route('reach5', m.entry, p, flags)!);
    for (const id of ['raid5','stand5','lineHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach5', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'lineHand') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z) > 1.1), id);
      }
    }
  }
  const old = JSON.stringify({version: 2, placements: {middle5: pos('reach5',cell(-7,-6)), first5: pos('reach5',cell(0,-2))}});
  assert.throws(() => readLayout(old));
  for (const p of Object.values(readLayout(old,true).placements)) assert.ok(open('reach5',p));
});
test('退潮堤可先點名或架橋，擊退巨像後才會收到回應並開放西巷', () => {
  const s = fresh();
  s.location = pos('reach5');
  s.flags.push('tell4');
  const hidden = (id: string) => gone(s, maps.reach5.sites.find(p => p.id === id)!);
  assert.ok(hidden('raid5') && hidden('tell5') && !complete(s,'last5'));
  for (const id of ['see5','last5','middle5','first5']) {
    assert.ok(complete(s,id) && !hidden(id) && !complete(s,id));
  }
  assert.ok(!hidden('raid5') && hidden('stand5') && !complete(s,'tell5'));
  reward(s,'raid5');
  assert.ok(hidden('raid5') && !hidden('stand5') && hidden('tell5'));
  reward(s,'stand5');
  assert.ok(hidden('stand5') && !hidden('tell5') && complete(s,'tell5') && hidden('tell5'));
  assert.ok(!gone(s, maps.quay.sites.find(p => p.id === 'chalk')!));
});
test('鯨骨燈塔的調查和換班路線避開戰鬥，鯨背橋跨過魚道', () => {
  const m = maps.reach4;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle4']]) {
    const seen = checkPaths('reach4', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    const path = route('reach4', site('middle4'), site('last4'), flags)!;
    assert.equal(path.length, flags.length ? 7 : 13);
    for (const z of [0,-1,-2]) {
      assert.ok(seen.has(key(cell(1, z))));
      assert.equal(path.some(p => p.x === -3 && p.z === z), !!flags.length);
    }
    const safe = m.sites.filter(p => p.to || ['hearth4','see4','pilotHand','wickKeeper','fishCounter',
      'ribMarks','traceA4','traceB4','traceC4','deduce4'].includes(p.id)).flatMap(p => route('reach4', m.entry, p, flags)!);
    // The pump opens the fishway and wakes the guard at the same time.
    const pump = route('reach4', site('fishCounter'), site('first4'), flags, interactionRange(site('first4')))!.at(-1)!;
    safe.push(pump, ...route('reach4', pump, site('fishCounter'), flags, interactionRange(site('fishCounter')))!);
    for (const id of ['raid4', 'stand4', 'pilotHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach4', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'pilotHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
  const old = JSON.stringify({version: 2, placements: {first4: pos('reach4', cell(6, 2)), last4: pos('reach4', site('pilotHand'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old, true);
  assert.ok(open('reach4', placements.first4));
  assert.notEqual(key(placements.last4), key(site('pilotHand')));
});
test('燈芯可亂序調查，解開湯鍋之謎後仍能回看線索，兩側守衛分段出現', () => {
  const site = (id: string) => maps.reach4.sites.find(p => p.id === id)!;
  const s = fresh();
  s.location = pos('reach4');
  s.flags.push('tell3');
  assert.ok(complete(s, 'see4') && !complete(s, 'deduce4', cases[4].solution));
  for (const id of ['traceB4','traceC4','traceA4','last4','middle4','first4']) {
    assert.ok(complete(s, id) && !gone(s, site(id)) && !complete(s, id));
  }
  assert.ok(!complete(s, 'deduce4', 1) && gone(s, site('raid4')));
  assert.ok(complete(s, 'deduce4', cases[4].solution) && !gone(s, site('deduce4')));
  assert.ok(!gone(s, site('raid4')) && gone(s, site('stand4')));
  reward(s, 'raid4');
  assert.ok(!gone(s, site('stand4')) && gone(s, site('tell4')));
  reward(s, 'stand4');
  assert.ok(!gone(s, site('tell4')) && complete(s, 'tell4') && !complete(s, 'tell4'));
});
test('蓑衣里能繞行南北兩埠，放橋後可直達排水口，領衣與進店路線避開巡邏', () => {
  const m = maps.reach3;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const racks = m.solids.filter(p => p[4] === 'drying');
  assert.equal(racks.reduce((n, p) => n + p[2], 0), 12);
  for (const flags of [[], ['middle3']]) {
    const seen = checkPaths('reach3', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const z of [5, -8]) assert.ok(seen.has(key(cell(0, z))));
    const path = route('reach3', site('middle3'), site('last3'), flags)!;
    assert.equal(path.length, flags.length ? 8 : 20);
    assert.equal(path.some(p => p.x === 0 && p.z === -2), !!flags.length);
    const safe = m.sites.filter(p => p.to || ['hearth3','see3','rainChild','rainTailor','porridge','oldDoors'].includes(p.id))
      .flatMap(p => route('reach3', m.entry, p, flags)!);
    for (const id of ['raid3', 'stand3', 'rainTailor']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach3', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'rainTailor') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
  const s = fresh();
  s.location = pos('reach3');
  s.flags.push('tell2', 'vow0-1');
  assert.ok(gone(s, site('raid3')) && gone(s, site('stand3')));
  for (const id of ['see3', 'last3', 'middle3', 'first3']) {
    assert.ok(complete(s, id) && !gone(s, site(id)) && !complete(s, id));
  }
  assert.ok(!gone(s, site('raid3')) && gone(s, site('stand3')));
  reward(s, 'raid3');
  assert.ok(gone(s, site('raid3')) && !gone(s, site('stand3')) && gone(s, site('tell3')));
  reward(s, 'stand3');
  assert.ok(!gone(s, site('tell3')) && complete(s, 'tell3') && !complete(s, 'tell3'));
  const old = JSON.stringify({version: 2, placements: {first3: pos('reach3', cell(0, -2)), last3: pos('reach3', site('rainChild'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old, true);
  assert.ok(open('reach3', placements.first3));
  assert.notEqual(key(placements.last3), key(site('rainChild')));
});
test('鹽花苗圃兩岸能繞行，浮冰接通捷徑，巡邏不打擾育苗與返程', () => {
  const m = maps.reach2;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle2']]) {
    const seen = checkPaths('reach2', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const x of [-7, 7]) {
      for (let z = -4; z <= 5; z++) assert.ok(seen.has(key(cell(x, z))));
    }
    const path = route('reach2', site('middle2'), site('raid2'), flags)!;
    assert.equal(path.length, flags.length ? 9 : 19);
    assert.equal(path.some(p => p.x === 0 && p.z === 0), !!flags.length);
    const safe = m.sites.filter(p => p.z > 0 || p.to).flatMap(p => route('reach2', m.entry, p, flags)!);
    for (const id of ['raid2', 'stand2', 'waterHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach2', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'waterHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
  const old = JSON.stringify({version: 2, placements: {first2: pos('reach2', cell(0, 0)), last2: pos('reach2', site('waterHand'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old, true);
  assert.ok(open('reach2', placements.first2));
  assert.notEqual(key(placements.last2), key(site('waterHand')));
});
test('鹽花苗圃可先照亮母株，兩場遭遇依次出現，救援抉擇只記一次', () => {
  const site = (id: string) => maps.reach2.sites.find(p => p.id === id)!;
  for (const side of [0, 1]) {
    const s = fresh();
    s.location = pos('reach2');
    s.flags.push('tell1');
    for (const id of ['see2', 'last2', 'first2', 'middle2']) {
      assert.ok(gone(s, site('raid2')));
      assert.ok(complete(s, id) && !gone(s, site(id)) && !complete(s, id));
    }
    assert.ok(!gone(s, site('raid2')) && gone(s, site('stand2')));
    reward(s, 'raid2');
    assert.ok(gone(s, site('raid2')) && !gone(s, site('stand2')) && gone(s, site('tell2')));
    reward(s, 'stand2');
    assert.ok(!gone(s, site('tell2')) && !complete(s, 'tell2'));
    assert.ok(complete(s, 'tell2', side) && !complete(s, 'tell2', 1 - side));
    assert.equal(chosen(s, 0), voyages[0].paths[side]);
  }
});
test('螺號工棚的線索留在現場，調查區避開巡邏，吊橋連接兩座試音臺', () => {
  const m = maps.reach1;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle1']]) {
    const seen = checkPaths('reach1', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const x of [-4, 0, 4]) assert.ok(!seen.has(key(cell(x, 2))));
    const path = route('reach1', site('middle1'), site('stand1'), flags)!;
    assert.equal(path.length, flags.length ? 13 : 25);
    assert.equal(path.some(p => p.x === -2 && p.z === -5), !!flags.length);
    const safe = m.sites.filter(p => p.to || ['hearth1', 'see1', 'shellChild', 'hornMaker', 'cordHand', 'bellCast',
      'traceA1', 'traceB1', 'traceC1', 'deduce1'].includes(p.id)).flatMap(p => route('reach1', m.entry, p, flags)!);
    for (const id of ['raid1', 'stand1', 'cordHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach1', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'cordHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
  const s = fresh();
  s.location = pos('reach1');
  s.flags.push('tell0', 'see1');
  assert.ok(gone(s, site('raid1')) && gone(s, site('stand1')));
  for (const id of ['traceC1', 'traceA1', 'traceB1']) {
    assert.ok(complete(s, id) && !gone(s, site(id)) && !complete(s, id));
  }
  assert.ok(complete(s, 'deduce1', cases[1].solution) && !gone(s, site('raid1')));
  for (const id of ['last1', 'middle1', 'first1']) assert.ok(complete(s, id) && !gone(s, site(id)));
  assert.ok(gone(s, site('stand1')));
  reward(s, 'raid1');
  assert.ok(gone(s, site('raid1')) && !gone(s, site('stand1')));
  const old = JSON.stringify({version: 2, placements: {see1: pos('reach1', cell(0, 2)), last1: pos('reach1', site('cordHand'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old, true);
  assert.ok(open('reach1', placements.see1));
  assert.notEqual(key(placements.last1), key(site('cordHand')));
});
test('倒影漁市有兩條繞行路，洗魚槽通水後可由浮橋直達分魚所', () => {
  const m = maps.reach0;
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  for (const flags of [[], ['middle0']]) {
    const seen = checkPaths('reach0', flags);
    for (const p of m.sites) assert.ok(seen.has(key(p)), p.name);
    for (const z of [-7, 5]) assert.ok(seen.has(key(cell(-1, z))));
    const path = route('reach0', site('middle0'), site('last0'), flags)!;
    assert.equal(path.some(p => p.x === -1 && p.z === -2), !!flags.length);
    assert.equal(path.length === 8, !!flags.length);
    const safe = m.sites.filter(p => p.to || ['hearth0', 'see0', 'fishWife', 'fishCat', 'bowlChild'].includes(p.id))
      .flatMap(p => route('reach0', m.entry, p, flags)!);
    for (const id of ['raid0', 'stand0', 'scaleHand']) {
      for (let i = 0; i < 160; i++) {
        const p = forestPatrol(id, site(id), i / 10)!;
        assert.ok(open('reach0', cell(Math.round(p.x), Math.round(p.z)), flags), id);
        if (id !== 'scaleHand') assert.ok(safe.every(t => Math.hypot(t.x - p.x, t.z - p.z) > 1.1), id);
      }
    }
  }
  const s = fresh();
  s.location = pos('reach0');
  s.flags.push('hunt', 'see0');
  assert.ok(gone(s, site('raid0')) && gone(s, site('stand0')));
  for (const id of ['last0', 'middle0', 'first0']) {
    assert.ok(complete(s, id));
    assert.ok(!gone(s, site(id)) && !complete(s, id));
  }
  assert.ok(!gone(s, site('raid0')) && gone(s, site('stand0')));
  reward(s, 'raid0');
  assert.ok(gone(s, site('raid0')) && !gone(s, site('stand0')));
  const old = JSON.stringify({version: 2, placements: {see0: pos('reach0', cell(0, 0)), first0: pos('reach0', site('fishCat'))}});
  assert.throws(() => readLayout(old));
  const {placements} = readLayout(old, true);
  assert.ok(open('reach0', placements.see0));
  assert.notEqual(key(placements.first0), key(site('fishCat')));
});
test('鐘塔兩側止爪不影響主線，營火、鐘面與掛鐘臺依序開放', () => {
  const s=fresh(), m=maps.spire;
  s.location=pos('spire');
  const point=(id:string)=>m.sites.find(p=>p.id===id)!;
  for(const stage of [[],['lastFire'],['lastFire','eclipse']]){
    for(const brakes of [[],['westPawl'],['eastPawl'],['westPawl','eastPawl']]){
      s.flags=[...stage,...brakes];
      const seen=checkPaths('spire',s.flags);
      for(const p of m.sites) {
        const reachable=p.id==='eclipse'?stage.length>0:['firstSign','sunrise'].includes(p.id)?stage.length===2:true;
        assert.equal(seen.has(key(p)),reachable,p.name);
      }
      for (const x of [-5,5]) assert.equal(seen.has(key(cell(x,0))),brakes.length===2);
      assert.equal(gone(s,point('relayKit')),brakes.length!==2);
      assert.equal(gone(s,point('eclipse')),stage.length!==1);
      assert.equal(gone(s,point('sunrise')),stage.length!==2);
    }
  }
  for(const id of ['westPawl','eastPawl']){
    const path=(extra:string[])=>route('spire',point(id),point('eclipse'),['lastFire',...extra])!;
    assert.ok(path(['westPawl','eastPawl']).length<path([]).length);
  }
  const safe=['lastFire','towerLog','spireLight','strikeGuide','backDial'].flatMap(id=>route('spire',m.entry,point(id),[])!);
  for (const id of ['eclipse','oilSlimes']) {
    for(let i=0;i<120;i++){
      const p=forestPatrol(id,point(id),i/10)!;
      const tile=cell(Math.round(p.x),Math.round(p.z));
      assert.ok(open('spire',tile,['lastFire']) && height('spire',tile)===height('spire',point(id)));
      assert.ok(safe.every(t=>Math.hypot(p.x-t.x,p.z-t.z)>1.1));
    }
  }
  const old=JSON.stringify({version:2,placements:{lastFire:pos('spire',cell(0,-9)),eclipse:pos('spire',cell(0,-6))}});
  assert.throws(()=>readLayout(old));
  const {placements}=readLayout(old,true);
  assert.ok(open('spire',placements.lastFire));
  assert.ok(open('spire',placements.eclipse,['lastFire']));
});
test('月蝕迴廊的四塔隨時可訪，兩側便橋與第十三扇門依進度開放', () => {
  const s = fresh(), m = maps.dial;
  s.location = pos('dial');
  const point = (id: string) => m.sites.find(p => p.id === id)!;
  const stages = ['oath','tell29','remnant','orrery'];
  for (let i=0;i<=stages.length;i++) {
    for (const cache of [false,true]) {
      s.flags = [...stages.slice(0,i), ...(cache ? ['starCrows','skyCache'] : [])];
      const seen = checkPaths('dial',s.flags);
      for(const p of m.sites) {
        const reachable = p.id==='toSpire' ? i===4 : p.id==='oldGrip'||p.id==='remnant' ? i>=2 : true;
        assert.equal(seen.has(key(p)), reachable, p.id);
      }
      for(const [id,visible] of Object.entries({oldGrip:i>=2, remnant:i===2, toSpire:i===4, skyCache:!cache, starCrows:!cache}))
        assert.equal(gone(s,point(id)), !visible, id);
      assert.equal(seen.has(key(cell(-7,-3))),i>=3);
      assert.equal(seen.has(key(cell(7,-3))),cache);
    }
  }
  // Earlier clears predate the six journeys and may have no tell29.
  assert.ok(route('dial',m.entry,point('oldGrip'),['remnant']));
  for(const [id,x,flag] of [['skyCache',7,'skyCache'],['remnant',-7,'remnant']] as const){
    const path = (flags:string[])=> route('dial',point(id),cell(x,-5),['tell29',...flags])!;
    assert.ok(path([flag]).length < path([]).length);
  }
  const safe = m.sites.filter(p => p.to || ['dialLight','watchRoll','oath','orrery'].includes(p.id))
    .flatMap(p=>route('dial',m.entry,p,stages)!);
  for(const id of ['starCrows','remnant']){
    for(let i=0;i<120;i++){
      const p=forestPatrol(id,point(id),i/10)!;
      assert.ok(open('dial',cell(Math.round(p.x),Math.round(p.z)),['tell29']));
      assert.ok(safe.every(t=>Math.hypot(p.x-t.x,p.z-t.z)>1.1));
    }
  }
  const old=JSON.stringify({version:2,placements:{oath:pos('dial',cell(0,-8)),skyCache:pos('dial',cell(-6,0))}});
  assert.throws(()=>readLayout(old));
  for(const p of Object.values(readLayout(old,true).placements)) assert.ok(open('dial',p));
});
test('白頁密室可略過兩翼，捲簾、誓頁、借閱區與鐘門各自按進度開放', () => {
  const s = fresh(), m = maps.vault;
  s.location = pos('vault');
  const point = (id: string) => m.sites.find(p => p.id === id)!;
  const occupied = new Set<string>();
  for (const [x,z,w,d] of m.solids) {
    for (let i=0;i<w;i++) for (let j=0;j<d;j++) {
      const tile=key(cell(x-(w-1)/2+i,z-(d-1)/2+j));
      assert.ok(!occupied.has(tile), tile);
      occupied.add(tile);
    }
  }
  const stages = ['proof', 'pagekeeper', 'ledger'];
  for (let i = 0; i <= stages.length; i++) {
    for (const blind of [false, true]) {
      s.flags = [...stages.slice(0, i), ...(blind ? ['blind'] : [])];
      const seen = checkPaths('vault', s.flags);
      for (const [id, visible] of Object.entries({nightLetter: blind, pagekeeper: i === 1, ledger: i >= 2, toDial: i === 3})) {
        assert.equal(gone(s, point(id)), !visible, id);
        assert.equal(seen.has(key(point(id))), id === 'pagekeeper' ? i >= 1 : visible, id);
      }
      for (const id of ['library','proof','flour','vaultLight','blind','waxKit'])
        assert.ok(seen.has(key(point(id))), id);
    }
  }
  const safe = ['proof', 'flour', 'vaultLight', 'blind'].flatMap(id => route('vault',m.entry,point(id),[])!);
  for (const id of ['bookMoths','pagekeeper']) {
    for (let i = 0; i < 120; i++) {
      const p = forestPatrol(id,point(id),i/10)!;
      const tile = cell(Math.round(p.x), Math.round(p.z));
      assert.ok(open('vault',tile,['proof']) && height('vault',tile) === height('vault',point(id)));
      assert.ok(safe.every(t => Math.hypot(p.x-t.x,p.z-t.z)>1.1));
    }
  }
  for (const id of ['bookMoths','waxKit']) {
    assert.ok(reward(s,id) && gone(s,point(id)));
    assert.ok(!reward(s,id));
  }
  const old = JSON.stringify({version:2,placements:{proof:pos('vault',cell(0,-5)),blind:pos('vault',cell(6,-5))}});
  assert.throws(() => readLayout(old));
  for (const p of Object.values(readLayout(old,true).placements)) assert.ok(open('vault',p));
});
test('不眠書庫的送書架能抄近路，只有修好索引才可進密室', () => {
  const s = fresh(), m = maps.stacks;
  s.location = pos('stacks');
  const point = (id: string) => m.sites.find(p => p.id === id)!;
  for (const solved of [false, true]) {
    for (const raised of [false, true]) {
      s.flags = [...(raised ? ['shelfLatch'] : []), ...(solved ? ['catalog'] : [])];
      const seen = checkPaths('stacks', s.flags);
      for (const p of m.sites) assert.equal(seen.has(key(p)), p.id !== 'toVault' || solved, p.name);
      assert.equal(seen.has(key(cell(5, 2))), raised);
      assert.equal(gone(s, point('toVault')), !solved);
    }
  }
  const crossing = (flags: string[]) => route('stacks', point('recipe'), point('scholar'), flags)!;
  assert.ok(crossing(['shelfLatch']).length < crossing([]).length);
  const safe = ['scholar', 'embark3', 'borrower', 'catalog', 'recipe', 'inkMarket'].flatMap(
    id => route('stacks', m.entry, point(id), [])!,
  );
  for (const id of ['binder', 'spill']) {
    for (let i = 0; i < 120; i++) {
      const p = forestPatrol(id, point(id), i / 10)!;
      assert.ok(open('stacks', cell(Math.round(p.x), Math.round(p.z))), id);
      if (id === 'spill') assert.ok(safe.every(t => Math.hypot(p.x - t.x, p.z - t.z) > 1.1));
    }
  }
  assert.deepEqual(encounters.spill,['inkblot','inkblot']);
  for (const id of ['inkCase','spill','recipe']) {
    assert.ok(!gone(s,point(id)));
    assert.ok(reward(s,id));
    assert.ok(gone(s,point(id)));
  }
  const old = JSON.stringify({version: 2, placements: { scholar: pos('stacks', cell(5, 2)) }});
  assert.throws(() => readLayout(old));
  assert.ok(open('stacks',readLayout(old,true).placements.scholar));
});
test('風琴岬檢修蓋是捷徑，五音開風門，鳴鷲離開才露出回信', () => {
  const s = fresh(), m = maps.pipes;
  s.location = pos('pipes');
  const site = (id: string) => m.sites.find(p => p.id === id)!;
  const west = site('organ'), east = site('flute');
  assert.ok(route('pipes', west, east, ['windValve'])!.length < route('pipes', west, east, [])!.length);
  for (const flags of [[], ['organ'], ['organ','gale']]) {
    for (const valve of [[], ['windValve']]) {
      s.flags = ['windNote', ...flags, ...valve];
      const seen = checkPaths('pipes', s.flags);
      for (const p of m.sites) {
        const unlocked = p.id === 'gale' ? flags.length > 0 : ['toStacks','reply'].includes(p.id) ? flags.length === 2 : true;
        assert.equal(seen.has(key(p)), unlocked, p.name);
      }
      assert.equal(gone(s,site('gale')), flags.length !== 1);
      assert.equal(gone(s,site('reply')), flags.length !== 2);
      assert.equal(seen.has(key(cell(3, 4))), valve.length > 0);
    }
  }
  for (const id of ['cliffFlock','gale']) {
    const home = site(id);
    for (let i = 0; i < 140; i++) {
      const p = forestPatrol(id, home, i / 10)!;
      const q = cell(Math.round(p.x), Math.round(p.z));
      assert.ok(open('pipes', q, ['organ']));
      assert.equal(height('pipes', q), height('pipes', home));
      assert.ok(Math.hypot(p.x - west.x, p.z - west.z) > 1.45);
    }
  }
  const old = JSON.stringify({ version: 2, placements: { organ: pos('pipes',cell(-3,3)) } });
  assert.throws(() => readLayout(old));
  assert.ok(open('pipes',readLayout(old,true).placements.organ));
});
test('鳴風高地繞湖、渡板與東階相通，兩側獸群不截斷村路', () => {
  const m = maps.ridge;
  const point = (id: string) => m.sites.find(p => p.id === id)!;
  const dock = cell(0, 4), pass = cell(0, -7);
  const safe = [m.entry];
  for (const flags of [[], ['lakeWinch']]) {
    const seen = checkPaths('ridge', flags);
    for (const site of m.sites) assert.ok(seen.has(key(site)), site.name);
    assert.equal(seen.has(key(cell(0, 0))), flags.length > 0);
    assert.ok(!seen.has(key(cell(-2, 0))));
    assert.ok(seen.has(key(cell(9, -6))));
    for (const id of ['tuner','embark2','windNote','toPipes','expressBack'])
      safe.push(...route('ridge', safe.at(-1)!, point(id), flags)!);
  }
  assert.ok(route('ridge', dock, pass, ['lakeWinch'])!.length < route('ridge', dock, pass, [])!.length);
  for (const id of ['windPack','frost','soupRunner']) {
    const home = point(id);
    for(let i = 0; i < 240; i++) {
      const p = forestPatrol(id, home, i / 10)!;
      const tile = cell(Math.round(p.x), Math.round(p.z));
      assert.ok(open('ridge', tile), id);
      assert.equal(height('ridge', home),height('ridge',tile));
      if (id !== 'soupRunner') assert.ok(safe.every(t => Math.hypot(t.x-p.x,t.z-p.z)>1.1), id);
    }
  }
  const old = JSON.stringify({version: 2, placements: {tuner: pos('ridge', cell(0, 0))}});
  assert.throws(() => readLayout(old));
  assert.ok(open('ridge', readLayout(old, true).placements.tuner));
  const s = fresh();
  s.location = pos('ridge');
  for (const id of ['windPack','frost','snowKit','reed']) {
    assert.ok(!gone(s, point(id)));
    reward(s,id);
    assert.ok(gone(s, point(id)));
  }
  reward(s, 'lakeWinch');
  assert.ok(!gone(s,point('lakeWinch')));
});
test('夜行列車分段通行，郵車投信和車頭決戰都不必進入行李車', () => {
  const s = fresh();
  const point = (id: string) => maps.train.sites.find(p => p.id === id)!;
  s.location = pos('train');
  for (const flags of [[], ['porter'], ['porter', 'cargoBrake'], ['porter', 'ticket'], ['porter', 'ticket', 'railkeeper']]) {
    s.flags = ['shunt', ...flags];
    const seen = checkPaths('train', s.flags);
    for (const [flag, points] of [
      ['shunt', ['coachLight', 'windowSon', 'platform', 'porter']],
      ['porter', ['ticket', 'post', 'cargoBrake']],
      ['cargoBrake', ['stowaway', 'railKit']],
      ['ticket', ['dispatch', 'railkeeper']],
      ['railkeeper', ['whistle', 'toRidge']],
    ] as const) {
      for (const id of points) {
        const site = point(id);
        assert.equal(seen.has(key(site)), s.flags.includes(flag), id);
        assert.equal(!gone(s, site), s.flags.includes(flag) && (!encounters[id] || !s.flags.includes(id)), id);
      }
    }
  }
  s.flags.push('rush');
  assert.ok(gone(s, point('knitting')));
  s.flags = ['porter', 'ticket', 'stay'];
  assert.ok(!gone(s, point('knitting')));
  const old = JSON.stringify({version: 2, placements: {porter: pos('train', cell(3, 0))}});
  assert.throws(() => readLayout(old));
  assert.ok(open('train', readLayout(old, true).placements.porter));
  for (const id of ['porter', 'supper', 'stowaway']) {
    for (let i = 0; i < 300; i++) {
      const { x, z } = forestPatrol(id, point(id), i / 10)!;
      assert.ok(open('train', cell(Math.round(x), Math.round(z)), trainFlags), id);
      if (id === 'stowaway') assert.ok(x > 21);
    }
  }
});
test('巡軌人兩路供電與減傷一致，最後一盞燈熄滅才解除保護', () => {
  const s = fresh();
  s.location = pos('train', cell(-17, 0));
  const b = fight(s, 'railkeeper');
  b.queue = ['lien', 'loren', 'e0'];
  const attack = () => act(b, {kind: 'attack', target: 'e0'}).hits[0].amount;
  const guarded = attack();
  assert.ok(trainArena(b).includes('data-feed="e1"'));
  b.enemies[1].hp = 0;
  assert.ok(!trainArena(b).includes('data-feed="e1"') && trainArena(b).includes('data-feed="e2"'));
  assert.equal(attack(), guarded);
  b.enemies[2].hp = 0;
  assert.ok(!trainArena(b).includes('data-feed='));
  assert.ok(attack() > guarded);
});
test('灰港調車前後三棟站房均連通，旅客避開貨線，調車後開通平交道', () => {
  const { sites, entry } = maps.station;
  for (const flags of [[], ['shunt']]) {
    const seen = checkPaths('station', flags);
    for (const p of sites) assert.ok(seen.has(key(p)), p.name);
    assert.equal(seen.has(key(cell(6, -2))), flags.length > 0);
    assert.equal(seen.has(key(cell(-7, -2))), false);
    const path = route('station', entry, sites.find(t => t.id === 'toTrain')!, flags)!;
    assert.ok(path.every(t => t.x < 0));
  }
  const cargo = cell(6, 1), coal = cell(6, -4);
  assert.ok(route('station', cargo, coal, [])!.length > route('station', cargo, coal, ['shunt'])!.length);
  for (const id of ['smoke', 'baggageClerk']) {
    const home = sites.find(t => t.id === id)!;
    for (let i = 0; i < 300; i++) {
      const { x, z } = forestPatrol(id, home, i / 10)!;
      assert.ok(open('station', cell(Math.round(x), Math.round(z))));
      if (id === 'smoke') assert.ok(x > 7 && z < -5.1);
    }
  }
  const old = JSON.stringify({version: 2, placements: {toTrain: pos('station', cell(11, -2))}});
  assert.throws(() => readLayout(old));
  assert.ok(open('station', readLayout(old, true).placements.toTrain));
});
test('車廂保留重排進度，過關存檔使用正確編組，母親上車後離開月臺', () => {
  const partial = changeBoard('shunt', devices.shunt.initial, 0);
  assert.deepEqual(carOrder([],partial), [0,2,3,1]);
  assert.deepEqual(carOrder(['shunt']), [0,1,2,3]);
  const s = fresh();
  const mother = maps.station.sites.find(p => p.id === 'teller')!;
  s.flags.push('teller', 'rush');
  assert.ok(!gone(s,mother));
  s.flags = ['teller', 'stay'];
  assert.ok(gone(s,mother));
});
test('第八號閘先露出巡檢橋與兩座塔房，守衛倒下後才能進入驗票區', () => {
  const s = fresh();
  const sites = maps.locks.sites;
  const register = sites.find(p => p.id === 'roster')!;
  for (const flags of [['ferry'], ['ferry', 'sluice'], ['ferry', 'sluice', 'warden']]) {
    s.flags = flags;
    const reachable = checkPaths('locks', flags);
    assert.equal(gone(s, register), !flags.includes('warden'));
    for (const p of sites) {
      const north = p.id === 'roster' || p.id === 'toStation';
      const tower = p.id.startsWith('enter-');
      assert.equal(reachable.has(key(p)), north ? flags.includes('warden') :
        tower || p.id === 'warden' ? flags.includes('sluice') : true, p.name);
      if (tower && flags.includes('sluice')) {
        const path = route('locks', maps.locks.entry, p, flags)!;
        assert.ok(path.every(v => Math.hypot(v.x, v.z + 4) > 1.1));
      }
    }
  }
  const silt = sites.find(p => p.id === 'silt')!;
  for (let i = 0; i < 100; i++) {
    const p = forestPatrol('silt', silt, i / 10)!;
    assert.ok(open('locks', cell(Math.round(p.x), Math.round(p.z))));
    assert.ok(p.x < -7 && p.z > 5.1);
  }
  const layout = JSON.stringify({version: 2, placements: {sluice: pos('locks', cell(-7, -4))}});
  assert.throws(() => readLayout(layout));
  const old = JSON.stringify({version: 2, placements: {kennel: pos('locks', cell(9, 7))}});
  assert.ok(open('locks', readLayout(old, true).placements.kennel));
});
test('水巷漲退潮與便橋組合皆能進出三宅，退潮才露出舊巷，採貝灘不截斷漁市', () => {
  const s = fresh();
  for (const tide of [[], ['tell5'], ['chalk'], ['ferry']]) {
    for (const bridge of [false, true]) {
      s.flags = bridge ? [...tide, 'quayBridge'] : tide;
      const seen = checkPaths('quay', s.flags);
      for (const site of maps.quay.sites) {
        const dry = site.id !== 'chalk' || tide.length > 0;
        assert.equal(seen.has(key(site)), dry, site.name);
        if (site.id === 'chalk') assert.equal(gone(s, site), !dry);
      }
      assert.equal(seen.has(key(cell(3, -3))), bridge);
      assert.equal(seen.has(key(cell(-3, 1))), tide.length > 0);
    }
  }
  for (let i = 0; i < 120; i++) {
    for (const site of maps.quay.sites.filter(p => ['shells','netEcho'].includes(p.id))) {
      const p = forestPatrol(site.id, site, i / 5)!;
      assert.ok(open('quay', cell(Math.round(p.x), Math.round(p.z))));
      if (site.id === 'shells') assert.ok(p.z > 5.1);
    }
  }
});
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
    const seen = checkPaths(id, id === 'vault' ? ['proof','pagekeeper','ledger','blind'] : id === 'train' ? trainFlags : id === 'stacks' ? ['catalog'] : []);
    for (const site of m.sites) assert.ok(seen.has(key(site)), site.name);
    for (const site of m.sites.filter(p => p.id === 'host' || p.id === 'inkMarket' || p.id === 'scholar')) {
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
    old.visited.push('arch');
    old.flags = ['seal', 'guardian'];
    old.location = pos('arch', cell(7, -10));
    old.checkpoint = pos('arch', cell(2, -3));
    map.set(saveKey('auto'), JSON.stringify(old));
    const bridge = read('auto');
    assert.ok(bridge && typeof bridge === 'object' && valid(bridge));
    assert.ok(bridge.location.z <= -9 && bridge.checkpoint.z === -3);
    old.flags = [];
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.equal(read('auto'), 'damaged');
    old.visited.push('quay');
    old.location = pos('quay', cell(-8, 0));
    old.checkpoint = pos('quay', cell(3, 1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const quay = read('auto');
    assert.ok(quay && typeof quay === 'object' && valid(quay));
    assert.ok(open('quay', quay.location) && open('quay', quay.checkpoint));
    old.flags = ['chalk'];
    map.set(saveKey('auto'), JSON.stringify(old));
    const ebb = read('auto');
    assert.ok(ebb && typeof ebb === 'object');
    assert.deepEqual(ebb.location, old.location);
    old.visited.push('locks');
    old.flags = ['sluice'];
    old.location = pos('locks', cell(3, -7));
    old.checkpoint = pos('locks', cell(-6, 6));
    map.set(saveKey('auto'), JSON.stringify(old));
    const movedLocks = read('auto');
    assert.ok(movedLocks && typeof movedLocks === 'object' && valid(movedLocks));
    assert.ok(movedLocks.location.z > -7 && movedLocks.checkpoint.z > 0);
    old.flags = [];
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.equal(read('auto'), 'damaged');
    old.visited.push('station');
    old.location = pos('station', cell(11, -2));
    old.checkpoint = pos('station', cell(6, -2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const station = read('auto');
    assert.ok(station && typeof station === 'object' && valid(station));
    assert.ok(station.location.z !== -2 && station.checkpoint.z !== -2);
    old.flags = ['shunt'];
    map.set(saveKey('auto'), JSON.stringify(old));
    const ready = read('auto');
    assert.ok(ready && typeof ready === 'object' && valid(ready));
    assert.deepEqual(ready.checkpoint,old.checkpoint);
    old.visited.push('train');
    old.location = pos('train', cell(5, 0));
    old.checkpoint = pos('train', cell(1, -1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const coach = read('auto');
    assert.ok(coach && typeof coach === 'object' && valid(coach));
    assert.ok(coach.location.x < -3 && coach.checkpoint.x < -3);
    old.visited.push('ridge');
    old.location = pos('ridge', cell(0, 0));
    old.checkpoint = pos('ridge', cell(-2, -5));
    map.set(saveKey('auto'), JSON.stringify(old));
    const shore = read('auto');
    assert.ok(shore && typeof shore === 'object' && valid(shore));
    assert.notDeepEqual(shore.location, old.location);
    assert.equal(shore.checkpoint.z,-5);
    old.flags.push('lakeWinch');
    map.set(saveKey('auto'), JSON.stringify(old));
    const crossing = read('auto');
    assert.ok(crossing && typeof crossing === 'object' && valid(crossing));
    assert.deepEqual(crossing.location, old.location);
    old.visited.push('pipes');
    old.location = pos('pipes', cell(0, -4));
    old.checkpoint = pos('pipes', cell(3, 3));
    map.set(saveKey('auto'), JSON.stringify(old));
    const cape = read('auto');
    assert.ok(cape && typeof cape === 'object' && valid(cape));
    assert.ok(cape.location.z > 0 && cape.checkpoint.z > 0);
    old.flags.push('organ','windValve');
    old.checkpoint = pos('pipes', cell(3, 4));
    map.set(saveKey('auto'), JSON.stringify(old));
    const played = read('auto');
    assert.ok(played && typeof played === 'object' && valid(played));
    assert.deepEqual(played.location,old.location);
    assert.deepEqual(played.checkpoint,old.checkpoint);
    old.visited.push('stacks');
    old.location = pos('stacks', cell(0, -8));
    old.checkpoint = pos('stacks', cell(5, 2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const library = read('auto');
    assert.ok(library && typeof library === 'object' && valid(library));
    assert.notDeepEqual(library.location, old.location);
    assert.notDeepEqual(library.checkpoint, old.checkpoint);
    old.flags.push('catalog', 'shelfLatch');
    map.set(saveKey('auto'), JSON.stringify(old));
    const restored = read('auto');
    assert.ok(restored && typeof restored === 'object' && valid(restored));
    assert.deepEqual(restored.location, old.location);
    assert.deepEqual(restored.checkpoint, old.checkpoint);
    old.visited.push('vault');
    old.location = pos('vault', cell(0, -5));
    old.checkpoint = pos('vault', cell(6, -6));
    map.set(saveKey('auto'), JSON.stringify(old));
    const vault = read('auto');
    assert.ok(vault && typeof vault === 'object' && valid(vault));
    assert.notDeepEqual(vault.location, old.location);
    assert.notDeepEqual(vault.checkpoint, old.checkpoint);
    old.flags.push('proof', 'blind');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('dial');
    old.location = pos('dial',cell(0,-9));
    old.checkpoint = pos('dial',cell(-5,0));
    map.set(saveKey('auto'),JSON.stringify(old));
    const dial=read('auto');
    assert.ok(dial && typeof dial === 'object' && valid(dial));
    assert.notDeepEqual(dial.location,old.location);
    assert.notDeepEqual(dial.checkpoint,old.checkpoint);
    old.flags.push('remnant','orrery');
    map.set(saveKey('auto'),JSON.stringify(old));
    assert.deepEqual(read('auto'),old);
    old.visited.push('spire');
    old.location=pos('spire',cell(0,-9));
    old.checkpoint=pos('spire',cell(0,0));
    map.set(saveKey('auto'),JSON.stringify(old));
    const tower=read('auto');
    assert.ok(tower && typeof tower==='object' && valid(tower));
    assert.ok(tower.location.z>=3 && tower.checkpoint.z>=3);
    old.flags.push('lastFire','eclipse');
    map.set(saveKey('auto'),JSON.stringify(old));
    assert.deepEqual(read('auto'),old);
    old.visited.push('reach0');
    old.location = pos('reach0', cell(-1, -2));
    old.checkpoint = pos('reach0', cell(0, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    const market = read('auto');
    assert.ok(market && typeof market === 'object' && valid(market));
    assert.notDeepEqual(market.location, old.location);
    assert.notDeepEqual(market.checkpoint, old.checkpoint);
    old.flags.push('middle0');
    old.checkpoint = pos('reach0', cell(2, 7));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach1');
    old.location = pos('reach1', cell(-2, -5));
    old.checkpoint = pos('reach1', cell(0, 2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const workshop = read('auto');
    assert.ok(workshop && typeof workshop === 'object' && valid(workshop));
    assert.notDeepEqual(workshop.location, old.location);
    assert.notDeepEqual(workshop.checkpoint, old.checkpoint);
    old.flags.push('middle1');
    old.checkpoint = pos('reach1', cell(2, 7));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach2');
    old.location = pos('reach2', cell(0, 0));
    old.checkpoint = pos('reach2', cell(-4, 8));
    map.set(saveKey('auto'), JSON.stringify(old));
    const nursery = read('auto');
    assert.ok(nursery && typeof nursery === 'object' && valid(nursery));
    assert.notDeepEqual(nursery.location, old.location);
    assert.notDeepEqual(nursery.checkpoint, old.checkpoint);
    old.flags.push('middle2');
    old.checkpoint = pos('reach2', cell(2, 7));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach3');
    old.location = pos('reach3', cell(0, -2));
    old.checkpoint = pos('reach3', cell(-3, 6));
    map.set(saveKey('auto'), JSON.stringify(old));
    const alley = read('auto');
    assert.ok(alley && typeof alley === 'object' && valid(alley));
    assert.notDeepEqual(alley.location, old.location);
    assert.notDeepEqual(alley.checkpoint, old.checkpoint);
    old.flags.push('middle3');
    old.checkpoint = pos('reach3', cell(2, 7));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach4');
    old.location = pos('reach4', cell(6, 2));
    old.checkpoint = pos('reach4', cell(0, -1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const lighthouse = read('auto');
    assert.ok(lighthouse && typeof lighthouse === 'object' && valid(lighthouse));
    assert.notDeepEqual(lighthouse.location, old.location);
    assert.notDeepEqual(lighthouse.checkpoint, old.checkpoint);
    old.flags.push('middle4');
    old.location = pos('reach4', cell(-3, -1));
    old.checkpoint = pos('reach4', cell(2, 7));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach5');
    old.location = pos('reach5', cell(0, -2));
    old.checkpoint = pos('reach5', cell(-7, -6));
    map.set(saveKey('auto'), JSON.stringify(old));
    const dyke = read('auto');
    assert.ok(dyke && typeof dyke === 'object' && valid(dyke));
    assert.notDeepEqual(dyke.location, old.location);
    assert.notDeepEqual(dyke.checkpoint, old.checkpoint);
    old.flags.push('middle5','tell5');
    old.location = pos('reach5', cell(0, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach6');
    old.location = pos('reach6', cell(2, -2));
    old.checkpoint = pos('reach6', cell(5, 4));
    map.set(saveKey('auto'), JSON.stringify(old));
    const coal = read('auto');
    assert.ok(coal && typeof coal === 'object' && valid(coal));
    assert.notDeepEqual(coal.location, old.location);
    assert.notDeepEqual(coal.checkpoint, old.checkpoint);
    old.flags.push('middle6');
    old.checkpoint = pos('reach6', cell(-7, -2));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach7');
    old.location = pos('reach7', cell(0,-3));
    old.checkpoint = pos('reach7', cell(0,3));
    map.set(saveKey('auto'), JSON.stringify(old));
    const baggage = read('auto');
    assert.ok(baggage && typeof baggage === 'object' && valid(baggage));
    assert.notDeepEqual(baggage.location, old.location);
    assert.notDeepEqual(baggage.checkpoint, old.checkpoint);
    old.flags.push('middle7');
    old.checkpoint = pos('reach7', cell(-1,-3));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach8');
    old.location = pos('reach8', cell(0,-1));
    old.checkpoint = pos('reach8', cell(0,2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const mint = read('auto');
    assert.ok(mint && typeof mint === 'object' && valid(mint));
    assert.notDeepEqual(mint.location, old.location);
    assert.notDeepEqual(mint.checkpoint, old.checkpoint);
    old.flags.push('middle8');
    old.checkpoint = pos('reach8', cell(0,-2));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach9');
    old.location = pos('reach9', cell(0,0));
    old.checkpoint = pos('reach9', cell(0,4));
    map.set(saveKey('auto'), JSON.stringify(old));
    const yard = read('auto');
    assert.ok(yard && typeof yard === 'object' && valid(yard));
    assert.notDeepEqual(yard.location, old.location);
    assert.notDeepEqual(yard.checkpoint, old.checkpoint);
    old.location = pos('reach9', cell(10,-3));
    old.checkpoint = pos('reach9', cell(0,-3));
    old.flags.push('middle9');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'),old);
    old.visited.push('reach10');
    old.location = pos('reach10', cell(0,-2));
    old.checkpoint = pos('reach10', cell(0,2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const hall = read('auto');
    assert.ok(hall && typeof hall === 'object' && valid(hall));
    assert.notDeepEqual(hall.location, old.location);
    assert.notDeepEqual(hall.checkpoint, old.checkpoint);
    old.flags.push('middle10');
    old.checkpoint = pos('reach10', cell(0,-3));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'),old);
    old.visited.push('reach11');
    old.location = pos('reach11', cell(1,1));
    old.checkpoint = pos('reach11', cell(-4,1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const siding = read('auto');
    assert.ok(siding && typeof siding === 'object' && valid(siding));
    assert.notDeepEqual(siding.location, old.location);
    assert.notDeepEqual(siding.checkpoint, old.checkpoint);
    old.flags.push('middle11');
    old.checkpoint = pos('reach11', cell(1,0));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'),old);
    old.visited.push('reach12');
    old.location = pos('reach12', cell(0, 0));
    old.checkpoint = pos('reach12', cell(1, 1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const lake = read('auto');
    assert.ok(lake && typeof lake === 'object' && valid(lake));
    assert.notDeepEqual(lake.location, old.location);
    assert.notDeepEqual(lake.checkpoint, old.checkpoint);
    old.flags.push('middle12');
    old.checkpoint = pos('reach12', cell(1, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach13');
    old.location = pos('reach13', cell(0, -4));
    old.checkpoint = pos('reach13', cell(1, -4));
    map.set(saveKey('auto'), JSON.stringify(old));
    const terrace = read('auto');
    assert.ok(terrace && typeof terrace === 'object' && valid(terrace));
    assert.notDeepEqual(terrace.location, old.location);
    assert.notDeepEqual(terrace.checkpoint, old.checkpoint);
    old.flags.push('middle13');
    old.checkpoint = pos('reach13', cell(0, -3));
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach14');
    old.location = pos('reach14', cell(0, 1));
    old.checkpoint = pos('reach14', cell(1, 1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const gorge = read('auto');
    assert.ok(gorge && typeof gorge === 'object' && valid(gorge));
    assert.notDeepEqual(gorge.location, old.location);
    assert.notDeepEqual(gorge.checkpoint, old.checkpoint);
    old.flags.push('middle14');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach15');
    old.location = pos('reach15', cell(-5, 1));
    old.checkpoint = pos('reach15', cell(-5, 0));
    map.set(saveKey('auto'), JSON.stringify(old));
    const laundry = read('auto');
    assert.ok(laundry && typeof laundry === 'object' && valid(laundry));
    assert.notDeepEqual(laundry.location, old.location);
    assert.notDeepEqual(laundry.checkpoint, old.checkpoint);
    old.flags.push('middle15');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach16');
    old.location = pos('reach16', cell(0, -4));
    old.checkpoint = pos('reach16', cell(1, -4));
    map.set(saveKey('auto'), JSON.stringify(old));
    const cedar = read('auto');
    assert.ok(cedar && typeof cedar === 'object' && valid(cedar));
    for (const p of [cedar.location, cedar.checkpoint]) {
      assert.equal(p.map, 'reach16');
      assert.ok(route('reach16', maps.reach16.entry, p, cedar.flags));
    }
    old.flags.push('middle16');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach17');
    old.location = pos('reach17', cell(6,-1));
    old.checkpoint = pos('reach17', cell(6,-2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const pass = read('auto');
    assert.ok(pass && typeof pass === 'object' && valid(pass));
    assert.notDeepEqual(pass.location,old.location);
    assert.notDeepEqual(pass.checkpoint,old.checkpoint);
    old.flags.push('middle17');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach18');
    old.location = pos('reach18', cell(-2,1));
    old.checkpoint = pos('reach18', cell(1,1));
    map.set(saveKey('auto'), JSON.stringify(old));
    const court = read('auto');
    assert.ok(court && typeof court === 'object' && valid(court));
    for (const p of [court.location, court.checkpoint]) {
      assert.ok(Math.abs(p.x) >= 4);
      assert.ok(route('reach18',maps.reach18.entry,p,court.flags));
    }
    old.flags.push('middle18');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach19');
    old.location = pos('reach19', cell(6,1));
    old.checkpoint = pos('reach19', cell(6,0));
    map.set(saveKey('auto'), JSON.stringify(old));
    const typeLane = read('auto');
    assert.ok(typeLane && typeof typeLane === 'object' && valid(typeLane));
    for (const p of [typeLane.location,typeLane.checkpoint]) {
      assert.equal(p.x,-7);
      assert.ok(route('reach19', maps.reach19.entry, p, typeLane.flags));
    }
    old.flags.push('middle19');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    old.visited.push('reach20');
    old.location = pos('reach20', cell(0,-2));
    old.checkpoint = pos('reach20', cell(1,-2));
    map.set(saveKey('auto'), JSON.stringify(old));
    const printShop = read('auto');
    assert.ok(printShop && typeof printShop === 'object' && valid(printShop));
    for (const p of [printShop.location,printShop.checkpoint]) {
      assert.ok(Math.abs(p.x)>=3 && route('reach20',maps.reach20.entry,p,printShop.flags));
    }
    old.flags.push('middle20');
    map.set(saveKey('auto'), JSON.stringify(old));
    assert.deepEqual(read('auto'), old);
    for(const [n,x,z,u,v] of [[21,0,1,0,2],[22,-5,-3,-5,-4],[23,-2,-2,2,-2],
      [24,0,1,0,2],[25,1,-2,2,-2],[26,4,-2,4,-2],[27,-3,0,3,0],[28,-2,-4,-2,-2],[29,0,1,0,2]]) {
      const id=reachId(n);
      old.visited.push(id);
      old.location=pos(id,cell(x,z));
      old.checkpoint=pos(id,cell(u,v));
      map.set(saveKey('auto'),JSON.stringify(old));
      const moved=read('auto');
      assert.ok(moved && typeof moved==='object' && valid(moved));
      for(const p of [moved.location,moved.checkpoint]) {
        assert.ok(open(id,p,moved.flags) && route(id,maps[id].entry,p,moved.flags));
      }
      old.flags.push('middle'+n);
      map.set(saveKey('auto'),JSON.stringify(old));
      assert.deepEqual(read('auto'),old);
    }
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
  assert.match(tales.sunrise.pages[4][1], /一千扇窗/);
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
      assert.match(warning(b, b.enemies[0]), /防禦/);
      assert.ok(capeArena(b).includes('#ff673a'));
      assert.ok(!capeArena(after).includes('#ff673a'));
      assert.equal(after.state.roster[0].mp, s.roster[0].mp - 9);
      assert.equal(after.state.roster[1].mp, s.roster[1].mp);
    } else {
      assert.equal(after.meter, 78);
      assert.match(warning(b,b.enemies[0]), /防禦.*12/);
      assert.ok(vaultArena(b).includes('#ff583c'));
      assert.ok(!vaultArena(after).includes('#ff583c'));
      after.phase=2;
      assert.ok(vaultArena(after).includes('#90faff'));
    }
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
  assert.match(warning(b,b.enemies[0]), /連續蓄力/);
  b.enemies[0].charge=1;
  assert.match(warning(b,b.enemies[0]), /破盾打斷/);
  assert.match(spireArena(b),/#ff553c/);
  b.enemies[0].shield=1;
  b.queue=['loren','e0'];
  b=perform(b,{kind:'attack'});
  assert.ok(b.enemies[0].broken && !b.enemies[0].charge);
  assert.doesNotMatch(spireArena(b),/#ff553c/);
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

test('古橋門石、星火和根牆逐段開放，南岸兩條支線及回程都可走通', () => {
  const arch = maps.arch;
  for (const flags of [[], ['lift'], ['lift', 'seal'], ['seal', 'guardian']]) {
    const seen = checkPaths('arch', flags);
    assert.equal(seen.has(key(cell(0, 0))), flags.includes('lift') || flags.includes('seal'));
    for (const p of arch.sites) {
      const available = p.id === 'guardian' ? flags.includes('seal') :
        p.id === 'memory' ? flags.includes('guardian') : true;
      assert.equal(seen.has(key(p)), available, p.name);
      assert.equal(!!route('arch', arch.entry, p, flags, interactionRange(p)), available, p.name);
      if (available) assert.ok(route('arch', p, arch.entry, flags));
    }
  }
  const old = JSON.stringify({ version: 2, placements: { rest: pos('arch', cell(0, 0)) } });
  assert.throws(() => readLayout(old));
  assert.ok(open('arch', readLayout(old, true).placements.rest));
});

test('迷途樹靈在鴉巢和藥箱旁活動，西牆與守橋星燈的路徑安全', () => {
  const point = (id: string) => maps.arch.sites.find(p => p.id === id)!;
  const safe = [maps.arch.entry];
  for (const id of ['bridgeLog', 'mural', 'seal', 'rest', 'guardian']) {
    const p = point(id);
    safe.push(...route('arch', safe.at(-1)!, p, ['seal'], interactionRange(p))!);
  }
  const home = point('root');
  let moved = false;
  for (let i = 0; i < 300; i++) {
    const { x, z } = forestPatrol('root', home, i / 30)!;
    moved ||= Math.abs(z - home.z) > .75;
    assert.ok(open('arch', cell(Math.round(x), Math.round(z))));
    assert.ok(safe.every(p => Math.hypot(p.x - x, p.z - z) >= 1.1));
  }
  assert.ok(moved);
  const s = fresh();
  assert.ok(reward(s, 'bridgeKit'));
  assert.ok(gone(s, point('bridgeKit')));
  assert.ok(!reward(s, 'bridgeKit'));
});
