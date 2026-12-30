import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import type { Letter } from './alley';
import type { Structure } from './maps';
import {
  bindingHeight,
  bindingGap,
  bindingPath,
  plotHeight,
  plotGap,
  plotPath,
  diningHeight,
  diningGap,
  diningPath,
} from './recipe';

const brass = 0xe69947,
  gold = 0xffda75,
  ink = 0x262036,
  plum = 0x693048,
  oak = 0xa05030,
  wood = 0x603039,
  coral = 0xf65a39,
  red = 0xc52f38,
  paper = 0xffebbf,
  wheat = 0xe7af6e,
  white = 0xfff7db,
  jade = 0x24817a,
  mint = 0x83ffe8,
  blue = 0x28476a,
  slate = 0x596181,
  leaf = 0x74ae45,
  darkLeaf = 0x34634b,
  lime = 0xd4de63;
const sides = [-1, 1];

function floor(n: number, b: Box, x: number, z: number, flags: string[]) {
  const gap = n === 21 ? bindingGap : n === 22 ? plotGap : diningGap;
  if (gap(x, z, flags)) return;
  const y = (n === 21 ? bindingHeight : n === 22 ? plotHeight : diningHeight)(z);
  const path = (n === 21 ? bindingPath : n === 22 ? plotPath : diningPath)(x, z);
  const a = Math.abs(x),
    r = Math.abs(z),
    seed = Math.sin(23.7 * x - 6.47 * z);
  const span =
    n === 21 && r < 4 && ((a === 6 && (r > 2 || z === 2)) || (x === 0 && r >= 1) || (x > 1 && x < 5 && z === 0));
  const plank = (n === 22 && (z === -4 || z === -3)) || (n === 23 && z === -2 && (a === 2 || a === 3));
  const incline = (n === 21 && z === 3) || (n === 22 && z === -4) || (n === 23 && z === -6) ? -1 : 0;
  if (span || plank || incline) {
    const cross = n === 21 ? x > 1 && x < 5 : n === 23 && plank;
    const cover = n === 21 ? paper : n === 22 ? (x < 0 ? oak : slate) : copperBoard(x);
    for (let j = -1; j <= 1; j++) {
      const h = y + incline * j * 0.2;
      b(
        x + (cross ? j / 3 : 0),
        h - 0.133,
        z + (cross ? 0 : j / 3),
        cross ? 0.325 : 1.09,
        0.262,
        cross ? 1.09 : 0.325,
        cover,
      );
      if (n === 21)
        b(
          x + (cross ? j / 3 : 0),
          h + 0.009,
          z + (cross ? 0 : j / 3),
          cross ? 0.028 : 0.51 + seed * 0.16,
          0.023,
          cross ? 0.57 : 0.031,
          0xad7b61,
        );
    }
    if (span || plank)
      for (const d of sides) {
        const u = x + (cross ? 0 : d * 0.546),
          v = z + (cross ? d * 0.546 : 0);
        const rope = n === 21 ? red : n === 22 ? jade : brass;
        b(
          u,
          y - 0.046,
          v,
          cross ? 1 : 0.117,
          0.143,
          cross ? 0.117 : incline ? 1.18 : 1,
          rope,
          -1,
          undefined,
          incline * 0.54,
        );
        b(u, y + 0.191, v, 0.084, 0.54, 0.084, wood);
        b(u, y + 0.476, v, 0.114, 0.117, 0.114, n === 21 ? coral : gold, -2);
        b(
          u,
          y + 0.357,
          v,
          cross ? 1 : 0.052,
          0.052,
          cross ? 0.052 : incline ? 1.18 : 1,
          rope,
          -1,
          undefined,
          incline * 0.54,
        );
      }
    if (incline && !span && !plank) b(x, y / 2 - 0.89, z, 1, 1.97, 1, wood);
    return;
  }
  b(x, y / 2 - 0.76, z, 1, y + 1.22, 1, n === 22 ? darkLeaf : ink);
  if (n === 21) {
    const c = path ? 0xe9bc86 : r < 4 ? 0xb56953 : seed < 0 ? 0x655170 : 0x6c5976;
    b(x, y - 0.089, z, 0.993, 0.177, 0.977, c);
    if (path && (x === 0 || z === -6 || z === 4)) {
      const vertical = x === 0;
      b(x, y + 0.012, z, vertical ? 0.055 : 1, 0.038, vertical ? 1 : 0.055, red);
      if ((x + z) % 2 === 0) b(x, y + 0.025, z, 0.142, 0.047, 0.142, brass);
    }
  } else if (n === 22) {
    b(x, y - 0.094, z, 1, 0.185, 1, path ? 0xb08754 : seed < 0 ? 0x44764d : 0x558452);
    if (path) {
      b(x + 0.051 * seed, y + 0.008, z, 0.84 + 0.137 * seed, 0.044, 0.79, seed > 0.3 ? 0xe5bd7c : 0xdca965);
      b(x - 0.34, y + 0.028, z - 0.38, 0.18, 0.043, 0.164, wheat);
    } else if (seed > 0.34) {
      for (let i = 0; i < 3; i++)
        b(
          x - 0.31 + i * 0.114,
          y + 0.07,
          z + 0.17,
          0.063,
          0.19 + i * 0.04,
          0.081,
          i ? leaf : lime,
          -1,
          undefined,
          0,
          0.38 - i * 0.41,
        );
      if (seed > 0.76) b(x - 0.19, y + 0.209, z + 0.18, 0.11, 0.106, 0.113, white);
    }
  } else if (z > 1) {
    for (let i = -1; i <= 1; i++)
      b(x, y - 0.078, z + i / 3, 0.999, 0.154, 0.319, path ? 0xdb9554 : seed > 0.15 ? 0x8e4637 : 0xa2553a);
    if (path && x === 0) for (const d of sides) b(0.42 * d, y + 0.006, z, 0.05, 0.032, 1, red);
  } else {
    b(x, y - 0.087, z, 0.969, 0.17, 0.975, path ? 0xd28c59 : seed < 0 ? 0x674052 : 0x784351);
    if ((x + z) % 2 === 0) b(x, y + 0.004, z, 0.198, 0.019, 0.201, path ? brass : 0x915449);
  }
  for (const [dx, dz] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    if (!gap(x + dx, z + dz, flags)) continue;
    const u = x + 0.456 * dx,
      v = z + 0.456 * dz;
    const trim = (h: number, thick: number, color: number) =>
      b(u, y + h, v, dx ? 0.126 : 1, thick, dz ? 0.126 : 1, color);
    if (n === 21) {
      trim(-0.63, 0.157, plum);
      trim(-0.36, 0.422, wheat);
      trim(-0.107, 0.158, red);
      trim(-0.29, 0.031, oak);
      trim(-0.47, 0.023, oak);
      if ((x + z) % 2 === 0) b(u, y - 0.324, v, dx ? 0.162 : 0.11, 0.69, dz ? 0.162 : 0.11, brass);
    } else {
      trim(-0.22, 0.431, n === 22 ? 0x697054 : wood);
      trim(-0.027, 0.099, n === 22 ? 0x99aa74 : brass);
      if ((x + z) % 2 === 0) b(u, y / 2 - 0.64, v, 0.183, y + 1.53, 0.187, n === 22 ? darkLeaf : oak);
    }
  }
}
function copperBoard(x: number) {
  return Math.abs(x) === 2 ? brass : oak;
}
export const bindingFloor = (b: Box, x: number, z: number, flags: string[]) => floor(21, b, x, z, flags);
export const plotFloor = (b: Box, x: number, z: number, flags: string[]) => floor(22, b, x, z, flags);
export const diningFloor = (b: Box, x: number, z: number, flags: string[]) => floor(23, b, x, z, flags);

// Local coordinates work for a removable foreground prop as well as for a moving part.
function craft(b: Box, l: Light, g: Group, letter: Letter, x = 0, y = 0, z = 0) {
  const box = (
    u: number,
    h: number,
    v: number,
    w: number,
    t: number,
    d: number,
    c: number,
    mat = -1,
    roll = 0,
    tilt = 0,
  ) => b(x + u, y + h, z + v, w, t, d, c, mat, g, tilt, roll);
  const mark = (word: string, u: number, h: number, v: number, k: number, color?: string) =>
    letter(g, word, x + u, y + h, z + v, k, false, color);
  const glow = (u: number, h: number, v: number, k: number, c: number) => l(x + u, y + h, z + v, k, c);
  function lamp(u: number, h: number, v: number, c = gold) {
    box(u, h, v, 0.321, 0.46, 0.33, c, -2);
    for (const d of sides) {
      box(u, h + 0.26 * d, v, 0.414, 0.091, 0.409, wood);
      box(u + d * 0.14, h, v + 0.167, 0.037, 0.46, 0.027, oak);
    }
    box(u, h - 0.404, v, 0.058, 0.227, 0.058, red);
    glow(u, h, v, 1.61, c);
  }
  function sign(word: string, u: number, h: number, v: number, k: number, c = plum) {
    box(u, h, v, k * word.length + 0.23, k + 0.168, 0.116, c);
    mark(word, u, h, v + 0.067, k);
  }
  function bench(w: number, h = 0.71) {
    for (const d of sides) box(d * (w / 2 - 0.213), h * 0.5, 0, 0.183, h, 0.67, wood);
    box(0, h, 0, w, 0.132, 0.919, oak);
    box(0, h - 0.114, 0.42, w - 0.139, 0.091, 0.077, brass);
  }
  function spool(u: number, h: number, v: number, k: number, c = red) {
    box(u, h + 0.38 * k, v, 0.51 * k, 0.61 * k, 0.49 * k, c);
    for (const j of [0, 1]) box(u, h + (0.07 + 0.64 * j) * k, v, 0.679 * k, 0.135 * k, 0.67 * k, brass);
    for (let i = 0; i < 4; i++)
      box(u, h + (0.19 + i * 0.116) * k, v + 0.249 * k, 0.529 * k, 0.036 * k, 0.026, c === red ? coral : paper);
    box(u, h + 0.821 * k, v, 0.157 * k, 0.119 * k, 0.151 * k, wood);
  }
  function book(u: number, h: number, v: number, k: number, c: number) {
    box(u, h + 0.123 * k, v, 0.92 * k, 0.156 * k, 0.623 * k, wheat);
    for (const j of [0, 1]) box(u, h + (0.024 + j * 0.198) * k, v, 1.008 * k, 0.054 * k, 0.686 * k, c);
    box(u - 0.478 * k, h + 0.123 * k, v, 0.084 * k, 0.24 * k, 0.698 * k, c);
    box(u + 0.11 * k, h + 0.254 * k, v, 0.128 * k, 0.02, 0.697 * k, red);
  }
  function seedJar(u: number, h: number, v: number, k: number, c: number) {
    box(u, h + 0.281 * k, v, 0.489 * k, 0.462 * k, 0.453 * k, c);
    box(u, h + 0.543 * k, v, 0.379 * k, 0.148 * k, 0.361 * k, c);
    box(u, h + 0.658 * k, v, 0.457 * k, 0.124 * k, 0.43 * k, oak);
    box(u, h + 0.33 * k, v + 0.233 * k, 0.219 * k, 0.206 * k, 0.021, paper);
    if (k < 1.55) box(u, h + 0.33 * k, v + 0.255 * k, 0.062 * k, 0.131 * k, 0.021, red);
  }
  function sprout(u: number, h: number, v: number, k: number, c = leaf) {
    box(u, h + 0.269 * k, v, 0.051 * k, 0.55 * k, 0.054 * k, darkLeaf);
    for (const d of sides) {
      box(u + 0.121 * d * k, h + (0.283 + d * 0.056) * k, v, 0.161 * k, 0.382 * k, 0.126 * k, c, -1, -d * 0.91);
      box(u + 0.088 * d * k, h + 0.451 * k, v + 0.051, 0.09 * k, 0.246 * k, 0.093 * k, lime, -1, -d * 0.43);
    }
  }
  function bowl(u: number, h: number, v: number, k: number, egg = false, c = paper) {
    for (let i = 0; i < 3; i++)
      box(
        u,
        h + (0.056 + i * 0.105) * k,
        v,
        (0.39 + i * 0.147) * k,
        0.119 * k,
        (0.35 + i * 0.133) * k,
        i === 1 ? jade : c,
      );
    box(u, h + 0.321 * k, v, 0.56 * k, 0.053 * k, 0.502 * k, egg ? white : 0xc86223);
    if (egg) box(u, h + 0.383 * k, v, 0.256 * k, 0.079 * k, 0.236 * k, gold);
    else
      for (let j = -1; j <= 1; j++)
        box(u + 0.116 * j * k, h + 0.352 * k, v + 0.091 * j * k, 0.112 * k, 0.045 * k, 0.076 * k, j ? leaf : crumb);
  }
  const crumb = 0xffca72;
  function bread(u: number, h: number, v: number, k: number) {
    box(u, h + 0.143 * k, v, 0.871 * k, 0.28 * k, 0.487 * k, 0xd97432);
    box(u, h + 0.306 * k, v, 0.736 * k, 0.088 * k, 0.437 * k, wheat);
    for (let j = -1; j <= 1; j++)
      box(u + 0.201 * j * k, h + 0.279 * k, v + 0.216 * k, 0.071 * k, 0.121 * k, 0.071 * k, paper, -1, -0.34);
  }
  return { box, mark, glow, lamp, bench, spool, sign, book, seedJar, sprout, bowl, bread };
}

export type RecipeMotion = { n: number; parts: Group[] };
export function turnRecipe(m: RecipeMotion, now: number, still: boolean, flags: string[]) {
  const t = still ? 0 : now;
  if (m.n === 21) {
    // Loose leaves peel away below the west span. The binding holds them when repaired.
    m.parts.forEach((page, i) => {
      const phase = (t * 0.36 + i * 0.25) % 1;
      const held = flags.includes('middle21');
      page.rotation.z = held ? -0.18 : phase * 1.87;
      page.position.set(-5.47 + (held ? 0.12 : phase * 1.38), 1.06 - (held ? 0.15 : phase * 2.39), 1.58 - i * 1.06);
    });
  } else if (m.n === 22) {
    m.parts[0].rotation.z = t * (flags.includes('middle22') ? 0.68 : 0.16);
    for (let i = 1; i < 4; i++) m.parts[i].rotation.z = 0.12 * Math.sin(t * 1.62 + i * 1.85);
  } else {
    m.parts.forEach((p, i) => {
      const age = (t * 0.45 + i * 0.25) % 1;
      p.position.set(Math.sin(age * 6 + i) * 0.24, 1.5 + age * 1.34, -4 + 0.14 * Math.cos(i));
      p.scale.setScalar(Math.sin(age * Math.PI));
    });
  }
}

export function recipeDetails(b: Box, l: Light, root: Group, letter: Letter, m: RecipeMotion, flags: string[]) {
  const { box, mark, lamp, sign, book, sprout } = craft(b, l, root, letter);
  box(0, m.n === 22 ? -0.389 : -1.51, 0, 81, 0.21, 80, 0xffffff, -3);
  if (m.n === 21) {
    for (const d of sides) {
      for (let j = 0; j < 4; j++) {
        const u = d * (5 + j * 3.71),
          v = -13.4 + (j % 2) * 0.93;
        for (let i = 0; i < 5 + (j % 2); i++)
          book(u + Math.sin(i * 8) * 0.4, -1.49 + i * 0.806, v, 3.24, [blue, plum, jade, wood][(i + j) % 4]);
      }
      // Sewn book spines carry the old deck. The red cord dips where the missing leaves were.
      for (const z of [-4.28, 4.28]) {
        const u = d * 2.054,
          y = bindingHeight(z);
        box(u, y + 1.2, z, 0.46, 2.76, 0.52, plum);
        for (const h of [0.24, 0.49, 1.9, 2.21, 2.54]) box(u, y + h, z, 0.513, 0.083, 0.57, brass);
        lamp(u, y + 2.99, z);
        for (let j = 0; j < 4; j++) {
          const bend = z > 0 && !flags.includes('middle21');
          const p = j + 0.5,
            step = 1.07;
          const delta = z < 0 ? 0.312 : bend ? 0.457 : 0.028;
          box(
            u,
            y + 2.368 - p * delta,
            Math.sign(z) * (4.28 - p * step),
            0.069,
            0.084,
            Math.hypot(step, delta) + 0.02,
            red,
            -1,
            0,
            -Math.sign(z) * Math.atan(delta / step),
          );
        }
      }
      for (let j = 0; j < 7; j++) {
        const u = d * (10.83 + 0.53 * Math.sin(j)),
          v = 4.16 - j * 1.61;
        book(u, -0.75 + 0.186 * (j % 3), v, 1.52, j % 2 ? blue : plum);
      }
    }
    for (const d of sides) {
      box(2.054 * d, 0.59, 0, 0.138, 3.79, 0.153, wood);
      box(2.054 * d, 2.428, 0, 0.211, 0.148, 0.229, brass);
      for (let i = 0; i < 6; i++) {
        const x = d * (6.71 + 0.671 * i);
        box(x, 0.125, 5.173, 0.116, 0.322, 0.228, red);
        box(x, 0.293, 5.173, 0.381, 0.061, 0.113, brass);
      }
    }
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI) / 8;
      box(-7.42 + 1.01 * Math.cos(angle), 1.23, 0.56 * Math.sin(angle), 0.231, 0.051, 0.091, red, -1, angle);
    }
    for (const [i, page] of m.parts.entries()) {
      const q = craft(b, l, page, letter);
      q.box(0.45, 0, 0, 0.916, 0.041, 0.795, paper);
      for (let j = -1; j <= 1; j++) q.box(0.47, 0.024, 0.17 * j, 0.45 + 0.12 * Math.cos(i + j), 0.022, 0.041, oak);
    }
    if (!flags.includes('middle21'))
      for (let i = 0; i < 3; i++) book(0, 0.036 + i * 0.19, 3.63, 1.03, i % 2 ? red : blue);
    const ready = flags.includes('last21') && flags.includes('stand21');
    if (ready || flags.includes('tell21')) {
      for (const d of sides) box(d * 2.054, 2.533, -0.147, 0.067, 0.302, 0.083, brass, -1, 0, -0.78);
      box(0, 2.64, -0.32, 4.169, 0.081, 0.086, red);
      box(-0.21, 2.12, -0.327, 0.641, 1.04, 0.237, paper, -1, -0.171);
      box(-0.133, 1.71, -0.32, 0.747, 0.249, 0.26, white, -1, -0.171);
      for (let j = 0; j < 7; j++) {
        const u = (j - 3) * 0.269;
        box(u, 2.484, -0.12, 0.228, 0.407, 0.052, white, -1, 0.055 * (j - 3));
        box(u, 2.39, -0.083, 0.106, 0.094, 0.023, red);
      }
      if (flags.includes('tell21')) mark('歸', -0.102, 1.803, -0.165, 0.253, '#a62f40');
    }
  } else if (m.n === 22) {
    // Water lifts the west footboard. The axle stays off the walking lane.
    const wheel = m.parts[0];
    wheel.position.set(-7.33, 1.12, -4.12);
    const q = craft(b, l, wheel, letter);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      q.box(1.12 * Math.cos(a), 1.12 * Math.sin(a), 0, 0.19, 0.63, 0.36, oak, -1, a);
      q.box(1.14 * Math.cos(a), 1.14 * Math.sin(a), 0.21, 0.179, 0.61, 0.075, brass, -1, a);
      if (j < 6) q.box(0, 0, 0, 0.103, 2.25, 0.16, wood, -1, a);
    }
    q.box(0, 0, 0.11, 0.46, 0.46, 0.54, jade, -1, 0.78);
    for (const d of sides) {
      box(-7.33 + 0.58 * d, 0.229, -4.28, 0.179, 2, 0.17, wood, -1, 0.55 * d);
      for (let j = 0; j < 9; j++) {
        const u = d * (2.97 + j * 1.38),
          v = -13.22 + 0.65 * Math.sin(j * 5);
        box(u, -0.39, v, 1.62, 2.14, 2.76, darkLeaf);
        for (let k = 0; k < 3; k++)
          box(u, 0.86 + k * 0.66, v, 2.33 - k * 0.548, 1.17, 2.08 - k * 0.31, [darkLeaf, leaf, 0x9cad56][k]);
      }
      for (let j = 0; j < 16; j++) {
        const u = d * (11.58 + 0.54 * Math.sin(j)),
          v = -9 + j * 1.11;
        box(u, -0.96, v, 0.813, 1.27, 1.06, darkLeaf);
        sprout(u, -0.38, v, 1.52 + (j % 3) * 0.41);
      }
      box(d * 1.7, 2.33, -9.82, 0.32, 2.38, 0.4, darkLeaf);
      lamp(d * 1.71, 3.33, -9.47, mint);
    }
    box(0, 3.72, -9.85, 4.19, 0.241, 0.521, oak);
    sign('共食', 0, 3.73, -9.48, 0.52, jade);
    for (const [i, u, v] of [
      [1, -5, 5],
      [2, 8, 3],
      [3, 1, -8],
    ]) {
      const g = m.parts[i],
        q = craft(b, l, g, letter);
      g.position.set(u, plotHeight(v) + 0.43, v);
      q.box(0, 0.49, 0, 0.45, 0.96, 0.07, paper);
      q.mark(i === 1 ? '果' : i === 2 ? '米' : '灬', 0, 0.633, 0.042, 0.37, '#743637');
    }
    if (!flags.includes('middle22'))
      for (let i = 0; i < 3; i++) box(-5, -0.296, -4.34 + i * 0.32, 1.17, 0.171, 0.271, oak);
  } else {
    // Strings of shaded lamps over the outside seats, clear of the central approach.
    for (const d of sides) {
      for (let i = 0; i < 4; i++) {
        const u = d * (5.52 + i * 3.28),
          v = -13.64 + 0.52 * Math.cos(i * 4);
        box(u, 0.491, v, 3.23, 4.05, 3.29, plum);
        for (let j = 0; j < 3; j++) {
          box(u, 2.63 + 0.37 * j, v, 3.72 - j * 0.79, 0.42, 3.84 - j * 0.58, blue);
          box(u + 0.81 * (j - 1), 1.41, v + 1.68, 0.673, 1.04, 0.119, j === 1 ? brass : gold, -2);
          box(u + 0.81 * (j - 1), 1.41, v + 1.75, 0.066, 1.12, 0.091, wood);
        }
      }
      for (const j of [3, 9]) box(j * d, 1.57, 5, 0.11, 3.21, 0.142, wood);
      for (let j = 0; j < 6; j++) {
        const u = d * (3.5 + j),
          h = 2.76 + 0.054 * (j - 2.5) ** 2;
        box(u, h, 5, 1.048, 0.057, 0.069, wood, -1, (j - 2.5) * 0.106 * d);
        if (j % 2 === 0) lamp(u, h - 0.319, 5, j === 2 ? coral : gold);
      }
      for (const v of [-0.66, -3.45]) {
        box(d * 2.36, 0.612, v, 0.151, 3.789, 0.166, wood);
        box(
          d * 2.36,
          2.551,
          v,
          0.291,
          0.368,
          0.293,
          flags.includes('last23') ? gold : brass,
          flags.includes('last23') ? -2 : -1,
        );
      }
      box(d * 2.36, 2.41, -2.05, 0.066, 0.063, 2.78, brass);
      for (let j = 0; j < 3; j++)
        box(
          d * 2.36,
          2.368,
          -1.25 - 0.821 * j,
          0.134,
          0.176,
          0.141,
          flags.includes('last23') ? gold : brass,
          flags.includes('last23') ? -2 : -1,
        );
    }
    for (const g of m.parts) {
      const q = craft(b, l, g, letter);
      q.box(0, 0, 0, 0.17, 0.22, 0.18, paper);
      q.box(0.124, 0.181, 0, 0.127, 0.173, 0.126, paper);
    }
  }
}

export function recipeFurniture(
  b: Box,
  l: Light,
  g: Group,
  letter: Letter,
  n: number,
  lot: Structure,
  y: number,
  flags: string[],
) {
  const [x, z, w, , type] = lot;
  const { box, sign, mark, lamp, bench, spool, book, seedJar, sprout, bowl, bread, glow } = craft(
    b,
    l,
    g,
    letter,
    x,
    y,
    z,
  );
  if (type === 'cart') {
    bench(w, 0.527);
    for (const d of sides) {
      box(d * 0.99, 0.32, 0.37, 0.595, 0.595, 0.185, ink, -1, 0.785);
      box(d * 0.99, 0.32, 0.5, 0.317, 0.317, 0.178, brass);
    }
    for (let j = -1; j <= 1; j++) {
      if (n === 21) for (let k = 0; k < 3; k++) book(j * 0.853, 0.598 + 0.191 * k, 0, 0.756, k === 1 ? jade : plum);
      if (n === 22) seedJar(j * 0.896, 0.598, 0, 1.32, j === 0 ? ink : jade);
      if (n === 23) bread(j * 0.87, 0.598, 0, 0.886);
    }
  } else if (type === 'shelf' || type === 'drawers') {
    const h = n === 23 ? 2.39 : 1.92;
    box(0, h * 0.5, 0, w - 0.062, h, 0.733, wood);
    for (let j = 0; j < 3; j++) {
      const a = 0.12 + (j * h) / 3;
      box(0, a, 0.098, w + 0.08, 0.077, 0.899, oak);
      for (let i = 0; i < w; i++) {
        const u = i - (w - 1) * 0.5;
        if (type === 'drawers') {
          box(u, a + 0.33, 0.413, 0.929, 0.514, 0.204, i % 2 ? oak : plum);
          box(u, a + 0.321, 0.526, 0.243, 0.073, 0.086, brass);
        } else if (n === 23) {
          for (let k = 0; k < 3; k++) bowl(u, a + 0.04 + k * 0.181, 0.332, 0.726, false, k % 2 ? jade : paper);
        } else {
          for (let k = -1; k <= 1; k++) {
            box(u + k * 0.279, a + 0.329, 0.351, 0.251, 0.525, 0.312, [blue, jade, red, plum][(k + i + j + 1) % 4]);
            box(u + k * 0.279, a + 0.417, 0.523, 0.242, 0.046, 0.039, brass);
          }
        }
      }
    }
    if (w > 1) sign(n === 23 ? '還碗' : type === 'drawers' ? '存根' : '待補', 0, h + 0.13, 0.436, 0.387);
  } else if (type === 'loom' || type === 'drying' || type === 'winch') {
    bench(w);
    for (const d of sides) box(d * 1.29, 1.35, 0, 0.156, 1.761, 0.196, wood);
    box(0, 2.08, 0, 3.16, 0.144, 0.232, brass);
    if (type === 'drying') {
      for (let i = -3; i <= 3; i++) {
        box(i * 0.337, 1.54, 0, 0.149, 1.091, 0.087, i % 2 ? red : wheat);
        box(i * 0.337, 1.021, 0, 0.214, 0.092, 0.168, oak);
      }
    } else {
      for (let i = -1; i <= 1; i++) spool(i * 0.78, 0.779, 0.026, 1.19, i === 0 ? paper : red);
      sign(type === 'loom' ? '裝訂' : '浸線', 0, 2.076, 0.161, 0.341);
    }
  } else if (type === 'desk' || type === 'bar' || type === 'tea' || type === 'tools' || type === 'bottles') {
    bench(w);
    if (n === 21) {
      book(-0.68, 0.787, 0.044, 1.24, blue);
      seedJar(0.34, 0.79, 0, 0.719, ink);
      box(0.41, 1.46, 0, 0.066, 0.782, 0.063, red, -1, -0.32);
      lamp(1.064, 1.22, 0);
    } else if (n === 22) {
      for (let j = -1; j <= 1; j++) seedJar(j * 0.741, 0.786, 0, 1.06, j === 0 ? jade : blue);
    } else if (type === 'tools') {
      for (let i = -2; i <= 2; i++) {
        box(0.526 * i, 0.981, -0.119, 0.397, 0.468, 0.433, jade);
        for (const d of sides) box(0.526 * i + d * 0.067, 1.365, -0.119, 0.051, 0.579, 0.046, wheat, -1, d * 0.146);
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        if (i === 0 && type !== 'bottles') bowl(0, 0.791, 0, 1.21);
        else seedJar(i * 0.824, 0.788, 0, i === 0 ? 1.7 : 1.029, i === 1 ? blue : jade);
      }
    }
  } else if (type === 'herbBed') {
    const burnt = z !== 3,
      old = z < 0;
    box(0, 0.178, 0, 4.92, 0.367, 0.918, wood);
    for (const d of sides) box(0, 0.278, 0.447 * d, 5, 0.274, 0.093, oak);
    for (let j = -6; j <= 6; j++) {
      const u = j * 0.363,
        h = 0.64 + Math.sin(j * 5) * 0.142;
      const v = 0.178 * Math.sin(j);
      sprout(u, 0.33, v, 0.88);
      if (j === 0 && z > 0) continue;
      const tilt = old ? 0.037 : 0.24 * Math.cos(j * 7);
      box(u, h + 0.151, v, 0.298, 0.614, 0.053, paper, -1, tilt);
      if (burnt) box(u - 0.28 * tilt, h + 0.431, v, 0.306, 0.082, 0.065, ink, -1, tilt);
      if (old || flags.includes(z === 3 ? 'traceA22' : 'traceB22')) {
        mark(old ? '灬' : z === 3 ? '米菈' : '果皮', u, h + 0.207, v + 0.071, old ? 0.247 : 0.144, '#462126');
      }
      if (old) box(u, 0.423, 0.433, 0.075, 0.319, 0.112, wheat, -1, Math.sin(j));
      if (z === 5) box(u, 0.416, 0.271, 0.118, 0.065, 0.096, coral);
    }
    if (old)
      for (let i = 0; i < 10; i++)
        box(-1.68 + i * 0.31, 0.223, 0.51, 0.47, 0.067, 0.067, wheat, -1, 0.49 * Math.sin(i * 2));
    if (z === 3) {
      box(1.936, 0.933, 0.061, 0.074, 1.12, 0.091, brass, -1, -0.194);
      box(1.832, 0.549, 0.061, 0.29, 0.323, 0.13, slate, -1, -0.194);
    }
  } else if (type === 'shelter' || type === 'plantRack') {
    bench(w, 0.468);
    for (const d of sides) box(1.34 * d, 1.097, 0, 0.14, 2.18, 0.148, wood);
    for (let i = -2; i <= 2; i++) {
      box(i * 0.6, 2.089, 0.048, 0.594, 0.124, 1.49, i % 2 ? jade : darkLeaf, -1, 0, 0.166);
      box(i * 0.538, 0.733, 0, 0.477, 0.409, 0.461, oak);
      sprout(i * 0.538, 0.916, 0, 1.12 + Math.sin(i) * 0.42);
    }
    if (type === 'shelter') lamp(1.31, 1.688, 0.439);
  } else if (type === 'sacks') {
    for (let i = -1; i <= 1; i++) {
      box(i, 0.441, 0, 0.791, 0.867, 0.76, wheat);
      box(i, 0.954, 0, 0.529, 0.174, 0.523, paper);
      box(i, 1.074, 0, 0.403, 0.081, 0.411, jade);
      mark('種', i, 0.461, 0.391, 0.429, '#55432e');
    }
  } else if (type === 'well') {
    box(0, 0.329, 0, 2.81, 0.612, 0.926, slate);
    box(0, 0.651, 0, 2.57, 0.092, 0.74, jade);
    for (const d of sides) {
      box(1.21 * d, 1.22, 0, 0.169, 1.968, 0.184, wood);
      box(0, 0.729, 0.42 * d, 2.91, 0.212, 0.106, 0x8c9a8e);
    }
    box(0, 1.997, 0, 2.93, 0.171, 0.217, oak);
    box(0, 1.553, 0, 0.063, 0.952, 0.065, wheat);
    box(0, 1.124, 0, 0.471, 0.426, 0.431, oak);
    box(0, 1.243, 0, 0.49, 0.098, 0.456, brass);
  } else if (type === 'dining') {
    bench(4.77);
    box(0, 0.791, 0, 4.661, 0.044, 0.572, jade);
    for (let i = -2; i <= 2; i++) {
      if (i === 0) bread(0, 0.812, 0, 1.12);
      else bowl(i, 0.814, 0.017, 1.028, x > 0 && i === 1 && flags.includes('sunServed'));
      if (i !== 0) for (const d of sides) box(i + 0.358 + 0.046 * d, 0.841, 0, 0.03, 0.037, 0.673, wheat);
      box(i, 0.235, -0.473, 0.454, 0.47, 0.362, wood);
      box(i, 0.493, -0.473, 0.591, 0.111, 0.448, oak);
    }
    if (flags.includes('secondSpring')) sprout(0.504, 0.827, 0, 0.67);
    if (x > 0 && flags.includes('sunServed')) {
      box(1.627, 0.829, 0, 0.447, 0.049, 0.422, paper);
      box(1.627, 0.866, 0, 0.192, 0.049, 0.192, gold);
    }
  } else if (type === 'cookfire') {
    box(0, 0.36, 0, 2.87, 0.73, 0.95, wood);
    box(0, 0.458, 0.488, 1.54, 0.39, 0.033, coral, -2);
    for (let j = -3; j <= 3; j++) box(j * 0.252, 0.458, 0.511, 0.062, 0.41, 0.054, ink);
    box(0, 0.798, 0, 3, 0.174, 1.04, slate);
    for (let j = 0; j < 3; j++) box(0, 0.96 + 0.179 * j, 0, 1.54 + 0.176 * j, 0.206, 0.839, j === 2 ? brass : ink);
    box(0, 1.424, 0, 1.79, 0.024, 0.704, 0xe98328);
    box(0.586, 1.802, 0, 0.082, 1.083, 0.081, wheat, -1, -0.48);
    for (const d of sides) {
      box(1.37 * d, 1.763, 0, 0.127, 2.898, 0.15, wood);
      lamp(1.37 * d, 2.757, 0.122);
    }
    box(0, 3.17, 0, 3.217, 0.181, 0.86, oak);
    sign('忘字食堂', 0, 2.911, 0.513, 0.451, red);
    glow(0, 0.5, 0.716, 2.61, coral);
  } else if (type === 'timber') {
    for (let j = -1; j <= 1; j++) {
      box(0, 0.639, j, 0.826, 0.112, 0.71, oak);
      for (const d of sides) {
        box(0.29 * d, 0.329, j, 0.096, 0.654, 0.49, wood);
        box(0.29 * d, 1.124, j - 0.289, 0.091, 1.01, 0.096, wood);
      }
      box(0, 1.434, j - 0.289, 0.68, 0.231, 0.113, oak);
    }
  } else if (type === 'hearth') {
    box(0, 1.129, 0, 4.89, 2.21, 0.881, 0x933739);
    for (const d of sides) {
      const u = 1.17 * d;
      box(u, 2.573, 0, 0.729, 1.48, 0.717, wood);
      box(u, 3.32, 0, 0.943, 0.182, 0.906, brass);
      box(u, 0.917, 0.457, 1.77, 1.356, 0.072, ink);
      for (let j = -3; j <= 3; j++) {
        box(u + 0.271 * j, 1.831 - j * j * 0.053, 0.49, 0.276, 0.327, 0.171, oak, -1, -j * 0.345);
        const h = 0.37 + 0.49 * Math.abs(Math.cos(j * 3.83));
        box(u + 0.216 * j, 0.312 + h * 0.5, 0.501, 0.211, h, 0.052, coral, -2);
        box(u + 0.216 * j, 0.312 + h * 0.29, 0.566, 0.183, h * 0.57, 0.053, gold, -2);
      }
      bread(u, 0.369, 0.766, 1.456);
      glow(u, 0.857, 0.777, 2.329, coral);
    }
  }
}

export function recipeProp(
  b: Box,
  l: Light,
  g: Group,
  letter: Letter,
  id: string,
  x: number,
  y: number,
  z: number,
  flags: string[],
) {
  const { box, mark, glow, bench, spool, book, seedJar, sprout, bowl, bread } = craft(b, l, g, letter, x, y, z);
  const has = (key: string) => flags.includes(key),
    done = has(id);
  const sun = (u: number, h: number, v: number, full: boolean) => {
    box(u + (full ? 0 : 0.084), h, v, full ? 0.373 : 0.185, 0.356, 0.064, gold, -2);
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      if (full || Math.cos(a) > -0.01)
        box(u + 0.299 * Math.cos(a), h + 0.297 * Math.sin(a), v, 0.141, 0.057, 0.051, brass, -1, a);
    }
  };
  if (id === 'see21') {
    bench(1.83, 0.524);
    spool(-0.377, 0.601, 0, 1.11);
    book(0.41, 0.605, 0.053, 0.818, has('vow3-1') ? paper : jade);
    if (has('vow3-0'))
      for (let i = 0; i < 7; i++) box(0.198 + 0.067 * i, 0.825, 0, 0.035, 0.019, 0.342, i % 2 ? red : ink);
    box(0, 0.462, 0.478, 0.071, 0.818, 0.058, red);
    glow(0, 0.89, 0, 1.76, coral);
    return 1.62;
  }
  if (id === 'tell21') return 1.65;
  if (id === 'lostTab' || id === 'halfSun' || id === 'rainLog' || id === 'mealLedger') {
    bench(1.42, 0.52);
    book(0, 0.585, 0, 1.28, id === 'rainLog' ? jade : plum);
    box(0, 1.269, -0.111, 1.16, 0.854, 0.122, paper);
    if (id === 'halfSun') sun(0, 1.252, -0.019, has('tabHome'));
    else {
      for (let j = 0; j < 6; j++) box(-0.425 + j * 0.139, 1.273, -0.027, 0.052, 0.567 - 0.064 * (j % 3), 0.034, ink);
      box(0.443, 1.053, -0.017, 0.131, 0.131, 0.074, red);
      if (id === 'lostTab' && !has('tabFound')) sun(0.17, 1.249, 0.042, false);
    }
    return 1.71;
  }
  if (id === 'see22') {
    bench(1.29, 0.466);
    seedJar(0, 0.547, 0, 1.78, ink);
    for (let i = 0; i < 8; i++) box(0.46 * Math.sin(i * 4), 0.548, 0.37 - 0.08 * (i % 2), 0.076, 0.062, 0.074, white);
    box(0, 1.39, 0, 0.831, 0.069, 0.836, brass);
    box(0, 1.813, 0, 0.424, 0.129, 0.42, ink);
    box(0, 1.891, 0, 0.223, 0.059, 0.214, white);
    mark('鹽', 0, 1.123, 0.449, 0.325, '#38122a');
    glow(0, 1.37, 0, 1.64, mint);
    return 1.884;
  }
  if (id.startsWith('trace') && id.endsWith('22')) {
    const east = id === 'traceA22',
      old = id === 'traceC22';
    box(0, 0.407, 0, 0.133, 0.814, 0.124, wood);
    box(0, 0.873, 0, 0.956, 0.716, 0.092, done ? jade : wood);
    mark(east ? '東畦' : old ? '北畦' : '南畦', 0, 0.888, 0.065, 0.397);
    if (done) box(0, 1.252, 0, 1.061, 0.071, 0.12, mint, -2);
    return 1.36;
  }
  if (id === 'deduce22' || id === 'tell22') {
    bench(1.67, 0.469);
    if (id === 'deduce22' && !done) {
      for (let i = -1; i <= 1; i++) {
        const found = has(['traceB22', 'traceC22', 'traceA22'][i + 1]);
        box(i * 0.496, 0.695, 0, 0.431, 0.339, 0.479, found ? jade : wood);
        if (found) sprout(i * 0.496, 0.816, 0, 0.878);
      }
    } else {
      for (const d of sides) {
        box(0.349 * d, 0.904, 0, 0.702, 0.829, 0.09, paper, -1, -0.108 * d);
        box(0.389 * d, 1.313, 0, 0.708, 0.06, 0.103, ink, -1, -0.108 * d);
        if (id === 'tell22') mark(d < 0 ? '師' : '傅', d * 0.347, 0.918, 0.071, 0.504, '#632632');
        else {
          const words = d < 0 ? '今天還' : '記得她';
          mark(words, 0.349 * d, 0.964, 0.087, 0.206, '#502439');
          box(0.349 * d, 0.759, 0.075, 0.481, 0.036, 0.017, red);
        }
      }
      glow(0, 1.149, 0.05, 1.87, gold);
    }
    return 1.467;
  }
  if (id === 'spareFurrow' || id === 'inspect-room-reach22--10-4') {
    if (id === 'spareFurrow') {
      box(0, 0.368, 0, 0.732, 0.679, 0.668, oak);
      box(0, 0.74, 0, 0.86, 0.16, 0.791, brass);
      box(0, 0.809, 0, 0.691, 0.074, 0.656, wood);
      mark('再一次', 0, 0.433, 0.346, 0.224);
      if (has('secondSpring')) for (const d of sides) sprout(d * 0.174, 0.828, 0, 1.24 + d * 0.287);
    } else {
      bench(1.902);
      for (const d of sides) {
        seedJar(d * 0.465, 0.781, 0, 1.57, d < 0 ? jade : plum);
        mark(d < 0 ? '春' : '又', d * 0.465, 1.308, 0.416, 0.309, '#532337');
        if (has('secondSpring')) sun(d * 0.465, 2.071, 0.17, true);
      }
    }
    return 1.913;
  }
  if (id === 'see23' || id === 'tell23') {
    bench(1.78, 0.576);
    bowl(0, 0.655, 0, 1.849);
    box(0.129, 1.156, 0.58, 0.136, 0.232, 0.073, has('tell23') ? white : ink, -1, 0.26);
    for (const d of sides) box(-0.747 + 0.048 * d, 0.692, 0.038, 0.044, 0.062, 0.789, wheat);
    if (id === 'tell23') seedJar(0.782, 0.638, 0.278, 0.888, ink);
    else {
      box(0, 0.645, -0.092, 1.48, 0.032, 1.21, paper);
      for (let i = 0; i < 4; i++) box(0.49 + i * 0.078, 0.666, 0.197, 0.034, 0.013, 0.429, ink);
    }
    if (!done) glow(0, 1.36, 0, 1.32, gold);
    return 1.49;
  }
  if (id === 'sunOrder' || id === 'inspect-room-reach23-10--5') {
    bench(1.47, 0.593);
    const menu = id === 'sunOrder';
    if (menu) box(0, 1.137, -0.152, 1.178, 1.022, 0.12, plum);
    else {
      // In the room the bowl rests on its rim, with the painted foot facing out.
      for (let j = 0; j < 8; j++) {
        const angle = (j * Math.PI) / 8;
        box(0, 1.351, -0.267, 1.417, 0.311, 0.126, jade, -1, angle);
        box(0, 1.351, -0.172, 1.293, 0.276, 0.084, paper, -1, angle);
        box(0, 1.351, -0.109, 1.013, 0.206, 0.076, jade, -1, angle);
        box(0, 1.351, -0.059, 0.892, 0.192, 0.036, white, -1, angle);
      }
      for (const d of sides) box(0.41 * d, 0.773, -0.114, 0.127, 0.342, 0.221, wood, -1, -d * 0.33);
    }
    if (!menu || has('sunPlate')) sun(0, menu ? 1.166 : 1.351, menu ? -0.047 : 0.015, true);
    else box(0, 1.166, -0.061, 0.461, 0.456, 0.065, paper, -1, 0.782);
    if (menu && has('sunPlate') && !has('sunServed')) bowl(0, 0.672, 0.271, 0.983, true);
    else if (!menu && has('sunServed')) {
      for (const d of sides) box(d * 0.091, 1.393, 0.067, 0.048, 0.083, 0.04, ink);
      box(0, 1.267, 0.069, 0.137, 0.043, 0.055, red);
    } else if (!menu) for (const d of sides) box(-0.173, 0.689, 0.271 + 0.076 * d, 0.826, 0.038, 0.043, wheat);
    return menu ? 1.79 : 2.08;
  }
  if (!/^(first|middle|last)2[123]$/.test(id)) return;
  bench(1.185, 0.558);
  const c = done ? mint : gold;
  glow(0, 1.34, 0, 1.871, c);
  if (id === 'first21' || id === 'middle22') {
    for (let j = -1; j <= 1; j++) {
      box(j * 0.339, 1.053, 0, 0.199, 0.92, 0.211, brass);
      box(j * 0.339, 1.054, 0.108, 0.089, 0.734, 0.051, done ? mint : blue, done ? -2 : -1);
    }
    box(0, 1.46, 0, 1.167, 0.182, 0.278, c, -2);
  } else if (id === 'last21' || id === 'first22') {
    box(0, 1.128, 0, 1.12, 1.013, 0.169, id === 'last21' ? plum : jade);
    for (let j = 0; j < 7; j++) {
      const a = (j * Math.PI * 2) / 7;
      box(0.37 * Math.cos(a), 1.15 + 0.37 * Math.sin(a), 0.11, 0.114, 0.114, 0.084, c, -2);
    }
    if (id === 'first22') sprout(0, 0.778, 0.196, 0.975);
    else box(0, 1.14, 0.114, 0.042, 0.794, 0.071, done ? coral : paper, -1, 0.478);
  } else if (id === 'middle21' || id === 'last23') {
    for (const d of sides) box(0.516 * d, 1.09, 0, 0.097, 1.124, 0.147, oak);
    box(0, 1.587, 0, 1.24, 0.143, 0.228, wood);
    for (let j = -1; j <= 1; j++)
      for (let i = 0; i < 2; i++)
        box(j * 0.306, 0.87 + i * 0.407, 0, 0.217, 0.283, 0.252, !done && (i + j) % 2 ? red : c, -2);
  } else if (id === 'last22') {
    box(0, 0.786, 0, 1.093, 0.347, 0.819, blue);
    for (let i = -1; i <= 1; i++)
      box(
        0.314 * i,
        done ? 0.953 : 1.169,
        0,
        0.273,
        done ? 0.087 : 0.653,
        0.573,
        done ? mint : 0xc6e7ff,
        -2,
        -i * 0.091,
      );
  } else {
    box(0, 1.081, 0, 1.186, 0.932, 0.133, wood);
    for (let j = 0; j < 6; j++) {
      const u = ((j % 3) - 1) * 0.346,
        h = 0.892 + 0.424 * Math.floor(j / 3);
      box(u, h, 0.092, 0.306, 0.343, 0.071, id === 'first23' ? jade : plum);
      if (id === 'first23') box(u, h, 0.149, 0.151, 0.152, 0.042, c, -2, 0.785 * (j % 2));
      else mark(String(j + 1), u, h, 0.139, 0.253, done ? '#83ffe8' : '#ffd975');
    }
  }
  return 1.81;
}
