import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { cases } from './inquiry';

const claim = cases[7];
export const baggageReports: Record<string, string> = {
  see7: '兩張一樣大的名牌，空白那張背面朝外。藍皮箱底下露出一角薄紙。',
  traceA7: claim.clues[0][1],
  traceB7: claim.clues[1][1],
  traceC7: claim.clues[2][1],
  deduce7: claim.explain,
  first7: '西庫的分線架轉回原位，行李沿著滾筒往車尾去了。',
  middle7: '冷藏滑槽扣住了東庫的卡榫。現在可以直接跨過分揀帶。',
  last7: '引路燈在車尾排成兩行。光照過去，空白的名牌上浮出一道道筆痕。',
};

// The sorter is below platform level. Both ends have a permanent route around it.
export function baggageWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 11 || a + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return a > 5;
  if (z === -9) return x < -4 || x > 5;
  if (Math.abs(z) === 8) return a > 8;
  if (a <= 1 && z <= 1) return z !== -3 || !flags.includes('middle7');
  if (z === -7) return a > 8;
  if (z < -3) return x < -11 || x > 11;
  if (z >= 6) return a > 10;
  return x < -10 || x > (z <= -2 ? 11 : 10);
}
export const baggagePath = (x: number, z: number) =>
  (x === 0 && (z >= 5 || z <= -8)) ||
  (z === 6 && Math.abs(x) <= 9) ||
  (x === -6 && z >= -3 && z <= 6) ||
  (x === 4 && z >= -3 && z <= 6) ||
  (z === -3 && x >= -9 && x <= 10) ||
  (x === -3 && z >= -8 && z <= -3) ||
  (x === 3 && z >= -8 && z <= -3) ||
  (z === -8 && x >= -3 && x <= 7);

const iron = 0x353444,
  dark = 0x201e30,
  brass = 0xe3a249,
  wood = 0x7e4035,
  label = 0xffe7b7,
  teal = 0x287c7c,
  wine = 0x9d394b,
  blue = 0x297bdb,
  gold = 0xffbc4b,
  green = 0x5bffe9,
  sides = [-1, 1];

export function baggageFloor(b: Box, x: number, z: number, flags: string[]) {
  if (baggageWater(x, z, flags)) return;
  const path = baggagePath(x, z),
    deck = z >= 5 || z <= -8 || (z === -3 && Math.abs(x) <= 1);
  if (deck) {
    for (let i = -1; i <= 1; i++) b(x + i / 3, -0.09, z, 0.318, 0.18, 1, path ? 0xf5bd78 : 0xa8694a, 3);
    for (const s of sides) b(x, 0.014, z + s * 0.38, 0.061, 0.026, 0.062, brass);
  } else {
    b(x, -0.34, z, 0.995, 0.69, 0.995, path ? 0xf7d397 : x < 0 ? 0x746d86 : 0x6b918f, path ? 0 : 4);
  }
  if (Math.abs(x) === 2 && z <= 1 && z >= -7) b(x - Math.sign(x) * 0.41, 0.031, z, 0.095, 0.06, 0.74, brass);
}

function trunk(b: Box, x: number, y: number, z: number, color: number, p?: Group) {
  b(x, y + 0.32, z, 1.13, 0.64, 0.73, color, -1, p);
  b(x, y + 0.43, z, 1.14, 0.045, 0.75, dark, -1, p);
  b(x, y + 0.68, z, 0.34, 0.083, 0.14, wood, -1, p);
  for (const s of sides) {
    b(x + s * 0.35, y + 0.32, z, 0.085, 0.66, 0.76, brass, -1, p);
    b(x + s * 0.35, y + 0.41, z + 0.39, 0.137, 0.15, 0.046, label, -1, p);
  }
}

// Keep the tall cases in an occluder group so players can walk behind the pile.
export function baggagePile(b: Box, p: Group) {
  const colors = [wine, teal, wood, 0x975c94, 0xc26a35, 0x40578f];
  for (let row = 0; row < 3; row++)
    for (let level = 0; level < [5, 8, 3][row]; level++) {
      const count = 4 - Math.floor(level / 2);
      for (let j = 0; j < count; j++) {
        const x = (j - (count - 1) / 2) * 1.18 + (level % 2 ? 0.103 : -0.08);
        trunk(
          b,
          x,
          level * 0.68,
          2.14 + row * 0.86,
          colors[(row * 3 + level * 2 + j) % colors.length],
          level < 2 ? undefined : p,
        );
      }
    }
  for (const s of sides) b(s * 0.67, 1.06, 4.43, 0.13, 0.14, 2.44, brass, 3, undefined, 1.02);
}

function bell(b: Box, x: number, y: number, z: number) {
  b(x, y, z, 0.21, 0.27, 0.2, brass);
  b(x, y - 0.14, z, 0.32, 0.078, 0.28, gold);
  b(x, y - 0.22, z, 0.084, 0.09, 0.08, dark);
}

function bellCase(b: Box, x: number, y: number, z: number) {
  trunk(b, x, y, z, wine);
  b(x, y + 0.63, z + 0.42, 0.64, 0.051, 0.066, wood);
  for (const s of sides) bell(b, x + s * 0.19, y + 0.5, z + 0.48);
}

export function baggageDetails(b: Box, light: Light, flags: string[], belt: Group) {
  const bridge = flags.includes('middle7'),
    lit = flags.includes('last7');
  b(0, -1.29, 0, 68, 0.25, 68, 0x554e62, 7);
  b(0, -0.36, -12.9, 37, 0.61, 2.86, iron, 4);
  // At the south end, wagons feed a transverse unloading line.
  b(0, -0.74, 11.58, 31, 0.36, 2.6, iron, 7);
  for (const s of sides) {
    b(0, -0.41, 11.56 + s * 0.72, 31, 0.14, 0.11, 0xbdad9a);
    b(s * 1.57, -0.17, 10.35, 0.16, 0.31, 2.38, wood);
    for (let i = 0; i < 4; i++) {
      const x = s * (3.52 + i * 2.97);
      b(x, -0.14, 11.58, 2.82, 0.29, 1.86, teal);
      for (const k of sides) {
        b(x + k * 0.78, -0.43, 12.38, 0.46, 0.44, 0.28, dark);
        b(x + k * 1.31, 0.27, 11.58, 0.14, 0.66, 1.77, brass);
      }
      if (i !== 1) trunk(b, x, 0.026, 11.58, i === 0 ? wood : wine);
    }
    for (let i = 0; i < 6; i++) {
      const x = s * (2.11 + i * 1.08),
        z = i < 4 ? 9.43 : 8.43;
      b(x, 0.18, z, 0.1, 0.52, 0.11, iron);
      b(x, 0.39, z, 1.11, 0.095, 0.14, brass);
    }
    b(s * 7, -0.53, -10.58, 10.93, 0.61, 1.69, iron, 4);
    for (let i = 0; i < 4; i++) {
      const x = s * (2.62 + i * 2.74);
      b(x, -0.073, -10.59, 2.49, 0.29, 1.43, wood, 3);
      for (const k of sides) b(x + k * 0.77, 0.11, -10.59, 0.08, 0.09, 1.44, brass);
    }
  }
  // Loading bays on either side of the island platform.
  for (const s of sides) {
    for (const v of sides) b(s * 12.86 + v * 0.81, -0.86, 1, 0.11, 0.18, 30, 0xb9aca1);
    for (let j = -9; j <= 10; j++) b(s * 12.86, -1, j, 2.36, 0.14, 0.23, wood, 3);
    for (const z of [-7, 0, 7]) {
      b(s * 12.86, -0.19, z, 2.36, 0.49, 5.81, iron);
      b(s * 12.86, 0.38, z, 2.31, 0.77, 5.54, s < 0 ? wine : teal);
      for (const v of sides) {
        b(s * 12.86, 0.88, z + v * 1.94, 2.37, 0.19, 0.17, brass);
        b(s * 12.86, 0.77, z + v * 2.64, 2.44, 1.51, 0.12, wood, 3);
      }
      for (let k = -1; k <= 1; k++) trunk(b, s * 12.86, 0.79, z + k * 1.21, k === 0 ? wood : teal);
    }
    for (const z of [10, -10]) {
      b(s * 1.36, 0.77, z, 0.16, 1.69, 0.17, iron);
      b(s * 1.36, 1.73, z, 0.3, 0.44, 0.33, gold, -2);
      b(s * 1.36, 2.01, z, 0.49, 0.12, 0.48, brass);
      light(s * 1.36, 1.73, z, 2.15, gold);
    }
    for (const x of [-1.65, 1.65]) {
      b(x, 0.36, -3 + s * 0.61, 0.12, 1.12, 0.14, iron);
      b(x, 0.96, -3 + s * 0.61, 0.18, 0.22, 0.19, bridge ? green : gold, -2);
    }
    if (bridge) b(0, 0.71, -3 + s * 0.61, 3.43, 0.072, 0.082, brass);
    else
      for (let i = 0; i < 3; i++) b(s * (1.46 - i * 0.13), 0.19 + 0.34 * i, -3, 0.18, 0.34, 0.93, 0x87d1e9);
  }
  b(0, -0.99, -3, 3, 0.19, 9, dark);
  for (let i = 0; i < 29; i++) b(0, -0.89, 1.34 - i * 0.31, 2.91, 0.17, 0.21, i % 2 ? 0x776375 : iron);
  for (let i = 0; i < 3; i++) trunk(b, 0, -0.8, -6 + i * 3, teal, belt);
  for (let i = 0; i < 11; i++)
    b(-8.28 + i * 0.47, 0.031, -3, 0.44, 0.055, 0.084, flags.includes('first7') ? green : brass);
  // Two lines of lamps mark the old child-height stamping bench at the rear.
  for (let i = 0; i <= 7; i++)
    for (const s of sides)
      b(2.94 - i * 0.55, 0.029, -8 + s * 0.38, 0.16, 0.055, 0.095, lit ? gold : iron, lit ? -2 : -1);
  if (lit) light(-1, 0.82, -9, 2.3, gold);
  if (flags.includes('bellsHome')) bellCase(b, 6.91, 0.67, 1.12);
  // The lock sprung open on the wrong side of the crate.
  b(-6, 0.12, 0.12, 1.19, 0.23, 0.78, wood, 3);
  b(-6, 0.52, -0.24, 1.2, 0.78, 0.08, wine, -1, undefined, -0.33);
  b(-6, 0.27, 0.12, 1.07, 0.08, 0.63, flags.includes('raid7') ? dark : 0x5b9caa);
}

export function baggageProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  sliding?: Group,
) {
  const done = flags.includes(id),
    c = done ? green : gold;
  if (id === 'inspect-room-reach7-10--5') {
    b(x, 0.29, z, 1.37, 0.58, 0.95, wood, 3);
    b(x, 0.62, z, 1.51, 0.09, 1, brass);
    if (!flags.includes('bellsHome')) {
      bellCase(b, x, 0.67, z);
      return 1.42;
    }
    b(x, 0.69, z, 0.84, 0.041, 0.59, label);
    b(x + 0.23, 0.72, z + 0.12, 0.15, 0.023, 0.15, wine);
    return 0.75;
  }
  if (id === 'see7') {
    const low = flags.includes('deduce7');
    trunk(b, x, 0.06, z, blue, sliding);
    for (const s of sides) {
      b(x + s * 0.21, 0.38, z + 0.412, 0.22, 0.36, 0.055, label, -1, sliding, 0, s * 0.16);
      b(x + s * 0.21, 0.48, z + 0.447, 0.049, 0.049, 0.024, dark, -1, sliding);
    }
    b(x - 0.21, 0.32, z + 0.45, 0.14, 0.042, 0.03, wood, -1, sliding);
    if (!low) b(x, 0.041, z + 0.3, 0.77, 0.046, 0.39, label);
    light(x, 0.76, z + 0.33, 1.48, c);
    return low ? 0.81 : 1.72;
  }
  if (id === 'bellCart') {
    for (const s of sides) {
      b(x + s * 0.56, 0.3, z, 0.18, 0.61, 0.59, iron);
      b(x + s * 0.56, 0.77, z, 0.082, 0.94, 0.09, brass);
      bell(b, x + s * 0.24, 1.11, z + 0.1);
    }
    b(x, 0.53, z, 1.18, 0.14, 0.86, wood, 3);
    b(x, 1.24, z, 1.24, 0.1, 0.11, wood);
    return 1.32;
  }
  if (id === 'childScale') {
    b(x, 1.13, z, 0.43, 2.26, 0.22, wood, 3);
    for (let i = 0; i < 11; i++) b(x, 0.31 + i * 0.17, z + 0.13, i % 2 ? 0.14 : 0.33, 0.045, 0.041, label);
    for (const s of sides) b(x + s * 0.136, 0.025, z + 0.31, 0.13, 0.043, 0.22, dark);
    return 2.29;
  }
  if (!baggageReports[id] && id !== 'tell7') return;
  b(x, 0.39, z, 1.23, 0.78, 0.75, iron, 4);
  b(x, 0.84, z, 1.38, 0.14, 0.86, brass);
  if (id === 'traceA7') {
    b(x - 0.78, 0.44, z, 0.62, 0.14, 0.67, brass);
    b(x - 0.78, 0.22, z, 0.19, 0.44, 0.22, iron);
    b(x, 1.37, z, 0.88, 0.91, 0.15, label);
    for (let i = -1; i <= 1; i++) {
      b(x + 0.14, 1.4 + i * 0.24, z + 0.1, 0.42, 0.057, 0.04, wood);
      for (let k = 0; k <= i; k++) b(x - 0.29 + k * 0.12, 1.4 + i * 0.24, z + 0.1, 0.077, 0.078, 0.04, dark);
    }
    b(x, 1.88, z, 0.68, 0.11, 0.27, iron);
  } else if (id === 'traceB7' || id === 'deduce7') {
    for (const s of sides) {
      b(x + s * 0.29, 1.18, z, 0.48, 0.61, 0.085, label);
      for (const angle of [0, Math.PI / 4])
        b(x + s * 0.29, 1.27, z + 0.05, 0.112, 0.112, 0.03, dark, -1, undefined, 0, angle);
      b(x + s * 0.29, 1.067, z + 0.05, 0.14, 0.14, 0.03, s < 0 ? 0xd5ad86 : dark);
    }
    if (id === 'traceB7') {
      b(x - 0.58, 1.22, z, 0.13, 0.67, 0.15, iron);
      b(x - 0.21, 1.57, z, 0.91, 0.096, 0.16, iron, -1, undefined, 0, -0.18);
    } else
      for (let i = -1; i <= 1; i++)
        b(
          x + i * 0.33,
          0.64,
          z + 0.39,
          0.16,
          0.16,
          0.055,
          flags.includes(['traceA7', 'traceB7', 'traceC7'][i + 1]) ? green : wood,
          -2,
        );
  } else if (id === 'traceC7' || id === 'tell7') {
    b(x, 1.39, z, 1.12, 1, 0.16, wood, 3);
    b(x, 1.39, z + 0.1, 0.96, 0.81, 0.06, label);
    for (let i = -3; i <= 3; i++)
      b(x, 1.38 + i * 0.097, z + 0.14, 0.71 - (i % 2) * 0.14, 0.043, 0.04, id === 'tell7' ? wine : iron);
    b(x + 0.37, 1.1, z + 0.167, 0.145, 0.15, 0.051, wine);
  } else if (id === 'middle7') {
    b(x, 1.14, z, 1.14, 0.47, 0.57, teal);
    b(x + (done ? 0.32 : -0.32), 1.57, z, 0.44, 0.45, 0.41, 0x97ecff);
    b(x, 1.27, z + 0.29, 0.91, 0.066, 0.064, c, -2);
  } else {
    b(x, 1.48, z, 1.13, 1.16, 0.16, dark);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const on = done || i === j || (id === 'last7' && i === -j);
        b(
          x + i * 0.34,
          1.48 + j * 0.34,
          z + 0.12,
          0.21,
          0.22,
          0.09,
          on ? c : iron,
          on ? -2 : -1,
          undefined,
          0,
          id === 'first7' ? 0.785 : 0,
        );
      }
  }
  light(x, 1.32, z + 0.27, 1.39, c);
  return id === 'traceB7' || id === 'deduce7' ? 1.69 : 2.05;
}
