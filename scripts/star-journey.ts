// Rehearsal from a V3 chapter-one clear. Count inputs, never infer elapsed playtime.
import assert from 'node:assert/strict';
import { fight, actor, act, spoils, encounters, type Command } from '../src/star/battle';
import { fresh, level, restore, reward, valid, moves, type State } from '../src/star/state';
import { pos, route, readLayout, sites, type Site, type MapId } from '../src/star/maps';
import { complete, locked, gates, objectives } from '../src/star/campaign';
import { entryFor, section, conversation } from '../src/star/voyages';
import { goal, waypoint, gone } from '../src/star/story';
import { puzzleFor, startRune, moveRune, advice, solvedRune } from '../src/star/runes';
import { cases } from '../src/star/inquiry';
const layout = readLayout('{"version":2,"placements":{}}');
for (const side of [0, 1]) {
  let s: State = fresh();
  s.xp = 210;
  s.flags = ['intro', 'elder', 'mira', side ? 'boat' : 'tap', 'bell', 'guardian', 'seal', 'lunch', 'ending'];
  s.location = pos('arch');
  s.visited.push('arch');
  restore(s);
  const counts = {
    tiles: 0,
    boards: 0,
    presses: 0,
    debates: 0,
    scenes: 0,
    lines: 0,
    battles: 0,
    rounds: 0,
    commands: 0,
  };
  const arrive = (map: MapId, atDoor = false) => {
    const previous = s.location.map;
    s.location = pos(map, atDoor ? sites(layout, map).find((p) => p.to === previous) : undefined);
    if (!s.visited.includes(map)) s.visited.push(map);
  };
  const walk = (p: Site) => {
    const path = route(s.location.map, s.location, p, s.flags, 1.42);
    assert.ok(path, p.id);
    counts.tiles += path.length;
    if (path.length) s.location = pos(s.location.map, path.at(-1)!);
  };
  for (const [id] of objectives) {
    assert.equal(goal(s)[0], id);
    let t = waypoint(layout, s)!;
    if (t.id !== id) {
      assert.ok(t.to);
      walk(t);
      assert.ok(s.flags.includes(gates[t.to]!));
      arrive(t.to, true);
      t = waypoint(layout, s)!;
    }
    assert.equal(t.id, id);
    assert.ok(!gone(s, t) && !locked(s, id), id);
    const step = entryFor(id),
      p = puzzleFor(id);
    if (step && !p) {
      counts.scenes++;
      counts.lines += conversation(s, step.n, step.beat).length;
    }
    if (encounters[id]) {
      const lamp = sites(layout, s.location.map).find((p) => p.art === 'lamp' && p.id !== 'sunrise')!;
      walk(lamp);
      restore(s);
      walk(t);
      let b = fight(s, id);
      for (let i = 0; i < 180 && !b.result; i++) {
        const who = actor(b);
        const member = b.state.roster.find((h) => h.id === who.id);
        let c: Command = { kind: 'enemy' };
        if (member) {
          counts.commands++;
          c =
            b.meter === 100 && b.team.filter((t) => t.hp).length > 1
              ? { kind: 'duo' }
              : {
                  kind: member.mp >= moves[member.id][0].mp ? 'skill' : 'attack',
                  boost: Math.min(who.energy, 3),
                  target: b.enemies.filter((t) => t.hp).at(-1)!.id,
                };
        }
        const r = act(b, c);
        assert.ok(!r.error, r.error);
        b = r.battle;
      }
      assert.equal(b.result, 'win', id);
      counts.battles++;
      counts.rounds += b.round;
      const r = spoils(id);
      s = b.state;
      reward(s, id, r.xp, r.gold, r.piece);
    } else {
      walk(t);
      if (p) {
        let v = startRune(p);
        counts.boards++;
        for (let i = 0; i < 240 && !solvedRune(p, v); i++) {
          v = moveRune(p, v, advice(p, v));
          counts.presses++;
        }
        assert.ok(solvedRune(p, v), id);
      }
      if (id === 'ticket') reward(s, side ? 'rush' : 'stay');
      if (step?.beat === 'deduce') counts.debates++;
      assert.ok(complete(s, id, step?.beat === 'deduce' ? cases[step.n].solution : side), id);
      if (step?.beat === 'tell' && step.n % 6 === 5) arrive(section(step.n).hub);
    }
    assert.ok(valid(s), id);
    s = JSON.parse(JSON.stringify(s));
  }
  assert.equal(goal(s)[0], '');
  assert.equal(Object.keys(s.splitTimes!).length, 30);
  console.log({ side, level: level(s), ...counts });
}
