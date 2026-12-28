import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const mintReports: Record<string, string> = {
  see8: '七根銅桿底下各刻了一個門牌。除了最後一顆，每顆算珠背後都有一道深深的指印。',
  first8: '爐班簿攤到七年前的夜班。那一格的名字被燙穿了，紙背還留著一個「凱」字。',
  middle8: '兩片橋板咬合了。推錢車能從北庫直達算盤，不必再繞西邊的收費口。',
  last8: '冷水漫過銅坯，一張張人臉從水汽裡浮起，往北庫飄去。',
};

const channel = (z: number) => z === -1 || z === -2;
export function mintWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a > 11) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return a > 6;
  if (z === -9) return a > 5;
  if (Math.abs(z) === 8) return a > 9;
  if (z >= 6 || z <= -6) return a > 10;
  if (channel(z)) return x !== -7 && x !== 9 && !(x === 0 && flags.includes('middle8'));
  return false;
}
export const mintPath = (x: number, z: number) =>
  (x === 0 && (z >= 5 || z <= 1)) ||
  (z === 6 && x >= -10 && x <= 9) ||
  (x === -7 && z >= -3 && z <= 6) ||
  (z === -3 && x >= -7 && x <= 9) ||
  (z === 1 && x >= 0 && x <= 9) ||
  (x === 9 && z >= -7 && z <= 1) ||
  (z === -6 && x >= -8 && x <= 9);

const iron = 0x343044,
  dark = 0x211c31,
  copper = 0xb75933,
  gold = 0xf4ac4d,
  cream = 0xffe6ad,
  teal = 0x197b80,
  wood = 0x753b36,
  red = 0xab374c,
  hot = 0xff8034,
  cold = 0x60ffe5,
  sides = [-1, 1];

export function mintFloor(b: Box, x: number, z: number, flags: string[]) {
  if (mintWater(x, z, flags)) return;
  if (channel(z)) {
    for (const s of sides) {
      b(x + s * 0.24, -0.08, z, 0.46, 0.16, 1, x === 0 ? teal : wood, 3);
      b(x + s * 0.43, 0.027, z, 0.08, 0.054, 1, gold);
    }
    return;
  }
  const path = mintPath(x, z),
    deck = z >= 6 || z <= -9;
  const tile = deck ? 0x976044 : z <= -3 ? 0x606781 : x < 0 ? 0x9c605b : 0x528589;
  b(x, -0.32, z, 0.991, 0.64, 0.991, path ? 0xf6c680 : tile, deck ? 3 : path ? 0 : 4);
  if (z === -3 || z === 0) b(x, 0.014, z + (z === 0 ? -0.42 : 0.42), 0.84, 0.024, 0.1, path ? cream : gold);
  if (path && (z === 6 || z === -3 || z === -6))
    for (const s of sides) b(x, 0.013, z + s * 0.33, 1, 0.025, 0.044, copper);
}

// The seven shutters follow the actual milestones, even if the valves are repaired early.
export function mintPress(b: Box, p: Group, x: number, z: number, flags: string[]) {
  b(x, 0.38, z, 4.92, 0.76, x === 0 ? 2.88 : 0.94, wood, 3);
  if (x !== 0) {
    for (const s of sides) {
      const a = x + 1.18 * s;
      b(a, 1.3, z, 2.26, 1.19, 0.84, iron, -1, p);
      for (let i = 0; i < 3; i++) {
        b(a, 0.94 + i * 0.36, z + 0.42, 2.08, 0.29, 0.05, s < 0 ? teal : red, -1, p);
        b(a, 0.94 + i * 0.36, z + 0.47, 0.43, 0.11, 0.06, gold, -1, p);
      }
      if (!flags.includes('stand8')) {
        b(a, 2.03, z, 1.02, 0.24, 0.8, s < 0 ? teal : red, -1, p);
        b(a, 2.03, z + 0.406, 0.9, 0.14, 0.04, cream, -1, p);
        b(a - 0.21, 2.17, z, 0.12, 0.05, 0.8, gold, -1, p);
      }
    }
    return;
  }
  b(0, 0.78, z, 5, 0.15, 2.96, gold);
  b(0, 0.89, z, 4.82, 0.13, 2.84, dark);
  b(0, 1.99, z - 0.91, 4.81, 2.1, 0.32, iron, -1, p);
  for (const s of sides) {
    b(s * 2.33, 2, z - 0.9, 0.19, 2.41, 0.58, copper, -1, p);
    b(s * 2.33, 3.28, z - 0.9, 0.27, 0.22, 0.68, gold, -1, p);
  }
  for (const y of [1, 2.07, 3.04]) b(0, y, z - 0.69, 4.8, 0.13, 0.21, gold, -1, p);
  const steps = ['see8', 'first8', 'raid8', 'middle8', 'last8', 'stand8', 'tell8'];
  steps.forEach((id, i) => {
    const a = (i - 3) * 0.63,
      lit = flags.includes(id),
      y = lit ? 1.78 : 1.28;
    b(a, 1.55, z - 0.6, 0.06, 1, 0.06, cream, -1, p);
    b(a, y, z - 0.6, 0.49, 0.31, 0.35, lit ? gold : i === 6 ? red : copper, -1, p);
    b(a, y + 0.02, z - 0.6, 0.51, 0.069, 0.36, lit ? cream : gold, -1, p);
    b(a, 2.55, z - 0.69, 0.52, 0.71, 0.1, wood, -1, p);
    for (const s of sides)
      b(a + s * 0.104, 2.54, z - 0.62, 0.164, 0.47, 0.05, lit ? 0xffcb62 : dark, lit ? -2 : -1, p);
    b(a, 0.99, z + 0.33, 0.5, 0.08, 1.41, teal);
    for (let j = 0; j < 3; j++) b(a, 1.07, z + 0.76 - j * 0.4, 0.31, 0.085, 0.31, j < i % 3 ? gold : copper);
  });
}

export function mintDetails(b: Box, light: Light, flags: string[]) {
  b(0, -1.22, 0, 65, 0.22, 65, 0x514a59, 7);
  b(0, -0.45, -1.5, 32, 0.21, 1.98, 0x28566f, -3);
  // A siding passes beneath the southern footbridge.
  for (let i = -18; i <= 18; i++) b(i * 0.86, -0.93, 11.88, 0.2, 0.17, 2.47, wood, 3);
  for (const s of sides) {
    b(0, -0.79, 11.88 + s * 0.84, 32, 0.14, 0.12, 0xb79d87);
    for (let j = 0; j < 3; j++) {
      const a = s * (3.86 + j * 3.56);
      b(a, -0.43, 11.88, 3.34, 0.46, 2.19, iron);
      for (const k of sides) {
        b(a + k * 1.52, -0.04, 11.88, 0.2, 0.67, 2.22, copper);
        b(a, -0.04, 11.88 + k * 1.04, 3.27, 0.54, 0.14, teal);
        b(a + k * 0.65, 0.04, 11.88, 1.17, 0.55, 1.38, s > 0 ? copper : dark, 4);
        b(a + k * 0.65, 0.32, 11.88, 0.11, 0.08, 1.4, gold);
      }
    }
  }
  const cool = flags.includes('last8');
  for (const s of sides) {
    for (const edge of [-10, 10]) {
      b(s * 1.46, 0.21, edge, 0.13, 0.48, 2.96, iron);
      b(s * 1.46, 0.49, edge, 0.17, 0.1, 2.96, gold);
    }
    for (let i = 0; i < 6; i++) {
      const a = s * (2.01 + i * 1.81),
        z = i < 3 ? 9.46 : i < 5 ? 8.46 : 7.46;
      b(a, 0.21, z, 0.12, 0.49, 0.12, iron);
      b(a, 0.49, z, 1.83, 0.083, 0.11, copper);
    }
    // Feed the furnace from the west and return the cooled blanks on the east.
    b(s * 12.83, -0.6, 0, 2.42, 0.72, 21, iron, 4);
    for (const k of sides) b(s * 12.83 + k * 0.72, -0.19, 0, 0.085, 0.14, 21, cream);
    for (const z of [-7, -4, 1, 4, 7]) {
      b(s * 12.83, 0.14, z, 2.02, 0.65, 2.41, wood, 3);
      for (const k of sides) b(s * 12.83 + k * 0.93, 0.56, z, 0.19, 0.94, 2.41, iron);
      for (let i = -1; i <= 1; i++) b(s * 12.83, 0.63, z + i * 0.71, 1.59, 0.35, 0.58, s < 0 ? dark : copper);
    }
    b(5 + s * 1.27, 0.19, -0.25, 1.88, 0.37, 0.46, iron);
    b(5 + s * 1.27, 0.39, -0.25, 1.69, 0.07, 0.31, cool ? cold : hot, -2);
    b(5 + s * 1.27, 0.08, -0.86, 0.32, 0.31, 1.43, copper);
    b(5 + s * 1.27, -0.15, -1.49, 0.19, 0.48, 0.15, cool ? cold : dark, cool ? -2 : -1);
    b(-7 + s * 0.81, 0.65, -1.5, 0.13, 1.49, 0.17, iron);
    b(-7 + s * 0.81, 1.39, -1.5, 0.24, 0.21, 0.29, flags.includes('raid8') ? cold : hot, -2);
    if (!flags.includes('middle8')) b(0, 0.13, -1.5 + s * 1.06, 1, 0.29, 0.15, gold);
  }
  light(5, 0.48, -0.23, 2, cool ? cold : hot);
  light(0, 1.72, 3.35, 2.8, flags.includes('tell8') ? cream : hot);
  if (flags.includes('mintRefund')) {
    b(-4.07, 0.91, 8, 0.96, 0.04, 0.73, cream);
    for (const s of sides) {
      const a = -4.07 + s * 0.21;
      b(a, 1.02, 8, 0.35, 0.18, 0.56, gold);
      for (const k of sides) b(a, 1.12, 8 + k * 0.12, 0.23, 0.03, 0.05, copper);
    }
  }
}

export function mintProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const lit = flags.includes(id),
    c = lit ? cold : gold;
  if (id === 'see8') {
    b(x, 0.34, z, 1.14, 0.68, 0.74, wood, 3);
    b(x, 0.71, z, 1.19, 0.09, 0.8, gold);
    if (flags.includes('vow1-1')) {
      for (let i = -1; i <= 1; i++) {
        b(x + i * 0.35, 0.89, z, 0.31, 0.31, 0.44, cream);
        b(x + i * 0.35, 0.89, z, 0.061, 0.33, 0.45, red);
      }
    } else {
      for (const s of sides) b(x + s * 0.46, 0.99, z, 0.09, 0.55, 0.32, copper);
      for (let j = 0; j < 3; j++) {
        b(x, 0.86 + j * 0.16, z, 0.88, 0.04, 0.04, iron);
        for (let k = 0; k < 3; k++)
          b(
            x + k * 0.15 - 0.35 + (flags.includes('vow1-0') || (lit && j !== 2) ? 0.41 : 0),
            0.86 + j * 0.16,
            z,
            0.13,
            0.14,
            0.18,
            j === 2 ? red : gold,
          );
      }
      if (flags.includes('vow1-0')) {
        for (const s of sides) b(x, 0.77, z + s * 0.27, 0.72, 0.04, 0.19, cream);
      }
    }
    return 1.28;
  }
  if (id === 'tell8') {
    for (const s of sides) {
      b(x + s * 0.239, 0.42, z, 0.46, 0.81, 0.66, s < 0 ? teal : red);
      b(x + s * 0.239, 0.85, z, 0.4, 0.053, 0.56, cream);
      for (let i = 0; i < 3; i++) b(x + s * 0.239, 0.89, z + (i - 1) * 0.14, 0.29, 0.025, 0.044, wood);
    }
    light(x, 0.94, z, 1.6, cream);
    return 0.94;
  }
  if (!['first8', 'middle8', 'last8', 'mintWeight', 'mintCopy'].includes(id)) return;
  b(x, 0.36, z, 1.13, 0.72, 0.82, iron);
  b(x, 0.74, z, 1.2, 0.09, 0.86, copper);
  if (id === 'mintWeight') {
    b(x, 0.99, z, 0.59, 0.44, 0.58, iron);
    b(x, 1.24, z, 0.25, 0.15, 0.24, gold);
    b(x + 0.23, 0.86, z + 0.24, 0.32, 0.09, 0.36, cream);
    return 1.32;
  } else if (id === 'first8' || id === 'mintCopy') {
    for (const s of sides) {
      b(x + s * 0.26, 0.85, z, 0.49, 0.12, 0.71, cream);
      for (let i = -1; i <= 1; i++) b(x + s * 0.26, 0.93, z + i * 0.18, 0.32, 0.033, 0.053, wood);
    }
    b(x + 0.34, 0.96, z + 0.24, 0.13, 0.039, 0.12, red);
    if (id === 'mintCopy') return 1;
  } else if (id === 'last8') {
    for (const s of sides) {
      b(x + s * 0.41, 1, z, 0.23, 0.5, 0.24, copper);
      b(x + s * 0.41, 1.26, z, 0.34, 0.09, 0.32, gold);
    }
    b(x, 1.19, z, 0.77, 0.18, 0.2, c, -2);
    b(x, 1.39, z, 0.12, 0.4, 0.14, iron);
    b(x, 1.57, z, lit ? 0.18 : 0.69, 0.12, lit ? 0.69 : 0.18, red);
  } else {
    for (const s of sides) {
      b(x + s * 0.41, 0.89, z, 0.22, 0.21, 0.7, gold);
      b(x, 1.23 + s * 0.32, z, 0.91, 0.13, 0.16, copper);
      b(x + s * 0.39, 1.23, z, 0.13, 0.66, 0.16, copper);
      b(x, 1.23, z, 0.1, 0.84, 0.11, c, -1, undefined, 0, s * 0.86);
    }
    b(x, 1.23, z, 0.29, 0.26, 0.3, teal);
  }
  b(x, 0.58, z + 0.43, 0.72, 0.09, 0.06, c, -2);
  light(x, 0.68, z + 0.46, 1.2, c);
  return id === 'first8' ? 1 : 1.63;
}
