import type { Box, Light } from './landmarks';
import type { Group } from 'three';

export const nurseryReports: Record<string, string> = {
  see2: '木盆輕輕磕著船舷。盆底的白根往北伸，水卻在往南流。',
  first2: '種印對上了，雨水沿著陶槽流進南岸苗床。',
  middle2: '浮冰卡進閘槽，現在可以從正中間過河了。',
  last2: '母株亮了。沿白根找兩條纜繩交會的地方。',
};

// Two permanent crossings flank the sluice. The skiff has a berth cut into the south bank.
export function nurseryWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (Math.abs(z) <= 1) return a !== 7 && (x !== 0 || !flags.includes('middle2'));
  if (z < 0) {
    if (z === -9) return a > 3;
    if (z === -8) return x < -4 || x > 8;
    if (z === -7) return x < -8 || x > 9;
    if (z === -2) return a > 7;
    return x < -10 || x > 9;
  }
  if (z >= 6 && x >= -4 && x <= -2) return true;
  if (z === 9) return x < -1 || x > 6;
  if (z === 8) return a > 8;
  if (z === 7) return x < -9 || x > 9;
  if (z === 2) return x < -9 || x > 8;
  return x < -10 || x > 11;
}
export const nurseryPath = (x: number, z: number) =>
  x === 0 ||
  (z >= 5 && Math.abs(x) <= 1) ||
  (z === 5 && x >= -7 && x <= 1) ||
  (z === 6 && x >= 1 && x <= 10) ||
  (z === 3 && x >= -7 && x <= 0) ||
  (Math.abs(x) === 7 && z >= -4 && z <= 5) ||
  (z === -4 && x >= -8 && x <= 7) ||
  (z === -6 && x >= -7 && x <= 6) ||
  (x === 6 && z >= -6 && z <= -4);

const timber = 0x774339,
  clay = 0xd67c52,
  soil = 0x492d3c,
  slate = 0x31455a,
  green = 0x54b076,
  ivory = 0xffedbc,
  glow = 0x8affee,
  honey = 0xffb655;
const sides = [-1, 1];
export function nurseryFloor(b: Box, x: number, z: number, flags: string[]) {
  if (nurseryWater(x, z, flags)) return;
  const path = nurseryPath(x, z);
  if (Math.abs(z) <= 1 && x === 0) {
    b(x, -0.12, z, 0.98, 0.24, 0.95, z === 0 ? 0x61a6be : 0x5492aa, -2);
    b(x - 0.1, 0.012, z - 0.28, 0.36, 0.025, 0.043, 0xc9f9ff, -2);
    for (const s of sides) b(s * 0.4, 0.016, z, 0.065, 0.034, 0.9, glow, -2);
  } else if (Math.abs(z) <= 1 || Math.abs(z) >= 10 || x <= -7 || (z <= -7 && x < 4) || (x === -1 && z >= 6)) {
    for (let i = -1; i <= 1; i++) b(x, -0.09, z + i / 3, 1, 0.18, 0.315, path ? 0xeab879 : 0xaa6851, 3);
    for (const s of sides) b(x + s * 0.38, 0.012, z, 0.06, 0.025, 0.073, slate);
  } else {
    b(x, -0.26, z, 1, 0.39, 1, slate, 4);
    b(x, -0.055, z, 0.99, 0.11, 0.99, path ? 0xe2c790 : z > 0 ? 0x83a875 : 0x598b87, path ? 0 : 7);
  }
  for (const s of sides) {
    if (nurseryWater(x + s, z, flags)) b(x + s * 0.45, 0.037, z, 0.095, 0.09, 1, timber);
    if (nurseryWater(x, z + s, flags)) b(x, 0.037, z + s * 0.45, 1, 0.09, 0.095, timber);
  }
}

function sprout(b: Box, x: number, y: number, z: number, h: number, bloom: boolean, parent?: Group) {
  b(x, y + h / 2, z, 0.052, h, 0.052, green, -1, parent);
  for (const s of sides)
    b(x + s * 0.102, y + h * 0.55, z, 0.13, 0.29, 0.13, s > 0 ? 0x92d551 : green, -1, parent, 0, -s * 0.92);
  if (!bloom) return;
  b(x, y + h, z, 0.32, 0.12, 0.13, 0xfff9ea, -2, parent);
  b(x, y + h, z, 0.13, 0.12, 0.32, 0xfff9ea, -2, parent);
  b(x, y + h + 0.087, z, 0.105, 0.11, 0.105, honey, -2, parent);
}

export function nurseryBed(b: Box, parent: Group, x: number, z: number, flags: string[]) {
  const wet = flags.includes(z > 0 ? 'first2' : 'last2');
  b(x, 0.19, z, 2.94, 0.38, 0.96, clay, 4, parent);
  b(x, 0.39, z, 2.75, 0.05, 0.76, soil, -1, parent);
  b(x, 0.27, z + 0.5, 2.83, 0.076, 0.08, wet ? glow : timber, wet ? -2 : -1, parent);
  for (let i = -3; i <= 3; i++) {
    const h = 0.32 + 0.08 * ((i + 3) % 3) + (z < 0 ? 0.23 : 0);
    sprout(
      b,
      x + i * 0.385,
      0.41,
      z + (i % 2) * 0.19,
      h,
      (z < 0 && wet) || (z === 8 && flags.includes('seedDew')) || (z === 3 && wet && i % 2 === 0),
      parent,
    );
  }
  b(x - 1.23, 0.78, z, 0.055, 0.74, 0.07, timber, 3, parent);
  b(x - 1.23, 1.08, z, 0.38, 0.23, 0.08, ivory, -1, parent);
  b(x - 1.23, 1.08, z + 0.055, 0.21, 0.063, 0.03, z > 0 ? green : clay, -1, parent);
}

export function nurseryDetails(b: Box, light: Light, flags: string[]) {
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  const wet = flags.includes('first2'),
    ice = flags.includes('middle2'),
    lit = flags.includes('last2'),
    rescue = flags.includes('vow0-0'),
    roots = flags.includes('vow0-1');
  for (const s of sides) {
    // Rain gutters are flush where the porters cross them.
    const a = s * 3.68;
    b(a, 0.019, 2.35, 4.9, 0.036, 0.22, clay);
    b(a, 0.045, 2.35, 4.88, 0.023, 0.112, wet ? glow : soil, wet ? -2 : -1);
    for (const j of sides) {
      b(s * 0.71, 0.32, j * 1.66, 0.17, 1.1, 0.17, slate, 4);
      b(s * 0.71, 0.92, j * 1.66, 0.22, 0.19, 0.22, ice ? glow : ivory, -2);
      b(s * 7 + j * 0.58, 0.46, 0, 0.073, 0.078, 3.2, ivory);
      for (const k of sides) b(s * 7 + j * 0.58, 0.23, k * 1.55, 0.14, 1.24, 0.14, timber, 3);
    }
    for (const [x, z] of [
      [1.35, 10.45],
      [7.64, 1.58],
      [1.39, -9.6],
    ]) {
      b(s * x, 0.73, z, 0.14, 1.6, 0.14, timber, 3);
      b(s * x, 1.58, z, 0.35, 0.46, 0.35, honey, -2);
      b(s * x, 1.86, z, 0.45, 0.12, 0.46, slate);
      light(s * x, 1.57, z, 2.55, 0xff9631);
    }
  }
  b(4, 0.027, 3, 0.17, 0.045, 1.33, wet ? glow : soil, wet ? -2 : -1);
  // Tidal reeds mark pockets of still water away from the crossings.
  for (const [x, z] of [
    [-5.1, 9],
    [6.9, 9.2],
    [10.7, 7.1],
    [-9, 0.85],
    [9.2, 1.1],
    [-4.6, -1.3],
    [10.3, -5.2],
    [4.6, -9.1],
  ]) {
    for (let j = 0; j < 11; j++) {
      const a = x + 0.63 * Math.sin(j * 4),
        c = z + 0.35 * Math.cos(j * 3),
        h = 0.4 + 0.55 * Math.sin(j * 7) ** 2;
      b(
        a,
        h / 2 - 0.16,
        c,
        0.089,
        h,
        0.12,
        j % 3 ? 0x6db571 : 0xd3c974,
        -1,
        undefined,
        0.12,
        0.31 * Math.sin(j),
      );
      if (j % 4 === 0) b(a, h - 0.09, c, 0.1, 0.28, 0.11, clay);
    }
  }
  // Salt crust on the exposed lip, out of the way of the feeding flock.
  for (let i = 0; i < 19; i++)
    b(
      1.7 + i * 0.19,
      0.05,
      -1.6 + 0.12 * Math.sin(i * 3),
      0.18,
      0.14 + 0.21 * Math.cos(i) ** 2,
      0.17,
      0xc9e9ed,
      0,
      undefined,
      0,
      0.44 * Math.sin(i),
    );
  // The rescue hawser runs from the net to the stock bed, through the double bollard.
  for (const s of sides) {
    b(0.34 * s, 0.48, -8, 0.25, 0.96, 0.26, timber, 3);
    for (let i = 0; i < 3; i++) b(0.34 * s, 0.54 + i * 0.11, -8, 0.32, 0.09, 0.33, ivory);
    b(3.14 * s, 0.63, -8, 5.61, 0.076, 0.082, ivory);
  }
  for (const x of [-10, -6]) {
    b(x, 1.11, -8, 0.19, 2.97, 0.19, timber, 3);
    b(x, 2.49, -8, 0.29, 0.21, 0.27, clay);
  }
  b(-8, 2.24, -8, 4.18, 0.1, 0.11, ivory);
  const drop = rescue ? 1.25 : 2.14;
  for (let i = 0; i <= 12; i++) b(-10 + i / 3, 2.23 - drop / 2, -8, 0.038, drop, 0.047, ivory);
  for (let i = 0; i <= 6; i++) b(-8, 2.23 - (i * drop) / 6, -8, 4, 0.043, 0.051, i === 6 ? clay : ivory);
  if (rescue) {
    for (const s of sides) b(-8 + s * 0.58, 1.32, -7.35, 0.055, 2.22, 0.055, ivory, -1, undefined, -0.62);
    b(-8, 0.42, -6.7, 1.42, 0.12, 0.58, honey);
  }
  if (roots) {
    for (const s of sides) {
      sprout(b, -3.74 + s * 0.2, 0.04, 7.74, 0.65, true);
      for (let i = 1; i <= 4; i++) sprout(b, s * 0.54, 0.02, -8.11 - i * 0.56, 0.23, true);
    }
  }
  if (lit) {
    for (let i = 0; i <= (roots ? 40 : 12); i++) {
      const x = 4 - i * 0.34;
      b(
        x,
        0.14 + 0.12 * Math.sin(i * 0.54),
        -8.26 + 0.11 * Math.sin(i),
        0.41,
        0.11,
        0.13,
        roots ? glow : ivory,
        roots ? -2 : -1,
      );
      if (roots && i % 3 === 0) sprout(b, x, 0.16, -8.24, 0.31, true);
    }
    if (!rescue && !roots) light(0, 1, -8, 2.3, glow);
  }
}

export function nurseryProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  basin?: Group,
) {
  const done = flags.includes(id),
    color = done ? glow : honey;
  if (id === 'see2' && basin) {
    // Keep the interaction on dry land, with the tethered tub over the gunwale.
    const a = x - 0.98;
    b(a - 0.78, 0.34, z, 0.91, 0.052, 0.05, ivory);
    b(a, 0.05, z, 0.87, 0.16, 0.87, soil, -1, basin);
    for (const s of sides) {
      b(a + s * 0.45, 0.24, z, 0.11, 0.45, 1, timber, 3, basin);
      b(a, 0.24, z + s * 0.45, 0.84, 0.45, 0.11, clay, 3, basin);
      b(a, 0.34, z + s * 0.51, 1.03, 0.083, 0.04, ivory, -1, basin);
    }
    for (let i = -1; i <= 1; i++) {
      sprout(b, a + i * 0.26, 0.1, z, 0.67 - i * 0.14, i === 0, basin);
      b(a + i * 0.23, 0.07, z + 0.64, 0.076, 0.072, 0.39, glow, -2, basin, 0.47);
    }
    if (!done) light(a, 0.67, z, 2.3, glow);
    return 1.06;
  }
  if (id === 'tell2') {
    b(x, 1.09, z, 0.31, 0.31, 0.22, honey, -2, undefined, 0, 0.785);
    return 1.37;
  }
  if (id === 'floodMark') {
    b(x, 0.99, z, 0.56, 1.98, 0.33, timber, 3);
    for (let j = 0; j < 11; j++)
      b(x - 0.08, 0.24 + j * 0.15, z + 0.176, j % 4 ? 0.18 : 0.39, 0.048, 0.045, j % 4 ? ivory : glow, -2);
    return 2;
  }
  if (!nurseryReports[id]) return;
  b(x, 0.41, z, 1.26, 0.82, 0.76, slate, 4);
  b(x, 0.86, z, 1.47, 0.16, 0.91, clay, 3);
  if (id === 'middle2') {
    for (let j = 0; j < 8; j++)
      b(x, 1.43, z, 0.1, 1.14, 0.14, j % 2 ? timber : ivory, -1, undefined, 0, (j * Math.PI) / 8);
    b(x, 1.43, z + 0.13, 0.38, 0.38, 0.19, color, -2, undefined, 0, 0.785);
  } else {
    b(x, 1.29, z, 1.19, 0.81, 0.17, id === 'first2' ? soil : 0x1e5260);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const lit = done || (id === 'first2' ? i === 0 || j === 0 : i === j);
        b(
          x + i * 0.3,
          1.32 + j * 0.23,
          z + 0.11,
          0.166,
          0.15,
          0.07,
          lit ? color : slate,
          lit ? -2 : -1,
          undefined,
          0,
          id === 'last2' ? 0.785 : 0,
        );
      }
  }
  light(x, 1.37, z, 2.2, color);
  return 1.9;
}
