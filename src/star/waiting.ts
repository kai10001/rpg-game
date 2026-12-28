import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { cases } from './inquiry';

const seating = cases[10];
export const waitingReports: Record<string, string> = {
  see10: '擦鞋箱的底襯是半張兒童票。鞋油用光了，盒底映著窗上的月亮。',
  traceA10: seating.clues[0][1],
  traceB10: seating.clues[1][1],
  traceC10: seating.clues[2][1],
  deduce10: seating.explain,
  first10: '寄衣牌和衣鉤一一對上了。最後一枚銅牌背面寫著「擦鞋的外套，天亮再收」。',
  middle10: '冰塊滑出卡槽。送炭橋已經放平，可以從中間直通值夜間。',
  last10: '叫醒鈴只響了一下。第三張椅子底下，有兩隻小鞋跟著跺了一下。',
};

const chute = (z: number) => z === -2 || z === -3;
export function waitingGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 11) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (chute(z)) return a !== 8 && !(x === 0 && flags.includes('middle10'));
  return false;
}
export const waitingPath = (x: number, z: number) =>
  (x === 0 && (z >= 5 || z <= 1)) ||
  (z === 6 && Math.abs(x) <= 10) ||
  (Math.abs(x) === 6 && z <= 6 && z >= -1) ||
  (z === -1 && Math.abs(x) <= 8) ||
  (Math.abs(x) === 8 && z <= -1 && z >= -8) ||
  (z === -5 && Math.abs(x) <= 8) ||
  (z === -8 && Math.abs(x) <= 9);

const iron = 0x302d41,
  ink = 0x191d34,
  wood = 0x693634,
  oak = 0xbc744b,
  honey = 0xfac679,
  brass = 0xcb843a,
  cream = 0xffedcd,
  red = 0xa73746,
  blue = 0x304782,
  teal = 0x287979,
  moon = 0x9ddaff,
  glow = 0xffb348,
  done = 0x6cfcd7,
  sides = [-1, 1];

export function waitingFloor(b: Box, x: number, z: number, flags: string[]) {
  if (waitingGap(x, z, flags)) return;
  if (chute(z)) {
    for (let i = -1; i <= 1; i++) b(x + i / 3, -0.08, z, 0.31, 0.16, 1, x === 0 ? teal : oak, 3);
    for (const s of sides) b(x + s * 0.43, 0.03, z, 0.067, 0.06, 1, brass);
    return;
  }
  const carpet = z >= 4 && z <= 7 && Math.abs(x) <= 5,
    path = waitingPath(x, z);
  const color = carpet
    ? path
      ? 0xbd5255
      : 0x913346
    : path
      ? 0xe3b07b
      : z >= 2
        ? 0x925744
        : z >= -1
          ? 0x856e78
          : 0x545270;
  b(x, -0.29, z, 0.999, 0.58, 0.999, color, carpet ? -1 : z >= 2 ? 3 : 0);
  if (carpet) {
    if (z === 4 || z === 7) b(x, 0.014, z + (z === 4 ? -0.4 : 0.4), 1, 0.028, 0.068, honey);
    if (Math.abs(x) === 5) b(x + Math.sign(x) * 0.4, 0.014, z, 0.08, 0.027, 1, honey);
    if (z === 7) b(x, 0.017, z + 0.16, 0.18, 0.031, 0.095, brass);
  }
  if (z === -1 || z === -4) b(x, 0.018, z + (z === -1 ? -0.4 : 0.4), 0.78, 0.035, 0.11, brass);
}

function shoes(b: Box, x: number, y: number, z: number, c: number, size = 1) {
  for (const s of sides) {
    const a = x + s * 0.22 * size;
    b(a, y + 0.09 * size, z, 0.33 * size, 0.18 * size, 0.59 * size, c);
    b(a, y + 0.235 * size, z - 0.105 * size, 0.32 * size, 0.14 * size, 0.35 * size, c);
    b(a, y + 0.31 * size, z - 0.1 * size, 0.21 * size, 0.035 * size, 0.22 * size, ink);
    b(a, y + 0.196 * size, z + 0.104 * size, 0.23 * size, 0.04 * size, 0.065 * size, cream);
    if (c === red) {
      b(
        a - s * 0.117 * size,
        y + 0.208 * size,
        z + 0.21 * size,
        0.085 * size,
        0.046 * size,
        0.16 * size,
        honey,
      );
      b(
        a - s * 0.081 * size,
        y + 0.213 * size,
        z + 0.213 * size,
        0.16 * size,
        0.046 * size,
        0.059 * size,
        honey,
      );
    }
  }
}

function brush(b: Box, x: number, y: number, z: number, p?: Group) {
  b(x, y + 0.13, z, 0.87, 0.145, 0.31, red, -1, p);
  b(x, y + 0.24, z, 0.49, 0.11, 0.22, oak, -1, p);
  for (let j = -3; j <= 3; j++)
    b(x + j * 0.118, y + 0.037, z, 0.095, 0.073, 0.29, j === -1 ? honey : cream, -1, p);
}

// The high arms and the gap east of seat II are physical clues in the seating puzzle.
export function waitingSeats(b: Box, p: Group, x: number, z: number, flags: string[]) {
  if (z === -9) {
    for (const s of sides) b(x + s * 1.36, 1, z, 0.11, 2, 0.14, wood, -1, p);
    b(x, 1.91, z, 2.91, 0.09, 0.09, brass, -1, p);
    for (let k = -2; k <= 2; k++) {
      const a = x + k * 0.51,
        c = k % 2 ? cream : flags.includes('stand10') ? teal : 0x86619e;
      b(a, 1.55, z, 0.24, 0.67, 0.12, c, -1, p);
      b(a + 0.08, 1.19, z, 0.39, 0.21, 0.14, c, -1, p);
      b(a, 1.83, z, 0.25, 0.1, 0.14, honey, -1, p);
    }
    return;
  }
  if (z === 2) {
    b(0, 0.54, z, 10.99, 1.08, 0.52, wood, 3);
    b(0, 2.23, z, 10.99, 2.56, 0.35, ink, -1, p);
    b(0, 3.55, z, 11.14, 0.23, 0.64, oak, 3, p);
    for (const a of [-4, 0, 4]) {
      for (let i = -2; i <= 2; i++) {
        const h = 1.66 - 0.13 * i * i;
        b(a + i * 0.46, 1.54 + h / 2, z + 0.194, 0.41, h, 0.064, i % 2 ? 0x496ca0 : 0x648ebc, -1, p);
        b(a + i * 0.46, 1.57 + h, z + 0.232, 0.45, 0.07, 0.09, brass, -1, p);
      }
      b(a, 2.34, z + 0.234, 2.5, 0.064, 0.07, iron, -1, p);
      for (const s of sides) b(a + s * 1.37, 2.1, z + 0.22, 0.19, 2.91, 0.31, oak, 3, p);
    }
    // Clock stopped just short of the first train.
    b(0, 2.76, z + 0.36, 1.21, 1.22, 0.22, brass, -1, p);
    b(0, 2.76, z + 0.49, 1.04, 1.04, 0.07, cream, -2, p);
    b(-0.11, 2.91, z + 0.54, 0.069, 0.43, 0.06, ink, -1, p, 0, 0.62);
    b(0.13, 2.68, z + 0.54, 0.35, 0.07, 0.06, ink, -1, p, 0, -0.57);
    for (const s of sides) {
      b(s * 2, 2.4, z + 0.28, 0.36, 0.84, 0.43, iron, -1, p);
      b(s * 2, 2.41, z + 0.51, 0.24, 0.58, 0.061, glow, -2, p);
    }
    return;
  }
  const index = x / 4 + 1,
    coat = [0x664782, teal, blue][index],
    skin = 0xe9b17f;
  for (const s of sides) {
    b(x + s * 1.28, 0.64, z, 0.18, 1.28, 0.85, wood, 3);
    b(x + s * 1.28, 1.32, z, 0.23, 0.095, 0.97, brass);
    b(x + s * 0.19, 0.46, z + 0.39, 0.28, 0.65, 0.31, iron);
    b(x + s * 0.39, 1.11, z + 0.16, 0.18, 0.49, 0.41, coat, -1, p);
    b(x + s * 0.34, 1.04, z + 0.38, 0.2, 0.1, 0.19, honey, -1, p);
    b(x + s * 0.32, 0.95, z + 0.41, 0.18, 0.16, 0.2, skin, -1, p);
    b(x + s * 0.3, 1.91, z + 0.14, 0.074, 0.28, 0.44, index === 1 ? cream : wood, -1, p);
    b(x + s * 0.315, 1.74, z + 0.2, 0.09, 0.13, 0.15, skin, -1, p);
    b(x + s * 0.13, 1.36, z + 0.31, 0.16, 0.13, 0.07, cream, -1, p, 0, s * 0.46);
    b(x + s * 0.51, 0.22, z + 0.04, 0.12, 0.44, 0.59, wood, 3, p);
  }
  b(x, 0.61, z, 2.52, 0.18, 0.92, oak, 3);
  b(x, 1.03, z - 0.38, 2.57, 0.86, 0.14, wood, 3, p);
  b(x, 0.75, z, 2.42, 0.14, 0.72, 0x8c3742);
  b(x, 1.15, z, 0.71, 0.79, 0.54, coat, -1, p);
  b(x, 1.43, z + 0.27, 0.72, 0.12, 0.12, honey, -1, p);
  b(x, 1.82, z + 0.105, 0.62, 0.58, 0.57, skin, -1, p, 0.17);
  for (const s of sides) b(x + s * 0.143, 1.84, z + 0.404, 0.115, 0.04, 0.05, ink, -1, p);
  b(x, 1.74, z + 0.41, 0.091, 0.115, 0.11, 0xd88b65, -1, p);
  for (let j = 0; j < 3; j++) b(x, 0.95 + j * 0.13, z + 0.291, 0.06, 0.06, 0.04, honey, -1, p);
  b(x, 2.12, z + 0.08, 0.71, 0.22, 0.69, index === 1 ? cream : coat, -1, p);
  b(x, 2.25, z + 0.06, 0.52, 0.09, 0.51, index === 1 ? cream : coat, -1, p);
  if (index === 1) {
    b(x, 1.54, z + 0.4, 0.36, 0.18, 0.11, cream, -1, p);
    for (const s of sides) b(x + s * 0.105, 1.65, z + 0.437, 0.2, 0.069, 0.09, cream, -1, p, 0, -s * 0.26);
    b(x - 0.81, 1.06, z + 0.13, 0.61, 0.56, 0.55, wood, 3, p);
    for (const s of sides) b(x - 0.81 + s * 0.2, 1.06, z + 0.13, 0.062, 0.59, 0.57, brass, -1, p);
    if (flags.includes('deduce10')) brush(b, x + 0.57, 0.89, z + 0.46, p);
  } else {
    b(x, 2.026, z + 0.34, index === 0 ? 0.97 : 0.66, 0.07, 0.24, iron, -1, p);
    b(x, 2.105, z + 0.43, 0.69, 0.073, 0.052, index === 0 ? red : brass, -1, p);
    if (index === 0) {
      b(x + 0.84, 1.04, z, 0.58, 0.51, 0.48, oak, 3, p);
      b(x + 0.84, 1.36, z, 0.37, 0.16, 0.09, wood, -1, p);
      b(x + 0.84, 1.09, z + 0.25, 0.14, 0.14, 0.045, honey, -1, p);
    } else {
      b(x - 0.81, 0.89, z + 0.06, 0.55, 0.07, 0.46, cream, -1, p);
      b(x - 0.77, 0.944, z + 0.09, 0.14, 0.031, 0.16, red, -1, p);
    }
    b(x, 2.16, z + 0.438, 0.17, 0.12, 0.042, honey, -1, p);
  }
  shoes(b, x, 0.046, z + 0.61, index === 1 && flags.includes('deduce10') ? oak : ink, 0.87);
  b(x - 0.83, 0.32, z + 0.43, 0.62, 0.43, 0.071, brass);
  for (let i = 0; i <= index; i++)
    b(x - 0.83 + (i - index * 0.5) * 0.134, 0.32, z + 0.48, 0.058, 0.29, 0.044, ink);
  if (index === 2) {
    b(x, 0.09, z + 0.88, 2.48, 0.095, 0.17, flags.includes('tell10') ? honey : wood);
    for (let i = -6; i <= 6; i++) b(x + i * 0.18, 0.15, z + 0.88, 0.032, 0.035, i % 3 ? 0.08 : 0.16, cream);
  }
}

export function waitingHall(b: Box, light: Light, flags: string[]) {
  b(0, -1.31, 0, 60, 0.28, 60, 0x25233a);
  for (let i = -15; i <= 15; i++) b(i * 0.82, -0.94, -2.5, 0.18, 0.18, 2, wood, 3);
  for (const s of sides) {
    b(0, -0.78, -2.5 + s * 0.54, 25, 0.14, 0.11, 0xb2b3c4);
    b(s * 11.76, 1.76, 0, 0.47, 3.55, 19.5, wood, 3);
    b(s * 11.76, 3.58, 0, 0.65, 0.23, 19.65, brass);
    for (let j = -2; j <= 2; j++) {
      const z = j * 3.82;
      b(s * 11.46, 2.01, z, 0.19, 2.31, 3.09, iron);
      for (const k of [-1, 0, 1]) b(s * 11.32, 2.05, z + k * 0.91, 0.13, 1.87, 0.81, 0x5d7faa);
      b(s * 11.18, 2.14, z, 0.19, 0.09, 2.98, wood);
      b(s * 11.24, 0.88, z, 0.47, 0.14, 3.1, oak);
    }
    b(s * 6.5, 1.88, -9.78, 10.07, 3.8, 0.54, 0x764044, 4);
    b(s * 6.5, 3.87, -9.78, 10.24, 0.25, 0.69, iron);
    for (let j = 0; j < 3; j++) {
      const a = s * (3.25 + j * 3.26);
      b(a, 2.4, -9.46, 2.62, 2.22, 0.21, iron);
      for (const k of [-1, 0, 1]) b(a + k * 0.77, 2.41, -9.32, 0.68, 1.89, 0.1, 0x547aac);
      b(a, 2.65, -9.22, 2.53, 0.093, 0.13, wood);
      b(a, 1.29, -9.25, 2.78, 0.135, 0.34, brass);
    }
    b(s * 1.46, 1.83, -10.54, 0.23, 3.66, 2.25, wood, 3);
    b(s * 1.27, 1.97, -10.07, 0.19, 0.81, 0.22, glow, -2);
    b(s * 6.49, 0.41, 9.61, 10, 0.9, 0.31, wood, 3);
    b(s * 6.49, 0.93, 9.61, 10.16, 0.16, 0.42, brass);
    // The benches face the south platform.
    b(s * 6.71, 0.19, 11.16, 10.21, 1.99, 2.26, s < 0 ? teal : 0x7c3346);
    b(s * 6.71, 1.26, 11.16, 10.39, 0.27, 2.4, iron);
    for (let j = 0; j < 7; j++) {
      const a = s * (2.56 + j * 1.36);
      for (const face of sides) {
        b(a, 0.55, 11.16 + face * 1.14, 1.03, 0.93, 0.064, iron);
        b(
          a,
          0.55,
          11.16 + face * 1.18,
          0.88,
          0.76,
          0.052,
          j === 2 || j === 5 ? 0x58749b : 0xffbf65,
          j === 2 || j === 5 ? -1 : -2,
        );
        b(a, 0.55, 11.16 + face * 1.22, 0.048, 0.78, 0.04, wood);
      }
      b(a, -0.14, 12.31, 1.36, 0.084, 0.061, brass);
      if (j % 3 === 0) b(a, -0.84, 12, 0.83, 0.59, 0.59, ink);
      b(a, 1.45, 11.28, 0.83, 0.12, 1.08, 0x48475b);
    }
    light(s * 2, 2.34, 2.6, 2.7, glow);
    light(s * 8, 0.51, -2.43, 2.15, moon);
  }
  b(0, 3.73, -10.02, 3.07, 0.35, 0.58, brass);
  b(0, 0.01, -11.76, 3.1, 0.18, 0.48, oak);
  light(-10, 0.93, 3.27, 3.4, 0xff893c);
  light(0, 0.44, 5.68, 2.8, moon);
  if (!flags.includes('raid10'))
    for (let j = 0; j < 10; j++) b(-6.2 + j * 0.27, 0.046, -6.36 + (j % 3) * 0.26, 0.22, 0.092, 0.26, ink);
  if (flags.includes('shoesHome')) shoes(b, 6.49, 0.025, 7.33, red, 0.65);
  if (flags.includes('tell10')) {
    for (let j = 0; j < 5; j++) {
      const x = 3.08 + j * 0.45;
      for (const s of sides) {
        const a = x + s * 0.092,
          size = 0.62 + j * 0.14;
        b(a, 0.045, 4.34 - 0.091 * size, 0.14 * size, 0.052, 0.23 * size, honey);
        b(a, 0.045, 4.34 + 0.125 * size, 0.115 * size, 0.052, 0.11 * size, honey);
      }
    }
  }
}

export function waitingProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  moving?: Group,
) {
  const lit = flags.includes(id),
    c = lit ? done : glow;
  if (id === 'traceB10') {
    if (flags.includes('see10') && !flags.includes('deduce10')) brush(b, x, 0.053, z, moving);
    for (let i = -1; i <= 1; i++) b(x + i * 0.16, 0.032, z + 0.27 + i * 0.063, 0.095, 0.062, 0.07, red);
    if (!flags.includes('deduce10')) light(x, 0.21, z, 1.42, moon);
    return 0.38;
  }
  if (id === 'see10') {
    b(x, 0.21, z, 1.1, 0.42, 0.61, wood, 3);
    b(x, 0.46, z, 1.14, 0.1, 0.69, brass);
    shoes(b, x, 0.52, z, ink);
    for (const s of sides) b(x + s * 0.49, 0.61, z, 0.14, 0.28, 0.32, oak);
    if (!flags.includes('see10')) brush(b, x, 0.81, z + 0.14, moving);
    return flags.includes('see10') ? 0.9 : 1.13;
  }
  if (id === 'warmShoes') {
    b(x, 0.135, z, 1.28, 0.27, 0.83, wood, 3);
    if (!flags.includes('warmPair')) shoes(b, x, 0.28, z, red);
    else for (const s of sides) b(x + s * 0.2, 0.36, z, 0.34, 0.17, 0.34, cream);
    return 0.63;
  }
  if (id === 'tell10') {
    light(x, 0.32, z, 2.17, honey);
    for (const s of sides) b(x + s * 0.24, 0.05, z + 0.29, 0.22, 0.07, 0.36, honey);
    return 0.32;
  }
  if (id === 'traceC10') {
    b(x, 0.34, z, 0.81, 0.68, 0.75, oak, 3);
    for (const y of [0.13, 0.55]) b(x, y, z, 0.85, 0.083, 0.79, iron);
    b(x, 0.69, z, 0.68, 0.035, 0.64, moon);
    b(x + 0.14, 0.74, z + 0.27, 0.41, 0.06, 0.39, cream);
    b(x + 0.14, 0.45, z + 0.42, 0.41, 0.57, 0.06, cream);
    b(x + 0.14, 0.27, z + 0.46, 0.42, 0.069, 0.039, red);
    return 0.81;
  }
  if (!['traceA10', 'deduce10', 'first10', 'middle10', 'last10', 'wakeList'].includes(id)) return;
  const board = id === 'traceA10' || id === 'wakeList';
  b(x, 0.37, z, 1.2, 0.74, 0.72, wood, 3);
  b(x, 0.78, z, 1.29, 0.12, 0.83, brass);
  if (board) {
    b(x, 1.4, z, 1.25, 1.24, 0.14, teal);
    for (let j = -1; j <= 1; j++) {
      b(x + j * 0.37, 1.37, z + 0.098, 0.29, 0.82, 0.053, cream);
      for (let k = -1; k <= 1; k++)
        b(x + j * 0.37, 1.39 + k * 0.21, z + 0.13, 0.18, 0.051, 0.02, k === 1 ? red : ink);
    }
  } else if (id === 'middle10') {
    for (const s of sides) b(x, 0.98, z + s * 0.32, 1.18, 0.19, 0.08, iron);
    b(x + (lit ? 0.37 : -0.37), 1.04, z, 0.4, 0.4, 0.44, moon, -2);
  } else if (id === 'last10') {
    b(x, 0.89, z, 0.87, 0.1, 0.61, cream);
    b(x + 0.34, 1.37, z, 0.081, 1.12, 0.13, iron);
    b(x + 0.11, 1.88, z, 0.57, 0.12, 0.15, iron);
    b(x - 0.12, 1.53, z, 0.41, 0.48, 0.39, brass);
    b(x - 0.12, 1.27, z, 0.51, 0.12, 0.49, honey);
  } else {
    for (let j = -1; j <= 1; j++) {
      const marked = id === 'deduce10' ? flags.includes(['traceA10', 'traceB10', 'traceC10'][j + 1]) : lit;
      b(x + j * 0.38, 0.91, z, 0.31, 0.13, 0.57, marked ? teal : cream);
      for (let k = 0; k < j + 2; k++)
        b(x + j * 0.38 + (k - (j + 1) / 2) * 0.084, 0.99, z, 0.041, 0.05, 0.23, marked ? honey : iron);
    }
  }
  if (id !== 'wakeList') {
    b(x, 0.62, z + 0.39, 0.69, 0.07, 0.06, c, -2);
    light(x, 0.64, z + 0.47, 1.31, c);
  }
  return board || id === 'last10' ? 2.05 : id === 'middle10' ? 1.28 : 1.05;
}
