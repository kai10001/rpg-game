import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const coalReports: Record<string, string> = {
  see6: '破傘下的月票折了兩次。每剪一個孔，往北走的濕腳印就少一枚。',
  first6: '清水流進回收槽。洗煤溝北頭的濾網截住了一片紫色油紙。',
  middle6: '兩盞綠燈同時亮起，貨軌橋接通了北票口。',
  last6: '第一頁歪歪斜斜簽著凱爾的名字。紙背拓出兩個小小的手印，一左，一右。',
};

const iron = 0x333449,
  soot = 0x201e2d,
  brick = 0x91534e,
  brass = 0xd99b58,
  wood = 0x804234,
  gold = 0xffbd54,
  green = 0x60ffcc,
  red = 0xe34a43,
  cream = 0xffe4b4,
  violet = 0xce83ff,
  sides = [-1, 1];

// The west crossing stays open for shift workers when the weighbridge is raised.
export function coalWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 11 || a + Math.abs(z) > 20) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return x < -5 || x > 4;
  if (z === 8) return a > 8;
  if (z === -9) return x < -4 || x > 3;
  if (z === -8) return x < -8 || x > 9;
  if (z === -2) return x !== -7 && x !== -6 && !((x === 2 || x === 3) && flags.includes('middle6'));
  if (z < -2) return a > 10;
  if (x === 5 && z >= 1 && z !== 3 && z !== 6) return true;
  return x > 10 || (x < -9 && (z <= 2 || z >= 7));
}
export const coalPath = (x: number, z: number) =>
  (x === 0 && (z >= 6 || z <= -8)) ||
  (z === 6 && x >= -10 && x <= 8) ||
  (x === 8 && z >= 3 && z <= 6) ||
  (z === 3 && x >= 3 && x <= 8) ||
  (x === -8 && z <= 6 && z >= 0) ||
  (x === -7 && z <= 0 && z >= -6) ||
  (z === 0 && x >= -7 && x <= 8) ||
  (x === 2 && z <= 0 && z >= -6) ||
  (z === -6 && x >= -9 && x <= 8) ||
  (x === -2 && z <= -6 && z >= -8) ||
  (z === -8 && x >= -2 && x <= 1);

export function coalFloor(b: Box, x: number, z: number, flags: string[]) {
  if (z === -2) {
    b(x, -0.46, z, 1, 0.25, 1, iron, 7);
    for (const s of sides) {
      b(x + s * 0.25, -0.29, z, 0.16, 0.1, 1, wood);
      b(x, -0.16, z + s * 0.34, 1, 0.14, 0.082, 0xbfbdb7);
    }
    if (!coalWater(x, z, flags))
      for (let i = -1; i <= 1; i++) b(x, -0.06, z + i / 3, 1, 0.13, 0.31, x < 0 ? 0xc17b52 : 0xf6bd72, 3);
    return;
  }
  if (coalWater(x, z, flags)) return;
  const path = coalPath(x, z);
  b(x, -0.35, z, 1, 0.58, 1, iron, 4);
  b(
    x,
    -0.052,
    z,
    0.992,
    0.114,
    0.992,
    path ? 0xfcd4a0 : x > 5 && z > 0 ? 0x757b84 : z < 0 ? 0x726884 : 0xbf8171,
    path ? 0 : 4,
  );
  if (z === -1 || z === -3) b(x, 0.02, z + (z === -1 ? -0.38 : 0.38), 0.74, 0.035, 0.082, 0xffb651);
  if ((x === 5 && (z === 3 || z === 6)) || (z === 1 && x === 6))
    for (let i = -2; i <= 2; i++) b(x, 0.032, z + i * 0.18, 0.99, 0.057, 0.088, iron);
}

function wagon(b: Box, x: number) {
  b(x, 0.24, -2, 3.68, 0.45, 1.13, soot);
  for (const s of sides) {
    b(x + s * 1.16, 0.04, -1.43, 0.52, 0.55, 0.17, iron);
    b(x + s * 1.16, 0.04, -1.31, 0.2, 0.21, 0.1, brass);
  }
  b(x, 0.79, -2, 3.54, 0.91, 1.25, 0x3a6b71);
  for (let j = -2; j <= 2; j++) {
    b(x + j * 0.78, 0.8, -1.35, 0.082, 0.91, 0.08, iron);
    b(
      x + j * 0.68,
      1.32,
      -2,
      0.69,
      0.39 + 0.37 * Math.cos(j * 4) ** 2,
      0.94,
      soot,
      7,
      undefined,
      0,
      j * 0.14,
    );
  }
  b(x, 1.23, -1.34, 3.62, 0.091, 0.088, brass);
  b(x, 0.79, -1.29, 0.37, 0.37, 0.057, cream, -1, undefined, 0, 0.785);
}

// The torn canopy and the intact one at the old gate share the same red panels.
function umbrella(b: Box, x: number, z: number, torn: boolean) {
  b(x, 0.99, z, 0.078, 2.04, 0.085, brass);
  for (let i = 0; i < 4; i++) {
    const w = 1.94 - i * 0.44;
    for (const s of sides)
      b(x, 2.08 + i * 0.13, z, w * (s < 0 ? 1 : 0.69), 0.15, w * (s > 0 ? 1 : 0.69), i === 0 ? wood : red);
    b(x, 2.09 + i * 0.13, z, w * 0.16, 0.16, w + 0.025, cream);
  }
  for (let i = -2; i <= 2; i++)
    if (!torn || i !== 1) b(x + i * 0.28, 1.93, z + 0.9, 0.275, 0.21, 0.078, i % 2 ? red : cream);
  if (torn) b(x + 0.32, 1.84, z + 0.91, 0.051, 0.47, 0.052, brass, -1, undefined, 0, 0.38);
  b(x, 2.59, z, 0.085, 0.24, 0.085, brass);
}

export function coalDetails(b: Box, light: Light, flags: string[]) {
  const flow = flags.includes('first6'),
    bridge = flags.includes('middle6');
  b(0, -1.03, 0, 78, 0.21, 72, 0x575263, 4);
  // Drainage culverts carry the runoff under the two station approaches.
  for (const s of sides) {
    b(s * 9, -0.58, 10.34, 14.98, 0.21, 1.62, 0xffffff, -3);
    for (const z of [9.5, 11.21]) {
      b(s * 9, -0.46, z, 15.03, 0.74, 0.31, brick, 4);
      b(s * 9, -0.048, z, 15.1, 0.12, 0.35, 0x908790, 0);
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (2.32 + i * 2.38);
      b(x, -0.33, 9.7, 0.71, 0.56, 0.064, soot);
      for (const j of sides) b(x + j * 0.16, -0.33, 9.76, 0.067, 0.54, 0.06, iron);
    }
    b(s * 1.71, -0.33, 10.36, 0.41, 0.71, 2.18, iron, 4);
    b(s * 1.78, 0.18, 10.38, 0.16, 0.13, 2.25, brass);
    b(s * 7.1, -0.57, -10.64, 11.2, 0.71, 1.9, iron, 4);
    b(s * 7.1, -0.17, -9.73, 11.21, 0.1, 0.11, brass);
    for (let k = 0; k < 4; k++) {
      b(s * (2.4 + 2.94 * k), 0.12, -10.4, 1.74, 0.65, 0.87, wood, 3);
      b(s * (2.4 + 2.94 * k), 0.51, -10.4, 1.79, 0.13, 0.91, brass);
    }
  }
  b(0, -0.32, -12.8, 36, 0.63, 2.87, iron, 4);
  b(0, 0.046, -11.45, 35, 0.13, 0.11, brass);
  for (const [x, z] of [
    [-5, 5.53],
    [-1, 8.13],
    [3.2, 5.1],
    [9.3, 3.9],
    [-1.8, -4.3],
    [4.8, -6.8],
    [-8.63, -5.12],
  ]) {
    b(x, 0.015, z, 1.31, 0.012, 0.36, 0x4d5368);
    b(x - 0.23, 0.015, z + 0.21, 0.71, 0.012, 0.21, 0x4d5368);
    for (const s of sides) b(x + s * 0.24, 0.026, z + s * 0.084, 0.37, 0.009, 0.038, 0xbac6d0);
  }
  for (const x of [-10, 9, 13]) wagon(b, x);
  // Soot-stained flues behind the washing yard.
  for (let i = 0; i < 3; i++) {
    const x = 12.6 + i * 1.76,
      h = 4.2 + (i % 2) * 1.97;
    b(x, h / 2 - 0.7, 1, 1.16, h, 1.17, brick, 4);
    for (const dy of [-0.9, -0.53, 0]) b(x, h - 0.72 + dy, 1, 1.31, 0.18, 1.3, dy ? cream : soot);
    b(x, 1.1, 1.62, 0.52, 1.19, 0.08, iron);
    b(x, 0.88, 1.69, 0.32, 0.55, 0.09, gold, -2);
  }
  for (const s of sides) {
    for (const z of [-1.28, -2.72]) {
      const x = 2.5 + s * 1.15;
      b(x, 0.55, z, 0.13, 1.33, 0.14, iron);
      b(x, 1.36, z, 0.32, 0.4, 0.29, iron);
      b(x, 1.36, z + 0.16, 0.22, 0.2, 0.072, bridge ? green : red, -2);
      if (!bridge)
        for (let i = 0; i < 4; i++)
          b(x - s * (0.16 + i * 0.28), 0.74, z, 0.28, 0.14, 0.12, i % 2 ? red : cream);
    }
    b(-6.5 + s * 1.22, 0.77, -1.33, 0.14, 1.61, 0.14, wood);
    for (const k of sides)
      b(-6.5 + s * 1.22, 1.55, -1.33, 0.93, 0.15, 0.17, cream, -1, undefined, 0, k * 0.785);
    for (const z of [10, -10]) {
      b(s * 1.39, 0.93, z, 0.15, 1.96, 0.14, iron);
      b(s * 1.39, 1.96, z, 0.34, 0.52, 0.33, gold, -2);
      b(s * 1.39, 2.26, z, 0.48, 0.13, 0.46, iron);
      light(s * 1.39, 1.9, z, 2.25, gold);
    }
  }
  // Feed pipe, filter and settling channel. Sludge is visible until the pump starts.
  b(5, -0.24, 4.53, 0.99, 0.18, 8.06, flow ? 0xffffff : 0x483842, flow ? -3 : 7);
  for (const s of sides) b(5 + s * 0.47, 0.02, 4.53, 0.084, 0.08, 8.06, brass);
  for (let i = 0; i < 13; i++) b(5, -0.089, 1 + i * 0.57, 0.56, 0.042, 0.058, flow ? 0x68d2d7 : 0x352c34);
  b(5, -0.47, 9.15, 0.78, 0.43, 1.72, iron);
  b(5, -0.37, 9.86, 0.61, 0.19, 0.53, flow ? 0x75cfda : 0x47383a);
  b(6.64, 0.09, 2.51, 2.87, 0.18, 0.17, brass);
  for (let i = 0; i < 4; i++)
    b(5.52 + i * 0.67, 0.1, 2.51, 0.13, 0.24, 0.22, flow ? green : iron, flow ? -2 : -1);
  // A second umbrella marks the gate where the old timber has taken root.
  umbrella(b, -3.21, -7.89, false);
  for (const x of [-6.86, -3.17]) {
    b(x, 1.12, -5.68, 0.24, 2.36, 0.34, wood, 3);
    b(x, 1.87, -5.68, 0.47, 0.57, 0.44, flags.includes('stand6') ? green : gold, -2);
    b(x, 2.27, -5.68, 0.65, 0.15, 0.62, iron);
  }
  if (!flags.includes('stand6'))
    for (const x of [-6.86, -3.17]) {
      for (let j = 0; j < 6; j++)
        b(
          x + 0.16 * Math.sin(j * 1.62),
          0.23 + j * 0.26,
          -5.46,
          0.14,
          0.35,
          0.16,
          0x776341,
          -1,
          undefined,
          0,
          0.51 * Math.sin(j),
        );
      b(x + 0.12, 1.37, -5.39, 0.26, 0.12, 0.11, 0x91a452, -1, undefined, 0, 0.44);
    }
  for (let j = 0; j < 7; j++) b(-5.98 + j * 0.37, 0.028, -5.68, 0.18, 0.044, 0.31, brass);
  for (let i = 0; i < 9; i++)
    b(
      0.58 + i * 0.42,
      0.027,
      -5 + 0.4 * Math.sin(i * 3),
      0.19,
      0.035,
      0.11,
      flags.includes('raid6') ? 0x635366 : cream,
    );
  // A star of patched paper on the bench.
  b(-6.94, 0.96, 8, 0.12, 1.23, 0.12, wood);
  b(-6.94, 1.48, 8, 0.46, 0.53, 0.44, cream);
  for (const s of sides) b(-6.94, 1.48 + s * 0.31, 8, 0.48, 0.09, 0.48, red);
  if (flags.includes('paperLantern')) {
    for (let i = 0; i < 3; i++)
      b(-6.94, 1.48, 8.24, 0.4, 0.11, 0.06, violet, -2, undefined, 0, (i * Math.PI) / 3);
    light(-6.94, 1.48, 8.32, 2.33, violet);
  }
}

export function coalProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  punch?: Group,
) {
  const done = flags.includes(id),
    c = done ? green : gold;
  if (id === 'see6') {
    umbrella(b, x - 0.52, z - 0.34, true);
    b(x, 0.42, z, 1.1, 0.84, 0.76, wood, 3);
    b(x, 0.91, z, 1.21, 0.11, 0.84, brass);
    b(x, 1, z + 0.17, 0.67, 0.046, 0.38, cream);
    b(x - 0.29, 1.12, z, 0.1, 0.28, 0.18, iron);
    b(x, 1.24, z, 0.65, 0.093, 0.13, iron, -1, punch);
    b(x + 0.22, 1.16, z, 0.068, 0.11, 0.08, brass, -1, punch);
    for (let j = 0; j < 3; j++) b(x - 0.21 + j * 0.15, 1.04, z + 0.22, 0.065, 0.023, 0.064, soot);
    light(x, 1.26, z + 0.32, 1.45, c);
    return 2.66;
  }
  if (id === 'wetStar') {
    for (let j = 0; j < 3; j++) b(x, 0.19, z, 0.72, 0.085, 0.16, violet, -2, undefined, 0, (j * Math.PI) / 3);
    light(x, 0.32, z, 1.71, violet);
    return 0.66;
  }
  if (id === 'tell6') {
    b(x, 0.43, z, 1.15, 0.86, 0.74, wood, 3);
    b(x, 1.32, z, 0.83, 0.92, 0.11, cream);
    for (const s of sides) {
      b(x + s * 0.19, 1.36, z + 0.089, 0.21, 0.38, 0.08, violet);
      b(x + s * 0.066, 1.35, z + 0.094, 0.074, 0.18, 0.075, violet);
    }
    light(x, 1.39, z + 0.16, 2.4, gold);
    return 1.81;
  }
  if (!coalReports[id] && id !== 'shiftClock') return;
  b(x, 0.39, z, 1.16, 0.78, 0.76, iron, 4);
  b(x, 0.85, z, 1.29, 0.14, 0.87, brass);
  if (id === 'first6') {
    for (const s of sides) {
      b(x + s * 0.42, 1.31, z, 0.19, 0.89, 0.21, 0x458685);
      b(x + s * 0.42, 1.69, z, 0.32, 0.25, 0.33, brass);
    }
    b(x, 1.69, z, 0.88, 0.17, 0.21, brass);
    for (const s of sides) b(x, 1.34, z + 0.19, 0.76, 0.11, 0.105, c, -2, undefined, 0, s * 0.785);
    b(x, 1.34, z + 0.27, 0.23, 0.22, 0.12, iron);
  } else if (id === 'shiftClock') {
    b(x, 1.62, z, 1.09, 1.58, 0.54, wood, 3);
    b(x, 1.81, z + 0.28, 0.88, 0.88, 0.08, cream);
    const tick = flags.includes('tell6') ? Math.PI / 30 : 0;
    b(x + 0.18 * Math.sin(tick), 1.99, z + 0.35, 0.07, 0.41, 0.05, iron, -1, undefined, 0, -tick);
    b(x + 0.12, 1.91, z + 0.36, 0.35, 0.07, 0.058, iron, -1, undefined, 0, 0.56);
    b(x, 1.14, z + 0.3, 0.72, 0.14, 0.09, soot);
    b(x, 1.08, z + 0.42, 0.39, 0.37, 0.061, flags.includes('tell6') ? green : cream);
    return 2.43;
  } else {
    const ledger = id === 'last6';
    b(x, 1.47, z, 1.12, 1.09, 0.19, ledger ? cream : iron);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        b(
          x + i * 0.32,
          1.49 + j * 0.31,
          z + 0.13,
          ledger ? 0.23 : 0.19,
          ledger ? 0.082 : 0.2,
          0.081,
          done || i === j ? c : ledger ? wood : brass,
          done || i === j ? -2 : -1,
        );
    b(x, 2.06, z, 1.29, 0.14, 0.31, brass);
  }
  light(x, 1.38, z + 0.24, 1.47, c);
  return 2.15;
}
