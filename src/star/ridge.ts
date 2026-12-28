import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { carPaint } from './station';
import { devices } from './devices';

const sides = [-1, 1];
const snow = 0xe2f3fc,
  shale = 0x485b79,
  wood = 0x874934,
  pine = 0x254857,
  brass = 0xe9a34d,
  red = 0xc1313e,
  amber = 0xffce79;
const lake = (x: number, z: number) => Math.abs(z) <= 3 && Math.abs(x) <= 5 && Math.abs(x) + Math.abs(z) <= 6;
const crossing = (x: number) => x === 0 || x === 1;
export const ridgeWater = (x: number, z: number, flags: string[]) =>
  lake(x, z) && !(crossing(x) && flags.includes('lakeWinch'));
export function ridgePath(x: number, z: number) {
  if (
    (z >= 10 && Math.abs(x) <= 6) ||
    (z === -6 && x <= -3 && x >= -7) ||
    (z === 4 && x >= -5 && x <= 2) ||
    (lake(x, z) && crossing(x))
  )
    return 2;
  if (
    (z === 9 && x >= -6 && x <= 8) ||
    Math.abs(x) <= 1 ||
    (z === 4 && Math.abs(x) <= 7) ||
    (z === -4 && Math.abs(x) <= 9) ||
    (Math.abs(x) === 6 && Math.abs(z) <= 3) ||
    (z === -7 && x >= -4 && x <= 9) ||
    (x === 9 && z >= -6 && z <= 1) ||
    (x === -4 && z >= 4 && z <= 9) ||
    (x <= -6 && x >= -10 && z === 2) ||
    (x === 6 && z === 8)
  )
    return 1;
  return 0;
}

export function ridgeFloor(
  b: Box,
  x: number,
  y: number,
  z: number,
  stair: boolean,
  flags: string[],
  rng: () => number,
) {
  if (z > 11) return;
  if (lake(x, z)) {
    b(x, -0.25, z, 1, 0.31, 1, Math.abs(x) + Math.abs(z) > 4 ? 0x79bbd2 : 0x347496);
    for (let i = 0; i < 2; i++)
      b(
        x + rng() * 0.48 - 0.24,
        -0.082,
        z + rng() * 0.76 - 0.38,
        0.13 + rng() * 0.43,
        0.02,
        0.04,
        i ? 0x93e6f7 : 0x5495aa,
      );
    if (ridgeWater(x, z, flags)) return;
  } else if (stair) {
    for (let j = -1; j <= 1; j++) {
      b(x, y - 1 - j * 0.2, z + j / 3, 1, 2, 0.335, 0xb4957c, 4);
      b(x, y + 0.01 - j * 0.2, z + j / 3 - 0.08, 1, 0.042, 0.15, snow);
    }
    return;
  } else if (z === -6 && y < 1.8) return;
  else if (z === -5) {
    b(x, -0.21, -5.5, 1, 3.65, 2, shale, 4);
    b(x, 1.64, -5.5, 1, 0.11, 2, 0x8499b3);
    b(x, 1.72, -5.5, 1, 0.1, 2, snow);
    return;
  }
  const path = ridgePath(x, z);
  if (!lake(x, z)) {
    b(x, y - 1.13, z, 1, 2, 1, shale, 4);
    b(x, y - 0.071, z, 1, 0.14, 1, path === 1 ? 0xabb3bd : snow);
  }
  if (path === 2) {
    for (let j = -1; j <= 1; j++)
      b(x, y - 0.023, z + j / 3, 0.99, 0.112, 0.306, (z + j) % 3 ? 0xb17553 : 0xd2986a);
    for (const s of sides) b(x + s * 0.41, y + 0.039, z, 0.059, 0.025, 0.064, brass);
  } else if (path) {
    b(x + 0.1, y + 0.008, z + 0.05, 0.64 + rng() * 0.15, 0.022, 0.71, 0xbfc8d1);
    if ((x + z) % 3 === 0)
      for (const s of sides) b(x + s * 0.16, y + 0.025, z + s * 0.22, 0.14, 0.02, 0.23, 0x778899);
  } else if (rng() > 0.46) b(x, y + 0.011, z, 0.92, 0.04 + rng() * 0.08, 0.85, 0xeaf8ff);
}

export function snowPine(b: Box, tree: Group | undefined, x: number, y: number, z: number, h: number) {
  b(x, y + h * 0.24, z, 0.31, h * 0.48, 0.34, wood, -1, tree);
  for (let j = 0; j < 7; j++) {
    const w = h * (0.47 - j * 0.061),
      level = y + h * (0.3 + j * 0.108);
    b(x, level, z, w, 0.15 * h, w, pine, -1, tree);
    b(x, level + h * 0.075, z, w * 0.88, 0.062 * h, w * 0.88, snow, -1, tree);
  }
}

export function ridgeDetails(b: Box, light: Light, rotor: Group, flags: string[]) {
  const deployed = flags.includes('lakeWinch'),
    lit = flags.includes('windNote');
  // A service rail and the same brass threshold as the passenger car.
  b(0, -0.79, 17, 58, 0.96, 11, 0x7c94b0, 4);
  b(0, -0.32, 18, 58, 0.13, 7, snow);
  for (let i = -12; i <= 12; i++) {
    if (i === 0 || i === 1 || i === -3) continue;
    snowPine(
      b,
      undefined,
      i * 1.64 + 0.57 * Math.sin(i * 3.26),
      -0.44,
      18 + Math.cos(i * 1.61) * 1.28,
      2.7 + Math.sin(i * 1.3),
    );
  }
  b(0, 0.14, 13.3, 1.73, 0.35, 1.9, pine);
  b(0, 0.52, 14.16, 1.72, 0.64, 0.14, wood);
  b(0, 0.87, 14.17, 1.77, 0.09, 0.18, brass);
  for (const s of sides) b(0.78 * s, 0.71, 13.69, 0.1, 1.32, 1.08, wood);
  // Cut away the carriage roof by the steps so the returning party is visible.
  for (const [x, w, color] of [
    [-2.4, 3.17, carPaint[0]],
    [2.4, 3.17, carPaint[0]],
    [7, 5.78, carPaint[1]],
    [13, 5.78, carPaint[2]],
    [-7, 5.78, pine],
  ]) {
    b(x, 0.33, 13.65, w, 0.78, 1.56, color);
    b(x, 0.76, 13.65, w, 0.13, 1.66, brass);
    b(x, 0.25, 14.46, w, 0.052, 0.053, brass);
    for (let j = -1; j <= 1; j++) {
      const u = x + j * (w / 3);
      b(u, 1.15, 14.15, w * 0.29, 0.75, 0.16, wood);
      b(u, 1.15, 14.26, w * 0.24, 0.57, 0.09, amber, -2);
      b(u, 1.16, 14.32, 0.052, 0.62, 0.052, pine);
      b(u, 1.31, 14.32, w * 0.24, 0.039, 0.052, pine);
      b(u, 0.43, 14.46, 0.16, 0.15, 0.06, brass);
    }
    b(x, 1.61, 14.18, w, 0.17, 0.47, pine);
    b(x, 1.72, 14.18, w - 0.18, 0.09, 0.43, snow);
  }
  for (const s of sides) {
    b(0, -0.04, 12.99 + s * 0.49, 39, 0.15, 0.1, shale);
    b(s * 3.51, 0.05, 11.34, 5.05, 0.076, 0.09, brass);
    b(s * 1.14, 0.63, 11.52, 0.19, 1.28, 0.19, wood);
    b(s * 1.14, 1.31, 11.52, 0.32, 0.15, 0.32, snow);
  }
  for (let j = -21; j <= 21; j++) b(j * 0.74, -0.13, 13, 0.23, 0.11, 2.14, wood);
  for (let i = 0; i < 3; i++) b(0, -0.06 - i * 0.046, 11.62 + i * 0.29, 2.05, 0.18, 0.32, wood);
  // Blue ice, pressure cracks and the two guide cables of the rescue crossing.
  for (let i = 0; i < 5; i++) {
    const x = [-4, -2, 3, 4, -3][i],
      z = [0, -2, 1, -1, 2][i];
    for (let k = 0; k < 8; k++) {
      b(x + k * 0.123, -0.065, z + Math.sin(k * 0.7 + i) * 0.17, 0.16, 0.02, 0.069, 0xbafbff);
      if (k > 3) b(x + 0.43 + k * 0.05, -0.066, z + (k - 4) * 0.09, 0.075, 0.022, 0.104, 0x7cc5e5);
    }
  }
  for (const x of [-0.52, 1.52]) {
    for (const z of [-3.65, 3.65]) {
      b(x, 0.54, z, 0.14, 1.12, 0.14, wood);
      b(x, 1.1, z, 0.23, 0.23, 0.23, deployed ? 0x95ffe7 : amber, -2);
      b(x, 0.78, z, 0.17, 0.11, 0.17, red);
    }
    b(x, deployed ? 0.78 : 0.15, 0, 0.045, 0.045, 7.34, deployed ? brass : pine);
  }
  if (!deployed) for (let i = 0; i < 5; i++) b(0.5, 0.12 + i * 0.109, 3.69, 1.84, 0.097, 0.33, wood);
  for (const [x, z] of [
    [-4.47, 1.25],
    [-2.4, 2.69],
    [4.54, -1.23],
    [3.6, 2.1],
  ]) {
    for (let i = -2; i <= 2; i++) b(x + i * 0.14, 0.016, z + Math.cos(i) * 0.13, 0.21, 0.21, 0.28, 0xace9ff);
  }
  // The apprentice reads the wind by sight. The rotor is driven by the scene clock.
  b(9, 2.12, 2, 0.34, 4.21, 0.37, wood);
  for (const s of sides) b(9 + s * 0.5, 1.15, 2, 0.16, 2.32, 0.25, wood, -1, undefined, 0, s * 0.44);
  rotor.position.set(9, 3.91, 2.45);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const vane = (r: number, w: number, h: number, c: number, v: number) =>
      b(Math.sin(a) * r, Math.cos(a) * r, v, w, h, 0.095, c, -1, rotor, 0, -a);
    vane(1.02, 0.121, 2.22, wood, 0);
    vane(1.4, 0.53, 1.19, 0xffe0a2, 0.1);
    vane(1.84, 0.54, 0.22, red, 0.19);
    vane(1.05, 0.55, 0.083, brass, 0.19);
  }
  b(0, 0, 0.23, 0.49, 0.49, 0.27, brass, -1, rotor);
  // The lakeside trail begins between two strips of knotted cloth.
  for (const s of sides) {
    b(-4 + s * 0.76, 0.95, 3.64, 0.12, 1.96, 0.14, wood);
    for (let i = 0; i < 4; i++)
      b(
        -4 + s * 0.76 + 0.09 + i * 0.16,
        1.69 - 0.045 * i,
        3.64,
        0.18,
        0.39 - i * 0.039,
        0.074,
        i === 2 ? snow : red,
      );
  }
  // Reed cutting bench, broken grain sack and the tracks of scavenging birds.
  for (let i = 0; i < 17; i++) {
    const x = -11.38 + i * 0.13,
      h = 0.68 + 0.28 * Math.cos(7 * i);
    b(x, h * 0.5, 0.02 + 0.28 * Math.sin(i), 0.046, h, 0.055, 0xc19249);
    b(x, h, 0.02 + 0.28 * Math.sin(i), 0.094, 0.25, 0.093, 0x845332);
  }
  for (let i = 0; i < 30; i++)
    b(-10 + Math.sin(i * 3.2) * 0.76, 0.072, -2.43 + i * 0.061, 0.064, 0.061, 0.099, 0xc9782d);
  for (let i = 0; i < 7; i++) {
    const x = 5.6 + 0.32 * i,
      z = -8.13 + 0.31 * Math.sin(i * 2);
    b(x, 0.11 + 1.8, z, 0.32, 0.19 + (i % 3) * 0.15, 0.31, 0x8ec2d7);
    b(x, 2.02 + (i % 3) * 0.07, z, 0.22, 0.076, 0.22, snow);
  }
  for (let i = 0; i < 10; i++) {
    const x = 6.7 + Math.sin(i * 0.78),
      z = -8.5 - i * 0.19;
    for (const s of sides) b(x + s * 0.14, 1.836, z, 0.115, 0.026, 0.154, 0x7889a1);
  }
  // Snow fence alongside the patrol stair. No rail crosses the cabin door.
  for (const x of [-1.53, 1.53, 7.48, 9.52])
    for (let i = 0; i < 4; i++) {
      const y = i * 0.6,
        z = -4 - i;
      b(x, y + 0.45, z, 0.13, 1.08, 0.13, wood);
      b(x, y + 1, z, 0.2, 0.15, 0.23, snow);
      if (i < 3) b(x, y + 1.03, z - 0.5, 0.084, 0.085, 1.22, wood, -1, undefined, 0.54);
    }
  // A repeated five-note rescue call on the lintel above the pass.
  for (const s of sides) {
    b(s * 1.51, 3.47, -10.69, 0.27, 3.7, 0.35, wood);
    b(s * 1.51, 3.52, -10.47, 0.36, 0.78, 0.25, lit ? amber : pine, -2);
    if (lit) light(s * 1.51, 3.51, -10.27, 2.61, 0xffac55);
  }
  b(0, 5.19, -10.69, 3.98, 0.22, 0.48, wood);
  b(0, 5.37, -10.69, 4.12, 0.18, 0.56, snow);
  for (const [i, n] of devices.organ.goal.entries()) {
    const h = 0.91 - n * 0.19,
      x = (i - 2) * 0.51;
    b(x, 5.08 - h / 2, -10.68, 0.057, h, 0.06, wood);
    b(x, 5.02 - h, -10.68, 0.29, 0.33, 0.31, lit ? amber : brass, lit ? -2 : -1);
    b(x, 4.85 - h, -10.68, 0.4, 0.085, 0.39, wood);
  }
  for (const [x, y, z] of [
    [-4.68, 0, 4.6],
    [2.55, 0, 5.53],
    [-6.5, 0, -3.51],
    [6.51, 0, 0.44],
    [-1.52, 1.8, -7.54],
    [3.46, 1.8, -7.52],
  ]) {
    b(x, y + 0.75, z, 0.14, 1.58, 0.14, pine);
    b(x, y + 1.46, z, 0.41, 0.52, 0.41, amber, -2);
    b(x, y + 1.78, z, 0.58, 0.14, 0.58, wood);
    b(x, y + 1.89, z, 0.43, 0.12, 0.47, snow);
    light(x, y + 1.45, z + 0.15, 2.93, 0xffae45);
    if (flags.includes('vow2-1')) {
      b(x, y + 2.34, z, 0.61, 0.61, 0.16, brass, -1, undefined, 0, 0.785);
      b(x, y + 2.34, z + 0.1, 0.48, 0.48, 0.09, 0x9dffff, -2, undefined, 0, 0.785);
    }
  }
  if (flags.includes('vow2-0')) {
    for (const x of [-5, -3, 0]) {
      b(x, 0.077, 10, 1.02, 0.062, 0.77, brass);
      for (let j = -2; j <= 2; j++) b(x + j * 0.17, 0.12, 10, 0.073, 0.036, 0.61, pine);
    }
    b(-5, 1.19, 9.77, 2.57, 0.11, 0.13, brass);
    b(-2.55, 0.065, 9.55, 5.26, 0.03, 0.068, brass);
  }
  // Snow-capped ridges beyond the pass.
  for (let i = -7; i <= 7; i++) {
    if (!i) continue;
    const h = 4.5 + Math.sin(i * 8) * 2.3 + Math.abs(i) * 0.64;
    for (let j = 0; j < 7; j++)
      b(
        i * 3.55,
        (h * (j + 0.5)) / 7,
        -17 - Math.cos(i) * 2,
        7.9 - j * 1.08,
        h / 7 + 0.05,
        5.4 - j * 0.72,
        j > 4 ? snow : 0x6986a6,
      );
  }
}
