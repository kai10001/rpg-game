import type { Box, Light } from './landmarks';

// Carts go round either end of the washing channel until the pontoon rises.
export function marketWater(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11 || Math.abs(x) + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return Math.abs(x) > 1;
  if (z === 9) return x < -5 || x > 7;
  if (z === 8) return x < -8 || x > 10;
  if (z <= -8) return Math.abs(x) > 4;
  if (z === -7) return Math.abs(x) > 6;
  if (x >= -2 && x <= 0 && z <= 4) return z !== -2 || !flags.includes('middle0');
  if (x < -9) return x < -11 || (z !== -5 && z !== -6);
  if (x > 7) return x > 11 || z < 3;
  if (x <= -8 && (z === -3 || z === -4)) return true;
  return (x === -3 || x === -4) && z >= 2 && z <= 4;
}

export const marketPath = (x: number, z: number) =>
  (Math.abs(x) <= 1 && (z >= 5 || z <= -7)) ||
  (z === 7 && x >= -6 && x <= 10) ||
  (x === -6 && z >= -3 && z <= 7) ||
  (z === -2 && x >= -6 && x <= 5) ||
  (x === 3 && z >= -7 && z < -2) ||
  (z === -7 && x >= -5 && x <= 4);

const oak = 0x663735,
  brass = 0xe19b4b,
  stone = 0x465573,
  ink = 0x17263f,
  pearl = 0xffe8bc,
  flame = 0xffbb55,
  foam = 0x6bf9ee;
const sides = [-1, 1];

export function marketFloor(b: Box, x: number, z: number, flags: string[]) {
  if (marketWater(x, z, flags)) return;
  const pontoon = z === -2 && x >= -2 && x <= 0;
  const boards = pontoon || Math.abs(z) >= 10 || x <= -8 || (z === -7 && x <= 1) || (x >= 5 && z < -3);
  const main = marketPath(x, z);
  if (boards) {
    for (let j = -1; j <= 1; j++)
      b(
        x + (pontoon ? j / 3 : 0),
        -0.08,
        z + (pontoon ? 0 : j / 3),
        pontoon ? 0.32 : 1,
        0.16,
        pontoon ? 1 : 0.32,
        main ? 0xe8ab6d : 0xad7054,
        3,
      );
    for (const s of sides) b(x + 0.34 * s, 0.012, z + 0.34 * s, 0.063, 0.032, 0.063, ink);
  } else {
    b(x, -0.17, z, 1, 0.24, 1, ink, 4);
    b(x, -0.072, z, 0.99, 0.144, 0.99, main ? 0xe6c296 : z >= 5 ? 0x82979c : 0x667997, main ? 0 : 4);
    if (main && z === 7) for (const s of sides) b(x, 0.009, z + s * 0.31, 1, 0.015, 0.045, oak);
  }
  for (const s of sides) {
    if (marketWater(x + s, z, flags)) b(x + s * 0.45, 0.036, z, 0.09, 0.09, 1, boards ? oak : brass);
    if (marketWater(x, z + s, flags)) b(x, 0.036, z + s * 0.45, 1, 0.09, 0.09, boards ? oak : brass);
  }
}

export const marketReports: Record<string, string> = {
  first0: '卸魚燈已亮，西埠北邊傳來石子滾動的聲音。',
  middle0: '洗魚槽通水，浮橋已接上東岸分魚所。',
  last0: '石上拓出一短一長的刻痕，北岸窗框浮現相同的印記。',
};

// Before anyone answers, the light exists only in the water.
export function marketDetails(b: Box, light: Light, flags: string[]) {
  const answered = flags.includes('tell0'),
    stamped = flags.includes('last0');
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  for (const s of sides) {
    for (const [i, x] of [2.9, 5.9, 8.9, 11.9].entries()) {
      const u = s * x,
        z = i ? -10.45 : -11.1,
        h = 3.4 + (i % 2) * 1.3;
      b(u, h / 2 - 0.25, z, 2.84, h + 0.5, 2.45, stone, 4);
      for (let k = 0; k < 5; k++)
        b(u, h + k * 0.21, z, 3.1, 0.23, 3.12 - k * 0.58, i % 2 ? 0x734048 : 0x344161, 3);
      const wall = z + 1.27;
      b(u, h - 0.19, wall, 3.04, 0.14, 0.36, oak, 3);
      if (i % 2) {
        b(u + s * 0.8, h + 0.78, z, 0.35, 1.33, 0.51, stone, 4);
        b(u + s * 0.8, h + 1.46, z, 0.48, 0.16, 0.63, oak);
      } else {
        for (const t of sides)
          b(u + t * 0.61, h - 0.48, wall + 0.17, 1.16, 0.55, 0.095, t === s ? 0x337c83 : 0x88424d);
      }
      for (const t of sides) {
        b(u + t * 1.31, h / 2, wall, 0.16, h, 0.15, oak, 3);
        const wx = u + t * 0.55;
        b(wx, 1.91, wall, 0.96, 1.33, 0.13, brass);
        b(wx, 1.91, wall + 0.1, 0.81, 1.14, 0.09, answered ? flame : oak, answered ? -2 : 3);
        b(wx, 1.91, wall + 0.18, 0.075, 1.17, 0.08, ink);
        b(wx, 2.07, wall + 0.18, 0.88, 0.067, 0.08, ink);
        b(wx, 1.11, wall + 0.16, 0.96, 0.13, 0.26, oak);
        if (stamped)
          for (const k of sides)
            b(wx + k * 0.12, 0.77, wall + 0.11, 0.084, k > 0 ? 0.47 : 0.23, 0.09, foam, -2);
        if (i)
          for (let k = 0; k < 8; k++)
            b(
              wx + 0.084 * Math.sin(k * 4 + wx),
              -0.109,
              wall + 0.5 + k * 0.16,
              0.14 + 0.24 * Math.cos(k * 5) ** 2,
              0.013,
              0.062,
              k % 3 ? flame : 0xb5724c,
              -2,
            );
      }
      if (answered) light(u, 1.9, wall + 0.33, 3.5, 0xffa32d);
    }
    for (const [x, z] of [
      [1.35, 10.5],
      [1.35, -10.5],
      [9.36, 3.21],
      [4.24, -8.35],
    ]) {
      b(s * x, 0.75, z, 0.18, 1.5, 0.18, oak, 3);
      b(s * x, 1.68, z, 0.32, 0.44, 0.32, flame, -2);
      b(s * x, 1.95, z, 0.45, 0.1, 0.45, brass);
      light(s * x, 1.68, z, 2.1, 0xff923f);
    }
    // Piles and guide chains stand beside the landing, never across the deck.
    for (const x of [-2.5, 0.5]) {
      const z = -2 + s * 0.72;
      b(x, 0.29, z, 0.21, 1.5, 0.21, oak, 3);
      b(x, 1.1, z, 0.24, 0.16, 0.24, flags.includes('middle0') ? foam : brass, -2);
    }
    if (flags.includes('middle0')) b(-1, 0.57, -2 + s * 0.72, 3, 0.06, 0.06, brass);
  }

  // The suspended fish sign marks the weighing station from the quay.
  for (const s of sides) b(6 + s * 0.94, 1.74, 4.68, 0.126, 3.48, 0.13, oak, 3);
  b(6, 3.42, 4.68, 2.23, 0.14, 0.17, brass);
  for (const s of sides) b(6 + s * 0.32, 3.14, 4.68, 0.038, 0.55, 0.054, brass);
  b(6, 2.81, 4.68, 1.03, 0.38, 0.1, 0x8ae5dd);
  for (const s of sides)
    b(6.62, 2.81 + s * 0.115, 4.68, 0.31, 0.146, 0.11, 0x4fb8c6, -1, undefined, 0, s * 0.59);
  b(5.65, 2.89, 4.744, 0.09, 0.09, 0.03, ink);
  b(5.07, 2.04, 4.88, 0.27, 0.57, 0.3, flame, -2);
  light(5.07, 2.01, 5.08, 2.49, 0xff9d46);

  // A wash trough drains into the canal beside the pressure valve.
  for (const x of [-4.95, -3.1]) b(x, 0.35, -0.4, 0.13, 0.7, 1.1, oak, 3);
  b(-4, 0.29, -0.4, 1.82, 0.47, 1.03, stone, 4);
  b(-4, 0.54, -0.4, 1.71, 0.05, 0.9, flags.includes('middle0') ? foam : ink);
  b(-2.85, 0.29, -0.4, 0.7, 0.1, 0.29, brass);
  for (const s of sides) b(-4, 0.58, -0.4 + s * 0.5, 2, 0.21, 0.11, brass);

  // Small stones spill out of a broken basket towards the sorting drain.
  for (let i = 0; i < 17; i++) {
    const x = -8.83 + i * 0.207,
      z = 0.69 * Math.sin(i * 0.53);
    b(x, 0.041, z, 0.113 + (i % 3) * 0.044, 0.081, 0.124, i % 4 ? pearl : foam, i % 4 ? -1 : -2);
  }
  for (const [x, z] of [
    [-8.68, 0.76],
    [6.8, -4.5],
    [2, -0.62],
    [1.65, 3.92],
  ]) {
    b(x, 0.31, z, 0.69, 0.62, 0.66, oak, 3);
    for (const y of [0.12, 0.37, 0.61]) b(x, y, z, 0.76, 0.076, 0.74, brass);
    b(x, 0.66, z, 0.53, 0.05, 0.5, ink);
    for (let i = -1; i <= 1; i++) b(x + 0.14 * i, 0.69, z, 0.1, 0.12, 0.43, pearl);
  }
  // Cork floats mark the edge of the pens.
  for (let i = 0; i < 14; i++) {
    const x = 8.1 + 0.23 * Math.cos(i * 0.43),
      z = 1.87 - i * 0.56;
    b(x, -0.04, z, 0.06, 0.06, 0.63, oak);
    b(x, 0.036, z, 0.2, 0.19, 0.19, i % 3 ? pearl : 0xe25c37);
  }
  for (let i = 0; i < 9; i++) {
    const x = 9.35 + 0.65 * Math.sin(i * 7.5),
      z = 1.8 - i * 0.79;
    b(x, -0.09, z, 0.39, 0.04, 0.14, 0x89cbd2);
    for (const s of sides) b(x - 0.22, -0.092, z + s * 0.068, 0.12, 0.035, 0.071, 0x4aa69c);
  }
}

export function marketProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  if (id === 'tidePost') {
    b(x, 1.02, z, 0.52, 2.14, 0.46, oak, 3);
    for (let i = 0; i < 3; i++) {
      b(x, 0.52 + i * 0.55, z + 0.246, 0.56, 0.066, 0.046, foam);
      b(x + 0.14, 0.73 + i * 0.55, z + 0.26, 0.18, 0.26, 0.05, pearl);
    }
    b(x, 2.16, z, 0.65, 0.18, 0.62, brass);
    return 2.27;
  }
  if (id === 'see0') {
    b(x, 0.39, z, 1.38, 0.78, 0.78, oak, 3);
    b(x, 0.84, z, 1.46, 0.14, 0.89, 0xcc9867, 3);
    b(x, 0.98, z, 0.79, 0.17, 0.35, 0x8fdde7);
    b(x, 1.07, z + 0.06, 0.43, 0.04, 0.13, 0x923945);
    b(x - 0.26, 1.08, z + 0.096, 0.07, 0.032, 0.07, ink);
    for (const s of sides)
      b(x + 0.47, 0.98 + s * 0.077, z, 0.21, 0.089, 0.18, foam, -1, undefined, 0, s * 0.63);
    b(x - 0.24, 1, z + 0.31, 0.21, 0.16, 0.15, pearl);
    b(x - 0.24, 1.11, z + 0.31, 0.11, 0.07, 0.083, brass);
    light(x, 1.15, z + 0.31, 1.93, flame);
    return 1.27;
  }
  if (!marketReports[id]) return;
  const on = flags.includes(id),
    color = on ? foam : flame;
  b(x, 0.41, z, 1.07, 0.82, 0.67, stone, 4);
  b(x, 0.83, z, 1.24, 0.11, 0.82, brass);
  if (id === 'first0') {
    for (const s of sides) b(x + s * 0.64, 1.2, z, 0.11, 2.4, 0.14, oak);
    b(x, 2.34, z, 1.72, 0.18, 0.26, oak);
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++)
        b(x + 0.39 * i, 1.6 + j * 0.39, z, 0.29, 0.3, 0.26, on || i === j ? color : ink, -2);
  } else if (id === 'middle0') {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      b(
        x + 0.56 * Math.cos(a),
        1.49 + 0.56 * Math.sin(a),
        z,
        0.23,
        0.23,
        0.15,
        i % 4 ? brass : color,
        i % 4 ? -1 : -2,
      );
    }
    for (const s of sides) b(x, 1.49, z, 0.14, 1.09, 0.14, oak, -1, undefined, 0, s * 0.785);
    b(x, 1.49, z + 0.15, 0.34, 0.34, 0.29, color, -2);
  } else {
    b(x, 1.45, z, 1, 1.19, 0.51, ink, 4);
    for (const s of sides) b(x + s * 0.17, 1.48, z + 0.29, 0.115, s > 0 ? 0.79 : 0.4, 0.08, color, -2);
    b(x, 2.11, z, 1.13, 0.16, 0.62, stone);
  }
  light(x, 1.53, z + 0.38, 1.97, color);
  return 2.34;
}
