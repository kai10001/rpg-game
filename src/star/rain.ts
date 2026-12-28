import type { Box, Light } from './landmarks';
import type { Group } from 'three';

export const rainReports: Record<string, string> = {
  see3: '紅補丁朝北，積水裡卻有一串腳印往南。',
  first3: '星位對上了。十二戶的燈籠依著報更的順序亮起。',
  middle3: '最後一班更夫接了班。東西兩巷的木橋放下了。',
  last3: '雨水退進暗渠。循著濕腳印，往北埠找引路人。',
};

// The old ferry cut bends between the wash steps and the night watch station.
export function rainWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return x < -4 || x > 7;
  if (z === 8) return a > 7;
  if (z >= 6) return x < -8 || x > 9;
  if (z === 5) return a > 9;
  if (z === -9) return x < -3 || x > 4;
  if (z === -8) return x < -6 || x > 8;
  if (z >= 2) return (x >= 0 && x <= 3) || x < -9 || x > 8;
  if (z <= -4) return (x >= -3 && x <= 1) || x < (z === -7 ? -8 : -11) || x > 10;
  if (a <= 1) return z !== -2 || !flags.includes('middle3');
  return x < (z === 1 ? -9 : -11) || x > 9;
}
export const rainPath = (x: number, z: number) =>
  (Math.abs(x) <= 1 && (z >= 5 || z <= -8)) ||
  (z === 7 && Math.abs(x) <= 7) ||
  (z === 5 && Math.abs(x) <= 6) ||
  (x === -2 && z >= -2 && z <= 5) ||
  (x === 4 && z >= -2 && z <= 5) ||
  (z === -2 && x >= -10 && x <= 7) ||
  (z === -3 && x === -10) ||
  (x === -5 && z >= -8 && z <= -2) ||
  (x === 2 && z >= -8 && z <= -2) ||
  (z === -8 && x >= -5 && x <= 5) ||
  (z === -6 && x >= 2 && x <= 10);

const wood = 0x774139,
  dark = 0x2a2339,
  brass = 0xe39a49,
  straw = 0xf4bc62,
  red = 0xd44a42,
  jade = 0x278284,
  gold = 0xffb94f,
  blue = 0x78efff,
  paper = 0xffeaca,
  sides = [-1, 1];

export function rainFloor(b: Box, x: number, z: number, flags: string[]) {
  if (rainWater(x, z, flags)) return;
  const path = rainPath(x, z),
    bridge = z === -2 && Math.abs(x) < 2;
  if (bridge || z <= -8 || z >= 9 || x >= 8 || (x <= -8 && z > 0)) {
    for (let i = -1; i <= 1; i++)
      b(
        x + (bridge ? i / 3 : 0),
        -0.08,
        z + (bridge ? 0 : i / 3),
        bridge ? 0.315 : 1,
        0.16,
        bridge ? 1 : 0.315,
        path ? 0xe8ac67 : 0xa25c4b,
        3,
      );
    for (const s of sides) b(x + s * 0.36, 0.012, z + s * 0.36, 0.063, 0.024, 0.063, brass);
  } else {
    b(x, -0.24, z, 1, 0.4, 1, dark, 4);
    b(x, -0.05, z, 0.99, 0.1, 0.99, path ? 0xe3ba91 : x < 0 ? 0x887487 : 0x5c7d8c, path ? 0 : 4);
  }
  for (const s of sides) {
    if (rainWater(x + s, z, flags)) b(x + s * 0.46, 0.034, z, 0.085, 0.08, 1, wood);
    if (rainWater(x, z + s, flags)) b(x, 0.034, z + s * 0.46, 1, 0.08, 0.085, wood);
  }
}

// Three cuffs per rail. The same red patch covers a different thread on each sleeve.
export function rainRack(b: Box, cloth: Group, x: number, z: number, flags: string[]) {
  cloth.position.set(x, 1.98, z);
  for (const s of sides) {
    b(x + s * 1.44, 1, z, 0.12, 2.12, 0.13, wood, 3);
    b(x + s * 1.44, 2.16, z, 0.17, 0.19, 0.18, brass);
  }
  b(x, 2, z, 3.16, 0.11, 0.12, brass);
  for (let i = -1; i <= 1; i++) {
    const u = i * 0.94;
    if (x === -3 && i === 0 && flags.includes('fittedCoat')) {
      b(u, -0.26, 0, 0.06, 0.53, 0.06, blue, -2, cloth);
      b(u, -0.51, 0, 0.35, 0.18, 0.08, paper, -1, cloth);
      continue;
    }
    const thread = [0xb6df81, 0x66baff, 0xff8b45][i + 1];
    if (x === -3 && i === 0) {
      b(u - 0.408, -1.03, 0.02, 0.21, 0.17, 0.23, straw, -1, cloth);
      b(u - 0.408, -1.14, 0.02, 0.22, 0.08, 0.24, thread, -2, cloth);
    }
    b(u, -0.15, 0, 0.09, 0.32, 0.09, wood, -1, cloth);
    b(u, -0.26, 0, 0.36, 0.21, 0.28, dark, -1, cloth);
    for (const s of sides) {
      b(u + s * 0.32, -0.67, 0.01, 0.21, 0.66, 0.22, straw, -1, cloth, 0, s * 0.34);
      b(u + s * 0.393, -0.94, 0.02, 0.21, 0.09, 0.23, thread, -2, cloth, 0, s * 0.34);
    }
    for (let j = 0; j < 4; j++) {
      b(u, -0.45 - j * 0.23, 0, 0.54 + j * 0.05, 0.27, 0.32, j % 2 ? 0xd69145 : straw, -1, cloth);
      for (let k = -1; k <= 1; k++)
        b(u + k * 0.173, -0.52 - j * 0.23, 0.17, 0.039, 0.19, 0.04, 0xab6434, -1, cloth);
    }
    b(u, -0.58, 0.2, 0.25, 0.22, 0.051, red, -1, cloth);
    for (const s of sides) b(u + s * 0.083, -0.58, 0.23, 0.03, 0.16, 0.025, paper, -1, cloth);
  }
}

export function rainDetails(b: Box, light: Light, flags: string[]) {
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  const watch = flags.includes('first3'),
    cross = flags.includes('middle3'),
    drained = flags.includes('last3');
  // The twelve households share four strings of lanterns above the water.
  for (const [x, z] of [
    [1.5, 4.21],
    [1.5, 1.97],
    [-1, -4.55],
    [-1, -7.38],
  ]) {
    const span = x === 1.5 ? 4 : 5;
    for (const s of sides) b(x + s * (span / 2 - 0.08), 1.28, z, 0.12, 3.16, 0.12, wood, 3);
    b(x, 2.73, z, span, 0.062, 0.068, brass);
    for (let i = -1; i <= 1; i++) {
      const a = x + i * span * 0.27,
        y = 2.28 + i * i * 0.14;
      b(a, 2.54, z, 0.047, 0.38, 0.055, wood);
      b(a, y, z, 0.36, 0.43, 0.34, watch ? gold : red, watch ? -2 : -1);
      for (const s of sides) b(a, y + s * 0.25, z, 0.24, 0.075, 0.24, dark);
      b(a, y - 0.39, z, 0.07, 0.24, 0.07, red);
    }
    if (watch) light(x, 2.25, z, 2.65, 0xff8a39);
  }
  for (const s of sides) {
    for (const t of sides) {
      b(s * 1.58, 0.36, -2 + t * 0.63, 0.16, 1.16, 0.16, wood);
      b(s * 1.58, 1, -2 + t * 0.63, 0.21, 0.15, 0.21, cross ? blue : gold, -2);
    }
    if (cross) b(0, 0.65, -2 + s * 0.63, 3.2, 0.066, 0.074, paper);
    for (const z of [10, -10]) {
      b(s * 1.3, 0.91, z, 0.15, 1.82, 0.16, wood, 3);
      b(s * 1.3, 1.94, z, 0.39, 0.53, 0.39, gold, -2);
      b(s * 1.3, 2.25, z, 0.51, 0.15, 0.51, dark);
      light(s * 1.3, 1.94, z, 2.47, 0xff8e3d);
    }
  }
  // Only the thresholds and the braced corners of the old boat houses are still above water.
  for (const [x, z, sunk] of [
    [-11.47, 2.35, 0],
    [-10.6, 6.36, 0.87],
    [10.5, 2.64, 0.48],
    [7.5, -10.56, 0.21],
  ]) {
    for (const s of sides) {
      b(x + s * 1.14, 0.64 - sunk, z, 0.21, 2.41, 0.21, wood, 3);
      b(x + s * 1.14, 0.48 - sunk / 2, z, 0.23, 0.084, 0.24, 0x72ada2);
      b(x + s * 0.87, 1.28 - sunk, z, 0.13, 0.94, 0.14, wood, 3, undefined, 0, -s * 0.86);
    }
    b(x, 1.58 - sunk, z, 2.86, 0.22, 0.26, wood, 3);
    for (let j = -3; j <= 3; j++) {
      const a = x + j * 0.23,
        h = 0.31 + 0.57 * Math.sin(j * 4 + z) ** 2;
      b(
        a,
        h / 2 - 0.16,
        z + 0.21 * Math.cos(j),
        0.084,
        h,
        0.106,
        j % 2 ? 0x508e75 : 0xa1b35c,
        -1,
        undefined,
        0.18,
        0.41 * Math.sin(j),
      );
    }
    if (sunk > 0.6) continue;
    b(x, -0.1, z, 2.6, 0.19, 0.51, wood, 3);
    b(x, 0.48 - sunk, z, 0.13, 1.15, 0.14, jade);
    b(x, 0.94 - sunk, z, 2.22, 0.11, 0.13, jade);
    b(x - 0.67, 1.22 - sunk, z, 0.32, 0.49, 0.14, red);
    b(x - 0.67, 1.22 - sunk, z + 0.08, 0.13, 0.27, 0.03, paper);
  }
  // The planks below the clothes are still dripping after the procession.
  for (let i = 0; i < 9; i++) {
    const x = -7.37 + 0.32 * i,
      z = 1.41 + 0.14 * Math.sin(i * 3.8);
    b(x, 0.016, z, 0.38, 0.026, 0.22, 0x34576e);
    b(x, 0.035, z, 0.17, 0.02, 0.034, 0x90cccf);
  }
  // Bowls under a striped awning, with a reminder of the rescue at the nursery.
  for (const s of sides) b(7 + s * 1.39, 1.41, 5.7, 0.13, 2.82, 0.13, wood);
  for (let i = -3; i <= 3; i++) {
    const a = 7 + i * 0.47;
    b(a, 2.69, 6, 0.475, 0.11, 1.48, i % 2 ? jade : 0x316275, -1, undefined, 0.22);
    b(a, 2.4, 6.69, 0.46, 0.26, 0.09, i % 2 ? jade : 0x316275);
    b(a, 2.27, 6.7, 0.46, 0.056, 0.09, straw);
  }
  b(7, 1.13, 6.01, 0.71, 0.43, 0.66, dark);
  b(7, 1.36, 6.01, 0.75, 0.065, 0.7, brass);
  b(7, 1.4, 6.01, 0.61, 0.04, 0.56, paper);
  b(7.24, 1.6, 6.01, 0.062, 0.55, 0.067, wood, -1, undefined, 0, -0.55);
  if (flags.includes('vow0-1')) {
    b(8, 0.96, 6.31, 0.44, 0.31, 0.37, wood);
    for (const s of sides)
      b(8 + s * 0.085, 1.23, 6.31, 0.13, 0.33, 0.14, 0x9cdc57, -1, undefined, 0, -s * 0.58);
    b(8, 1.41, 6.31, 0.22, 0.16, 0.22, paper, -2);
  } else {
    for (const s of sides) {
      b(6 + s * 0.31, 1.05, 6.31, 0.28, 0.14, 0.24, jade);
      b(6 + s * 0.31, 1.13, 6.31, 0.26, 0.04, 0.22, paper);
      for (const t of sides)
        b(6 + s * 0.31 + t * 0.048, 1.26, 6.31, 0.033, 0.33, 0.034, straw, -1, undefined, 0.42);
    }
  }
  // A drain along the east lane exposes prints leading around the stacked planks.
  b(7, 0.024, -4.5, 0.46, 0.05, 3.98, wood);
  b(7, 0.058, -4.5, 0.33, 0.03, 3.97, drained ? dark : 0x50aac1, drained ? -1 : -2);
  for (let i = 0; i < 8; i++) {
    const z = -2.7 - i * 0.49;
    b(7, 0.082, z, 0.5, 0.046, 0.09, brass);
    if (drained) b(6.36 + (i % 2) * 0.24, 0.026, z, 0.15, 0.046, 0.32, blue, -2);
  }
  if (flags.includes('tell3')) {
    for (let i = 0; i < 12; i++) {
      const x = -2.65 + i * 0.48;
      b(x, 0.044, -8.47, 0.34, 0.065, 0.29, paper);
      b(x, 0.09, -8.47, 0.19, 0.037, 0.046, red);
    }
  }
}

export function rainProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const done = flags.includes(id),
    lamp = done ? blue : gold;
  if (id === 'see3') {
    for (let j = 0; j < 7; j++) {
      const a = x + (j % 2) * 0.24,
        v = z + 0.4 - j * 0.36;
      b(a, 0.023, v, 0.15, 0.04, 0.23, done ? dark : blue, done ? -1 : -2);
      b(a, 0.023, v + 0.18, 0.13, 0.04, 0.067, done ? dark : blue, done ? -1 : -2);
    }
    if (!done) light(x, 0.26, z, 1.68, blue);
    return 0.42;
  }
  if (id === 'oldDoors') {
    for (const s of sides) b(x + s * 0.42, 0.82, z, 0.12, 1.7, 0.16, wood);
    for (let i = 0; i < 3; i++) {
      b(x, 0.59 + i * 0.41, z, 1.12, 0.36, 0.13, i === 1 ? jade : wood, 3);
      for (let k = 0; k <= i; k++)
        b(x + k * 0.18 - i * 0.09, 0.59 + i * 0.41, z + 0.08, 0.064, 0.23, 0.04, straw);
    }
    return 1.71;
  }
  if (id === 'tell3') {
    b(x, 0.25, z, 0.97, 0.49, 0.67, wood, 3);
    b(x, 0.54, z, 1.15, 0.12, 0.76, brass);
    b(x, 0.68, z, 0.82, 0.22, 0.6, straw);
    b(x + 0.14, 0.71, z + 0.32, 0.27, 0.19, 0.048, red);
    b(x, 0.81, z, 0.57, 0.056, 0.41, paper);
    b(x, 0.92, z, 0.19, 0.16, 0.15, gold, -2);
    light(x, 0.97, z, 2.22, gold);
    return 1.17;
  }
  if (!rainReports[id]) return;
  b(x, 0.41, z, 1.24, 0.82, 0.82, dark, 4);
  b(x, 0.87, z, 1.45, 0.13, 0.94, brass, 3);
  if (id === 'first3') {
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      b(
        x + 0.61 * Math.cos(a),
        1.52 + 0.61 * Math.sin(a),
        z,
        0.19,
        0.17,
        0.18,
        i % 4 ? brass : lamp,
        i % 4 ? -1 : -2,
      );
    }
    b(x, 1.52, z, 0.15, 1.22, 0.11, jade, -1, undefined, 0, 0.73);
    b(x, 1.52, z + 0.11, 0.33, 0.33, 0.13, lamp, -2, undefined, 0, 0.785);
  } else if (id === 'middle3') {
    for (const s of sides) {
      b(x + 0.29 * s, 1.19, z, 0.55, 0.65, 0.11, paper, -1, undefined, -0.55);
      for (let i = -2; i <= 2; i++)
        b(x + 0.29 * s, 1.26 + i * 0.093, z + 0.064 - i * 0.056, 0.36, 0.047, 0.066, done ? jade : wood);
      b(x + s * 0.63, 1.17, z, 0.13, 0.53, 0.14, lamp, -2);
    }
  } else {
    b(x, 1.23, z, 1.13, 0.71, 0.21, jade);
    for (const s of sides) {
      b(x + s * 0.29, 1.29, z + 0.18, 0.12, 0.61, 0.14, brass);
      b(x + s * 0.29, 1.32, z + 0.28, 0.24, 0.24, 0.11, lamp, -2, undefined, 0, 0.79);
    }
    b(x, 1.55, z + 0.19, 0.64, 0.12, 0.12, brass);
    b(x + 0.68, 0.06, z, 1.3, 0.13, 0.19, brass);
    b(x + 1.25, 0.06, z - 0.32, 0.18, 0.13, 0.78, brass);
    b(x + 1.6, 0.06, z - 0.65, 0.89, 0.13, 0.19, brass);
  }
  light(x, 1.46, z, 1.96, lamp);
  return 1.83;
}
