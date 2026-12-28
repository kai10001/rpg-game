import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const dykeReports: Record<string, string> = {
  see5: '磨白的纜繩直通北堤。拉三下，停一停，水底也回了三下。',
  first5: '碎冰順著銅槽滑入外海，橋索鬆開了。',
  middle5: '橫橋落在東堤。橋下那條舊纜，還在一陣一陣地顫動。',
  last5: '七年前的夜班全員到齊。簿角還有個濕漉漉的手印，只有半個巴掌大。',
};

// Two arms of the seawall meet at the old roll call station. Only the cross-span moves.
export function dykeWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return x < -4 || x > 5;
  if (z === 8) return a > 8;
  if (z >= 6) return x < -9 || x > 10;
  if (z >= 4) return x < -9 || x > 11;
  if (z === -9) return x < -3 || x > 4;
  if (z <= -7) return x < -5 || x > (z === -7 ? 8 : 6);
  if (a <= 1) return z !== 0 || !flags.includes('middle5');
  if (z <= -4) return x < (flags.includes('tell5') ? -9 : -5) || x > 9;
  if (z < 0) return x < -8 || x > 6;
  return x < -10 || x > (z === 3 ? 11 : 8);
}
export const dykePath = (x: number, z: number) =>
  (x === 0 && (z >= 5 || z <= -7)) ||
  (z === 6 && x >= -8 && x <= 10) ||
  (x === -6 && z >= 0 && z <= 6) ||
  (z === 0 && x >= -9 && x <= 5) ||
  (x === -4 && z >= -7 && z <= 0) ||
  (x === 5 && z >= -7 && z <= 6) ||
  (z === -7 && x >= -4 && x <= 5) ||
  (z === -6 && x >= 5 && x <= 9);

const wood = 0x704038,
  iron = 0x26374e,
  brass = 0xd68e4e,
  red = 0xc74536,
  cream = 0xffe3b0,
  gold = 0xffbb50,
  aqua = 0x6effef,
  sides = [-1, 1];
export function dykeFloor(b: Box, x: number, z: number, flags: string[]) {
  if (dykeWater(x, z, flags)) return;
  const path = dykePath(x, z),
    beach = x < -5 && z <= -4;
  if (Math.abs(z) >= 9 || (z === 0 && Math.abs(x) < 2) || (x >= 7 && z < 0) || (x <= -8 && z >= 4)) {
    for (let i = -1; i <= 1; i++) b(x + i / 3, -0.085, z, 0.313, 0.18, 1, path ? 0xf8be79 : 0xb97047, 3);
    for (const s of sides) b(x, 0.022, z + s * 0.38, 0.091, 0.036, 0.074, iron);
  } else {
    b(
      x,
      -0.235,
      z,
      0.993,
      0.48,
      0.993,
      beach ? 0xbaa48c : path ? 0xefd2a6 : z >= 4 ? 0x658f8b : 0x566b87,
      beach ? 7 : path ? 0 : 4,
    );
  }
  for (const s of sides) {
    if (dykeWater(x + s, z, flags)) b(x + s * 0.44, 0.047, z, 0.12, 0.12, 1, brass);
    if (dykeWater(x, z + s, flags)) b(x, 0.047, z + s * 0.44, 1, 0.12, 0.12, brass);
  }
}

function bitt(b: Box, x: number, z: number) {
  b(x, 0.12, z, 0.94, 0.24, 0.91, iron, 4);
  b(x, 0.69, z, 0.46, 1.12, 0.46, red);
  b(x, 1.28, z, 0.74, 0.17, 0.69, brass);
  for (let i = 0; i < 3; i++) b(x, 0.67 + i * 0.13, z, 0.57, 0.098, 0.57, cream, 3);
}

export function driftwood(b: Box, p: Group, x: number, z: number, cleared: boolean) {
  b(x, 0.43, z, 2.93, 0.48, 0.56, wood, 3, p, 0, -0.1);
  for (let i = 0; i < 3; i++) {
    b(x - 0.98 + i * 0.39, 0.62 + i * 0.2, z, 0.21, 0.68, 0.21, wood, 3, p, 0, 0.64);
    b(x - 0.98 + i * 0.39, 0.91 + i * 0.2, z, 0.24, 0.25, 0.33, 0x678567, -1, p);
    b(x + 0.46 + i * 0.13, 0.41, z, 0.089, 0.58, 0.64, cream, 3, p, 0, -0.09);
  }
  if (!cleared)
    for (let i = 0; i < 13; i++)
      b(x + 0.69 + i * 0.53, 0.046, z + 0.18 * Math.sin(i), 0.56, 0.075, 0.09, cream, -1, p);
}

export function dykeDetails(b: Box, light: Light, flags: string[]) {
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  const bridge = flags.includes('middle5'),
    low = flags.includes('tell5');
  // The rescue line passes under the footbridge. Three red floats mark each end.
  bitt(b, 0, -8);
  for (const s of sides) {
    const end = s < 0 ? -8 : 5,
      start = bridge ? s * 0.51 : 0;
    b(0, 0.09, (end + start) / 2, 0.079, 0.076, Math.abs(end - start), cream);
    for (let i = 0; i < 3; i++) b(0, 0.11, -1.5 + s * (3.6 + i * 0.41), 0.23, 0.19, 0.24, red);
    for (const t of sides) {
      const x = s * 1.69,
        z = t * 0.61;
      b(x, 0.37, z, 0.16, 1.01, 0.16, wood, 3);
      b(x, 0.96, z, 0.22, 0.22, 0.22, bridge ? aqua : gold, -2);
    }
    if (bridge) b(0, 0.73, s * 0.61, 3.4, 0.063, 0.081, cream);
    else for (let i = 0; i < 3; i++) b(s * (1.45 - i * 0.13), 0.2 + i * 0.36, 0, 0.19, 0.36, 0.91, brass, 3);
    for (const z of [10, -10]) {
      b(s * 1.36, 0.66, z, 0.18, 1.44, 0.18, red);
      b(s * 1.36, 1.49, z, 0.32, 0.42, 0.31, z > 0 ? gold : aqua, -2);
      b(s * 1.36, 1.77, z, 0.45, 0.14, 0.41, iron);
      light(s * 1.36, 1.49, z, 2, z > 0 ? gold : aqua);
    }
  }
  // The first rescue survives as a knotted net or flowering roots over the water.
  for (const s of sides) b(0.94 + s * 0.79, 0.88, 2.88, 0.12, 2.12, 0.14, wood, 3);
  b(0.94, 1.92, 2.88, 1.96, 0.15, 0.17, brass);
  if (flags.includes('vow0-1')) {
    for (let i = 0; i < 7; i++) {
      const x = 0.29 + i * 0.22,
        h = 1.4 + 0.34 * Math.sin(i * 4);
      b(x, 1.85 - h / 2, 2.88, 0.06, h, 0.06, 0x629653);
      for (const s of sides)
        b(x + s * 0.06, 2.13 - h, 2.88, 0.13, 0.2, 0.1, 0x83bc55, -1, undefined, 0, -s * 0.7);
      b(x, 1.87 - h, 2.89, 0.22, 0.2, 0.19, 0xfff4cf, -2);
    }
  } else {
    for (const s of sides) b(0.94 + s * 0.53, 1.18, 2.88, 0.048, 1.36, 0.06, cream);
    for (let i = -3; i <= 3; i++) b(0.94 + i * 0.17, 0.43 + i * i * 0.018, 2.88, 0.06, 0.07, 0.56, cream);
    for (let i = -1; i <= 1; i++) b(0.94, 0.49, 2.88 + i * 0.21, 1.13, 0.068, 0.068, i ? cream : red);
  }
  if (flags.includes('rescueKnot')) bitt(b, 5.65, 4.08);
  // The giant walks between the feet of a broken sea gate.
  for (const x of [2.04, 6.46]) {
    const h = x > 5 ? 1.22 : 2.04;
    b(x, h / 2, -3.63, 0.58, h, 0.57, iron, 4);
    for (const y of [0.22, h - 0.16]) b(x, y, -3.63, 0.71, 0.19, 0.67, brass);
    b(x, h - 0.46, -3.31, 0.23, 0.23, 0.074, flags.includes('stand5') ? aqua : red, -2, undefined, 0, 0.785);
    for (let i = 0; i < 4; i++)
      b(x + (x > 5 ? -1 : 1) * (0.37 + i * 0.18), 0.035, -3.63, 0.19, 0.055, 0.16, i % 2 ? iron : brass);
  }
  // Pieces of the original revetment, just above the high-water line.
  for (let i = 0; i < 8; i++) {
    const z = -4 + i * 0.84,
      h = 0.74 + (i % 3) * 0.29;
    b(10.53, h * 0.5 - 0.18, z, 0.43, h, 0.63, 0x576583, 4, undefined, 0, 0.32);
    b(10.41, h - 0.18, z, 0.43, 0.11, 0.66, cream, -1, undefined, 0, 0.32);
  }
  if (low) {
    for (let i = 0; i < 10; i++)
      for (const s of sides)
        b(-5.52 - i * 0.37, 0.022, -5.1 + s * 0.47 + ((i % 2) - 0.5) * 0.17, 0.21, 0.037, 0.115, 0x6a6269);
  } else
    for (let i = 0; i < 7; i++)
      b(-5.97 - i * 0.55, -0.07, -5 + 0.25 * Math.cos(i), 0.46, 0.21, 0.62, 0x568581, 0);
  for (let i = 0; i < 7; i++) {
    const x = -10.2 - i * 0.47;
    for (const s of sides) b(x, 0.14, s * 0.43, 0.48, 0.34, 0.13, iron, 4);
    if (i >= 5 || !flags.includes('first5'))
      b(x, 0.085, 0, 0.37, 0.32, 0.51, 0x9fe4ff, -1, undefined, 0, 0.31);
  }
  for (let i = 0; i < 10; i++) b(-8.12 + 0.49 * i, 0.029, 0, 0.47, 0.05, 0.12, brass);
  if (flags.includes('last5')) light(0, 1, -8, 2.54, aqua);
}

export function dykeProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  loop?: Group,
) {
  const done = flags.includes(id),
    c = done ? aqua : gold;
  if (id === 'tideNotches') {
    for (let i = 0; i < 7; i++) {
      b(x, 0.16 + i * 0.31, z, 0.89 - i * 0.041, 0.32, 0.51, 0x657287, 4);
      b(x, 0.18 + i * 0.31, z + 0.265, i === 6 ? 0.54 : 0.28, 0.058, 0.05, i === 6 ? red : cream);
    }
    return 2.18;
  }
  if (id === 'see5' || id === 'tell5') {
    if (id === 'see5') bitt(b, x, z);
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      b(
        x + 0.42 * Math.sin(a),
        1.61 + 0.51 * Math.cos(a),
        z + 0.17,
        0.158,
        0.156,
        0.14,
        i === 10 ? red : id === 'tell5' ? aqua : cream,
        id === 'tell5' ? -2 : 3,
        loop,
      );
    }
    light(x, 1.53, z, 1.93, id === 'tell5' ? aqua : c);
    return 2.19;
  }
  if (!dykeReports[id]) return;
  b(x, 0.36, z, 1.21, 0.72, 0.77, iron, 4);
  b(x, 0.78, z, 1.32, 0.14, 0.84, brass);
  if (id === 'middle5') {
    b(x, 1.34, z, 0.67, 1.05, 0.67, red);
    for (let i = 0; i < 5; i++) b(x, 1 + i * 0.13, z, 0.83, 0.092, 0.83, cream, 3);
    b(x, 1.71, z, 1.06, 0.16, 1.06, brass);
    for (let i = -1; i <= 1; i++)
      b(x + i * 0.29, 1.82, z + 0.2, 0.19, 0.09, 0.18, done || i === 0 ? c : iron, -2);
    b(x, 1.93, z, 1.77, 0.13, 0.14, wood);
  } else if (id === 'first5') {
    for (const s of sides) {
      b(x + s * 0.45, 1.22, z, 0.15, 0.85, 0.45, brass);
      b(x, 1.25 + s * 0.32, z, 0.82, 0.1, 0.18, cream);
    }
    b(x, 1.25, z, 0.42, 0.42, 0.42, c, -2, undefined, 0, 0.785);
    b(x, 1.61, z, 0.19, 0.41, 0.17, red);
  } else {
    for (const s of sides) {
      b(x + s * 0.3, 1.29, z, 0.57, 0.87, 0.16, cream);
      for (let i = 0; i < 4; i++)
        b(x + s * 0.28, 1.04 + i * 0.17, z + 0.1, 0.37, 0.062, 0.054, done || i ? iron : red);
    }
    b(x, 1.75, z, 1.35, 0.13, 0.33, wood);
    b(x, 1.9, z, 0.31, 0.21, 0.31, c, -2);
  }
  light(x, 1.46, z + 0.29, 1.45, c);
  return 2.02;
}
