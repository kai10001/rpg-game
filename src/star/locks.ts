import type { Box, Light } from './landmarks';

// Water occupies the service walks until both pans carry four litres.
export function lockWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 10 || a + Math.abs(z) > 18) return true;
  if (z <= -8) return a > (z === -10 ? 1 : 4);
  if (z === -7) return a > 1 && (a < 6 || a > 8);
  if (z <= 0) {
    if (a >= 6 && a <= 8 && z <= -4) return false;
    if (!flags.includes('sluice')) return true;
    if (z === -2) return a > 7;
    if (z === -3 && a >= 6 && a <= 8) return false;
    return a > (z === 0 ? 1 : z === -1 || z === -6 ? 2 : 3);
  }
  if (z === 1) return a > 2;
  if (z === 2) return a > 8;
  if (z >= 8) return a > (z === 8 ? 4 : 1);
  if (z >= 5 && (x === -6 || x === 5)) return true;
  if (z === 7) return x > 4 || x < -9;
  return a > 9;
}
export function lockPath(x: number, z: number) {
  const a = Math.abs(x);
  if ((z === -2 && a >= 3) || (a >= 6 && z < 0) || (z === 4 && a >= 3) || (x >= 6 && z >= 2)) return 2;
  return a <= 1 || z === 2 || z < 0 || (x === -5 && z <= 4) ? 1 : 0;
}

const basalt = 0x45536a,
  stone = 0x95acaf,
  brass = 0xd49c50,
  oak = 0x7a4834,
  jade = 0x71fff1;
const sides = [-1, 1];
export function lockFloor(b: Box, x: number, z: number) {
  const path = lockPath(x, z),
    mud = x <= -7 && z >= 5;
  b(x, -0.52, z, 1, 0.9, 1, basalt, 4);
  if (path === 2) {
    for (const s of [-1, 0, 1])
      b(x + s / 3, -0.068, z, 0.316, 0.14, 0.99, (x + s) % 4 ? 0xc59a71 : 0xeec38a, 3);
    for (const s of sides) b(x + 0.31 * s, 0.012, z + 0.41 * s, 0.061, 0.02, 0.06, brass);
  } else {
    b(x, -0.09, z, 0.984, 0.18, 0.984, mud ? 0x998c68 : path ? 0xacc7c6 : 0x718791, mud ? 7 : path ? 0 : 4);
    if (mud) {
      for (let j = 0; j < 4; j++) {
        const a = 17 * x + z * 13 + j;
        b(
          x + Math.cos(a) * 0.34,
          0.018,
          z + 0.34 * Math.sin(a),
          0.15,
          0.04,
          0.13,
          j % 2 ? 0x45675c : 0x9b8558,
        );
      }
    }
    if (Math.abs(x) === 1 && z >= 0) b(x * 1.37, 0.01, z, 0.072, 0.025, 1, brass);
  }
}

export function tanks(
  b: Box,
  light: Light,
  x: number,
  z: number,
  levels: number[],
  capacity: number[],
  done: boolean,
) {
  b(x, 0.16, z, 2.48, 0.32, 0.83, basalt, 4);
  for (const [i, max] of capacity.entries()) {
    const u = x + (i - 1) * 0.78,
      h = 0.18 * max;
    b(u, 0.4 + h / 2, z - 0.17, 0.64, h + 0.2, 0.4, 0x1c374a);
    for (const side of sides) b(u + side * 0.31, 0.4 + h / 2, z, 0.085, h + 0.22, 0.54, brass);
    if (levels[i])
      b(u, 0.4 + 0.09 * levels[i], z + 0.1, 0.55, 0.18 * levels[i], 0.24, done ? jade : 0x499dc8, -2);
    for (let j = 1; j <= max; j++)
      b(
        u - 0.25,
        0.4 + 0.18 * j,
        z + 0.26,
        j === 4 ? 0.31 : 0.12,
        0.028,
        0.047,
        j === 4 ? 0xff8a48 : 0xffecbf,
        -2,
      );
    for (const v of [0.34, 0.46 + h]) b(u, v, z, 0.74, 0.11, 0.6, brass);
  }
  b(x, 0.2, z + 0.46, 1.98, 0.09, 0.08, done ? jade : 0xffc46b, -2);
  light(x, 1.1, z + 0.25, 2.63, done ? 0x25cdaa : 0xff9239);
}

export function lockWorks(b: Box, light: Light, flags: string[]) {
  const drained = flags.includes('sluice'),
    cleared = flags.includes('warden'),
    waterY = drained ? -0.74 : -0.115;
  b(0, waterY - 0.1, 0, 78, 0.2, 68, 0xffffff, -3);
  // The maintenance shafts flank the octagonal weighing floor.
  for (const side of sides) {
    const x = side * 4.55;
    for (let i = 0; i < 8; i++) {
      const z = -8.6 + i * 1.15;
      b(side * 10.45, 0.21, z, 1.86, 2.1, 1.12, basalt, 4);
      b(side * 10.45, 1.33, z, 2, 0.18, 1.14, stone, 0);
      if (i % 3 === 0) {
        b(side * 10.45, 2, z, 1.54, 1.66, 1.1, basalt, 4);
        b(side * 10.45, 2.88, z, 1.71, 0.16, 1.26, stone, 0);
        b(side * 10.45, 2.35, z + 0.57, 0.81, 0.1, 0.09, brass);
      }
      for (let j = 0; j < 3; j++)
        b(side * 9.56, 0.9, z + j * 0.21 - 0.27, 0.14, 0.56 + 0.47 * Math.cos(i + j), 0.25, 0x486547, 1);
    }
    // Two equal counterweights travel down as the flood grilles rise.
    b(x, 0.94, -5.91, 2.08, 3.92, 1.21, basalt, 4);
    b(x, 3, -5.91, 2.35, 0.25, 1.42, stone, 0);
    for (const k of sides) {
      b(x + k * 0.72, 1.24, -5.16, 0.13, 3.56, 0.15, brass);
      b(x + k * 0.38, 2.08, -5.08, 0.065, 1.96, 0.08, 0x392d32);
    }
    const weightY = drained ? 0.54 : 1.84;
    b(x, weightY, -5.05, 1.16, 1.31, 0.45, stone, 4);
    for (const k of sides) b(x, weightY + k * 0.47, -4.81, 1.26, 0.13, 0.1, brass);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      b(
        x + 0.64 * Math.cos(a),
        2.96 + 0.64 * Math.sin(a),
        -5.08,
        0.19,
        0.36,
        0.23,
        brass,
        -1,
        undefined,
        0,
        a,
      );
      if (i % 3 === 0) b(x, 2.96, -5.09, 0.13, 1.23, 0.15, oak, -1, undefined, 0, a);
    }
    // Gauge marks match the red danger line in the east watch house.
    const u = side * 1.78;
    b(u, 0.48, 0, 0.51, 2.74, 0.6, stone, 4);
    for (let i = -3; i <= 8; i++)
      b(u, i * 0.2, 0.324, i === 3 ? 0.48 : i % 2 ? 0.19 : 0.31, 0.059, 0.049, i === 3 ? 0xd84935 : 0xeee1af);
    b(u, 1.93, 0, 0.69, 0.16, 0.74, brass);
    b(u, 2.12, 0, 0.27, 0.36, 0.31, drained ? jade : 0xffae5a, -2);
    light(u, 2.12, 0, 2.3, drained ? 0x22bbee : 0xff7933);
    b(side * 5.15, 0.09, 0, 6.25, 0.31, 0.59, basalt, 4);
    for (let i = 0; i < 9; i++) {
      const v = side * (2.33 + i * 0.72);
      b(v, 0.1, 0, 0.17, 2.15, 0.26, 0x4d3b34);
      b(v, 0.76, 0, 0.21, 0.17, 0.3, brass);
      if (i % 3 !== 0) b(v, waterY / 2, 0.36, 0.41, 0.24 - waterY, 0.066, 0x5fbabf);
    }
    b(side * 5.17, 1.18, 0, 6.42, 0.18, 0.39, oak);
    if (drained) {
      for (const i of [3.46, 5.56, 7.39])
        for (const k of sides) {
          b(side * i, 0.08, -2 + k * 0.55, 0.14, 1.42, 0.15, oak);
          b(side * i, 0.72, -2 + k * 0.55, 0.19, 0.11, 0.2, brass);
        }
      b(side * 4.5, 0.56, -2.55, 2.1, 0.06, 0.058, 0xeecb91);
      b(side * 5.42, 0.56, -1.45, 4, 0.06, 0.058, 0xeecb91);
    }
    // Northern retaining wall, ticket hall, then the two rails to Grey Harbour.
    b(side * 6.1, 1.17, -10.45, 9.3, 4.12, 1.4, basalt, 4);
    b(side * 6.1, 3.31, -10.45, 9.6, 0.24, 1.66, stone, 0);
    for (let i = 0; i < 4; i++) {
      const v = side * (2.39 + i * 2.31);
      b(v, 1.7, -9.69, 0.57, 3.7, 0.56, stone, 4);
      b(v, 3.48, -9.69, 0.83, 0.27, 0.83, brass);
      for (let j = 0; j < 3; j++)
        b(v + side * (0.71 + j * 0.31), 2.1, -9.71, 0.19, 1.02, 0.1, cleared ? 0xffbb67 : 0x446878, -2);
    }
    b(side * 0.79, 0.036, -13.22, 0.13, 0.09, 6.85, brass);
    if (cleared) {
      b(side * 1.98, 0.06, -6.89, 0.94, 0.4, 1, basalt, 4);
      b(side * 1.98, 0.29, -6.89, 0.86, 0.05, 0.91, jade, -2);
      light(side * 1.98, 0.34, -6.89, 1.5, 0x22cece);
      continue;
    }
    b(side * 1.98, 1.38, -6.89, 0.9, 3.75, 1, basalt, 4);
    for (const h of [0.29, 2.5, 3.23]) b(side * 1.98, h, -6.89, 1.06, 0.18, 1.12, brass);
    b(side * 1.98, 1.72, -6.34, 0.49, 0.49, 0.1, 0xffb853, -2, undefined, 0, Math.PI / 4);
    light(side * 1.98, 1.72, -6.25, 2.26, 0xff9334);
  }
  b(0, -0.42, -13.6, 3.22, 0.71, 6.18, basalt, 4);
  for (let i = 0; i < 10; i++) b(0, -0.015, -10.75 - i * 0.64, 2.44, 0.12, 0.23, oak);
  b(0, 1.54, -15.87, 6.6, 4.47, 1, basalt, 4);
  b(0, 1.36, -15.33, 3.2, 3.45, 0.18, 0x080e1f);
  b(0, 3.26, -15.32, 4.04, 0.31, 0.36, brass);
  for (const side of sides) b(side * 1.73, 1.46, -15.35, 0.33, 3.45, 0.34, stone, 4);
  if (!cleared) {
    for (let i = -5; i <= 5; i++) b(i * 0.29, 1.44, -6.9, 0.16, 3.1, 0.26, 0x49303a);
    for (const y of [0.48, 2.55]) b(0, y, -6.72, 3.14, 0.17, 0.14, brass);
    // Bronze numeral VIII.
    for (const s of sides)
      b(-0.54 + s * 0.14, 1.64, -6.65, 0.083, 0.88, 0.13, 0xffce85, -2, undefined, 0, -s * 0.32);
    for (let i = 0; i < 3; i++) b(0.05 + i * 0.3, 1.64, -6.65, 0.089, 0.85, 0.13, 0xffce85, -2);
  }
  if (!drained) {
    for (let j = -4; j <= 4; j++) b(j * 0.34, 0.68, 0, 0.14, 1.71, 0.21, oak);
    for (const h of [0.24, 1.21]) b(0, h, 0, 3.2, 0.14, 0.24, brass);
  } else {
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16;
      b(
        Math.cos(a) * 2.37,
        0.026,
        -4 + 2.37 * Math.sin(a),
        0.16,
        0.048,
        0.16,
        j % 4 ? brass : jade,
        j % 4 ? -1 : -2,
      );
      if (j % 4 === 0)
        b(
          Math.cos(a) * 2.09,
          0.028,
          -4 + 2.09 * Math.sin(a),
          0.23,
          0.05,
          0.23,
          cleared ? jade : 0xffcb69,
          -2,
        );
    }
    b(0, 0.017, -4, 3.65, 0.03, 0.09, brass);
    for (const side of sides) {
      b(side * 1.35, 0.031, -4, 0.09, 0.048, 1.3, brass);
      for (const k of sides) b(side * 1.35, 0.04, -4 + k * 0.61, 0.56, 0.06, 0.16, cleared ? jade : brass);
    }
  }

  // Copper feed from the metering tanks. A blocked grate catches reeds in the silt pocket.
  b(-3.48, 0.17, 1.42, 3.27, 0.19, 0.2, brass);
  b(-1.89, 0.17, 0.73, 0.18, 0.19, 1.48, brass);
  for (let i = 0; i < 7; i++) {
    b(-6.41, waterY + 0.04, 5 + i * 0.34, 0.19, 0.18, 0.14, brass);
    b(-6.08, waterY + 0.03, 5 + i * 0.34, 0.11, 0.12, 0.54, 0x566954, -1, undefined, 0.1, i * 0.18);
    for (const side of sides)
      b(
        -9.55 + side * 0.17,
        0.27,
        4.7 + i * 0.38,
        0.095,
        0.81 + 0.33 * Math.sin(i),
        0.11,
        i % 2 ? 0x637b44 : 0xa09765,
        -1,
        undefined,
        0,
        side * 0.33,
      );
  }
  // Debris at the intake and wet paw prints between the bench and the raised kennel.
  for (const side of sides) b(-6 + side * 0.18, 0.01, 7.43, 0.12, 1.71, 0.12, oak);
  b(-6, 0.53, 7.43, 0.94, 0.11, 0.11, brass);
  for (let i = 0; i < 6; i++) {
    const x = 5.42 + i * 0.38,
      z = 3.69 + 0.16 * (i % 2);
    b(x, 0.035, z, 0.13, 0.026, 0.135, 0x2e293a);
    for (let j = -1; j <= 1; j++) b(x + 0.091, 0.036, z + j * 0.066, 0.043, 0.023, 0.047, 0x2e293a);
  }
  // Waiting passengers left their luggage facing the locked passage.
  for (const [x, z] of [
    [-4.7, 4.56],
    [-6.54, 4.56],
    [5.46, 4.57],
    [8.94, 4.57],
    [1.54, 8.54],
    [-1.54, 8.54],
  ]) {
    b(x, 0.02, z, 0.21, 1.88, 0.21, oak);
    b(x, 0.86, z, 0.26, 0.13, 0.26, brass);
    b(x, 1.09, z, 0.23, 0.34, 0.23, 0xffd896, -2);
    b(x, 1.3, z, 0.35, 0.09, 0.36, basalt);
    light(x, 1.11, z, 1.82, 0xff9642);
  }
}
