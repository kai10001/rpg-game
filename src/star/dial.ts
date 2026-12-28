import type { Box, Light } from './landmarks';
import { devices } from './devices';

const brass = 0xd09958,
  dark = 0x25213e,
  stone = 0x524c78,
  teal = 0x62ffe8,
  amber = 0xffce77,
  iron = 0x393552;
const sides = [-1, 1];
export const dialHeight = (z: number) => (z <= -4 ? 1.2 : z === -3 ? 0.6 : 0);
export const westOpen = (flags: string[]) => flags.includes('tell29') || flags.includes('remnant');

export function dialGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (z < -10 || z > 10) return true;
  if (z >= 5) return a > (z === 10 ? 4 : z === 9 ? 9 : 10);
  if (z >= 3) return a > 2;
  if (z >= -2) {
    if (x < -2 && x >= -4 && !westOpen(flags)) return true;
    return Math.abs(z) === 2 ? a > 2 && (a < 5 || a > 9) : a > 10;
  }
  if (z === -3)
    return a > 1 && !(x === -7 && flags.includes('remnant')) && !(x === 7 && flags.includes('skyCache'));
  if (z >= -6) return a > 9;
  if (z >= -8 && a >= 6 && a <= 9) return false;
  return a > 1 || !flags.includes('orrery');
}
export const dialPath = (x: number, z: number) =>
  Math.abs(x) <= 1 ||
  (z === 0 && Math.abs(x) <= 7) ||
  (z === -5 && Math.abs(x) <= 7) ||
  (Math.abs(x) === 7 && z >= -4 && z <= -1) ||
  (z === 6 && Math.abs(x) <= 4) ||
  (z === 8 && Math.abs(x) <= 7);

export function dialFloor(b: Box, x: number, z: number, flags: string[]) {
  const a = Math.abs(x),
    y = dialHeight(z),
    span = z <= -7 && a <= 1,
    step = z === -3;
  if (dialGap(x, z, flags)) {
    // The stars lie below the paving, seen through the gaps in the clockwork.
    const n = Math.sin(x * 73 + z * 149 + x * z * 5.34);
    if (n > 0.56) {
      b(x, -1.42 + n, z, 0.12, 0.035, 0.036, 0xffdc9a, -2);
      b(x, -1.42 + n, z, 0.036, 0.05, 0.13, 0xffdc9a, -2);
    }
    return;
  }
  if (span || step || (a >= 3 && a <= 4 && Math.abs(z) <= 1)) {
    const gold = span ? teal : amber;
    b(x, y - 0.21, z, 0.985, 0.32, 0.98, iron);
    for (let i = -1; i <= 1; i++) {
      const top = y - (step ? i * 0.2 : 0);
      b(x, top - 0.065, z + i / 3, 0.99, 0.13, 0.315, span ? 0x4c8f99 : 0x98715a);
      b(x, top + 0.012, z + i / 3 + 0.12, 0.99, 0.018, 0.027, gold, -2);
    }
    return;
  }
  const path = dialPath(x, z);
  b(x, y - 1.29, z, 1, 2.48, 1, iron, 4);
  b(
    x,
    y - 0.065,
    z,
    0.996,
    0.13,
    0.996,
    path ? (z <= -4 ? 0x9c9dc0 : 0xba9286) : (x + z) % 2 ? stone : 0x615983,
    path ? 4 : 0,
  );
  for (const s of sides) {
    if (dialGap(x + s, z, flags)) b(x + s * 0.45, y + 0.045, z, 0.087, 0.1, 1, brass);
    if (dialGap(x, z + s, flags)) b(x, y + 0.045, z + s * 0.45, 1, 0.1, 0.087, brass);
  }
  if (a === 1 && z !== 0 && z !== 6 && z !== -5)
    b(x + Math.sign(x) * 0.29, y + 0.019, z, 0.062, 0.025, 1, brass);
  if (z === 0 && a > 1 && a < 6) for (const s of sides) b(x, 0.022, s * 0.42, 1, 0.032, 0.062, brass);
}

function inlay(b: Box, x: number, y: number, z: number, r: number, color: number) {
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    b(
      x + Math.sin(a) * r,
      y + 0.026,
      z + Math.cos(a) * r,
      0.17,
      0.026,
      0.17,
      i % 4 ? brass : color,
      i % 4 ? -1 : -2,
    );
  }
}

export function dialHall(b: Box, light: Light, flags: string[]) {
  const solved = flags.includes('orrery'),
    clear = flags.includes('remnant'),
    west = westOpen(flags);
  // Worn brass track between the two watch houses.
  inlay(b, 0, 0, 6, 1.64, flags.includes('oath') ? teal : amber);
  for (const s of sides) {
    b(s * 3.3, 0.024, 6, 3.3, 0.032, 0.087, brass);
    for (const z of [2.15, 4.25]) {
      const x = s * 2.32;
      b(x, 0.51, z, 0.35, 1.03, 0.34, stone, 4);
      b(x, 1.06, z, 0.49, 0.12, 0.49, brass);
      b(x, 1.37, z, 0.29, 0.54, 0.29, amber, -2);
      b(x, 1.66, z, 0.47, 0.12, 0.45, iron);
      light(x, 1.37, z + 0.11, 2.4, 0xff9542);
    }
    // Paired sight lines meet at the axis of the instrument.
    for (let i = 0; i < 10; i++) {
      const x = s * (1.7 + i * 0.49);
      b(x, 1.22, -4.18, 0.29, 0.028, 0.056, clear ? teal : brass, clear ? -2 : -1);
    }
    for (const z of [-3.45, -2.55]) {
      const y = dialHeight(-3) - (z + 3) * 0.6;
      b(s * 1.48, y + 0.43, z, 0.13, 0.87, 0.15, iron);
      b(s * 1.48, y + 0.9, z, 0.24, 0.13, 0.24, brass);
    }
    // One pair of shutters for each recovered memory. The last door has no twin.
    for (let i = 0; i < 6; i++) {
      const x = s * 1.88,
        z = -5.8 - i * 0.94;
      const signed = flags.includes('tell' + (24 + i)) || clear || solved;
      const h = 1.07 + i * 0.19;
      b(x, 1.2 + h / 2, z, 0.37, h, 0.86, dark);
      for (const t of sides) b(x - s * 0.19, 1.2 + h / 2, z + t * 0.374, 0.13, h, 0.096, brass);
      b(x, 1.2 + h, z, 0.6, 0.12, 0.92, stone);
      b(x, 1.32 + h, z, 0.39, 0.15, 0.68, brass);
      b(
        x - s * 0.21,
        1.22 + h / 2,
        z,
        0.055,
        h * 0.73,
        0.48,
        signed ? (solved ? teal : amber) : stone,
        signed ? -2 : -1,
      );
      b(
        x,
        1.53 + h,
        z,
        0.19,
        0.19,
        0.22,
        signed ? (solved ? teal : amber) : iron,
        signed ? -2 : -1,
        undefined,
        0,
        0.785,
      );
      if (signed && i % 2 === 0) light(x, 1.52 + h, z, 1.74, solved ? teal : amber);
    }
  }
  inlay(b, -7, 0, 0, 1.75, clear ? teal : 0xff715a);
  if (!west) {
    for (const s of sides) b(-2.42, 0.51, s * 1.26, 0.19, 1.05, 0.19, brass);
    for (let i = -4; i <= 4; i++) b(-2.42, 0.56 + Math.abs(i) * 0.071, i * 0.27, 0.12, 0.088, 0.32, brass);
  }
  for (const s of sides) {
    if (s < 0 ? !clear : !flags.includes('skyCache')) continue;
    for (const t of sides) b(7 * s + t * 0.44, 0.38, -2.02, 0.06, 0.76, 0.09, teal, -2);
  }
  // Nest woven from the observatory's survey wire.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b(
      8.72 + Math.sin(a) * 0.48,
      0.12 + (i % 3) * 0.05,
      -1.19 + Math.cos(a) * 0.4,
      0.32,
      0.17,
      0.2,
      i % 3 ? 0x773f30 : brass,
    );
  }
  if (!flags.includes('skyCache')) {
    b(8.72, 0.19, -1.19, 0.41, 0.26, 0.25, brass);
    b(8.72, 0.32, -1.19, 0.15, 0.09, 0.14, teal, -2);
    light(8.72, 0.35, -1.19, 1.57, teal);
  }
  // A crescent cut out of the great clock beyond the thirteenth threshold.
  const z = -11.12;
  for (let i = -18; i <= 18; i++) {
    const v = i / 6,
      r = Math.sqrt(9.26 - v * v);
    b(0, 5.19 + v, z, 2 * r, 0.17, 0.4, dark);
    const edge = Math.min(r, 1.05 - Math.sqrt(Math.max(0, 8.34 - (v - 0.32) ** 2)));
    if (edge > -r) b((edge - r) / 2, 5.19 + v, z + 0.23, edge + r, 0.17, 0.06, solved ? teal : 0xffd484, -2);
  }
  for (let i = 0; i < 96; i++) {
    const a = (i * Math.PI) / 48;
    b(
      Math.sin(a) * 3.32,
      5.19 + Math.cos(a) * 3.32,
      z,
      0.08,
      i % 8 ? 0.21 : 0.64,
      0.21,
      i % 8 ? brass : amber,
      -2,
      undefined,
      0,
      -a,
    );
  }
  light(0, 5.19, z + 0.24, 10, solved ? 0x45eaff : 0xdc7246);
  for (const s of sides) {
    b(s * 1.46, 2.91, z + 0.41, 0.36, 3.7, 0.58, iron, 4);
    for (const h of [1.52, 4.47]) b(s * 1.46, h, z + 0.41, 0.55, 0.19, 0.7, brass);
    b(s * 0.78, 4.99, z + 0.41, 1.86, 0.28, 0.55, brass, -1, undefined, 0, -s * 0.62);
  }
  if (!solved) {
    b(0, 2.94, z + 0.29, 2.72, 3.48, 0.38, iron);
    b(0, 2.94, z + 0.52, 0.062, 3.48, 0.064, brass);
    b(0, 2.94, z + 0.56, 0.63, 0.63, 0.14, brass, -1, undefined, 0, 0.785);
  } else light(0, 2.65, z + 0.66, 5, teal);
}

export function dialProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  y: number,
  z: number,
  flags: string[],
  board = devices.orrery.initial,
) {
  if (id === 'orrery') {
    const solved = flags.includes(id),
      ready = flags.includes('remnant');
    inlay(b, x, y, z + 1, 1.26, solved ? teal : amber);
    // The instrument folds flush with the causeway once the five lamps align.
    if (solved) {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        b(x + Math.sin(a), y + 0.041, z + 1 - Math.cos(a), 0.24, 0.05, 0.24, teal, -2);
      }
      b(x, y + 0.048, z + 1, 0.43, 0.068, 0.43, brass);
      light(x, y + 0.16, z + 1, 2.7, teal);
      return 0.18;
    }
    b(x, y + 0.18, z, 1.6, 0.36, 0.95, iron, 4);
    b(x, y + 0.42, z, 1.84, 0.14, 1.07, brass);
    b(x, y + 0.85, z, 0.28, 0.87, 0.26, dark);
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20;
      b(
        x + Math.sin(a) * 1.18,
        y + 1.71 + Math.cos(a) * 1.18,
        z,
        0.21,
        0.11,
        0.16,
        i % 8 ? brass : amber,
        -1,
        undefined,
        0,
        -a,
      );
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5,
        u = x + Math.sin(a),
        v = y + 1.71 + Math.cos(a);
      const on = board[i] === 1;
      b(
        x + Math.sin(a) * 0.31,
        y + 1.71 + Math.cos(a) * 0.31,
        z,
        0.08,
        1.92,
        0.08,
        ready ? brass : stone,
        -1,
        undefined,
        0,
        -a,
      );
      b(u, v, z + 0.1, 0.51, 0.51, 0.21, dark, -1, undefined, 0, 0.785);
      b(u, v, z + 0.23, 0.34, 0.34, 0.12, on ? amber : stone, on ? -2 : -1, undefined, 0, 0.785);
      if (on) light(u, v, z + 0.3, 1.48, amber);
    }
    b(x, y + 1.71, z + 0.23, 0.42, 0.42, 0.24, ready ? teal : 0xad3549, -2, undefined, 0, 0.785);
    if (!ready)
      for (const s of sides) b(x, y + 1.71, z + 0.19, 1.98, 0.11, 0.09, 0x9b3546, -1, undefined, 0, s * 0.28);
    return 3.05;
  }
  if (id === 'embark4') {
    const on = flags.includes('oath');
    // A leaning lamp and the leaf that never lands in yesterday's square.
    b(x - 0.66, y + 1.16, z, 0.14, 2.39, 0.14, iron, -1, undefined, 0, -0.16);
    b(x - 0.46, y + 2.53, z, 0.45, 0.54, 0.46, on ? amber : stone, on ? -2 : -1);
    b(x - 0.46, y + 2.88, z, 0.68, 0.19, 0.63, brass);
    for (let i = 0; i < 3; i++)
      b(
        x + 0.12 + i * 0.13,
        y + 0.16 + i * 0.34,
        z + 0.12,
        0.18,
        0.1,
        0.13,
        0xe9993a,
        -1,
        undefined,
        0,
        i - 0.5,
      );
    if (on) light(x - 0.46, y + 2.51, z + 0.18, 3, amber);
    return 2.88;
  }
  if (id === 'watchRoll') {
    const signed = flags.includes('vow4-0') || flags.includes('vow4-1') || flags.includes('remnant');
    b(x, y + 0.92, z, 1.32, 1.84, 0.18, 0x693637);
    b(x, y + 1.1, z + 0.12, 1.05, 1.14, 0.089, 0xffe3ab);
    for (let i = 0; i < 5; i++) {
      b(x - 0.18, y + 1.51 - i * 0.205, z + 0.18, 0.43, 0.05, 0.03, iron);
      if (signed)
        b(
          x + 0.26,
          y + 1.51 - i * 0.205,
          z + 0.18,
          0.22,
          0.077,
          0.03,
          flags.includes('vow4-1') ? 0x25766e : 0xae3041,
        );
    }
    b(x + 0.05, y + 1.78, z + 0.14, 0.39, 0.16, 0.12, brass);
    b(x + 0.53, y + 0.45, z + 0.25, 0.29, 0.33, 0.33, brass);
    b(x + 0.53, y + 0.41, z + 0.26, 0.33, 0.11, 0.38, 0xffedcb);
    return 1.85;
  }
  if (id === 'oldGrip') {
    b(x, y + 0.22, z, 0.92, 0.44, 0.81, stone, 4);
    b(x, y + 1.53, z, 0.24, 2.26, 0.28, 0x865033);
    for (let i = 0; i < 7; i++) b(x, y + 0.65 + i * 0.18, z, 0.31, 0.14, 0.32, i === 3 ? brass : 0xffebc6);
    b(x, y + 2.74, z, 1.07, 0.21, 0.42, brass);
    b(x + 0.38, y + 2.2, z, 0.078, 1.15, 0.1, amber);
    for (let i = 0; i < 8; i++)
      b(x + 0.41 * Math.sin(i), y + 0.035, z + 0.52 + i * 0.047, 0.06, 0.045, 0.07, amber, -2);
    return 2.85;
  }
}
