import { entryFor } from './voyages';
import patterns from './patterns.json';

export const rules = [
  ['織光盤', '把每格都點亮。點選一格會翻轉它與上下左右的燈。', '從第一排開始試，下一排只按上方仍暗的格。'],
  [
    '轉流管',
    '點選管線順時針旋轉，從左上角把水送到每一格，不能漏水。',
    '先讓四個角的管口朝內。藍色代表已通水。',
  ],
  [
    '印紋石',
    '按數字填亮每行與每列。數字表示連續亮格的長度，數段之間至少隔一格。',
    '先填沒有空隙的長線。再按一次可標記 ×，第三次清除。',
  ],
  [
    '巡夜簿',
    '每行、列和粗框要各填齊一組數字。可先選數字再點格，或用鍵盤直填。',
    '金字是固定線索。紅字代表重複，先找只缺一格的行或列。',
  ],
  [
    '觀星庭',
    '每行、每列及每個字母區各放一顆星。星星之間不能相鄰，斜角也不行。',
    '從面積最小的區域推斷。再次點選標記 ×，第三次清除。',
  ],
  [
    '流冰道',
    '選方向滑行到撞牆為止。收集所有星光，再停在金色的家門。',
    '經過星光就能拾取。試著從家門反推最後的停靠點。',
  ],
];
export type Pattern = { kind: number; size: number; base: number[]; solution: number[] };
const list: Pattern[] = patterns;
export const runeName = (n: number, k: number) => rules[list[n * 3 + k].kind][0];
export function puzzleFor(id: string) {
  const e = entryFor(id);
  if (!e) return;
  const i = ['first', 'middle', 'last'].indexOf(e.beat);
  if (i >= 0) return list[e.n * 3 + i];
}
const cells = (p: Pattern) => p.base.map((_, i) => i);
export function startRune(p: Pattern) {
  if (p.kind === 5) return [p.base.indexOf(2), 0];
  return p.kind === 0 || p.kind === 2 || p.kind === 4 ? p.base.map(() => 0) : p.base.slice();
}
export function validRune(id: string, v: number[]) {
  const p = puzzleFor(id);
  if (!p || !Array.isArray(v) || !v.every(Number.isInteger)) return false;
  if (p.kind === 5)
    return (
      v.length === 2 &&
      v[0] >= 0 &&
      v[0] < p.base.length &&
      p.base[v[0]] !== 1 &&
      v[1] >= 0 &&
      v[1] < 1 << p.base.filter((x) => x === 3).length
    );
  return (
    v.length === p.base.length &&
    v.every((x, i) => {
      if (p.kind === 1) {
        let a = p.base[i];
        for (let j = 0; j < 4; j++, a = turn(a)) if (a === x) return true;
        return false;
      }
      if (p.kind === 3 && p.base[i]) return x === p.base[i];
      return x >= 0 && x <= [1, 0, 2, p.size, 2][p.kind];
    })
  );
}
const turn = (x: number) => ((x << 1) & 15) | (x >> 3);
const adjacent = (i: number, s: number) => [
  i - s,
  i % s === s - 1 ? -1 : i + 1,
  i + s,
  i % s === 0 ? -1 : i - 1,
];
export function moveRune(p: Pattern, v: number[], i: number, digit = -1) {
  const k = p.kind,
    s = p.size,
    a = v.slice();
  if (!Number.isInteger(i) || i < 0 || i >= (k === 5 ? 4 : v.length)) return v;
  if (k === 5) {
    const stars = cells(p).filter((j) => p.base[j] === 3);
    for (;;) {
      const j = adjacent(a[0], s)[i];
      if (j < 0 || j >= s * s || p.base[j] === 1) break;
      a[0] = j;
      if (stars.includes(j)) a[1] |= 1 << stars.indexOf(j);
    }
  } else if (k === 1) a[i] = turn(a[i]);
  else if (k === 3) {
    if (!Number.isInteger(digit) || digit < -1 || digit > s) return v;
    if (!p.base[i]) a[i] = digit === -1 ? (a[i] + 1) % (s + 1) : digit;
  } else a[i] = (a[i] + 1) % (k === 0 ? 2 : 3);
  return a;
}
export function flowing(p: Pattern, v: number[]) {
  const q = new Set([0]);
  for (const i of q)
    adjacent(i, p.size).forEach((j, d) => {
      if (v[i] & (1 << d) && v[j] & (1 << (d + 2) % 4)) q.add(j);
    });
  return q;
}
export function lit(p: Pattern, v: number[], i: number) {
  return p.kind === 0
    ? [i, ...adjacent(i, p.size)].reduce((a, j) => a ^ (v[j] || 0), p.base[i]) === 1
    : v[i] === 1;
}
export function runLengths(v: number[], s: number, i: number, col: boolean) {
  return (
    Array.from({ length: s }, (_, j) => (v[col ? j * s + i : i * s + j] === 1 ? '1' : '0'))
      .join('')
      .split(/0+/)
      .filter(Boolean)
      .map((a) => a.length)
      .join(' ') || '0'
  );
}
export function conflict(p: Pattern, v: number[], i: number) {
  const s = p.size,
    b = p.kind === 3 ? s / 2 : 0;
  if (!v[i] || (p.kind === 4 && v[i] !== 1)) return false;
  return v.some((x, j) => {
    if (j === i || x !== v[i]) return false;
    const r = Math.floor(i / s),
      c = i % s,
      y = Math.floor(j / s),
      z = j % s;
    return (
      r === y ||
      c === z ||
      (b
        ? Math.floor(r / 2) === Math.floor(y / 2) && Math.floor(c / b) === Math.floor(z / b)
        : p.base[i] === p.base[j] || (Math.abs(y - r) + Math.abs(c - z) === 2 && Math.abs(y - r) === 1))
    );
  });
}
export function solvedRune(p: Pattern, v: number[]) {
  switch (p.kind) {
    case 0:
      return v.every((_, i) => lit(p, v, i));
    // There are exactly s²−1 links in the set of pipe pieces.
    case 1:
      return flowing(p, v).size === v.length;
    case 2:
      return [true, false].every((c) =>
        v
          .slice(0, p.size)
          .every((_, i) => runLengths(v, p.size, i, c) === runLengths(p.solution, p.size, i, c)),
      );
    case 3:
      return v.every((x, i) => x > 0 && !conflict(p, v, i));
    case 4:
      return v.filter((x) => x === 1).length === p.size && v.every((_, i) => !conflict(p, v, i));
    case 5:
      return p.base[v[0]] === 4 && v[1] === (1 << p.base.filter((x) => x === 3).length) - 1;
  }
  return false;
}
// Find a legal hint from the current position. Never require undoing a saved ice slide.
export function advice(p: Pattern, v: number[]) {
  if (solvedRune(p, v)) return -1;
  if (p.kind !== 5)
    return v.findIndex((x, i) => (x === 2 && [2, 4].includes(p.kind) ? 0 : x) !== p.solution[i]);
  const q = [{ v, first: -1 }],
    seen = new Set([v.join()]);
  for (const node of q)
    for (let i = 0; i < 4; i++) {
      const w = moveRune(p, node.v, i),
        first = node.first < 0 ? i : node.first;
      if (seen.has(w.join())) continue;
      if (solvedRune(p, w)) return first;
      q.push({ v: w, first });
      seen.add(w.join());
    }
  return -1;
}
