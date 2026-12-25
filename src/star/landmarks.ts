import type { Group } from 'three';
import type { Structure } from './maps';

export type Box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  mat?: number,
  parent?: Group,
  tilt?: number,
  roll?: number,
) => void;
export type Light = (x: number, y: number, z: number, size: number, c: number) => void;
const dye = [0x337f82, 0x93394c, 0x496795, 0x78436c, 0x3b3562];
const lamps = [0x63f7ef, 0xffaf62, 0xaddaff, 0xf9a8db, 0xffcd85];
const woods = 0x693f36,
  iron = 0x423443,
  copper = 0xcc8543,
  ivory = 0xffdda1;
const landmarks = [
  'market',
  'horn',
  'plant',
  'laundry',
  'rib',
  'sail',
  'market',
  'crate',
  'abacus',
  'track',
  'bench',
  'crate',
  'drum',
  'laundry',
  'horn',
  'laundry',
  'pipe',
  'sail',
  'fountain',
  'type',
  'press',
  'sail',
  'plant',
  'bench',
  'fountain',
  'market',
  'type',
  'laundry',
  'sail',
  'drum',
];
export function furnish(n: number, [x, z, w]: Structure, b: Box, parent: Group) {
  const r = Math.floor(n / 6),
    k = landmarks[n],
    cloth = dye[r],
    shine = lamps[r];
  const put = (
    u: number,
    y: number,
    v: number,
    a: number,
    h: number,
    d: number,
    c: number,
    lit = false,
    tilt = 0,
    roll = 0,
  ) => b(x + u, y, z + v, a, h, d, c, lit ? -2 : -1, parent, tilt, roll);
  const sides = [-1, 1];
  const arch = (radius: number, y: number, color: number) => {
    for (let i = 0; i < 20; i++) {
      const t = (i * Math.PI) / 10;
      put(Math.sin(t) * radius, y + Math.cos(t) * radius, 0, 0.32, 0.12, 0.27, color, i % 5 === 0, 0, -t);
    }
  };
  put(0, 0.16, 0, w + 0.24, 0.32, 1.12, iron);
  put(0, 0.34, 0, w + 0.14, 0.1, 1.02, copper);
  switch (k) {
    case 'market':
      for (const i of sides) put(i * 0.87, 1.4, 0, 0.13, 2.8, 0.14, woods);
      for (let j = -4; j <= 4; j++) {
        const c = j % 2 ? cloth : ivory;
        put(j * 0.31, 2.5, 0, 0.31, 0.13, 1.86, c, false, 0.32);
        put(j * 0.31, 2.12, 0.88, 0.31, 0.27, 0.08, c);
      }
      put(0, 0.77, 0, 2.2, 0.57, 1, woods);
      for (let i = -3; i <= 3; i++) {
        put(0.26 * i, 1.14, 0, 0.2, 0.17, 0.77, r === 0 ? 0x80d4cc : 0xf69148);
        if (!r) put(0.26 * i, 1.22, 0.18, 0.07, 0.06, 0.08, iron);
      }
      break;
    case 'laundry':
    case 'sail':
      for (const i of sides) put(0.9 * i, 1.8, 0, 0.1, 3.6, 0.14, woods);
      put(0, 3.35, 0, 2.25, 0.07, 0.1, copper);
      for (let j = 0; j < 9; j++) {
        const c = k === 'sail' ? cloth : j % 3 === 0 ? cloth : ivory;
        put(0.2 * j - 0.8, 2.56 + Math.sin(j) * 0.09, Math.cos(j) * 0.08, 0.2, 1.5, 0.08, c);
        put(0.2 * j - 0.8, 1.84 + Math.sin(j) * 0.09, Math.cos(j) * 0.08, 0.2, 0.08, 0.11, shine, true);
      }
      break;
    case 'plant':
      for (let i = 0; i < 3; i++) {
        put(0, 0.34 + i * 0.38, -0.32 * i, 2, 0.47, 0.38, woods);
        for (let j = -3; j <= 3; j++) {
          const y = 0.75 + i * 0.38;
          put(0.26 * j, y, -0.32 * i, 0.09, 0.42, 0.09, 0x549964, false, 0, 0.4 * Math.cos(j));
          put(0.26 * j, y + 0.25, -0.32 * i, 0.19, 0.14, 0.17, (i + j) % 2 ? ivory : shine, true);
        }
      }
      break;
    case 'abacus':
    case 'type':
    case 'press':
      for (const i of sides) put(i * 0.99, 1.45, 0, 0.18, 2.34, 0.26, woods);
      for (let j = 0; j < 6; j++) {
        put(0, 0.55 + j * 0.39, 0, 2.22, 0.07, 0.1, copper);
        for (let i = 0; i < 4; i++)
          put(
            -0.76 + i * 0.28 + (i < j % 5 ? 0 : 0.57),
            0.55 + j * 0.39,
            0,
            0.21,
            0.25,
            0.25,
            i % 2 ? cloth : ivory,
          );
      }
      if (k === 'press') put(0, 3, 0, 2.44, 0.55, 0.64, iron);
      break;
    case 'bench':
    case 'track':
    case 'crate':
      for (const j of sides) put(j * 0.8, 0.64, 0, 0.27, 0.65, 0.76, iron);
      put(0, 0.93, 0, 2.48, 0.17, 1, woods);
      if (k === 'bench') put(0, 1.36, -0.45, 2.45, 0.7, 0.13, cloth);
      else
        for (let i = 0; i < (k === 'crate' ? 4 : 1); i++) {
          const u = ((i % 2) - 0.5) * 1.04,
            y = 1.32 + 0.61 * Math.floor(i / 2);
          put(u, y, 0, 0.99, 0.58, 0.78, i % 2 ? cloth : woods);
          for (const j of sides) put(u + j * 0.25, y, 0, 0.075, 0.63, 0.81, copper);
          put(u, y, 0.43, 0.22, 0.17, 0.05, ivory, true);
        }
      break;
    case 'rib':
    case 'pipe':
    case 'horn':
      for (let i = -3; i <= 3; i++) {
        const h = 1.1 + (k === 'rib' ? Math.abs(i) : 3 - Math.abs(i)) * 0.7;
        put(i * 0.29, h / 2 + 0.4, 0, 0.21, h, 0.32, k === 'rib' ? ivory : copper, false, 0, i * 0.047);
        put(i * 0.29 - i * h * 0.02, h + 0.4, 0, 0.28, 0.15, 0.42, shine, true);
      }
      break;
    case 'fountain':
    case 'drum':
      for (let i = 0; i < 4; i++) put(0, 0.4 + i * 0.14, 0, 2 - i * 0.2, 0.14, 1.22, i % 2 ? iron : cloth);
      arch(0.94, 1.88, copper);
      arch(0.76, 1.88, shine);
      put(0, 1.88, 0, 0.4, 0.4, 0.38, ivory, true, 0, 0.785);
  }
}
// District-specific paving, harbour lights and banners. Pillars sit outside the road.
export function avenue(n: number, b: Box, light: Light, open: (x: number, z: number) => boolean) {
  const r = Math.floor(n / 6),
    cloth = dye[r],
    shine = lamps[r],
    pattern = n % 6;
  for (const k of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = k * (j * 1.65 + 2.08),
        z = 11.65;
      b(x, 0.12, z, 1.63, 0.24, 0.3, woods);
      b(x, 0.47, z, 0.16, 0.89, 0.17, copper);
      b(x, 0.69, z, 1.64, 0.09, 0.09, woods);
      if (j % 2 === 0) {
        b(x, 1.1, z, 0.26, 0.35, 0.26, shine, -2);
        light(x, 1.1, z, 2, shine);
      }
    }
    for (let z = -10; z <= 10; z++) {
      if (!open(k, z)) continue;
      b(k * 1.26, 0.015, z, 0.08, 0.03, 0.96, 0xe7c48a);
      if ((z + pattern) % 3 === 0) b(k * 0.98, 0.024, z, 0.13, 0.034, 0.13, shine, -2);
    }
    for (const z of [-6, 0, 6]) {
      const x = k * 4.8;
      if (!open(k * 5, z)) continue;
      for (let j = 0; j < 12; j++)
        b(
          x + Math.sin(j * 4) * 0.8,
          0.035,
          z + Math.cos(j * 4) * 0.82,
          0.17,
          0.03,
          0.1,
          j % 3 ? cloth : shine,
          j % 3 ? -1 : -2,
        );
    }
  }
  // Chapter landmarks at the entry to each district.
  for (const z of [-10, 9]) {
    for (const side of [-1, 1]) {
      const x = side * 2.03;
      b(x, 1.81, z, 0.17, 3.62, 0.17, iron);
      b(x, 3.69, z, 0.32, 0.22, 0.31, copper);
      b(x, 3.91, z, 0.2, 0.21, 0.2, shine, -2);
      b(x, 3.2, z, 0.98, 0.09, 0.13, woods);
      for (let j = 0; j < 5; j++)
        b(x + 0.16 * (j - 2), 2.42, z, 0.159, 1.4 - 0.17 * Math.abs(j - 2), 0.08, j % 4 ? cloth : copper);
      b(x, 2.5, z + 0.06, 0.3, 0.3, 0.04, ivory, -2, undefined, 0, 0.785);
      light(x, 3.9, z, 2.4, shine);
    }
    for (let j = -6; j <= 6; j++) {
      const x = 0.29 * j,
        y = 3.84 - 0.56 * Math.cos(x * 0.8);
      b(x, y, z, 0.31, 0.04, 0.045, copper);
      if ((j + pattern) % 3 === 0) {
        b(x, y - 0.18, z, 0.18, 0.31, 0.18, ivory, -2);
        light(x, y - 0.23, z, 1.45, 0xff9e52);
      }
    }
  }
}

export function northGateProp(id: 'plaque' | 'bell', x: number, y: number, z: number, box: Box, flags: string[]) {
  const timber = 0x502e30, iron = 0x352d39, brass = 0xd69854;
  if (id === 'plaque') {
    box(x,y+0.12,z,1.55,0.24,0.76,0x9c9090,4);
    box(x,y+1.12,z,1.23,1.84,0.35,0x575267);
    box(x,y+1.12,z+0.19,1.07,1.58,0.07,iron);
    for(const side of [-1,1]) box(x+side*0.61,y+1.12,z,0.12,1.86,0.44,0xb6a99f);
    box(x,y+2.06,z,1.45,0.16,0.57,0xb6a99f,4);
    for(let j=0;j<12;j++){
      box(x-0.37,y+1.81-j*0.103,z+0.25,0.07,0.054,0.05,brass);
      box(x+0.02,y+1.81-j*0.103,z+0.25,0.46+j%3*0.12,0.039,0.05,0xe6d8bf);
    }
    box(x, y + 0.47, z + 0.25, 0.86, 0.16, 0.07, 0x171727);
    if (flags.includes('sunrise')) {
      box(x, y + 0.47, z + 0.32, 0.79, 0.19, 0.06, 0xd59c5b, 3);
      box(x, y + 0.54, z + 0.36, 0.045, 0.045, 0.03, iron);
    }
    return;
  }
  for (const side of [-1, 1]) {
    const post = x + side * 0.68;
    box(post, y + 0.12, z, 0.34, 0.24, 0.54, 0xb6a89c, 0);
    box(post, y + 0.86, z, 0.13, 1.46, 0.16, timber);
    box(post, y + 1.37, z, 0.17, 0.08, 0.2, brass);
    box(x, y + 1.65, z + side * 0.16, 1.93, 0.1, 0.42, 0xffffff, 5, undefined, side * 0.45);
  }
  box(x, y + 1.49, z, 1.78, 0.14, 0.21, timber);
  box(x, y + 1.76, z, 1.96, 0.08, 0.12, timber);
  for (let i = 0; i < 3; i++) {
    const cx = x + (i - 1) * 0.39, size = 0.32 - i * 0.04;
    box(cx, y + 1.3, z, 0.045, 0.31, 0.045, iron);
    const lit=flags.includes(['roof','flame','stone'][i]);
    box(cx, y + 1.14, z, size * 0.72, size, size * 0.72, lit?0xffd565:0xb07842,lit?-2:-1);
    box(cx, y + 1.14 - size / 2, z, size, 0.07, size, brass);
    box(cx, y + 1.05 - size / 2, z, 0.07, 0.13, 0.07, timber);
  }
  box(x, y + 0.55, z + 0.08, 1.32, 0.31, 0.16, timber);
  box(x, y + 0.56, z + 0.18, 0.91, 0.23, 0.04, 0xd8b886, -1, undefined, -0.2);
  for (const i of [-1, 0, 1]) box(x + i * 0.25, y + 0.56 + i * 0.04, z + 0.22, 0.1, 0.06, 0.03, iron);
}
