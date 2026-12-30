import { Group } from 'three';
import type { Box, Light } from './landmarks';
import type { Letter } from './alley';
import type { Site, Structure } from './maps';
import { shifts, vigilHeight, vigilGap, errands } from './vigil';
import { puzzleFor } from './runes';

const black = 0x231c37,
  slate = 0x464369,
  steel = 0x828aa6,
  wood = 0x653444,
  oak = 0xa25436,
  clay = 0xa94340,
  brass = 0xd68b42,
  gold = 0xffce68,
  butter = 0xffe9a9,
  white = 0xfff3da,
  ember = 0xff652b,
  rose = 0xe63754,
  wine = 0x872349,
  jade = 0x1b6d72,
  mint = 0x75ffda,
  blue = 0x326197,
  iris = 0x7650a7,
  lilac = 0xd8acff;
const sides = [-1, 1],
  tau = 2 * Math.PI;
const colors: Record<number, number[]> = {
  24: [0x52466b, 0x683e61, 0xc98c60, 0xffaa48],
  25: [0x8d4130, 0xaa5033, 0xdf9f57, 0xff9034],
  26: [0x354963, 0x445075, 0x9c82a1, 0x7adeff],
  27: [0x236369, 0x336f77, 0xcea783, 0x71ffcb],
  28: [0x63364d, 0x794253, 0xbc7a51, 0x86caff],
  29: [0x573665, 0x4c345f, 0x995775, 0xffcf71],
};
export function vigilFloor(n: number, b: Box, x: number, z: number, flags: string[]) {
  const p = shifts[n],
    on = flags.includes('middle' + n),
    gap = (x: number, z: number) => vigilGap(n, x, z, on);
  if (gap(x, z)) return;
  const y = vigilHeight(n, z),
    step = z === p.stair,
    main = p.walk(x, z),
    link = on && p.cuts(x, z, false);
  const [low, alt, road, accent] = colors[n],
    seed = Math.sin(99 * x + z * 41 + x * z * 2.63),
    a = Math.abs(x);
  const span =
    link ||
    (n === 24 && z === -1 && (x === -3 || x === -2)) ||
    (n === 26 && z === -3) ||
    (n === 27 && (a === 3 || a === 4) && Math.abs(z) === 5) ||
    (n === 28 && x === 7 && (z === -3 || z === 2 || z === 3)) ||
    (n === 29 && z === 1);
  const board = n === 28 || (n === 25 && z >= -4) || (n === 26 && z > 1);
  const ink = main ? road : seed > 0.16 ? alt : low,
    cross = span && p.across;
  if (!span) b(x, y / 2 - 0.73, z, 1, y + 1.19, 1, black);
  if (step || span || board) {
    for (let j = -1; j <= 1; j++) {
      const h = y - (step ? j * 0.2 : 0);
      b(
        x + (cross ? j / 3 : 0),
        h - 0.114,
        z + (cross ? 0 : j / 3),
        cross ? 0.32 : 1,
        0.228,
        cross ? 1 : 0.32,
        span ? (link ? brass : oak) : step ? steel : ink,
      );
      if (link || step)
        b(
          x + (cross ? j / 3 : 0),
          h + 0.009,
          z + (cross ? 0 : j / 3),
          cross ? 0.032 : 0.57,
          0.019,
          cross ? 0.57 : 0.032,
          link ? butter : gold,
          -2,
        );
    }
    if (span || step)
      for (const d of sides) {
        const u = x + (cross ? 0 : d * 0.47),
          v = z + (cross ? d * 0.47 : 0);
        b(
          u,
          y - 0.035,
          v,
          cross ? 1 : 0.08,
          0.109,
          cross ? 0.08 : step ? 1.16 : 1,
          link ? accent : brass,
          link ? -2 : -1,
          undefined,
          step ? 0.54 : 0,
        );
        if (span) {
          b(u, y + 0.09, v, 0.103, 0.43, 0.103, wood);
          b(u, y + 0.339, v, 0.117, 0.08, 0.117, link ? mint : gold, -2);
        }
      }
  } else {
    b(x, y - 0.09, z, 0.986, 0.18, 0.986, ink);
    if (n === 29 && a <= 3 && z <= 0 && z >= -7)
      b(x, y + 0.006, z, 0.93, 0.026, 0.93, main ? 0xbb7355 : 0x882f53);
    if (main && (z + x) % 2 === 0) {
      b(x, y + 0.023, z, 0.18, 0.031, 0.18, brass);
      b(x, y + 0.04, z, 0.073, 0.024, 0.073, butter);
    }
    if (!main && seed > 0.59) {
      b(x + 0.23, y + 0.011, z + 0.32, 0.3, 0.028, 0.037, slate);
      b(x + 0.37, y + 0.014, z + 0.24, 0.048, 0.027, 0.18, slate);
    }
  }
  if (x === 0 && z > 6) for (const d of sides) b(x + d * 0.407, y + 0.026, z, 0.045, 0.025, 1, brass);
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    if (!gap(x + dx, z + dz) || step || span) continue;
    const u = x + dx * 0.467,
      v = z + dz * 0.467;
    b(u, y - 0.26, v, dx ? 0.12 : 1, 0.56, dz ? 0.12 : 1, n === 25 ? clay : n === 27 ? jade : wood);
    b(u, y + 0.015, v, dx ? 0.088 : 1, 0.09, dz ? 0.088 : 1, brass);
    b(u, y - 0.424, v, dx ? 0.137 : 1, 0.053, dz ? 0.137 : 1, accent, -2);
    if ((x + z) % 3 === 0) {
      b(u, y / 2 - 0.61, v, 0.193, y + 1.67, 0.193, wood);
      b(u, y + 0.24, v, 0.192, 0.082, 0.192, accent, -2);
    }
  }
}
function kit(b: Box, l: Light, g: Group, letter: Letter, x = 0, y = 0, z = 0) {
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
  function sign(text: string, h: number, v: number, c = wine, k = 0.26, u = 0) {
    box(u, h, v, k * text.length + 0.25, k + 0.16, 0.099, c);
    letter(g, text, x + u, y + h, z + v + 0.054, k);
  }
  function ring(u: number, h: number, v: number, r: number, c: number, count = 24, flat = false) {
    for (let j = 0; j < count; j++) {
      const a = (tau * j) / count;
      box(
        u + r * Math.sin(a),
        h + (flat ? 0 : r * Math.cos(a)),
        v + (flat ? r * Math.cos(a) : 0),
        (r * 6.4) / count,
        0.075,
        flat ? (r * 6.4) / count : 0.086,
        c,
        -2,
        flat ? 0 : -a,
      );
    }
  }
  function bench(w: number, h = 0.66, d = 0.83) {
    for (const s of sides) box(s * w * 0.37, h * 0.5, 0, 0.157, h, d * 0.79, wood);
    box(0, h, 0, w, 0.12, d, oak);
    box(0, h - 0.087, d * 0.46, w, 0.065, 0.071, brass);
  }
  function candle(u: number, h: number, v: number, lit = true, k = 1) {
    box(u, h + 0.041, v, 0.247 * k, 0.064, 0.226 * k, brass);
    box(u, h + 0.198 * k, v, 0.131 * k, 0.35 * k, 0.134 * k, white);
    if (lit) {
      box(u, h + 0.45 * k, v, 0.107 * k, 0.159 * k, 0.108 * k, gold, -2);
      box(u, h + 0.51 * k, v, 0.049 * k, 0.126 * k, 0.051 * k, butter, -2);
    }
  }
  function lamp(u: number, h: number, v: number, c = gold) {
    box(u, h, v, 0.337, 0.415, 0.316, c, -2);
    for (const s of sides) {
      box(u, h + s * 0.25, v, 0.443, 0.092, 0.412, wood);
      box(u + s * 0.132, h, v + 0.161, 0.046, 0.421, 0.035, clay);
    }
    box(u, h - 0.371, v, 0.054, 0.19, 0.054, rose);
    l(x + u, y + h, z + v, 1.63, c);
  }
  function cup(u: number, h: number, v: number, c = white, both = false) {
    box(u, h + 0.132, v, 0.268, 0.265, 0.268, c);
    box(u, h + 0.272, v, 0.291, 0.052, 0.285, butter);
    box(u, h + 0.303, v, 0.205, 0.019, 0.205, wood);
    for (const s of both ? sides : [1]) {
      box(u + s * 0.211, h + 0.142, v, 0.049, 0.171, 0.044, c);
      for (const j of sides) box(u + s * 0.162, h + 0.142 + j * 0.073, v, 0.117, 0.044, 0.044, c);
    }
  }
  function loaf(u: number, h: number, v: number, k = 1) {
    box(u, h + 0.142 * k, v, 0.595 * k, 0.261 * k, 0.398 * k, brass);
    box(u, h + 0.281 * k, v, 0.49 * k, 0.085 * k, 0.343 * k, gold);
    for (let j = -1; j <= 1; j++)
      box(u + j * 0.14 * k, h + 0.329 * k, v, 0.049 * k, 0.025 * k, 0.225 * k, butter);
  }
  function spool(u: number, h: number, v: number, c: number, k = 1) {
    box(u, h + 0.278 * k, v, 0.39 * k, 0.456 * k, 0.401 * k, c);
    for (const j of [0, 1]) box(u, h + (0.042 + 0.478 * j) * k, v, 0.49 * k, 0.09 * k, 0.49 * k, brass);
    for (let i = 1; i <= 3; i++)
      box(u, h + 0.115 * k * i, v + 0.198 * k, 0.33 * k, 0.024 * k, 0.018, white, -1, 0.12);
  }
  function bell(u: number, h: number, v: number, k = 1) {
    box(u, h + 0.3 * k, v, 0.49 * k, 0.52 * k, 0.45 * k, brass);
    box(u, h + 0.48 * k, v, 0.391 * k, 0.312 * k, 0.35 * k, gold);
    box(u, h + 0.088 * k, v, 0.658 * k, 0.117 * k, 0.617 * k, gold);
    box(u, h - 0.054 * k, v, 0.122 * k, 0.218 * k, 0.119 * k, oak);
  }
  return { box, sign, ring, bench, candle, lamp, cup, loaf, spool, bell };
}
export function vigilFurniture(
  b: Box,
  l: Light,
  g: Group,
  letter: Letter,
  n: number,
  [x, z, w, d, type]: Structure,
  flags: string[],
) {
  const y = vigilHeight(n, z),
    { box, sign, ring, bench, lamp, loaf, cup, spool, bell, candle } = kit(b, l, g, letter, x, y, z);
  const tone = colors[n][3],
    late = flags.includes('tell' + n),
    relay = flags.includes('vow4-1');
  const rack = (h: number, c = wood) => {
    for (const s of sides) box((w / 2 - 0.12) * s, h / 2, -0.21, 0.172, h, 0.18, c);
    box(0, h, -0.21, w, 0.13, 0.23, c);
  };
  switch (type) {
    case 'tree': {
      const autumn = n === 24;
      box(0, 0.21, 0, 1.54, 0.42, 0.956, slate);
      box(0, 0.434, 0, 1.59, 0.11, 1, brass);
      box(0, 1.5, 0, 0.42, 2.22, 0.4, wood);
      for (const s of sides) box(0.51 * s, 2.04, 0, 0.22, 1.68, 0.235, wood, -1, -s * 0.67);
      for (let i = -2; i <= 2; i++) {
        const u = i * 0.59,
          v = (i % 2) * 0.19,
          r = 1.82 - 0.345 * Math.abs(i),
          h = 3.29 - 0.265 * Math.abs(i);
        box(u, h, v, r, r * 0.79, 1.47, autumn ? clay : iris);
        box(u, h + r * 0.33, v, r * 0.97, r * 0.37, 1.44, autumn ? ember : 0xa666aa);
        box(u - 0.13, h + r * 0.51, v, r * 0.61, 0.16, 0.88, autumn ? gold : lilac);
        if (i % 2) lamp(u, 1.94, v + 0.37, tone);
      }
      return 4.44;
    }
    case 'bellFrame':
    case 'beacon': {
      rack(2.75);
      box(0, 2.938, -0.21, w + 0.35, 0.269, 1.18, wine);
      box(0, 3.126, -0.218, w - 0.21, 0.155, 0.72, clay);
      if (type === 'beacon') {
        for (let i = -1; i <= 1; i++) lamp(i * 0.75, 1.87, -0.09, flags.includes('last28') ? mint : gold);
        sign('北岸', 1.19, 0.05, blue);
      } else {
        box(0, 2.26, -0.202, 0.086, 0.95, 0.091, brass);
        bell(0, 1.06, 0, 1.72);
        if (n === 29) ring(0, 1.58, -0.412, 1.14, gold);
        else sign(n === 24 ? '報時' : '替班', 2.76, 0.01);
      }
      return 3.29;
    }
    case 'streetLamp':
      box(0, 1, 0, 0.124, 2, 0.132, wood);
      lamp(0, 2, 0);
      return 2.45;
    case 'plant':
    case 'bottles':
    case 'kegs':
    case 'sacks': {
      const sacks = type === 'sacks',
        green = type === 'plant';
      for (let i = 0; i < w; i++) {
        const u = i - (w - 1) / 2,
          h = 0.71 + 0.17 * (i % 2);
        box(u, h * 0.5, 0, 0.733, h, 0.739, sacks ? 0xdb9961 : green ? clay : oak);
        for (const f of [0.17, 0.84]) box(u, h * f, 0, 0.754, 0.088, 0.76, sacks ? butter : brass);
        if (sacks) {
          box(u, h, 0, 0.524, 0.131, 0.49, butter);
          box(u, h + 0.121, 0, 0.238, 0.168, 0.26, white);
        }
        if (green)
          for (let j = -2; j <= 2; j++)
            box(u + j * 0.127, h + 0.19, 0, 0.177, 0.65, 0.22, j % 2 ? mint : jade, -1, -j * 0.42);
        if (type === 'bottles')
          for (const s of sides) {
            box(u + s * 0.158, h + 0.198, 0, 0.218, 0.39, 0.22, jade);
            box(u + s * 0.158, h + 0.431, 0, 0.121, 0.091, 0.118, white);
          }
      }
      return 1.4;
    }
    case 'cart':
    case 'counter':
    case 'booth': {
      rack(1.96);
      bench(w, 0.818);
      const c = n === 24 ? rose : n === 25 ? clay : n === 27 ? jade : blue;
      for (let i = 0; i < w * 3; i++) {
        const u = i / 3 - w / 2 + 0.17,
          m = i % 2 ? c : butter;
        box(u, 1.986, 0, 0.341, 0.142, 1.27, m, -1, 0, 0.16);
        box(u, 1.742, 0.545, 0.342, 0.25, 0.089, m);
      }
      sign(
        n === 24 ? '午市' : n === 25 ? '取餐' : n === 27 ? '換布' : z < 0 ? '霧鐘村' : '單程',
        2.17,
        0.352,
        c,
        0.29,
      );
      for (let j = 0; j < w; j++) {
        const u = j - (w - 1) / 2;
        if (n === 25) loaf(u, 0.88, 0);
        else if (n === 27) spool(u, 0.881, 0, white);
        else if (n === 24) cup(u, 0.88, 0, jade);
        else {
          box(u, 1.018, 0.018, 0.595, 0.283, 0.38, wood);
          box(u, 1.21, 0.018, 0.391, 0.143, 0.283, butter);
        }
      }
      lamp(-w / 2 + 0.33, 1.33, 0.28, tone);
      return 2.55;
    }
    case 'hearth': {
      const heat = flags.includes('stand25');
      box(0, 1.07, 0, w, 2.15, 1, clay);
      box(0, 2.219, 0, w + 0.1, 0.19, 1.19, oak);
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 4; j++) box(i * w * 0.33, 2.42 + j * 0.2, -0.22, 0.61, 0.175, 0.5, i ? clay : oak);
      for (const s of sides) {
        box(s * w * 0.4, 1.11, 0.522, 0.22, 2, 0.12, brass);
        box(s * 0.892, 0.87, 0.56, 0.236, 1.41, 0.22, oak);
      }
      box(0, 0.762, 0.53, 1.6, 1.434, 0.117, black);
      box(0, 1.51, 0.54, 1.225, 0.183, 0.149, black);
      for (let j = -3; j <= 3; j++)
        box(j * 0.19, 0.35, 0.642, 0.165, 0.413 + Math.cos(j * 5) * 0.21, 0.139, heat ? gold : ember, -2);
      box(0, 0.264, 0.65, 1.67, 0.116, 0.193, brass);
      l(x, y + 0.73, z + 0.68, 4.15, ember);
      sign('夜爐', 1.962, 0.58);
      return 3.25;
    }
    case 'loom':
    case 'drying': {
      rack(2.036);
      for (let i = 0; i < w; i++) {
        const u = i - (w - 1) / 2;
        if (type === 'loom') {
          spool(u, 0.25, 0, i % 2 ? jade : white, 1.28);
          continue;
        }
        box(u, 1.476, 0, 0.827, 1.151 + (i % 2) * 0.195, 0.083, i % 3 ? white : 0x94c9c3);
        for (const s of sides) box(u + s * 0.258, 2.03, 0.031, 0.087, 0.247, 0.114, brass);
        box(u, 1.092, 0.049, 0.824, 0.064, 0.037, rose);
        if (!i) box(u, 1.092, 0.076, 0.065, 0.431, 0.024, rose);
      }
      return 2.23;
    }
    case 'bed':
      bench(w, 0.394);
      box(0, 0.568, 0, w * 0.914, 0.285, 0.944, white);
      box(0.37, 0.751, 0, w * 0.61, 0.198, 0.97, n === 27 ? jade : blue);
      box(-0.921, 0.78, 0, 0.644, 0.252, 0.811, butter);
      return 1;
    case 'bench':
      bench(w, 0.43);
      box(0, 0.773, -0.391, w, 0.441, 0.12, wood);
      box(-0.78, 0.569, 0, 0.91, 0.132, 0.69, n === 24 ? clay : jade);
      return 1.1;
    case 'winch':
      rack(1.26);
      for (let i = -1; i <= 1; i++) spool(i * 0.61, 0.106, 0, oak, 1.59);
      ring(0, 1.17, 0.392, 0.58, gold);
      return 2;
    case 'drawers':
    case 'shelf': {
      box(0, 0.845, 0, w, 1.677, 0.7, wood);
      for (let i = 0; i < w; i++)
        for (let j = 0; j < 3; j++) {
          const u = i - (w - 1) / 2,
            h = 0.282 + 0.513 * j;
          if (type === 'drawers') {
            box(u, h, 0.34, 0.896, 0.419, 0.104, oak);
            box(u, h, 0.42, 0.263, 0.116, 0.068, butter);
          } else if (n === 25) loaf(u, h - 0.071, 0.341, 0.96);
          else spool(u, h - 0.09, 0.37, white, 0.77);
        }
      box(0, 1.725, 0, w + 0.062, 0.152, 0.926, brass);
      return 1.805;
    }
    case 'dining': {
      bench(w - 0.5, 0.702, d - 0.89);
      box(0, 0.796, 0, 1.48, 0.065, 2.15, wine);
      for (let i = 0; i < 12; i++) {
        // Four chairs on each long side and two at each end leave room for the low seat.
        const u = i < 4 || i >= 8 ? [-1.9, -0.83, 0.83, 1.9][i % 4] : (i % 2 ? 1 : -1) * 2.384;
        const v = i < 4 ? -1.37 : i < 8 ? (i < 6 ? -0.48 : 0.48) : 1.37;
        box(u, 0.25, v, 0.513, 0.482, 0.521, oak);
        box(u, 0.5, v, 0.57, 0.122, 0.533, relay ? jade : wine);
        box(u, 0.866, v - 0.201, 0.57, 0.779, 0.112, wood);
        box(u, 1.277, v - 0.201, 0.608, 0.104, 0.151, brass);
        const lit = flags.includes('last29') || late;
        const a = u * 0.79,
          t = v * 0.63;
        box(a, 0.815, t, 0.438, 0.065, 0.294, butter);
        box(a, 0.86, t, 0.25, 0.027, 0.028, late ? mint : clay, late ? -2 : -1);
        if (late)
          for (let j = 0; j < 3; j++)
            box(a - 0.092 + j * 0.087, 0.861, t, 0.022, 0.027, 0.112 + ((i + j) % 3) * 0.028, mint, -2);
        candle(a, 0.827, t - 0.181, lit, 0.55);
        if (!late) {
          box(u, 1.355, v, 0.362, 0.56, 0.31, black);
          box(u, 1.815, v, 0.395, 0.422, 0.37, slate);
          box(u, 1.826, v + 0.201, 0.185, 0.048, 0.023, lit ? gold : iris, -2);
        }
      }
      ring(0, 0.85, 0, 0.45, late ? mint : gold, 22, true);
      return 2.08;
    }
    default: {
      bench(w);
      if (type === 'tea') for (let i = -2; i <= 2; i++) cup(i * 0.71, 0.721, 0, i % 2 ? jade : butter);
      else if (type === 'altar')
        for (let i = -3; i <= 3; i++) candle(i * 0.37, 0.724, 0, true, 1 + Math.cos(i) * 0.423);
      else if (n === 25) for (let i = -1; i <= 1; i++) loaf(i * 0.74, 0.72, 0, 1);
      else {
        for (let j = -1; j <= 1; j++) {
          box(j * 0.771, 0.758, 0, 0.593, 0.048, 0.448, butter);
          box(j * 0.771, 0.796, 0.021, 0.41, 0.03, 0.054, clay);
        }
        if (n === 29) spool(0.67, 0.76, 0, wine);
        if (n === 26) {
          rack(1.733);
          sign(type === 'controls' ? '輪值' : '登記', 1.728, -0.108, blue, 0.361);
        }
      }
      return 2;
    }
  }
}

// Movement is always anchored to an actual object. Reduced motion uses a readable resting pose.
export function vigilLandmarks(b: Box, l: Light, g: Group, letter: Letter, n: number, flags: string[]) {
  const { box, ring, lamp, sign, candle } = kit(b, l, g, letter),
    active = flags.includes('middle' + n),
    late = flags.includes('tell' + n);
  const accent = colors[n][3],
    relay = flags.includes('vow4-1');
  const moving = new Group();
  g.add(moving);
  const part = kit(b, l, moving, letter).box;
  const shore = (_x: number, z: number) => vigilHeight(n, z);
  // Small lights on the two landings show where a raised crossing will lead.
  for (let z = -10; z <= 10; z++)
    for (let x = -11; x <= 11; x++) {
      if (!vigilGap(n, x, z, false) || vigilGap(n, x, z, true)) continue;
      const across = shifts[n].across;
      for (const d of sides) {
        const u = across ? x + d : x,
          v = across ? z : z + d;
        if (vigilGap(n, u, v, false)) continue;
        for (const j of sides) {
          const a = across ? u - d * 0.35 : u + j * 0.38,
            r = across ? v + j * 0.38 : v - d * 0.35,
            y = shore(u, v);
          box(a, y + 0.229, r, 0.14, 0.493, 0.14, wood);
          box(a, y + 0.514, r, 0.149, 0.156, 0.149, active ? mint : gold, -2);
        }
      }
    }
  // Keep the far skyline below the horizon, separated from walkable ground.
  if (n !== 28) {
    for (let i = 0; i < 56; i++) {
      const x = Math.sin(2.43 * i) * 18,
        z = Math.cos(i * 3.423) * 15;
      if (!vigilGap(n, Math.round(x), Math.round(z), active)) continue;
      const h = -1.77 - 0.48 * (i % 6);
      box(x, h, z, 0.15, 0.027, 0.038, accent, -2);
      box(x, h, z, 0.029, 0.166, 0.029, butter, -2);
    }
  }
  if (n === 24) {
    // The city clock has thirteen hour marks. The hand finally slips past the last one.
    for (let j = -12; j <= 12; j++) {
      const half = Math.sqrt(144 - j * j) * 0.211;
      box(0, 3.87 + j * 0.21, -11.948, Math.max(0.22, half * 2), 0.22, 0.204, black);
    }
    ring(0, 3.87, -11.78, 2.53, brass, 68);
    ring(0, 3.87, -11.76, 2.33, gold, 56);
    for (let i = 0; i < 13; i++) {
      const a = (tau * i) / 13;
      box(
        2.027 * Math.sin(a),
        3.87 + 2.027 * Math.cos(a),
        -11.691,
        0.099,
        0.297,
        0.117,
        i ? gold : mint,
        -2,
        -a,
      );
    }
    box(0, 4.72, -11.69, 0.09, 1.73, 0.104, butter, -2);
    box(late ? 0.46 : -0.46, 4.18, -11.61, 0.131, 1.184, 0.098, ember, -2, late ? -0.97 : 0.97);
    box(0, 3.872, -11.49, 0.296, 0.301, 0.188, gold, -2);
    for (let j = 0; j < 60; j++) {
      const a = (tau * j) / 60,
        x = Math.sin(a) * 4.16,
        z = -1 + Math.cos(a) * 4.16,
        major = j % 5 === 0;
      if (z <= -4.51) continue;
      box(x, 0.042, z, major ? 0.174 : 0.082, 0.061, major ? 0.174 : 0.083, major ? gold : brass, -2);
      if (major) box(x * 1.069, 0.044, (z + 1) * 1.069 - 1, 0.139, 0.065, 0.139, brass);
    }
    ring(0, 0.051, -1, 1.23, brass, 44, true);
    for (let j = 0; j < 13; j++) {
      const a = (tau * j) / 13;
      box(0.937 * Math.sin(a), 0.063, -1 + 0.937 * Math.cos(a), 0.113, 0.061, 0.123, j === 12 ? mint : gold, -2);
    }
    for (let j = 0; j < 83; j++) {
      const x = 8.51 * Math.sin(17 * j),
        z = 6 * Math.sin(j * 6.11);
      if (vigilGap(n, Math.round(x), Math.round(z), active)) continue;
      box(x, shore(x, Math.round(z)) + 0.047, z, 0.114, 0.037, 0.191, j % 2 ? ember : gold);
    }
    // The leaf repeats until Lien catches it. A beetle emerges after the last chime.
    part(0, 0, 0, 0.17, 0.247, 0.124, late ? jade : gold, -2, 0.53);
    part(0.075, 0.13, 0, 0.042, 0.223, 0.042, wood, -1, -0.48);
    if (late) for (const s of sides) part(s * 0.147, 0.061, 0, 0.129, 0.275, 0.081, mint, -2, -s * 0.82);
    else part(-0.05, -0.051, 0.079, 0.061, 0.126, 0.051, black);
    return (t: number) => {
      const f = (t * 0.37 + 0.46) % 1;
      moving.position.set(
        0.33 * Math.sin(t * 2.31),
        late ? 1.71 + 0.17 * Math.sin(t * 4) : 2.61 - f * 2.31,
        (active || late ? -0.91 : 7.21) + 0.15 * Math.cos(3 * t),
      );
      moving.rotation.z = 0.4 * Math.cos(3 * t);
    };
  }
  if (n === 25) {
    // Heat channels and a covered night bakery open to the street on the south.
    for (let j = -4; j <= 4; j++) {
      box(1.5, -0.57, j, 1.98, 0.26, 1, black);
      for (let i = 0; i < 6; i++) box(0.78 + i * 0.299, -0.343, j, 0.121, 0.161, 1, i % 2 ? ember : clay, -2);
      if (j % 3 === 0) l(1.5, -0.22, j, 2.74, ember);
    }
    for (const s of sides) {
      for (let i = 0; i < 7; i++) {
        const x = s * (i + 2),
          z = -8.95;
        box(x, 2.39, z, 1, 2.51, 0.38, clay);
        for (let j = 0; j < 6; j++) box(x, 1.45 + j * 0.401, z + 0.2, 0.98, 0.033, 0.033, wood);
        if (i % 3 === 1) {
          box(x, 2.54, z + 0.217, 0.812, 1.247, 0.186, black);
          for (const u of sides) box(x + u * 0.17, 2.51, z + 0.322, 0.272, 0.994, 0.059, gold, -2);
        }
      }
      box(5 * s, 3.714, -8.95, 7.32, 0.185, 0.812, oak);
      for (let i = 0; i < 5; i++) box(10.57 * s, 1.26, i - 7, 0.56, 2.82, 0.99, wood);
    }
    for (let i = 0; i < 7; i++) box(-1.29 + 0.43 * i, 0.04, 6.26, 0.31, 0.041, 0.42, i === 3 ? gold : wood);
    for (let j = 0; j < 25; j++)
      box(3.56 + Math.cos(j * 5.2) * 0.235, 0.045, 6.9 - j * 0.365, 0.074, 0.051, 0.065, butter);
    for (let i = 0; i < 9; i++)
      part(0.16 * Math.cos(i * 2.56), i * 0.145, 0, 0.094, 0.094, 0.069, i % 2 ? gold : ember, -2);
    return (t: number) => {
      moving.position.set(7 + 0.162 * Math.sin(t * 2), 0.63 + 0.241 * Math.sin(t * 3), -0.274);
    };
  }
  if (n === 26) {
    for (const x of [-9, -4, -2, 2, 7, 9]) {
      const y = 1.2;
      box(x, y + 0.82, -8.51, 0.124, 1.643, 0.132, wood);
      lamp(x, y + 1.92, -8.51, accent);
    }
    for (let i = 0; i < 11; i++) {
      const x = -5 + i;
      box(x, 0.021, 7.47, 0.46, 0.05, 0.22, i % 2 ? brass : steel);
      if (i !== 5) box(x, 0.056, 7.47, 0.166, 0.034, 0.063, black);
    }
    // Alarm cords terminate at the beds instead of crossing the sleeping aisle.
    for (const s of sides) {
      box(s * 2, 0.038, 3.72, 3.97, 0.048, 0.06, rose);
      box(s * 4, 0.038, 4.41, 0.063, 0.048, 1.38, rose);
    }
    part(0, -0.394, 0, 0.05, 0.79, 0.05, rose);
    part(0, -0.842, 0, 0.163, 0.188, 0.167, brass);
    moving.position.set(-8, 1.39, 0.205);
    return (t: number) => {
      moving.rotation.z = flags.includes('restedHand') ? 0 : 0.265 * Math.sin(t * 2.72);
    };
  }
  if (n === 27) {
    for (const s of sides)
      for (let j = -7; j <= 4; j++) {
        if (j === -5) continue;
        const y = shore(0, j) - 0.66;
        box(3.5 * s, y, j, 1.97, 0.167, 1, 0xffffff, -3);
        box(3.5 * s, y - 0.115, j, 2, 0.118, 1, jade);
        if (j % 2 === 0) box(3.91 * s, y + 0.092, j, 0.56, 0.034, 0.065, mint);
      }
    for (const x of [-6, 0, 6]) {
      const y = shore(x, -8);
      for (const s of sides) box(x + 0.311 * s, y + 0.05, -8, 0.108, 0.09, 0.631, white);
    }
    for (let i = 0; i < 10; i++) {
      const x = -1.962 + 0.42 * i,
        c = relay ? (i % 2 ? jade : rose) : gold;
      part(x, -0.249 + Math.abs(x) * 0.081, 0, 0.303, 0.559, 0.037, c);
      part(x, -0.441 + Math.abs(x) * 0.081, 0.02, 0.302, 0.059, 0.042, butter);
    }
    moving.position.set(7, 2.923, -4.14);
    return (t: number) => {
      moving.rotation.x = 0.38 * Math.cos(t * 2.33);
    };
  }
  if (n === 28) {
    box(0, -1.46, 0, 52, 0.11, 52, 0xffffff, -3);
    for (const s of sides) {
      for (let j = -1; j <= 3; j++) {
        const x = s * (j === -1 ? 1.57 : 2.52);
        if (j === -1 && s < 0 && active) continue;
        box(x, -0.011, j, 0.176, 0.793, 1, oak);
        box(x, 0.411, j, 0.198, 0.084, 1, brass);
      }
      box(s * 1.915, 0.317, 1.234, 0.718, 0.177, 1.52, wood);
    }
    for (const s of sides) {
      box(0.887 * s, -0.21, -1.618, 1.89, 0.646, 0.303, oak);
      box(0.88 * s, 0.178, -1.618, 1.9, 0.143, 0.323, brass);
      box(0.45 * s, -0.254, -2.013, 0.916, 0.412, 0.506, wood);
      box(s * 2.63, 0.463, 2.41, 0.148, 0.143, 1.482, brass, -1, 0, s * 0.35);
    }
    // A reflected window blinks in the east, the corresponding landing is in the west.
    for (let j = -2; j <= 2; j++)
      box(4.01, -0.93, -2.54 + j * 0.37, 1.09 + 0.083 * j, 0.074, 0.18, j % 2 ? brass : gold, -2);
    for (let i = -10; i <= 10; i++) {
      const edge = Math.sqrt(100 - i * i) * 0.2,
        inner = Math.sqrt(Math.max(0, 84 - i * i)) * 0.2;
      const w = Math.max(0.128, edge - inner + 0.55);
      box(-5.6 - edge + w / 2, 3.62 + i * 0.198, -10.61, w, 0.208, 0.124, butter, -2);
    }
    l(-5.91, 3.62, -10.62, 6.73, brass);
    for (let i = 0; i < 4; i++)
      part(((i % 2) - 0.5) * 0.31, Math.floor(i / 2) * 0.32, 0, 0.268, 0.264, 0.055, butter, -2);
    moving.position.set(7, 3.44, -8.23);
    return (t: number) => {
      const f = t % 4;
      moving.visible = t === 0 || f < 0.26 || (f > 0.5 && f < 0.76) || (f > 1.04 && f < 2.02);
    };
  }
  // The open west door and the lit seats survive a return visit.
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const z = -6.52 + i * 0.98;
      box(s * 3.367, 1.249, z, 0.169, 0.047, 0.171, late ? mint : gold, -2);
      if (i % 2 === 0) candle(s * 3.36, 1.28, z, late, 0.7);
    }
    box(-10.47, 2.59, -4 + s * 1.13, 0.417, 2.78, 0.36, wood);
    box(-10.47, 4.066, -4 + s * 1.13, 0.33, 0.375, 0.34, gold, -2);
    if (!late) box(-10.7, 2.347, -4 + s * 0.487, 0.178, 2.334, 0.953, iris);
  }
  box(-10.49, 3.72, -4, 0.494, 0.276, 2.794, brass);
  if (late) l(-10, 2.35, -4, 5.75, mint);
  for (let i = 0; i < 13; i++) part(0, 0.044 * i, 0, 0.039, 0.025, 0.051, i % 2 ? butter : gold, -2);
  return (t: number) => {
    const a = t * 0.63;
    moving.position.set(Math.sin(a) * 1.82, 2.064, -4 + Math.cos(a) * 0.75);
  };
}

export function vigilProp(b: Box, l: Light, g: Group, letter: Letter, site: Site, y: number, flags: string[]) {
  const { id, x, z } = site;
  const { box, ring, sign, bench, lamp, bell, cup, loaf, candle, spool } = kit(b, l, g, letter, x, y, z);
  const has = (key: string) => flags.includes(key),
    on = has(id);
  const task = errands.find((e) => e.source === id || e.target === id);
  const changed = task ? has(task.source === id ? task.found : task.done) : on;
  const lit = changed ? mint : gold;
  const glow = (h: number, c = lit) => l(x, y + h, z + 0.143, 1.62, c);
  const puzzle = puzzleFor(id);
  if (puzzle) {
    const n = +id.replace(/^\D+/, ''),
      c = colors[n][3];
    bench(1.24, 0.49);
    box(0, 0.967, -0.139, 1.15, 0.955, 0.153, brass);
    box(0, 0.967, -0.043, 1.041, 0.829, 0.08, black);
    if (puzzle.kind === 5) {
      for (let j = -1; j <= 1; j++) box(0, 0.973 + j * 0.247, 0.028, 0.94, 0.036, 0.054, steel);
      box(on ? 0.34 : -0.32, on ? 0.838 : 1.302, 0.089, 0.193, 0.174, 0.167, mint, -2);
      box(0.31, 0.848, 0.027, 0.259, 0.181, 0.071, brass);
    } else if (puzzle.kind === 1) {
      for (const s of sides) {
        box(s * 0.316, 1, 0.048, 0.125, 0.65, 0.112, on ? mint : brass);
        box(s * 0.196, 1 + s * 0.245, 0.06, 0.361, 0.125, 0.113, on ? mint : brass);
      }
      box(0, 1, 0.062, 0.126, 0.59, 0.119, on ? mint : steel);
    } else if (puzzle.kind === 4) {
      ring(0, 1, 0.009, 0.34, brass, 14);
      for (let i = 0; i < 5; i++)
        box(
          0.294 * Math.sin((i * tau) / 5),
          1 + 0.294 * Math.cos((i * tau) / 5),
          0.069,
          0.083,
          0.09,
          0.063,
          on ? mint : c,
          -2,
        );
    } else
      for (let i = 0; i < 9; i++) {
        const u = (i % 3) * 0.308 - 0.308,
          h = 0.765 + Math.floor(i / 3) * 0.235;
        if (puzzle.kind === 3)
          letter(
            g,
            String(((i + Math.floor(i / 3)) % 6) + 1),
            x + u,
            y + h,
            z + 0.031,
            0.187,
            false,
            on ? '#77ffdd' : '#ffe598',
          );
        else
          box(
            u,
            h,
            0.032,
            0.216,
            0.176,
            0.052,
            on ? mint : (puzzle.kind === 2 ? i % 2 : i % 3 === 1) ? c : slate,
            -2,
          );
      }
    if (id.startsWith('middle'))
      for (const s of sides) {
        box(0.591 * s, 0.925, 0.013, 0.115, 0.887, 0.132, wood);
        box(0.591 * s, 1.402, 0.013, 0.156, 0.155, 0.16, lit, -2);
      }
    glow(1.4, on ? mint : c);
    return 1.53;
  }
  if (id.startsWith('stash')) {
    box(0, 0.354, 0, 0.916, 0.687, 0.644, clay);
    for (const s of sides) box(s * 0.32, 0.357, 0, 0.091, 0.724, 0.682, brass);
    box(0, 0.446, 0, 0.967, 0.065, 0.711, brass);
    box(0, 0.433, 0.369, 0.223, 0.23, 0.065, gold, -2);
    box(0, 0.69, 0, 0.402, 0.042, 0.1, white);
    box(0, 0.69, 0, 0.104, 0.042, 0.37, white);
    glow(0.69);
    return 0.88;
  }
  switch (id) {
    case 'see24':
      box(0, 0.117, 0, 0.64, 0.235, 0.63, slate);
      box(-0.215, 1.11, 0, 0.154, 2.07, 0.153, wood, -1, 0.236);
      box(0.075, 2.116, 0, 1.312, 0.132, 0.156, brass, -1, 0.098);
      lamp(0.522, 1.716, 0, gold);
      box(0.563, 1.14, 0, 0.118, 0.186, 0.122, ember, -1, 0.51);
      return 2.31;
    case 'tell24':
      ring(0, 0.103, 0, 0.529, gold, 24, true);
      box(0, 0.163, 0, 0.323, 0.37, 0.278, brass);
      glow(0.685);
      return 1.77;
    case 'tinWing':
      box(0, 0.574, 0, 1.03, 0.133, 0.151, wood);
      for (const s of sides) box(s * 0.392, 0.31, 0, 0.131, 0.629, 0.138, wood);
      if (!changed) box(0.146, 0.82, 0, 0.229, 0.527, 0.093, mint, -2, -0.64);
      break;
    case 'tell25':
    case 'see25':
    case 'warmShelf':
      bench(1.88);
      if (id === 'see25') {
        for (let j = -3; j <= 3; j++)
          if (j !== 0) {
            box(j * 0.253, 0.87, 0, 0.194, 0.297, 0.476, brass);
            box(j * 0.253, 0.866, 0.242, 0.149, 0.223, 0.026, butter);
          }
        for (let i = 0; i < 4; i++) box(0.153 * Math.cos(i * 5), 0.741, 0.075 * i, 0.059, 0.047, 0.061, butter);
      } else if (id === 'tell25' || changed) {
        loaf(0, 0.724, 0, 1.32);
        cup(-0.65, 0.723, 0, oak, true);
      } else ring(0, 0.754, 0, 0.259, brass, 12, true);
      break;
    case 'seventhBib':
      box(0, 0.778, 0, 0.109, 1.559, 0.122, wood);
      box(0, 1.479, 0, 1.055, 0.125, 0.132, brass);
      for (const s of sides) box(s * 0.164, 1.314, 0.083, 0.077, 0.368, 0.062, white, -1, s * 0.26);
      box(0, 0.899, 0.102, 0.51, 0.636, 0.077, white);
      box(0, 0.532, 0.102, 0.782, 0.489, 0.074, butter);
      box(0.08, 0.655, 0.156, 0.411, 0.273, 0.052, clay);
      box(0.081, 0.807, 0.166, 0.273, 0.142, 0.029, white);
      glow(0.72);
      return 1.661;
    case 'sourJar':
      bench(1.03, 0.464);
      if (!changed) {
        box(0, 0.852, 0, 0.547, 0.621, 0.538, clay);
        box(0, 1.195, 0, 0.612, 0.081, 0.612, butter);
        sign('種', 0.868, 0.29, oak, 0.183);
      }
      break;
    case 'traceA25':
    case 'traceC25':
    case 'deduce25':
      bench(1.91);
      if (id === 'traceC25') {
        box(0, 0.231, 0, 1.82, 0.124, 0.824, oak);
        box(0, 1.39, -0.36, 1.851, 1.423, 0.101, wood);
      }
      if (id === 'deduce25') {
        for (let i = -3; i <= 3; i++) box(i * 0.273, 0.734, 0, 0.196, 0.032, 0.259, brass);
        if (on) cup(0, 0.775, 0, oak, true);
        sign('七', 1.192, -0.309, wine, 0.251, 0.673);
      } else {
        const h = id === 'traceC25' ? 0.306 : 0.726;
        cup(-0.59, h, 0, white);
        cup(0.626, h, 0, id === 'traceC25' ? mint : white);
        cup(0, h, 0, oak, true);
      }
      glow(0.891);
      return id === 'traceC25' ? 2.1 : 1.31;
    case 'traceB25':
      for (const s of sides) box(s * 0.61, 1.175, 0, 0.169, 2.35, 0.169, oak);
      box(0, 2.35, 0, 1.482, 0.172, 0.292, wood);
      box(0.325, 1.13, -0.098, 0.571, 2.23, 0.091, clay);
      box(0.015, 1.19, 0.051, 0.552, 0.372, 0.057, butter, -1, 0.217);
      box(0.017, 1.188, 0.103, 0.114, 0.114, 0.038, rose);
      glow(1.13);
      return 2.45;
    case 'see26':
    case 'tell26':
    case 'splitPay':
    case 'oldNoon':
    case 'inspect-room-reach26-10-4':
    case 'oldMeasure':
      bench(1.46, 0.456);
      box(0, 1.112, 0, 1.514, 1.229, 0.167, wood);
      for (const s of sides) {
        const right = s === 1;
        if (right && id === 'see26' && !has('tell26')) continue;
        box(0.351 * s, 1.083, 0.096, 0.66, 0.876, 0.055, butter);
        for (let j = 0; j < 5; j++) {
          box(0.351 * s, 1.363 - 0.142 * j, 0.135, 0.44 - (j % 3) * 0.063, 0.036, 0.024, j === 4 ? rose : wood);
          if (right && (on || changed || has('tell26')))
            box(0.618, 1.363 - 0.142 * j, 0.144, 0.074, 0.073, 0.024, jade);
        }
      }
      sign(
        id === 'oldNoon' ? '午市' : id === 'oldMeasure' ? '手印' : id === 'splitPay' ? '代班費' : '輪值',
        1.718,
        0.053,
        blue,
        0.228,
      );
      glow(1.4);
      return 1.941;
    case 'breakBell':
      bench(1.184, 0.427);
      bell(0, 0.687, 0, 1.06);
      box(0.326, 0.801, 0.218, 0.076, 0.616, 0.065, rose);
      if (changed) cup(-0.427, 0.493, 0.127, jade);
      break;
    case 'see27':
    case 'tell27':
    case 'practicePalm':
    case 'inspect-room-reach27--10--5': {
      bench(1.55, 0.615);
      const cloth = id.startsWith('inspect');
      if (cloth) {
        spool(-0.495, 0.68, -0.133, white);
        box(0.086, 0.711, 0.13, 1.12, 0.078, 0.378, white);
        for (const s of sides) box(0.178, 0.778, 0.133 + 0.054 * s, 0.242, 0.035, 0.042, jade, -1, 0, 0.11 * s);
        box(0.102, 0.78, 0.13, 0.541, 0.038, 0.035, jade);
      } else if (id === 'tell27') {
        for (let j = 0; j < 12; j++)
          ring(
            0.59 * Math.sin((j * tau) / 12),
            0.748,
            0.31 * Math.cos((j * tau) / 12),
            0.072,
            j % 2 ? gold : butter,
            9,
            true,
          );
        for (const s of sides) box(s * 0.35, 0.838, 0, 0.746, 0.076, 0.131, white, -1, on ? 0 : s * 0.342);
      } else
        for (const s of id === 'practicePalm' ? [1] : sides) {
          const u = id === 'practicePalm' ? 0 : s * 0.366,
            c = id === 'practicePalm' ? brass : white;
          box(u, 0.982, 0, 0.372, 0.551, 0.222, c);
          box(u - s * 0.213, 1.096, 0, 0.122, 0.314, 0.169, c, -1, s * 0.312);
          for (let j = 0; j < 4; j++)
            box(u - 0.139 + j * 0.094, 1.231, 0, 0.077, 0.298 - 0.048 * Math.abs(j - 1), 0.167, c);
          box(u, 0.821, 0, 0.408, 0.116, 0.256, changed ? jade : rose);
        }
      glow(1.033);
      return 1.509;
    }
    case 'see28':
    case 'traceA28':
      bench(1.44);
      box(0, 1.011, 0, 1.293, 0.773, 0.098, butter);
      if (id === 'see28') {
        sign('去程', 1.054, 0.073, blue);
        for (let i = 0; i < 5; i++) box(0.49, 0.742 + 0.125 * i, 0.074, 0.056, 0.051, 0.031, clay);
      } else {
        for (const s of sides) {
          box(s * 0.31, 1.193, 0.066, 0.313, 0.181, 0.047, blue);
          box(s * 0.16, 0.871, 0.068, 0.253, 0.051, 0.047, jade);
        }
        box(0.41, 1.245, 0.093, 0.083, 0.102, 0.054, rose);
      }
      break;
    case 'traceB28':
      for (const s of sides) box(s * 0.469, 0.664, 0, 0.13, 1.321, 0.12, wood);
      box(0, 1.363, 0, 1.224, 0.97, 0.214, blue);
      for (const s of sides)
        for (const d of sides) box(s * 0.221, 1.362 + d * 0.183, 0.119, 0.343, 0.308, 0.049, lit, -2);
      glow(1.411);
      return 1.89;
    case 'traceC28':
    case 'deduce28':
      bench(1.219, 0.406);
      ring(0, 0.982, 0, 0.474, brass);
      box(0, 0.983, 0, 0.096, 0.731, 0.124, rose, -1, id === 'deduce28' && on ? 0.759 : 0);
      box(0, 0.986, 0, 0.576, 0.076, 0.082, gold);
      sign('北', 1.553, 0.018, blue, 0.167);
      glow(1.113);
      return 1.75;
    case 'tell28':
      bench(1.91, 0.676);
      for (const s of sides) box(s * 0.29, 0.367, 0.328, 0.073, 0.467, 0.087, brass, -1, on ? 0.3 : 0);
      box(0, 0.178, 0.379, 0.636, 0.115, 0.111, rose);
      for (const s of sides)
        box(s * (on ? 1.39 : 0.91), on ? 0.6 : 1.09, 0, on ? 0.893 : 0.169, on ? 0.114 : 0.913, 0.817, oak);
      glow(0.49);
      return 1.24;
    case 'potLadle':
      box(0, 0.41, 0, 0.598, 0.824, 0.613, wood);
      box(0, 0.813, 0, 0.793, 0.174, 0.795, brass);
      if (!changed) {
        box(0.162, 1.138, 0, 0.077, 0.972, 0.071, butter, -1, -0.44);
        box(0.374, 1.555, 0, 0.295, 0.288, 0.081, steel);
      }
      break;
    case 'tideLedger':
      box(0, 0.977, 0, 0.447, 1.974, 0.438, wood);
      for (let i = 0; i < 9; i++) box(0, 0.21 + 0.184 * i, 0.233, i % 2 ? 0.213 : 0.369, 0.054, 0.05, butter);
      return 2.031;
    case 'see29':
      bench(1.21, 0.61);
      ring(0, 1.053, 0, 0.375, gold);
      box(0, 0.76, 0, 0.676, 0.126, 0.56, wine);
      break;
    case 'tell29':
      bench(0.903, 0.316, 0.667);
      box(0, 0.42, 0, 0.881, 0.126, 0.666, has('vow4-1') ? jade : wine);
      box(0, 0.63, -0.302, 0.901, 0.644, 0.123, wood);
      box(0, 0.971, -0.301, 0.911, 0.069, 0.159, brass);
      if (on) ring(0, 0.045, 0.051, 0.651, mint, 24, true);
      glow(0.75);
      return 1.047;
    case 'inspect-room-reach29-10-4':
    case 'lowWick':
      bench(1.107, 0.42);
      candle(0, 0.463, 0, id === 'lowWick' ? changed : true, 0.74);
      if (id !== 'lowWick') for (const s of sides) candle(s * 0.373, 0.462, 0, true, 1.74);
      glow(0.959);
      return 1.472;
    case 'vigilStone':
      box(0, 0.472, 0, 1.263, 0.949, 0.477, slate);
      sign('今夜我守', 0.59, 0.241, black, 0.227);
      break;
    default:
      return;
  }
  glow(0.958);
  return 1.42;
}

// Wide, broken reflections leave the yellow window signals readable.
export const moonWater = `varying vec3 p; uniform float time;
void main(){
 float a=sin(11.*p.z+.53*sin(p.x*3.+time*.48)+time*.63);
 float b=sin(p.x*2.2+p.z*.91+sin(time*.3));
 float line=smoothstep(1.42,1.98,a+b);
 float moon=pow(max(0.,1.-abs(p.x+5.7+b*.47)/2.3),2.);
 gl_FragColor=vec4(vec3(.07,.071,.184)+(.23+.07*b)*vec3(.09,.31,.5)
   +line*vec3(.15,.14,.31)+moon*(.39+.16*a)*vec3(.61,.47,.25),1.);
}`;

// Work tools are attached to the moving sprite and travel with it.
export function vigilTools(b: Box, g: Group, id: string, flags: string[]) {
  const draw = (x: number, y: number, w: number, h: number, c: number, a = 0, v = 0.35) =>
    b(x, y, v, w, h, 0.06, c, -1, g, 0, a);
  switch (id) {
    case 'sweepHand':
      draw(0.238, -0.095, 0.023, 0.522, brass, 0.26);
      draw(0.321, -0.33, 0.164, 0.159, brass, 0.26);
      draw(0.303, -0.302, 0.144, 0.027, clay, 0.26, 0.39);
      for (let j = 0; j < 4; j++) draw(0.27 + 0.038 * j, -0.398, 0.02, 0.1, gold, 0.24, 0.39);
      break;
    case 'lampWidow':
      draw(0.181, -0.17, 0.142, 0.202, butter);
      for (const d of sides) draw(0.181, -0.169 + d * 0.112, 0.181, 0.031, wood);
      break;
    case 'teaHand':
      draw(0, -0.124, 0.429, 0.041, wood);
      for (const d of sides) {
        draw(d * 0.09, -0.056, 0.099, 0.102, jade);
        draw(d * 0.09, 0.004, 0.114, 0.019, butter);
      }
      break;
    case 'wrapHand':
      for (let j = 0; j < 3; j++) draw(0.087, -0.131 + j * 0.061, 0.278, 0.057, j === 1 ? 0x97bfc7 : white);
      draw(0.144, -0.07, 0.021, 0.19, rose, 0, 0.39);
      break;
    case 'oneHand':
      draw(-0.033, 0.044, 0.055, 0.319, white, 0.62);
      draw(0.031, -0.094, 0.271, 0.073, butter, 0.17, 0.39);
      break;
    case 'ropeHand':
      for (let i = 0; i < 16; i++)
        draw(
          0.182 + 0.108 * Math.sin((tau * i) / 16),
          -0.116 + 0.116 * Math.cos((tau * i) / 16),
          0.04,
          0.046,
          brass,
        );
      break;
    case 'boatBoy':
      draw(0.043, -0.112, 0.23, 0.107, slate);
      draw(0.043, -0.05, 0.309, 0.032, steel);
      if (flags.includes('potRung')) {
        draw(0.212, 0.048, 0.023, 0.231, brass, -0.44);
        draw(0.262, 0.152, 0.079, 0.088, gold);
      }
      break;
    case 'kiteChild':
      if (flags.includes('wingHome'))
        for (const d of sides) draw(0.094 + d * 0.044, 0.033, 0.061, 0.139, mint, -d * 0.75);
      break;
    case 'candleHand':
      for (const d of sides) {
        draw(0.13 + d * 0.051, -0.027, 0.069, 0.184, white);
        draw(0.13 + d * 0.051, 0.092, 0.035, 0.059, gold);
      }
      break;
    case 'chairMaker':
      draw(-0.21, -0.088, 0.041, 0.236, brass);
      draw(-0.21, 0.036, 0.164, 0.073, steel);
      break;
  }
}
