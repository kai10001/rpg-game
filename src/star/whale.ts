import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { cases } from './inquiry';

export const whaleReports: Record<string, string> = {
  see4: '白芯上沒有煙灰。燈底的銅片倒映著一尾又一尾鮭魚。',
  traceA4: cases[4].clues[0][1],
  traceB4: cases[4].clues[1][1],
  traceC4: cases[4].clues[2][1],
  deduce4: cases[4].explain,
  first4: '東礁的淡水重新流進魚道。鮭魚正往上游聚攏。',
  middle4: '星位對準了。鯨背橋已接上北岸的潮尺。',
  last4: '潮尺上的骨紋亮了，西邊的舊救生艇也傳來振翅聲。',
};

// A permanent causeway crosses the head of the salmon run. The bridge spans its deeper mouth.
export function whaleWater(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11 || Math.abs(x) + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return Math.abs(x) > 1;
  if (z === 9) return x < -4 || x > 5;
  if (z === 8) return x < -7 || x > 7;
  if (z >= 6) return x < -8 || x > 8;
  if (z === 5) return x < -8 || x > 10;
  if (z >= 2) return x < -9 || x > 10;
  if (z === 1) return x < -6 || x > 11;
  if (z >= -2) {
    if (x === -3 && flags.includes('middle4')) return false;
    return (x < 1 || x > 2) && (x < 7 || x > 11);
  }
  if (z === -3) return x < -5 || x > 3;
  if (z === -9) return x < -4 || x > 1;
  if (z === -8) return x < -7 || x > 2;
  if (z === -4) return x < -9 || x > 4;
  return x < -10 || x > 4;
}
export const whalePath = (x: number, z: number) =>
  (Math.abs(x) <= 1 && (z >= 4 || z <= -7)) ||
  (z === 6 && Math.abs(x) <= 8) ||
  (z === 5 && x >= 5 && x <= 9) ||
  (x === 9 && z >= -1 && z <= 5) ||
  (z === 1 && x >= -5 && x <= 9) ||
  (x === -3 && z >= -6 && z <= 6) ||
  (x === 1 && z >= -5 && z <= 4) ||
  (z === -5 && x >= -9 && x <= 1) ||
  (x === -1 && z >= -8 && z <= -5);

const wood = 0x743c35,
  ink = 0x252841,
  bronze = 0xc77944,
  ivory = 0xffe5b5,
  gold = 0xffb143,
  blue = 0x72f5ff,
  red = 0xcd4e39,
  sea = 0x267985,
  sides = [-1, 1];
export function whaleFloor(b: Box, x: number, z: number, flags: string[]) {
  if (whaleWater(x, z, flags)) return;
  const path = whalePath(x, z),
    span = z >= -2 && z <= 0;
  if (Math.abs(z) >= 9 || x <= -7 || (span && x <= 2) || z === -8) {
    for (let j = -1; j <= 1; j++) b(x, -0.084, z + j / 3, 1, 0.17, 0.316, path ? 0xeebb7c : 0xaa654b, 3);
    for (const s of sides) b(x + s * 0.39, 0.018, z, 0.068, 0.027, 0.068, bronze);
  } else {
    b(x, -0.29, z, 1, 0.48, 1, ink, 4);
    b(
      x,
      -0.052,
      z,
      0.99,
      0.108,
      0.99,
      path ? 0xe8c99e : x > 6 ? 0x5e7f88 : z > 0 ? 0x729897 : 0x617594,
      path ? 0 : 4,
    );
  }
  for (const s of sides) {
    if (whaleWater(x + s, z, flags)) b(x + s * 0.46, 0.049, z, 0.092, 0.11, 1, bronze);
    if (whaleWater(x, z + s, flags)) b(x, 0.049, z + s * 0.46, 1, 0.11, 0.092, bronze);
  }
}

// The tower's cold lens catches moonlight. Only the cook's lamp burns.
export function whaleTower(b: Box, p: Group, light: Light, roof: number, roofGroup = p) {
  const block = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = -1,
    angle = 0,
  ) => b(x, y, z - 0.21, w, h, d, c, m, y >= 6.9 ? roofGroup : p, 0, angle);
  for (let i = 0; i < 12; i++) {
    const w = 2.84 - i * 0.085;
    block(0, 0.215 + i * 0.42, 0, w, 0.43, w, i >= 6 && i <= 8 ? red : ivory);
    for (const s of sides)
      block(s * w * 0.5, 0.215 + i * 0.42, 0, 0.085, 0.43, w * 0.63, i >= 6 && i <= 8 ? red : ivory);
  }
  block(0, 0.14, 1.48, 1.65, 0.28, 0.73, bronze, 3);
  block(0, 1.17, 1.42, 1.27, 2.18, 0.17, ink);
  for (let j = -2; j <= 2; j++) block(j * 0.206, 1.11, 1.55, 0.19, 1.98, 0.14, j % 2 ? roof : sea, 3);
  block(0.35, 1.19, 1.66, 0.12, 0.13, 0.1, gold, -2);
  block(0, 2.32, 1.36, 1.67, 0.18, 0.74, ink);
  for (const s of sides) {
    block(s * 0.77, 1.73, 1.44, 0.18, 0.4, 0.23, gold, -2);
    block(s * 1.32, 1.8, 0.07, 0.1, 0.74, 0.38, blue, -2);
    // Two salvaged jawbones brace the gallery.
    block(s * 1.57, 1.23, 0.73, 0.28, 2.48, 0.35, ivory, -1, -s * 0.12);
    block(s * 1.55, 3.09, 0.73, 0.26, 1.45, 0.34, ivory, -1, s * 0.28);
    block(s * 1.22, 4.22, 0.73, 0.19, 1.12, 0.27, ivory, -1, s * 0.28);
    block(s * 1.68, 2.32, 0.73, 0.34, 0.14, 0.4, bronze);
  }
  for (const y of [3.98, 4.59]) block(0, y, 1.05, 0.32, 0.39, 0.11, ink);
  block(0, 5.08, 0, 3.18, 0.22, 3.18, ink);
  block(0, 5.26, 0, 3.02, 0.17, 3.02, bronze);
  for (const s of sides) {
    for (let j = -2; j <= 2; j++) {
      block(j * 0.65, 5.63, s * 1.38, 0.062, 0.57, 0.06, ink);
      block(s * 1.38, 5.63, j * 0.65, 0.062, 0.57, 0.06, ink);
    }
    block(0, 5.91, s * 1.38, 2.86, 0.071, 0.08, bronze);
    block(s * 1.38, 5.91, 0, 0.08, 0.071, 2.86, bronze);
    for (const t of sides) block(s * 0.83, 6.05, t * 0.83, 0.135, 1.49, 0.14, ink);
  }
  block(0, 6.14, 0, 1.41, 1.36, 1.41, 0x57c1d6, -2);
  for (let j = -2; j <= 2; j++) block(0, 6.16 + j * 0.209, 0, 1.46, 0.062, 1.46, 0xd0ffff, -2);
  for (let i = 0; i < 6; i++)
    block(0, 6.96 + i * 0.18, 0, 2.65 - i * 0.39, 0.2, 2.65 - i * 0.39, i === 0 ? ink : roof);
  block(0, 8.1, 0, 0.13, 0.8, 0.13, bronze);
  block(0.37, 8.37, 0, 0.71, 0.28, 0.06, red);
  light(0, 6.15, 0.71, 3.65, blue);
  light(0, 1.9, 1.35, 1.84, gold);
  return 8.56;
}

export function whaleDetails(b: Box, light: Light, flags: string[], fish: Group) {
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  const flow = flags.includes('first4'),
    bridge = flags.includes('middle4'),
    warm = flags.includes('deduce4'),
    tide = flags.includes('last4');
  // The school travels east below the deck. One fish hangs back a whole wave.
  for (let i = 0; i < (flags.includes('lateSalmon') ? 8 : 7); i++) {
    const x = i === 7 ? -4.44 : -i * 0.46,
      z = i === 7 ? 0 : (i % 3) * 0.69 - 0.7;
    b(x, 0.015, z, 0.43, 0.13, 0.16, 0xe97462, -1, fish);
    b(x, 0.092, z, 0.29, 0.049, 0.086, 0xa0dcd5, -2, fish);
    b(x + 0.2, 0.034, z, 0.13, 0.13, 0.15, ivory, -1, fish);
    b(x + 0.225, 0.105, z, 0.044, 0.035, 0.047, ink, -1, fish);
    for (const s of sides)
      if (i !== 7 || s > 0) b(x - 0.3, 0.038, z + s * 0.066, 0.13, 0.064, 0.137, red, -1, fish);
  }
  for (const s of sides) {
    for (const z of [10, -10]) {
      b(s * 1.33, 0.78, z, 0.17, 1.66, 0.16, wood, 3);
      b(s * 1.33, 1.72, z, 0.31, 0.46, 0.34, gold, -2);
      b(s * 1.33, 2.04, z, 0.41, 0.14, 0.45, ink);
      light(s * 1.33, 1.75, z, 2.26, gold);
    }
    for (const j of sides) {
      b(-3 + s * 0.65, 0.34, -1 + j * 1.62, 0.17, 1.25, 0.18, ivory);
      b(-3 + s * 0.65, 1, -1 + j * 1.62, 0.22, 0.21, 0.23, bridge ? blue : gold, -2);
    }
    if (bridge) b(-3 + s * 0.65, 0.66, -1, 0.071, 0.062, 3.33, ivory);
  }
  // Broken reef outside the seawall frames the inlet without narrowing the channel.
  for (const [x, z] of [
    [5, -4.6],
    [6.5, -5.4],
    [11.87, 3.8],
    [10.6, 6.15],
    [-5.4, -9.24],
  ]) {
    for (let i = 0; i < 5; i++) {
      const h = 0.19 + 0.67 * Math.sin(x + i) ** 2,
        u = x + 0.32 * i;
      b(u, h * 0.5 - 0.19, z + 0.35 * Math.sin(i * 3), 0.42, h, 0.61, 0x536980, 0, undefined, 0, 0.22);
      b(u, h - 0.17, z + 0.35 * Math.sin(i * 3), 0.39, 0.065, 0.59, 0x548b85, -1, undefined, 0, 0.22);
    }
  }
  // The ribs get shorter towards the tail, like the marks on the tide gauge.
  for (let i = 0; i < 6; i++) {
    const z = 1.85 - i * 1.17,
      h = 3.47 - i * 0.4;
    for (const s of sides)
      for (let j = 0; j <= 7; j++) {
        const a = j * 0.23,
          length = s < 0 ? h : h * 0.55;
        b(
          -10.22 + s * length * 0.53 * Math.sin(a),
          -0.19 + length * (1 - Math.cos(a)),
          z,
          0.32 - j * 0.018,
          length * 0.25,
          0.36 - j * 0.02,
          ivory,
          -1,
          undefined,
          0,
          -s * (Math.PI / 2 - a),
        );
      }
    b(-10.22, 0.014, z, 0.5, 0.36, 1.14, ivory);
  }
  for (let i = 0; i < 6; i++) {
    const x = 3.55 + i * 0.59;
    b(x, 0.042, 1, 0.58, 0.084, 0.25, bronze);
    b(x, 0.091, 1, 0.52, 0.04, 0.087, flow ? blue : ink, flow ? -2 : -1);
  }
  b(7.81, 0.048, 1, 2.38, 0.092, 0.26, bronze);
  b(9, 0.05, 1.89, 0.27, 0.11, 2.02, bronze);
  if (warm) {
    light(2, 1, 5, 2.52, 0xff892f);
    for (let i = 0; i < 25; i++) {
      const z = 4.4 - i * 0.5;
      const x = z >= 1 ? 0 : z > -4 ? 1 : Math.max(-1, z + 5);
      b(x + (i % 2) * 0.23, 0.031, z, 0.118, 0.04, 0.21, 0x9fdae5, -2);
    }
  }
  if (tide) {
    for (let i = 0; i < 6; i++) b(-3.7 - i * 0.7, 0.035, -4.12, 0.13, 0.06, 0.5 - i * 0.06, blue, -2);
    light(-7, 0.34, -5, 2.7, blue);
  }
}

export function whaleProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const done = flags.includes(id),
    c = done ? blue : gold;
  if (id === 'ribMarks') {
    for (let i = 0; i < 7; i++) {
      b(x - i * 0.062, 0.18 + i * 0.26, z, 0.34, 0.29, 0.3, ivory);
      b(x - i * 0.062, 0.21 + i * 0.26, z + 0.16, 0.22, 0.055, 0.055, i === 6 ? blue : wood);
    }
    return 1.94;
  }
  if (id === 'tell4') {
    b(x, 0.29, z, 0.93, 0.58, 0.75, wood, 3);
    b(x, 0.87, z, 0.55, 0.65, 0.51, sea);
    b(x, 1.22, z, 0.26, 0.25, 0.26, bronze);
    b(x, 1.39, z, 0.19, 0.15, 0.2, wood);
    b(x, 1, z + 0.26, 0.24, 0.14, 0.06, ivory);
    b(x + 0.36, 0.94, z, 0.19, 0.32, 0.087, bronze);
    b(x + 0.36, 0.94, z + 0.053, 0.092, 0.18, 0.046, ink);
    light(x, 1.18, z, 2.13, gold);
    return 1.53;
  }
  if (!whaleReports[id]) return;
  const lamp = id === 'see4' || id.startsWith('trace');
  b(x, 0.39, z, lamp ? 0.67 : 1.24, 0.78, 0.72, ink, 4);
  b(x, 0.82, z, lamp ? 0.82 : 1.42, 0.14, 0.86, bronze, 3);
  if (lamp) {
    const hot = id === 'traceB4',
      glass = hot ? red : id === 'traceA4' ? 0x408bdf : ivory;
    if (hot)
      for (let i = 0; i < 3; i++)
        b(x, 0.92 + i * 0.062, z, 0.81 - i * 0.07, 0.065, 0.8 - i * 0.053, i % 2 ? wood : ivory);
    const y = hot ? 1.45 : 1.26;
    b(x, y, z, 0.49, 0.65, 0.51, glass);
    for (const s of sides) {
      b(x + s * 0.31, y, z, 0.079, 0.86, 0.1, bronze);
      b(x, y + s * 0.36, z, 0.68, 0.088, 0.65, ink);
    }
    b(x, y + 0.49, z, 0.11, 0.21, 0.11, hot && flags.includes('deduce4') ? gold : ivory, -2);
    b(x, y, z + 0.28, 0.19, 0.19, 0.063, done ? blue : gold, -2, undefined, 0, 0.785);
    if (id === 'traceC4') {
      b(x + 0.19, y + 0.62, z, 0.14, 0.25, 0.14, ivory, -1, undefined, 0, -0.57);
      b(x + 0.14, y + 0.58, z, 0.047, 0.045, 0.057, wood);
    }
    if (!done) light(x, y, z + 0.3, 1.47, glass);
    return y + 0.59;
  }
  if (id === 'deduce4') {
    const hot = done;
    b(x, 1.16, z, 0.99, 0.46, 0.65, ink);
    for (const s of sides) b(x + s * 0.61, 1.31, z, 0.27, 0.088, 0.24, bronze);
    b(x + 0.38, 1.67, z, 0.068, 0.62, 0.071, wood, -1, undefined, 0, -0.46);
    b(x, 1.4, z, 1.11, 0.094, 0.77, bronze);
    b(x, 1.46, z, 0.9, 0.044, 0.62, hot ? gold : ink, hot ? -2 : -1);
    for (const [i, key] of ['traceA4', 'traceB4', 'traceC4'].entries())
      b(
        x + (i - 1) * 0.31,
        1.16,
        z + 0.36,
        0.21,
        0.18,
        0.061,
        flags.includes(key) ? [0x579eff, 0xff7261, ivory][i] : ink,
        -2,
      );
    if (hot) {
      light(x, 1.58, z, 2.13, gold);
      for (let i = 0; i < 3; i++) b(x - 0.24 + 0.16 * i, 1.58 + i * 0.083, z, 0.096, 0.055, 0.089, ivory, -2);
    }
  } else if (id === 'first4') {
    for (const s of sides) {
      b(x + s * 0.43, 1.23, z, 0.18, 0.81, 0.21, sea);
      b(x + s * 0.43, 1.55, z, 0.31, 0.29, 0.28, bronze);
      b(x + s * 0.43, 1.55, z + 0.16, 0.15, 0.15, 0.08, c, -2);
    }
    b(x, 1.56, z, 0.89, 0.15, 0.17, bronze);
  } else if (id === 'middle4') {
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      b(
        x + 0.58 * Math.sin(a),
        1.46 + 0.58 * Math.cos(a),
        z,
        0.19,
        0.16,
        0.15,
        i % 5 ? bronze : c,
        i % 5 ? -1 : -2,
      );
    }
    for (const s of sides) b(x, 1.47, z, 0.088, s > 0 ? 1.13 : 0.78, 0.13, ivory, -1, undefined, 0, s * 0.67);
    b(x, 1.47, z + 0.1, 0.23, 0.23, 0.16, c, -2, undefined, 0, 0.785);
  } else {
    b(x, 1.37, z, 1.05, 0.99, 0.19, ivory, 0);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        b(x + i * 0.29, 1.38 + j * 0.28, z + 0.12, 0.17, 0.17, 0.077, i === j || (done && !i) ? c : ink, -2);
  }
  return 1.95;
}
