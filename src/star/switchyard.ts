import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const switchReports: Record<string, string> = {
  see9: '卸下的拉桿還拴著一股細鋼索。順著磚縫看過去，它在椅腳旁打了個結。',
  first9: '冰塊從岔槽裡滑出去。西端的尖軌貼緊了正線，凍在底下的那隻舊手套也露了出來。',
  middle9: '最後一顆星對準北口，跨線橋落在東臺上。兩班人終於不用繞場交接了。',
  last9: '閉塞器壓出一枚通車印。北口亮起綠燈，南邊的值班椅底下傳來一聲「喀」。',
};

const pit = (z: number) => z >= -6 && z <= 2;
export function switchGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 11) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return a > 6;
  if (z === -9) return a > 4;
  if (Math.abs(z) === 8) return a > 8;
  if (z === -7 || z >= 6) return a > 10;
  if (!pit(z)) return false;
  if (z === -3 && flags.includes('middle9')) return false;
  return a <= (z <= -5 ? 2 : 1);
}
export const switchPath = (x: number, z: number) =>
  (x === 0 && (z >= 7 || z <= -8)) ||
  (z === 7 && Math.abs(x) <= 8) ||
  (z === 3 && Math.abs(x) <= 8) ||
  (x === -6 && z >= -3 && z <= 7) ||
  (x === 6 && z >= 0 && z <= 7) ||
  (z === 1 && x >= 6 && x <= 10) ||
  (x === 10 && z >= -3 && z <= 1) ||
  (z === -3 && x >= -9 && x <= 10) ||
  (x === -9 && z >= -3 && z <= 1) ||
  (z === 1 && x >= -9 && x <= -6) ||
  (Math.abs(x) === 5 && z >= -7 && z <= -3) ||
  (z === -7 && x >= -8 && x <= 5) ||
  (z === -8 && Math.abs(x) <= 2);

const brick = 0x9d4539,
  wood = 0x774035,
  oak = 0xb47343,
  iron = 0x373347,
  night = 0x1b2035,
  brass = 0xe79a43,
  linen = 0xffebbe,
  rail = 0xb2b5bc,
  red = 0xc7393e,
  green = 0x198577,
  amber = 0xffaa42,
  go = 0x69ffe2,
  stop = 0xff543a,
  sides = [-1, 1];

export function switchFloor(b: Box, x: number, z: number, flags: string[]) {
  if (switchGap(x, z, flags)) return;
  const a = Math.abs(x),
    path = switchPath(x, z);
  if (z === -3 && a <= 1) {
    for (const k of [-1, 0, 1]) b(x + k / 3, -0.08, z, 0.308, 0.16, 1, oak, 3);
    for (const s of sides) b(x, 0.036, z + s * 0.43, 1, 0.07, 0.09, brass);
    return;
  }
  const work = pit(z);
  b(
    x,
    -0.55,
    z,
    0.997,
    1.1,
    0.997,
    path ? 0xe7b97a : work ? (x < 0 ? 0x6a6674 : 0x976258) : 0xb05f48,
    path ? 0 : 4,
  );
  if (work && a === (z <= -5 ? 3 : 2) && z !== -3)
    b(x - Math.sign(x) * 0.4, 0.022, z, 0.13, 0.038, 0.78, linen);
  if (path && (z === 7 || z === -3)) b(x, 0.014, z + 0.36, 1, 0.026, 0.065, wood);
  if (Math.abs(x) === 6 && z >= 3 && z <= 7) b(x + 0.39, 0.016, z, 0.052, 0.028, 1, brass);
}

// The backrest pivots over the gap behind the seat, leaving the pedal accessible from the aisle.
export function switchDesk(b: Box, p: Group, x: number, z: number, flags: string[]) {
  if (x === 1.5) {
    const flat = flags.includes('tell9');
    for (const s of sides) {
      for (const t of sides) b(x - 0.5 + t * 0.36, 0.39, z + s * 0.36, 0.12, 0.78, 0.12, wood);
      b(x - 0.03, 0.85, z + s * 0.41, 0.16, 0.19, 0.15, brass);
      b(
        flat ? x + 0.45 : x - 0.03,
        flat ? 0.81 : 1.38,
        z + s * 0.41,
        flat ? 1 : 0.13,
        flat ? 0.13 : 1.1,
        0.12,
        wood,
        -1,
        p,
      );
      if (flat) b(x + 0.85, 0.39, z + s * 0.36, 0.11, 0.78, 0.12, wood);
    }
    b(x - 0.5, 0.79, z, 0.98, 0.17, 0.94, oak, 3);
    b(x - 0.53, 0.91, z, 0.8, 0.1, 0.71, green);
    for (let i = 0; i < 3; i++)
      b(
        flat ? x + 0.14 + i * 0.32 : x - 0.03,
        flat ? 0.84 : 1.09 + i * 0.33,
        z,
        flat ? 0.3 : 0.12,
        flat ? 0.12 : 0.3,
        0.82,
        oak,
        3,
        p,
      );
    if (flat) b(x + 0.46, 0.95, z, 0.79, 0.11, 0.71, green);
    return;
  }
  b(x, 0.41, z, 4.96, 0.82, 0.75, brick, 4);
  b(x, 0.86, z, 5, 0.12, 0.83, brass);
  b(x, 1.89, z - 0.32, 4.95, 2.05, 0.33, brick, 4, p);
  b(x, 1.96, z - 0.11, 4.55, 1.57, 0.14, night, -1, p);
  b(x, 3.01, z - 0.28, 5.17, 0.2, 0.86, iron, -1, p);
  for (let j = 0; j < 3; j++) {
    const y = 1.49 + j * 0.45,
      ready = flags.includes(['first9', 'middle9', 'last9'][j]);
    b(0, y, z, 4.09, 0.054, 0.05, ready ? go : brass, ready ? -2 : -1, p);
    for (const s of sides) {
      b(s * 2, y, z + 0.04, 0.19, 0.19, 0.07, ready ? go : stop, -2, p);
      if (j < 2)
        b(s * (j === 0 ? 0.98 : 0.38), y + 0.22, z + 0.07, 0.78, 0.064, 0.06, linen, -1, p, 0, s * 0.6);
    }
  }
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.83;
    b(a, 1, z + 0.15, 0.45, 0.14, 0.29, iron);
    if (i !== -1) {
      b(a, 1.26, z + 0.19, 0.07, 0.54, 0.07, rail, -1, p, 0, i < 0 ? -0.18 : 0.18);
      b(a + (i < 0 ? 0.05 : -0.05), 1.54, z + 0.19, 0.24, 0.13, 0.15, i % 2 ? green : red, -1, p);
    }
  }
}

function semaphore(b: Box, x: number, z: number, clear: boolean, dir: number) {
  b(x, 1.25, z, 0.12, 2.62, 0.12, iron);
  for (const h of [0.43, 0.94, 1.45]) b(x, h, z, 0.14, 0.24, 0.14, linen);
  b(x, 2.19, z, 0.48, 0.57, 0.24, iron);
  b(x, 2.19, z + 0.13, 0.29, 0.29, 0.05, clear ? go : stop, -2);
  const angle = clear ? dir * 0.8 : 0;
  b(
    x + dir * (clear ? 0.53 : 0.74),
    clear ? 2.74 : 2.2,
    z,
    1.26,
    0.24,
    0.14,
    clear ? green : red,
    -1,
    undefined,
    0,
    angle,
  );
  b(x + dir * (clear ? 0.77 : 1.08), clear ? 2.99 : 2.2, z, 0.14, 0.25, 0.16, linen, -1, undefined, 0, angle);
}

export function switchDetails(b: Box, light: Light, flags: string[]) {
  const stopped = flags.includes('flagStopped'),
    open = flags.includes('last9');
  b(0, -1.36, 0, 62, 0.3, 62, 0x423e52, 7);
  // The two sidings diverge below the footbridge. The white track marks the selected points.
  for (let i = 0; i < 18; i++) {
    const z = 2.45 - i * 0.59;
    b(0, -1.07, z, z < -4.5 ? 4.67 : 2.7, 0.17, 0.21, wood, 3);
  }
  for (const s of sides) {
    for (let i = 0; i < 42; i++) {
      const z = 2.49 - i * 0.25,
        a = Math.max(0, -z - 1) * 0.2;
      if (a === 0 && s === 1) continue;
      for (const t of sides)
        b(
          a * s + t * 0.57,
          -0.9,
          z,
          0.108,
          0.18,
          0.28,
          s === (flags.includes('first9') ? 1 : -1) ? linen : rail,
        );
    }
    for (const z of [-8.37, 3.43]) {
      b(0, -0.07, z, 5.05, 0.16, 0.11, brass);
      for (let i = -2; i <= 2; i++) b(i, 0.031, z, 0.28, 0.056, 0.145, iron);
    }
    for (const z of [-10.17, 10.17]) {
      b(s * 1.48, 0.23, z, 0.13, 0.54, 2.66, brick, 4);
      b(s * 1.48, 0.54, z, 0.18, 0.098, 2.76, brass);
    }
    b(s * 12.73, -0.76, 0, 2.39, 0.72, 27, iron, 4);
    for (let i = -15; i <= 15; i++) b(s * 12.73, -0.36, i * 0.84, 2.28, 0.13, 0.19, wood, 3);
    for (const t of sides) b(s * 12.73 + t * 0.71, -0.25, 0, 0.092, 0.15, 27, rail);
    for (let i = 0; i < 5; i++) {
      const x = s * (2.53 + i * 1.78),
        z = i < 3 ? 9.48 : i === 3 ? 8.48 : 7.48;
      b(x, 0.18, z, 1.76, 0.49, 0.21, brick, 4);
      b(x, 0.46, z, 1.79, 0.12, 0.25, oak);
      b(x + s * 0.8, 0.36, z, 0.24, 0.79, 0.27, brick, 4);
      b(x + s * 0.8, 0.79, z, 0.31, 0.12, 0.34, iron);
    }
    b(s * 6.58, -0.45, 11.4, 9.77, 0.48, 1.95, brick, 4);
    for (let j = 0; j < 4; j++) {
      const x = s * (2.98 + j * 2.37);
      b(x, -0.16, 11.4, 1.93, 0.21, 1.57, night);
      for (const t of sides) b(x + t * 0.71, 0.01, 11.4, 0.09, 0.19, 1.56, brass);
      for (let k = -1; k <= 1; k++) b(x, 0.05, 11.4 + k * 0.47, 1.18, 0.14, 0.26, j % 2 ? rail : wood);
    }
    b(s * 0.18, 0.027, 5.67, 0.29, 0.044, 0.48, 0x65433c);
    if (!flags.includes('middle9')) b(s * 1.58, 0.17, -3, 0.21, 0.33, 0.92, brass);
  }
  semaphore(b, -1.68, 0.13, flags.includes('first9'), 1);
  semaphore(b, 1.73, -6.2, open, -1);
  semaphore(b, 11.58, 0.65, !stopped, 1);
  b(12.73, -0.145, 2.74, 2.19, 0.05, 0.19, linen);
  const cartZ = stopped ? 1.24 : -2.16;
  b(12.73, 0.075, cartZ, 2.03, 0.33, 2.38, brass);
  for (const s of sides) {
    b(12.73 + s * 0.81, 0.41, cartZ, 0.18, 0.54, 2.24, wood);
    b(12.73 + s * 0.71, 0.34, cartZ + 1.18, 0.19, 0.16, 0.09, stopped ? stop : linen, -2);
  }
  b(12.73, 0.74, cartZ, 0.15, 1.18, 0.19, iron);
  b(12.73, 1.37, cartZ, 1.64, 0.14, 0.16, wood);
  if (!flags.includes('raid9'))
    for (let i = 0; i < 5; i++) {
      b(-7.7 + i * 0.74, 0.076, 1.31 - (i % 2) * 0.32, 1.08, 0.17, 0.21, wood, -1, undefined, (i % 2) * 0.3);
      b(-7.7 + i * 0.74, 0.22, 1.27, 0.07, 0.27, 0.08, rail);
    }
  light(0, 1.74, 4.51, 2.18, amber);
  light(12.73, 0.58, cartZ + 1.18, 1.51, stopped ? stop : amber);
}

export function switchProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const done = flags.includes(id),
    c = done ? go : amber;
  if (id === 'see9' || id === 'tell9') {
    const pedal = id === 'tell9';
    b(x, 0.08, z, 0.91, 0.16, 0.65, iron);
    if (pedal) {
      b(x, 0.25, z, 0.74, 0.13, 0.58, brass, -1, undefined, 0.28);
      for (const s of sides) b(x + s * 0.21, 0.32, z, 0.06, 0.06, 0.49, wood, -1, undefined, 0.28);
    } else {
      b(x, 0.26, z, 0.31, 0.21, 0.34, brass);
      b(x - 0.13, 0.64, z, 0.13, 0.96, 0.12, rail, -1, undefined, 0, 0.37);
      b(x - 0.31, 1.11, z, 0.48, 0.24, 0.27, red);
      b(x + 0.66, 0.064, z, 0.79, 0.071, 0.083, brass);
    }
    light(x, 0.45, z, 1.36, pedal ? go : amber);
    return pedal ? 0.43 : 1.3;
  }
  if (!['first9', 'middle9', 'last9', 'sleeperMark', 'signalOne', 'signalTwo'].includes(id)) return;
  if (id === 'sleeperMark') {
    b(x, 0.22, z, 1.42, 0.44, 0.56, wood, 3);
    for (let i = -3; i <= 3; i++) b(x + i * 0.13, 0.45, z, 0.036, 0.036, 0.24, linen);
    b(x + 0.57, 0.46, z, 0.13, 0.08, 0.48, brass);
    return 0.52;
  }
  b(x, 0.41, z, 1.15, 0.82, 0.88, brick, 4);
  b(x, 0.86, z, 1.23, 0.12, 0.94, iron);
  if (id === 'signalOne' || id === 'signalTwo') {
    const two = id === 'signalTwo',
      down = two && flags.includes('flagStopped');
    b(x, 0.99, z, 0.51, 0.16, 0.49, brass);
    b(x, 1.29, z, 0.11, 0.74, 0.12, rail, -1, undefined, 0, down ? -0.76 : 0.25);
    b(x + (down ? 0.25 : -0.09), down ? 1.51 : 1.68, z, 0.47, 0.25, 0.23, down ? red : wood);
    for (let i = 0; i < (two ? 2 : 1); i++)
      b(
        x + (down ? 0.25 : -0.09) + (two ? i * 0.2 - 0.1 : 0),
        down ? 1.51 : 1.68,
        z + 0.124,
        0.09,
        0.1,
        0.03,
        linen,
      );
    return 1.82;
  }
  if (id === 'first9') {
    for (const s of sides) b(x, 0.99, z + s * 0.32, 1.1, 0.16, 0.087, rail);
    b(x + (done ? 0.42 : -0.26), 1.12, z, 0.32, 0.39, 0.37, 0x8beaff, -2);
  } else if (id === 'middle9') {
    b(x, 1.34, z, 1.09, 0.96, 0.14, night);
    for (const a of [-1, 0, 1])
      for (const j of [-1, 0, 1])
        b(x + a * 0.32, 1.34 + j * 0.29, z + 0.09, 0.14, 0.14, 0.08, a === j ? c : iron, a === j ? -2 : -1);
  } else {
    for (const s of sides) b(x + s * 0.41, 1.28, z, 0.11, 0.73, 0.21, brass);
    b(x, 1.65, z, 1.06, 0.15, 0.25, wood);
    b(x, 1.42, z, 0.17, 0.37, 0.2, rail);
    b(x, 1.18, z, 0.55, 0.14, 0.42, c, -2);
    b(x, 0.95, z + 0.21, 0.62, 0.04, 0.55, linen);
  }
  b(x, 0.69, z + 0.46, 0.78, 0.081, 0.046, c, -2);
  light(x, 0.74, z + 0.47, 1.45, c);
  return id === 'first9' ? 1.36 : 1.86;
}
