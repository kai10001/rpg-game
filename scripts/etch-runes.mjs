// Bake the 90 fixed layouts into the game. No runtime randomization.
// Always retain a witness for the hint system and playthrough checks.
import { writeFileSync } from 'node:fs';
let seed = 71119;
const roll = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * n);
const seq = (n) => Array.from({ length: n }, (_, i) => i);
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = roll(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const near = (i, s) => [i - s, i % s === s - 1 ? -1 : i + 1, i + s, i % s === 0 ? -1 : i - 1];
const motifs = [
  '00100/01110/11111/00100/01110',
  '00100/10101/01110/00100/00100',
  '01110/10001/10101/10001/01110',
  '001100/011110/111111/011110/001100/011110',
  '100001/110011/011110/001100/011110/111111',
  '111100/100110/111111/100110/100110/111100',
  '0001000/0011100/0111110/1111111/1001001/0001000/0011000',
  '0110110/1111111/1111111/0111110/0011100/0001000/0001000',
  '0000011/0000111/0001100/0011000/1110000/1111000/1100000',
  '1010101/1111111/0111110/0110110/0111110/1111111/1100011',
  '0111110/0100010/0010100/0001000/0011100/0111110/1111111',
  '0011100/0100010/1000001/1011101/1110111/0101010/0111110',
  '0100010/0110110/1111111/1011101/1111111/0110110/0011100',
  '0001100/0000010/1111111/1010101/0111110/0111110/0011100',
  '0011100/0101010/1111111/0101010/0111110/0101010/0011100',
];
function latin(s) {
  const shift = shuffle(seq(s / 2)).flatMap((i) => shuffle([2 * i, 2 * i + 1]));
  const cols = shuffle([0, 1]).flatMap((i) => shuffle(seq(s / 2)).map((j) => j + (i * s) / 2));
  const values = shuffle(seq(s)).map((i) => i + 1);
  const sol = shift.flatMap((r) => cols.map((c) => values[(((r % 2) * s) / 2 + (r >> 1) + c) % s]));
  const a = sol.slice(),
    rows = seq(s * s);
  const peers = rows.map((i) =>
    rows.filter(
      (j) =>
        i !== j &&
        (i % s === j % s ||
          ~~(i / s) === ~~(j / s) ||
          (~~(i / s / 2) === ~~(j / s / 2) && ~~(((i % s) * 2) / s) === ~~(((j % s) * 2) / s))),
    ),
  );
  function count() {
    let best, nums;
    for (const i of rows)
      if (!a[i]) {
        const allowed = values.filter((x) => !peers[i].some((j) => a[j] === x));
        if (!allowed.length) return 0;
        if (!nums || allowed.length < nums.length) {
          best = i;
          nums = allowed;
        }
      }
    if (!nums) return 1;
    let n = 0;
    for (const x of nums) {
      a[best] = x;
      n += count();
      a[best] = 0;
      if (n >= 2) break;
    }
    return n;
  }
  for (const i of shuffle(rows)) {
    a[i] = 0;
    if (count() > 1) a[i] = sol[i];
  }
  return [a, sol];
}
function ice(s, n) {
  for (;;) {
    const a = seq(s * s).map(() => Number(roll(5) === 0)),
      free = shuffle(seq(a.length).filter((i) => !a[i]));
    const start = free.pop(),
      end = free.pop(),
      stars = free.slice(0, 3 + ~~(n / 5));
    a[start] = 2;
    a[end] = 4;
    stars.forEach((i) => (a[i] = 3));
    const q = [[start, 0, []]],
      seen = new Set();
    for (const [i, b, path] of q) {
      if (seen.has(i + ' ' + b)) continue;
      seen.add(i + ' ' + b);
      if (i === end && b === (1 << stars.length) - 1) {
        if (path.length >= 9 + ~~(n / 2)) return [a, path];
        break;
      }
      for (const d of seq(4)) {
        let x = i,
          m = b;
        while (true) {
          const y = near(x, s)[d];
          if (y < 0 || y >= a.length || a[y] === 1) break;
          x = y;
          if (stars.includes(x)) m |= 1 << stars.indexOf(x);
        }
        if (x !== i) q.push([x, m, [...path, d]]);
      }
    }
  }
}
function design(kind, n) {
  const size = [
      n < 3 ? 4 : n < 9 ? 5 : 6,
      4 + ~~(n / 5),
      motifs[n].split('/').length,
      n < 3 ? 4 : 6,
      5 + ~~(n / 5),
      6 + ~~(n / 5),
    ][kind],
    s = size,
    ix = seq(s * s);
  let base = ix.map(() => 0),
    solution = base.slice();
  if (kind === 0) {
    solution = ix.map(() => roll(2));
    base = ix.map((i) => [i, ...near(i, s)].reduce((x, j) => x ^ (solution[j] || 0), 1));
  } else if (kind === 1) {
    const net = new Set([0]);
    while (net.size < ix.length) {
      const i = [...net][roll(net.size)],
        d = roll(4),
        j = near(i, s)[d];
      if (j < 0 || j >= ix.length || net.has(j)) continue;
      net.add(j);
      solution[i] |= 1 << d;
      solution[j] |= 1 << (d + 2) % 4;
    }
    base = solution.map((x) => {
      for (let i = roll(4); i; i--) x = ((x << 1) & 15) | (x >> 3);
      return x;
    });
  } else if (kind === 2) solution = motifs[n].replaceAll('/', '').split('').map(Number);
  else if (kind === 3) [base, solution] = latin(s);
  else if (kind === 4) {
    let cols;
    do {
      cols = shuffle(seq(s));
    } while (cols.some((x, i) => i && Math.abs(x - cols[i - 1]) === 1));
    base.fill(-1);
    cols.forEach((x, i) => {
      base[i * s + x] = i;
      solution[i * s + x] = 1;
    });
    while (base.includes(-1)) {
      const i = roll(ix.length),
        j = near(i, s)[roll(4)];
      if (base[i] === -1 && base[j] >= 0) base[i] = base[j];
    }
  } else [base, solution] = ice(s, n);
  return { kind, size, base, solution };
}
const counts = seq(6).map(() => 0);
const patterns = seq(30).flatMap((n) =>
  [
    [0, 1, 2],
    [3, 4, 5],
    [2, 5, 0],
    [4, 3, 1],
    [1, 4, 2],
    [5, 0, 3],
  ][n % 6]
    .map((k) => (k + ~~(n / 6)) % 6)
    .map((k) => design(k, counts[k]++)),
);
writeFileSync('src/star/patterns.json', '[\n' + patterns.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
