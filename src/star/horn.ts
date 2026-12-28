import type { Box, Light } from './landmarks';
import type { Group } from 'three';

export const hornReports: Record<string, string> = {
  first1: '巡夜簿排妥了。西棚的引航燈指向觀星庭。',
  middle1: '星位對準，吊橋已落到東側試音臺。',
  last1: '冷凝槽排空了。沿著發亮的銅管找北牆上的暗格。',
};

// The two test platforms are isolated acoustically by a deep cut. Both lead back to the yard.
export function hornWater(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11 || Math.abs(x) + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return Math.abs(x) > 1;
  if (z === 9) return x < -5 || x > 6;
  if (z >= 7) return Math.abs(x) > 7;
  if (z >= 5) return Math.abs(x) > 8;
  if (z >= 1) return x < -10 || x > 9;
  if (z === -9) return x < 0 || x > 5;
  if (z === -8) return x < 0 || x > 8;
  if (x >= -3 && x <= -1) return z !== -5 || !flags.includes('middle1');
  if (x < -3) return x < -11 || (z === -7 && x < -8) || (z === 0 && x === -11);
  if (z >= -1) return x < 5 || x > 8;
  if (z >= -3) return x < 3 || x > 9;
  return x > 10;
}
export const hornPath = (x: number, z: number) =>
  (z >= 5 && Math.abs(x) <= 1) ||
  (z === 7 && Math.abs(x) <= 6) ||
  ((z === 4 || z === 1) && Math.abs(x) <= 7) ||
  (Math.abs(x) === 6 && z <= 7 && z >= -5) ||
  (z === -5 && x >= -6 && x <= 7) ||
  (z === -3 && x <= -6) ||
  (z <= -5 && x === 3) ||
  (z === -8 && x >= 0 && x <= 4) ||
  (x === 0 && z <= -8);

const teak = 0x6d3940,
  dark = 0x24253f,
  shell = 0xffe4bc,
  bronze = 0xc37b49,
  jade = 0x287381,
  gold = 0xffb84f,
  blue = 0x62fbec,
  sides = [-1, 1];
export function hornFloor(b: Box, x: number, z: number, flags: string[]) {
  if (hornWater(x, z, flags)) return;
  const span = z === -5 && x >= -3 && x < 0;
  const timber =
    span || Math.abs(z) >= 10 || (z <= 0 && (z >= -1 || x >= 6 || x <= -9)) || (z >= 6 && Math.abs(x) > 5);
  const main = hornPath(x, z);
  if (timber) {
    for (let j = -1; j <= 1; j++)
      b(
        x + (span ? j / 3 : 0),
        -0.09,
        z + (span ? 0 : j / 3),
        span ? 0.32 : 1,
        0.18,
        span ? 1 : 0.32,
        main ? 0xe4ad6b : 0x95574b,
        3,
      );
    for (const s of sides) b(x + 0.36 * s, 0.012, z + 0.36 * s, 0.067, 0.024, 0.067, bronze);
  } else {
    const court = z >= 1 && z <= 5 && Math.abs(x) <= 5;
    b(x, -0.34, z, 1, 0.54, 1, dark, 4);
    b(
      x,
      -0.06,
      z,
      0.99,
      0.12,
      0.99,
      main ? 0xe1bd92 : court ? 0xb8a68e : z > 0 ? 0x956c65 : 0x577585,
      main ? 0 : court ? 4 : 3,
    );
  }
  for (const s of sides) {
    if (hornWater(x + s, z, flags)) b(x + 0.46 * s, 0.049, z, 0.084, 0.1, 1, bronze);
    if (hornWater(x, z + s, flags)) b(x, 0.049, z + 0.46 * s, 1, 0.1, 0.084, bronze);
  }
}

export function hornFrame(
  b: Box,
  parent: Group,
  x: number,
  z: number,
  bucket: Group | undefined,
  flags: string[],
) {
  if (bucket) {
    b(x, 0.15, z, 1, 0.26, 1, dark, -1, parent);
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      b(
        x + 0.58 * Math.cos(a),
        0.31,
        z + 0.58 * Math.sin(a),
        0.24,
        0.62,
        0.24,
        i % 2 ? 0x918481 : 0xb6aba4,
        4,
        parent,
      );
    }
    b(x, 0.39, z, 0.93, 0.03, 0.93, flags.includes('deduce1') ? blue : jade, -1, parent);
    for (const s of sides) b(x + s * 0.71, 1.26, z, 0.135, 2.53, 0.18, teak, 3, parent);
    b(x, 2.46, z, 1.94, 0.17, 0.34, bronze, -1, parent);
    b(0, -0.54, 0, 0.04, 1.14, 0.04, shell, -1, bucket);
    b(0, -1.24, 0, 0.52, 0.51, 0.52, teak, 3, bucket);
    for (const h of [-1.46, -1.03]) b(0, h, 0, 0.56, 0.075, 0.56, bronze, -1, bucket);
    for (let i = -1; i <= 1; i++)
      b(i * 0.12, -1.35 + i * 0.07, 0.27, 0.085, 0.079, 0.028, blue, -2, bucket, 0, 0.68);
    if (flags.includes('hornReply'))
      for (const s of sides) b(0.07 * s, -0.93, 0, 0.43, 0.12, 0.11, 0xff95ad, -1, bucket, 0, 0.69 * s);
    return;
  }
  // The window sill is low enough for a child. The floodgate opens towards the mud.
  const gate = x > 0;
  b(x, 0.41, z, 2.92, 0.82, 0.46, stoneColour, 4, parent);
  for (const s of sides) {
    b(x + s * 1.31, 1.51, z, 0.23, 3.02, 0.34, teak, 3, parent);
    for (const y of [0.33, 2.53]) b(x + s * 1.31, y, z, 0.29, 0.18, 0.41, bronze, -1, parent);
  }
  b(x, 2.71, z, 2.89, 0.21, 0.33, teak, 3, parent);
  for (let i = 0; i < 4; i++)
    b(x, 2.87 + i * 0.14, z, 3.34 - i * 0.08, 0.17, 1.07 - i * 0.25, i === 0 ? bronze : jade, 4, parent);
  if (gate) {
    for (let j = -4; j <= 4; j++) b(x + j * 0.26, 1.35, z + 0.22, 0.247, 2.45, 0.15, 0x854536, 3, parent);
    for (const y of [0.38, 1.86]) b(x, y, z + 0.32, 2.42, 0.16, 0.11, dark, -1, parent);
    b(x, 1.28, z + 0.39, 1.49, 0.15, 0.16, bronze, -1, parent);
    b(x, 1.13, z + 0.48, 0.26, 0.36, 0.15, dark, -1, parent);
  } else {
    b(x, 0.86, z, 2.64, 0.13, 0.78, bronze, -1, parent);
    for (const s of sides) {
      b(x + s * 0.92, 1.78, z, 0.55, 1.68, 0.17, jade, 3, parent);
      for (let j = 0; j < 5; j++)
        b(x + s * 0.92, 1.28 + j * 0.26, z + 0.13, 0.48, 0.084, 0.1, dark, -1, parent);
    }
    b(x - 0.42, 0.91, z + 0.31, 0.39, 0.08, 0.41, shell, -1, parent);
    b(x - 0.4, 0.73, z + 0.43, 0.34, 0.39, 0.05, shell, -1, parent);
  }
}

const stoneColour = 0x5b6573;
function conch(b: Box, x: number, y: number, z: number, r: number, lit: boolean) {
  // A widening whorl with a flared, ribbed lip.
  for (let i = 0; i <= 46; i++) {
    const a = i * 0.236,
      d = r * (0.12 + i * 0.017),
      w = r * (0.085 + i * 0.008);
    b(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d,
      z,
      w,
      w,
      w * 0.92,
      i % 4 ? shell : 0xe48a61,
      -1,
      undefined,
      0,
      a,
    );
  }
  for (let i = 0; i < 8; i++)
    b(
      x + r * (0.15 + i * 0.135),
      y - r * 0.78,
      z,
      0.18 * r,
      (0.47 + i * 0.076) * r,
      (0.44 + i * 0.047) * r,
      i === 7 ? bronze : shell,
    );
  b(x + r * 1.03, y - r * 0.78, z + r * 0.39, 0.21 * r, 0.69 * r, 0.07 * r, lit ? blue : jade, lit ? -2 : -1);
}

export function hornDetails(b: Box, light: Light, flags: string[]) {
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  const bridge = flags.includes('middle1'),
    voice = flags.includes('deduce1'),
    map = flags.includes('last1') || flags.includes('tell1');
  // Paired sound pipes run from the listening well to the old call stations.
  for (const s of sides) {
    for (const j of [0, 1]) {
      b(3 * s, 0.031, 1 + j * 0.19, 6.15, 0.069, 0.087, j ? bronze : jade);
      b((6 + j * 0.19) * s, 0.035, -1.79, 0.09, 0.077, 5.81, bronze);
    }
    for (let i = 1; i <= 6; i++)
      b(s * i, 0.071, 1.09, 0.104, 0.11, 0.43, voice ? blue : dark, voice ? -2 : -1);
    for (const [x, z] of [
      [1.32, 10.43],
      [6.78, 4.49],
      [6.83, -1.16],
    ]) {
      b(x * s, 0.82, z, 0.15, 1.64, 0.15, teak);
      b(x * s, 1.75, z, 0.34, 0.52, 0.34, gold, -2);
      b(x * s, 2.07, z, 0.48, 0.14, 0.46, bronze);
      light(x * s, 1.75, z, 2.4, 0xff993b);
    }
    for (const x of [-3.63, -0.36]) {
      const z = -5 + s * 0.64;
      b(x, 0.51, z, 0.19, 1.58, 0.19, teak, 3);
      b(x, 1.36, z, 0.23, 0.23, 0.23, bridge ? blue : gold, -2);
    }
    if (bridge) b(-2, 0.61, -5 + s * 0.64, 3.28, 0.069, 0.08, shell);
  }
  // Copper speaking tubes link the two partitions to the pulley over the well.
  for (const s of sides) {
    b(s * 1.7, 2.52, 2, 2.04, 0.13, 0.14, bronze);
    for (let j = 0; j < 4; j++) {
      const u = s * (1.12 + 0.37 * j);
      b(u, 2.51, 2, 0.07, 0.21, 0.2, jade);
      b(u, 2.34, 2, 0.036, 0.32, 0.06, shell);
      b(u, 2.19 - j * 0.034, 2, 0.16, 0.22 + j * 0.08, 0.14, j === 0 && voice ? blue : gold, -1);
    }
    b(s * 4, 3.43, 2, 3.08, 0.12, 0.31, bronze);
  }
  // The tuning rig carries the only full-size horn left after the flood.
  for (const s of sides) {
    b(8.45 + 1.26 * s, 2, -7.57, 0.21, 4, 0.2, teak, 3);
    for (let i = 0; i < 3; i++) {
      const x = 8.45 + s * (1.54 + 0.29 * i),
        h = 2.72 - i * 0.44;
      b(x, h / 2, -7.69, 0.21, h, 0.25, bronze);
      b(x, h, -7.69, 0.27, 0.16, 0.32, shell);
    }
  }
  b(8.45, 3.91, -7.57, 3.01, 0.21, 0.26, bronze);
  for (let i = -3; i <= 3; i++) {
    const broken = !flags.includes('stand1') && i === 1;
    b(8.45 + i * 0.31, broken ? 3.58 : 2.33, -7.57, 0.035, broken ? 0.54 : 3.11, 0.04, shell);
  }
  conch(b, 8.23, 2.47, -7.19, 1.24, flags.includes('stand1'));
  light(8.1, 2, -6.9, 3.05, 0xffba65);
  // The old alarm route is inlaid behind the adjustable baffles.
  b(3.11, 1.32, -9.72, 4.55, 3.14, 0.36, teak, 3);
  b(3.11, 1.69, -9.5, 4.17, 2.12, 0.13, dark);
  for (let j = 0; j < 3; j++)
    b(3.1, 2.93 + j * 0.16, -9.74, 4.94, 0.19, 1.12 - j * 0.41, j ? jade : bronze, 4);
  if (!map) {
    for (let i = -4; i <= 4; i++)
      b(3.11 + i * 0.425, 1.69, -9.39, 0.34, 1.92, 0.11, i % 2 ? jade : stoneColour, 3);
  } else {
    for (const [x, y] of [
      [1.62, 1.36],
      [2.43, 2.22],
      [3.47, 1.44],
      [4.63, 1.21],
    ]) {
      b(x, y, -9.38, 0.49, 0.34, 0.08, teak);
      for (const s of sides)
        b(x + s * 0.16, y + 0.24, -9.38, 0.42, 0.09, 0.1, shell, -1, undefined, 0, -s * 0.56);
      b(x, y, -9.31, 0.1, 0.16, 0.07, gold, -2);
    }
    for (const [x, y, w, h] of [
      [2.29, 0.99, 1.81, 0.09],
      [3.16, 1.57, 0.09, 1.25],
      [3.87, 2.17, 1.5, 0.09],
    ])
      b(x, y, -9.24, w, h, 0.08, blue, -2);
    for (let i = 0; i < 4; i++)
      for (const s of sides)
        b(4.63 + 0.12 * i, 2.12 + s * 0.08, -9.2, 0.056, 0.13, 0.06, gold, -2, undefined, 0, s * 0.31);
  }
  for (let i = 0; i < 5; i++) {
    b(-8.39 + i * 0.3, 0.061, -1.84, 0.18, 0.13, 0.29, 0xce895b);
    b(-8.39 + i * 0.3, 0.149, -1.84, 0.108, 0.05, 0.16, flags.includes('first1') ? blue : gold, -2);
  }
  // Short notes for a boat, long notes for a flood. Dry spare mouthpieces here.
  for (let j = 0; j < 7; j++) {
    b(-9.42, 0.35 + j * 0.13, 3.73, 0.19, 0.19, 0.24, bronze);
    b(-9.14, 0.35 + j * 0.13, 3.73, 0.39, 0.09, 0.11, shell);
  }
  b(-9.62, 0.54, 3.73, 0.24, 1.36, 0.34, teak, 3);
  // Moorings and tied floats mark the deep water outside the walkways.
  for (let i = 0; i < 16; i++) {
    const z = 4 - i * 0.62;
    b(11.37 + 0.21 * Math.sin(z), -0.038, z, 0.065, 0.056, 0.71, jade);
    b(11.37 + 0.21 * Math.sin(z), 0.047, z, 0.18, 0.15, 0.18, i % 3 ? shell : 0xdd5f36);
  }
}

export function hornProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const lit = flags.includes(id),
    color = lit ? blue : gold;
  if (id === 'traceA1' || id === 'traceB1' || id === 'traceC1') {
    const steps = (a: number, c: number, dye: number) => {
      for (const s of sides) {
        b(a + s * 0.07, 0.044, c + s * 0.05, 0.086, 0.036, 0.19, dye);
        b(a + s * 0.07, 0.044, c + s * 0.05 - 0.15, 0.084, 0.039, 0.063, dye);
      }
    };
    if (id === 'traceA1') {
      for (let i = -2; i <= 2; i++) {
        steps(x + i * 0.44, z + 0.14 * Math.cos(i), teak);
        if (i === 0)
          for (let j = 0; j < 5; j++)
            b(x + j * 0.36, 0.056, z + 0.17 + j * 0.15, 0.082, 0.042, 0.063, blue, -2);
      }
    } else if (id === 'traceB1') {
      for (let i = 0; i < 13; i++)
        b(x + Math.sin(i * 3.4) * 0.87, 0.034, z + 0.15 * Math.cos(i * 5), 0.46, 0.044, 0.53, 0x885442);
      for (let i = -2; i <= 2; i++)
        b(x + 0.41 * i, 0.069, z + 0.04 * Math.sin(i), 0.049, 0.022, 0.18, 0x522d2e);
    } else {
      for (const s of sides) for (const j of [0, 1]) steps(x + s * (0.52 + 0.48 * j), z - 0.25 * j, teak);
    }
    if (!lit) {
      b(x, 0.4, z, 0.14, 0.14, 0.14, gold, -2, undefined, 0, 0.785);
      light(x, 0.39, z, 1.54, 0xffac55);
    }
    return 0.68;
  }
  if (id === 'deduce1') {
    // The three brass sockets are flush with the floor of the main aisle.
    b(x, 0.042, z, 1.63, 0.08, 1.27, teak, 3);
    b(x, 0.094, z, 1.49, 0.031, 1.12, bronze);
    b(x, 0.12, z, 1.36, 0.026, 1, dark);
    for (const [i, k] of ['traceA1', 'traceC1', 'traceB1'].entries()) {
      const u = x + (i - 1) * 0.44,
        v = z + (i === 1 ? -0.18 : 0.13);
      b(u, 0.151, v, 0.34, 0.035, 0.34, shell);
      b(u, 0.183, v, 0.24, 0.044, 0.24, flags.includes(k) ? blue : jade, -2);
    }
    return 0.45;
  }
  if (id !== 'see1' && !hornReports[id]) return;
  for (const s of sides) b(x + s * 0.55, 0.43, z, 0.16, 0.83, 0.68, teak, 3);
  b(x, 0.86, z, 1.51, 0.17, 0.9, bronze, 3);
  if (id === 'see1') {
    conch(b, x - 0.27, 1.33, z, 0.38, false);
    for (let i = 0; i < 5; i++)
      b(
        x + 0.19 + i * 0.12,
        1.14 + i * 0.041,
        z + 0.14,
        0.115,
        0.49 - i * 0.072,
        0.23,
        shell,
        -1,
        undefined,
        0,
        0.57,
      );
    for (let i = -3; i <= 3; i++) b(x + 0.174 * i, 1.02, z + 0.32, 0.073, 0.073, 0.1, blue, -2);
  } else if (id === 'first1') {
    b(x, 1.04, z, 1.23, 0.19, 0.77, teak);
    for (const s of sides) {
      b(x + s * 0.28, 1.38, z, 0.55, 0.63, 0.1, shell, -1, undefined, -0.47);
      for (let i = -2; i <= 2; i++)
        b(x + 0.28 * s, 1.4 + i * 0.095, z + 0.15 - i * 0.045, 0.34, 0.035, 0.05, teak);
    }
  } else if (id === 'middle1') {
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12;
      b(x + 0.71 * Math.cos(a), 1.72 + 0.71 * Math.sin(a), z, 0.18, 0.17, 0.17, j % 6 ? bronze : color, -1);
    }
    for (const s of sides) b(x, 1.72, z, 0.067, 1.19, 0.075, jade, -1, undefined, 0, s * 0.86);
    b(x, 1.72, z + 0.14, 0.32, 0.32, 0.21, color, -2, undefined, 0, 0.785);
  } else {
    b(x, 1.03, z, 1.32, 0.19, 0.76, dark);
    for (let i = -2; i <= 2; i++)
      b(x + 0.25 * i, 1.21, z, 0.21, 0.16 + 0.16 * (i % 2 === 0 ? 1 : 0), 0.54, lit ? jade : 0x9cd7ff);
    b(x + 0.47, 1.63, z, 0.13, 0.13, 0.13, color, -2, undefined, 0, 0.785);
  }
  light(x, 1.32, z + 0.29, 1.12, color);
  return id === 'middle1' ? 2.48 : 1.79;
}
