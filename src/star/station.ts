import type { Box, Light } from './landmarks';
import { devices } from './devices';

export function stationWater(x: number, z: number) {
  const a = Math.abs(x);
  if (a > 12 || z < -8 || z > 8 || a + Math.abs(z) > 19) return true;
  if (z === 8) return x > 4 || x < -10;
  if (z >= 6 && x === 5) return true;
  if (z === 7 && x >= 11) return true;
  return a === 12 && (z > 3 || z < -5);
}

// The goods siding is a sunken track, with a gated cart crossing to the east.
export const crossing = (x: number, ready: boolean) =>
  x === -11 || x === -10 || x === -4 || x === -3 || Math.abs(x) <= 1 || (ready && (x === 6 || x === 7));
export function stationPath(x: number, z: number) {
  if (z === -2 || z === -8 || (x >= 7 && z >= 0) || (x >= 6 && z <= -5)) return 2;
  return z === 4 || z === 5 || z === -4 || x === -10 || x === -3 || Math.abs(x) <= 1 || (x === 3 && z >= 0)
    ? 1
    : 0;
}

const iron = 0x323143,
  soot = 0x201e2c,
  brass = 0xcf9852,
  teak = 0x824934,
  lamp = 0xffce7c,
  mint = 0x65ffe6;
const sides = [-1, 1];
// Passenger, dining, mail and luggage. Use the same order for the board, models and actual train.
export const carPaint = [0x287478, 0x9d5930, 0x9b3545, 0x58516d];
export function carOrder(flags: string[], board?: number[]) {
  return flags.includes('shunt') ? devices.shunt.goal : (board ?? devices.shunt.initial);
}

export function stationFloor(b: Box, x: number, z: number, ready: boolean) {
  const path = stationPath(x, z);
  if (z === -2) {
    b(x, -0.47, z, 1, 0.27, 1, iron, 7);
    for (const s of sides) {
      b(x + s * 0.24, -0.29, z, 0.17, 0.11, 1, teak);
      b(x, -0.12, z + s * 0.34, 1, 0.14, 0.073, 0xc4b9ab);
    }
    if (!crossing(x, ready)) return;
  } else b(x, -0.51, z, 1, 0.86, 1, 0x737082, 4);
  if (path === 2) {
    for (let i = -1; i <= 1; i++)
      b(x, -0.053, z + i / 3, 1, 0.1, 0.315, (i + x) % 4 ? 0xd19261 : 0xfbbf80, 3);
    for (const s of sides) b(x + s * 0.38, 0.017, z, 0.048, 0.027, 0.056, brass);
  } else {
    b(x, -0.071, z, 0.99, 0.143, 0.99, path ? 0xd8c4a8 : 0x928d99, path ? 0 : 4);
    if (z === -1 || z === -3) b(x, 0.018, z + (z === -1 ? -0.39 : 0.39), 0.77, 0.03, 0.084, 0xfac468);
  }
  if (z === -8) b(x, 0.016, z - 0.31, 0.91, 0.03, 0.082, 0xffd884, -2);
  if (z === 5 && x >= -10 && x <= 3) b(x, 0.018, z + 0.35, 1, 0.024, 0.075, brass);
  if (x === -10 && z >= -7 && z <= 5 && z !== -2) b(x - 0.31, 0.02, z, 0.078, 0.024, 1, brass);
}

export function consoleModel(b: Box, light: Light, x: number, z: number, order: number[], ready: boolean) {
  b(x, 0.46, z, 1.97, 0.9, 0.84, iron);
  b(x, 0.96, z, 2.13, 0.12, 0.94, brass);
  for (const [i, n] of order.entries()) {
    const u = x + (i - 1.5) * 0.47;
    b(u, 1.18, z - 0.14, 0.41, 0.29, 0.32, carPaint[n]);
    b(u, 1.35, z - 0.14, 0.43, 0.058, 0.36, 0xbca078);
    b(u, 1.19, z + 0.027, 0.24, 0.087, 0.03, lamp, -2);
    if (i < 3) {
      b(u + 0.234, 1.19, z + 0.34, 0.061, 0.41, 0.054, 0xd8ceb8, -1, undefined, ready ? -0.55 : 0.51);
      b(u + 0.234, 1.37, z + (ready ? 0.24 : 0.44), 0.12, 0.12, 0.12, ready ? mint : 0xf86944);
    }
  }
  b(x, 0.7, z + 0.44, 1.54, 0.087, 0.035, ready ? mint : lamp, -2);
  light(x, 1.23, z + 0.2, 2.22, ready ? 0x23cbaa : 0xff9832);
}

function carriage(b: Box, x: number, n: number, ready: boolean) {
  const color = carPaint[n];
  b(x, 0.56, -10, 5.88, 0.33, 2.38, soot);
  b(x, 1.88, -10, 5.74, 2.39, 2.2, color);
  b(x, 3.12, -10, 5.92, 0.21, 2.44, iron);
  b(x, 3.31, -10, 5.76, 0.24, 1.85, 0x454054);
  for (const y of [0.92, 1.41, 2.79]) b(x, y, -8.87, 5.73, 0.064, 0.067, brass);
  for (const side of sides) {
    for (const k of sides) {
      const u = x + side * 1.91 + k * 0.37;
      b(u, 0.17, -9.03, 0.61, 0.64, 0.31, soot);
      b(u, 0.17, -8.85, 0.34, 0.33, 0.06, 0x897a67);
    }
    b(x + side * 2.7, 1.89, -8.86, 0.07, 2.19, 0.06, brass);
  }
  for (let j = -2; j <= 2; j++) {
    const u = x + j * 1.05;
    if (n === 3 && Math.abs(j) < 2) {
      b(u, 1.84, -8.83, 1.025, 1.94, 0.1, 0xaa8a72, 3);
      b(u, 1.85, -8.73, 0.083, 1.93, 0.081, soot);
      b(u, 1.32, -8.69, 0.92, 0.075, 0.08, brass);
      continue;
    }
    if (j === -1 && n === 0) {
      b(u, 1.83, -8.79, 0.99, 2.25, 0.16, brass);
      b(u, 1.8, -8.68, 0.85, 2.14, 0.09, ready ? 0x131520 : 0x24434c);
      if (ready) {
        for (let i = 0; i < 3; i++) b(u, 0.14 + i * 0.21, -8.26 - i * 0.17, 0.96, 0.17, 0.24, 0xd9a560);
        b(u, 2.77, -8.61, 0.84, 0.18, 0.1, mint, -2);
      } else b(u, 2.18, -8.59, 0.54, 0.69, 0.1, 0xffb868, -2);
      continue;
    }
    b(u, 2.08, -8.82, 0.95, 1.14, 0.13, iron);
    b(u, 2.08, -8.73, 0.76, 0.9, 0.078, n === 2 ? 0xf8ab61 : n === 3 ? 0x849298 : 0xffd790, -2);
    b(u, 2.36, -8.67, 0.78, 0.074, 0.067, teak);
    if (n === 1) {
      for (const s of sides) b(u + s * 0.33, 2.15, -8.65, 0.13, 0.89, 0.08, 0x8d273b);
      b(u, 1.76, -8.62, 0.26, 0.22, 0.09, 0xfff2c9);
    } else if (n === 2 && j === 0) {
      b(u, 2.03, -8.62, 0.71, 0.49, 0.077, 0xffefca);
      for (const s of sides)
        b(u + s * 0.16, 2.11, -8.56, 0.39, 0.045, 0.066, 0x8c3d32, -1, undefined, 0, s * 0.58);
    } else if (n === 0 && j === 0) {
      // Only a silhouette can be seen through the glass at the front seat.
      b(u, 1.74, -8.65, 0.49, 0.24, 0.041, iron);
      b(u, 2.01, -8.65, 0.31, 0.33, 0.04, iron);
      b(u + 0.24, 2.08, -8.65, 0.098, 0.22, 0.045, iron);
    } else b(u, 2.1, -8.63, 0.061, 0.94, 0.065, teak);
  }
}

export function stationDetails(b: Box, light: Light, flags: string[], board?: number[]) {
  const ready = flags.includes('shunt');
  b(0, -1.07, 0, 78, 0.2, 70, 0xffffff, -3);
  b(0, -0.43, -10, 76, 0.39, 2.92, 0x665d66, 7);
  for (const s of sides) b(0, -0.18, -10 + s * 0.79, 76, 0.13, 0.087, 0x9994a3);
  for (const [i, n] of carOrder(flags, board).entries()) carriage(b, -9 + i * 6, n, ready);
  // The locomotive faces the same direction as the lever diagram.
  b(-14.75, 0.61, -10, 5.63, 0.41, 2.35, soot);
  b(-13.14, 1.96, -10, 1.83, 2.71, 2.22, 0x2f534f);
  b(-13.14, 3.39, -10, 2.24, 0.17, 2.59, iron);
  b(-13.17, 2.45, -8.86, 1.14, 0.89, 0.09, lamp, -2);
  b(-15.53, 1.62, -10, 3.01, 1.57, 1.75, iron);
  for (let i = 0; i < 4; i++) {
    b(-14.6 - i * 0.72, 1.62, -10, 0.102, 1.61, 1.8, brass);
    b(-13.01 - i * 1.14, 0.35, -9.05, 0.89, 0.89, 0.36, 0x7e3434);
  }
  b(-16.29, 2.91, -10, 0.61, 1.16, 0.69, soot);
  b(-16.29, 3.52, -10, 0.87, 0.21, 0.87, brass);
  for (const side of sides) {
    for (let j = 0; j < 10; j++) {
      const u = side * (12.7 + j * 2.35);
      b(u, -0.83, -10, 0.74, 0.78, 2.89, iron, 4);
      for (let i = 0; i < 4; i++) b(u + i * 0.58, -0.224, -10, 0.17, 0.057, 2.51, teak);
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = -13.01 - i * 1.14;
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      b(x + 0.42 * Math.cos(a), 0.35 + 0.42 * Math.sin(a), -8.82, 0.13, 0.36, 0.1, iron, -1, undefined, 0, a);
    }
    b(x, 0.35, -8.71, 0.25, 0.25, 0.14, brass);
  }
  b(-14.72, 0.35, -8.78, 3.46, 0.127, 0.09, 0xc19476);
  b(-16.92, 2.58, -10, 0.41, 0.31, 0.43, lamp, -2);
  light(-16.95, 2.58, -9.71, 2.36, 0xff9d46);
  b(-13.92, 2.56, -10, 0.37, 0.46, 0.61, brass);
  // The covered causeway from lock VIII meets the concourse at the port side.
  b(-18, -0.47, 6, 13, 0.92, 2.39, 0x897e79, 4);
  for (const side of sides) {
    const z = 6 + side * 1.05;
    b(-18, 0.19, z, 13, 0.43, 0.27, 0x798e9c, 4);
    b(-18, 0.43, z, 13, 0.09, 0.29, brass);
    b(-13.68, 1.7, z, 0.69, 3.56, 0.59, 0x7b9395, 4);
    b(-13.68, 3.47, z, 0.8, 0.18, 0.72, brass);
    b(-13.29, 2.14, z, 0.16, 0.48, 0.33, mint, -2);
    light(-13.15, 2.14, z, 1.96, 0x23dab5);
    b(-11.68, 0.55, z, 0.36, 1.13, 0.36, iron);
    b(-11.68, 1.22, z, 0.25, 0.38, 0.25, mint, -2);
  }
  b(-13.68, 3.56, 6, 0.83, 0.29, 3.01, iron, 4);
  b(-13.68, 3.84, 6, 0.87, 0.22, 2.51, brass);
  // Street steps descend from the tea stand to Coal Rain Street.
  for (let i = 0; i < 7; i++) {
    const z = 8.68 + i * 0.37;
    b(3, -0.19 - i * 0.12, z, 2.27, 0.26, 0.41, 0x8e817c, 0);
    for (const side of sides) b(3 + side * 1.09, 0.12 - i * 0.12, z, 0.17, 0.86, 0.44, teak);
  }
  b(3, -1.06, 14.9, 3.19, 0.33, 7.86, 0x6e6463, 0);
  // Night skyline beyond the harbour and a row of disused loading piles.
  for (let i = -9; i <= 9; i++) {
    const h = 5.4 + Math.cos(i * 5) * 2.73,
      x = i * 3.47,
      z = -17 - 1.6 * Math.sin(i);
    b(x, h * 0.5 - 1, z, 3.39, h, 4, 0x292336, 4);
    b(x, h - 0.87, z, 3.61, 0.29, 4.32, 0x453749);
    b(x + 0.77, h, z, 0.57, 3.6, 0.58, 0x794945, 4);
    for (let j = 0; j < 4; j++)
      b(x + j * 0.65 - 1, h - 1.97, z + 2.03, 0.31, 0.63, 0.07, (i + j) % 4 ? 0x584e68 : 0xc98859);
  }
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const x = s * (i + 1) * 1.62;
      if (x > 1 && x < 4.6) continue;
      const z = 9.64 + 0.34 * Math.sin(i);
      b(x, -0.44, z, 0.27, 1.86, 0.27, teak);
      b(x, 0.41, z, 0.3, 0.12, 0.31, brass);
      if (i % 3 !== 0) b(x, 0.12, z, 0.31, 0.11, 0.31, 0xd3ad70);
    }
  }
  // Iron railings follow the siding except at the actual crossings.
  for (let x = -12; x <= 12; x++) {
    if (crossing(x, ready)) continue;
    const gated = x === 6 || x === 7;
    for (const s of sides) {
      b(x, 0.48, -2 + s * 0.51, 1, 0.085, 0.067, gated ? 0xdb4935 : iron);
      b(x, 0.21, -2 + s * 0.51, 0.092, 0.72, 0.092, gated ? 0xffdd94 : 0x795346);
    }
  }
  for (const [x, z, signal] of [
    [-11.48, -7.74, 1],
    [5.49, -2.6, 1],
    [-4.55, -1.37, 0],
    [-10.52, 2.97, 0],
    [3.54, 5.22, 0],
    [12.42, 1.48, 0],
  ]) {
    const on = signal && ready;
    b(x, 1.16, z, 0.137, 2.54, 0.137, iron);
    b(x, 0.16, z, 0.37, 0.36, 0.37, 0x746065, 4);
    b(x, 2.34, z, 0.48, 0.69, 0.42, soot);
    b(x, 2.34, z + 0.224, 0.32, 0.42, 0.072, signal ? (on ? mint : 0xff6645) : lamp, -2);
    b(x, 2.74, z, 0.61, 0.105, 0.58, brass);
    light(x, 2.34, z + 0.24, 2.21, signal ? (on ? 0x23cd9e : 0xe63828) : 0xff9032);
  }
  // The two routes back from Coal Rain Street leave different gifts at the ticket window.
  if (flags.includes('vow1-0') || flags.includes('vow1-1')) {
    b(-5.81, 0.81, 3.09, 1.09, 0.097, 0.48, teak);
    for (const s of sides) b(-5.81 + s * 0.41, 0.4, 3.09, 0.08, 0.83, 0.08, brass);
    if (flags.includes('vow1-0')) {
      for (const s of sides) b(-5.81 + s * 0.48, 1.28, 3.09, 0.08, 0.87, 0.12, teak);
      for (let j = 0; j < 4; j++) {
        b(-5.81, 1 + j * 0.21, 3.09, 1, 0.032, 0.042, brass);
        for (let k = 0; k < 5; k++)
          b(
            -6.17 + 0.12 * k + 0.27 * (j % 2),
            1 + j * 0.21,
            3.09,
            0.088,
            0.132,
            0.12,
            k % 2 ? 0xd85c38 : lamp,
          );
      }
    } else {
      b(-5.81, 1.12, 3.09, 0.43, 0.52, 0.39, 0x89babb);
      b(-5.81, 1.42, 3.09, 0.47, 0.11, 0.42, brass);
      for (let j = 0; j < 6; j++)
        b(
          -5.94 + 0.132 * (j % 3),
          0.96 + 0.14 * Math.floor(j / 3),
          3.32,
          0.11,
          0.113,
          0.09,
          j % 2 ? 0x93ffdf : 0xfff4dc,
          -2,
        );
    }
  }
  // Enamel zero and a westbound arrow over the waiting bench.
  for (const side of sides) b(-7 + side * 1.19, 1.27, -5.44, 0.089, 2.63, 0.094, iron);
  b(-7, 2.46, -5.46, 2.74, 0.81, 0.15, brass);
  b(-7, 2.46, -5.36, 2.61, 0.68, 0.09, 0x163848);
  for (const side of sides) {
    b(-6.69 + side * 0.17, 2.46, -5.29, 0.089, 0.48, 0.047, lamp, -2);
    b(-6.69, 2.46 + side * 0.23, -5.29, 0.31, 0.071, 0.048, lamp, -2);
    b(-7.74, 2.46 + side * 0.11, -5.29, 0.31, 0.073, 0.044, lamp, -2, undefined, 0, side * 0.72);
  }
  b(-7.48, 2.46, -5.29, 0.68, 0.077, 0.044, lamp, -2);
  // A folded sweater waits beside a cup. The lantern stays after the passenger boards.
  if (!flags.includes('stay') && !flags.includes('rush')) {
    b(-7.8, 0.76, -5, 0.69, 0.16, 0.54, 0xa8333e);
    for (const s of sides) b(-7.8 + s * 0.18, 0.86, -5, 0.066, 0.04, 0.52, 0xf8c581);
  }
  b(-6.34, 0.79, -5, 0.17, 0.24, 0.19, 0xeadbb3);
  // A coal bunker feeds the moths. Spilled coal ends short of the passenger walk.
  for (let j = 0; j < 27; j++) {
    const t = j * 2.41;
    b(
      9.9 + 0.92 * Math.cos(t),
      1.05 + 0.11 * Math.cos(j),
      -7.94 + 0.24 * Math.sin(t),
      0.35,
      0.34,
      0.36,
      soot,
      -1,
      undefined,
      t,
      j,
    );
    b(
      9 + 0.1 * j * Math.sin(t),
      0.052,
      -6 + 0.65 * Math.cos(j),
      0.13,
      0.11,
      0.15,
      0x242234,
      -1,
      undefined,
      j,
      t,
    );
  }
}
