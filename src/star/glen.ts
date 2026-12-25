import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { woodlandFloor } from './forest';
import { lensIds } from './story';

const oak = 0x623839,
  brass = 0xd99b50,
  slate = 0x687582;
const sides = [-1, 1];

export function glenPath(x: number, z: number) {
  const bend = Math.max(0, Math.min(7, 9 - z));
  if (
    (z >= 5 && Math.abs(x + bend * 1.54) <= 1.46) ||
    (z >= 0 && z <= 5 && Math.abs(x + 8) <= 1) ||
    (x === 8 && z <= 0 && z >= -7) ||
    (z === -7 && x >= 0 && x <= 8) ||
    (z === -8 && x >= -4 && x <= 6) ||
    (z === -9 && x >= -4 && x <= 0)
  )
    return 2;
  if (
    (z === 4 && x >= -11 && x <= -3) ||
    (z === 5 && x >= -4 && x <= 5) ||
    (z === 4 && x >= 5 && x <= 11) ||
    (z === 3 && x >= 9 && x <= 11) ||
    (x === 8 && z >= 0 && z <= 4) ||
    (x === -4 && z >= 1 && z <= 4) ||
    (z === -6 && x >= -10 && x <= -6) ||
    (x === -8 && z <= -1 && z >= -6) ||
    (z === -4 && x >= -8 && x <= 2) ||
    (x === 2 && z >= -7 && z <= -3) ||
    (z === 0 && Math.abs(x) <= 4)
  )
    return 1;
  return 0;
}

export function glenFloor(b: Box, x: number, z: number, random: () => number) {
  if ((x === 2 && Math.abs(z) <= 2 && z !== 0) || (x === -4 && z > 0 && z <= 2)) {
    b(x, -0.19, z, 1.01, 0.22, 1.01, 0xffffff, -3);
    if (x === -4) {
      b(x, -0.12, z, 0.9, 0.24, 0.8, 0xe1d9bd, 0);
      b(x + 0.27, 0.013, z - 0.2, 0.18, 0.03, 0.12, 0x93a18a);
    } else {
      for (const i of sides) b(x + i * 0.34, -0.01, z, 0.08, 0.12, 1, brass);
      for (let i = -1; i <= 1; i++) b(x, 0.025, z + i / 3, 0.94, 0.09, 0.23, 0xe4b374, 3);
    }
  } else if ((Math.abs(x) === 8 && Math.abs(z) <= 2) || (Math.abs(x) === 9 && Math.abs(z) <= 1)) {
    b(x, -0.36, z, 1, 0.6, 1, slate, 4);
    for (let i = -1; i <= 1; i++) b(x, -0.05, z + i / 3, 1, 0.12, 0.31, 0xe0ae76, 3);
  } else if (z === 0 && Math.abs(x) <= 4) {
    b(x, -0.21, z, 1, 0.4, 1, 0x958d80, 0);
    for (const i of sides) {
      const size = 0.24 + 0.1 * Math.sin(x * 8 + i);
      b(x + i * 0.24, 0, i * 0.34, size, 0.06, 0.23, 0xb9b09c);
      b(x - i * 0.16, -0.05, i * 0.48, 0.26, 0.13, size, 0x777676);
    }
  } else woodlandFloor(b, x, 0, z, random, glenPath(x, z), Math.abs(x) > 12 || Math.abs(z) > 10);
}

// Connect consecutive walk heights so even the steep approaches have continuous handrails.
export function span(b: Box, p: Group, x: number, left: number, right: number) {
  const rise = right - left,
    angle = Math.atan2(rise, 1),
    len = Math.hypot(1, rise);
  const beam = (t: number, h: number, z: number, w: number, d: number, depth: number, c: number) =>
    b(x + t, left + rise * t + h, z, w, d, depth, c, 3, p, 0, angle);
  for (let i = 0; i < 4; i++)
    beam(
      (i + 0.5) / 4,
      -0.08,
      0,
      len * 0.24,
      0.15,
      1.62,
      x === -7 && i === 2 ? 0xffe8b0 : i === 1 ? 0xc48652 : 0xebba79,
    );
  for (const side of sides) {
    const z = side * 0.72;
    beam(0.5, -0.23, z, len + 0.04, 0.2, 0.17, oak);
    beam(0.5, 0.62, z, len, 0.08, 0.09, 0xd8a464);
    if (x % 2 === 0 && !(x === 0 && side < 0)) {
      b(x, left + 0.27, z, 0.16, 1.02, 0.16, oak, -1, p);
      b(x, left + 0.65, z, 0.19, 0.14, 0.19, brass, -1, p);
    }
  }
}

export function riverWork(b: Box, light: Light, flags: string[]) {
  for (const side of sides) {
    // Stone cutwaters, timber braces and lanterns at the two changes of slope.
    for (const z of [-0.68, 0.68]) {
      const x = side * 5.07;
      b(x, 0.99, z, 0.51, 2.26, 0.5, slate, 4);
      b(x, 0.16, z, 0.69, 0.45, 0.72, 0x495564, 0);
      b(x - side * 0.8, 2.15, z, 0.19, 2.1, 0.17, oak, 3, undefined, 0, side * 0.81);
      b(side * 8, 0.56, z, 0.18, 1.29, 0.18, oak);
      b(side * 8, 1.02, z, 0.22, 0.12, 0.22, brass);
      if (z < 0) {
        b(side * 8, 1.39, z, 0.29, 0.46, 0.29, 0xffcf72, -2);
        b(side * 8, 1.66, z, 0.4, 0.1, 0.4, oak);
        light(side * 8, 1.4, z, 2.1, 0xffac46);
      }
    }
    // White survey stakes mark the stepping stones.
    b(-4 + side * 0.55, 0.25, 2.62, 0.11, 0.56, 0.12, oak);
    b(-4 + side * 0.55, 0.47, 2.62, 0.13, 0.1, 0.14, 0xffefbb);
  }
  // Reeds grow at the eddy. Only the uncut tips fluoresce.
  for (const [x, z] of [
    [3.6, -3.8],
    [5.4, -4.1],
    [5.6, -2.4],
    [7.2, 2.37],
    [9.8, 1.31],
    [10.7, 1.42],
    [-10.8, -1.32],
    [-6.2, 1.32],
    [-1.7, -2.35],
  ]) {
    for (let i = -2; i <= 2; i++) {
      const h = x > 7 && i % 2 ? 0.19 : 0.49 + 0.14 * Math.cos(i * 4 + x);
      b(
        x + i * 0.13,
        h * 0.5 - 0.06,
        z + i * 0.06,
        0.074,
        h + 0.12,
        0.085,
        0x478762,
        -1,
        undefined,
        0,
        -i * 0.09,
      );
      if (h > 0.45) b(x + i * 0.17, h, z + i * 0.06, 0.1, 0.13, 0.1, 0x69ebc1, -2);
    }
    light(x, 0.38, z, 1.44, 0x36bfaa);
  }
  // Fresh shavings beneath the workbench and a pale replacement board on the west ramp.
  for (let i = 0; i < 15; i++)
    b(-10.65 + Math.sin(i * 9) * 1.34, 0.022, 4.77 + 0.23 * Math.cos(i * 3), 0.13, 0.03, 0.06, 0xdca467);
  // Paired boot prints beside the deserted tent.
  for (let i = 0; i < 10; i++)
    b(-10 + i * 0.32, 0.018, -6 + (i % 2 ? 0.12 : -0.12), 0.2, 0.028, 0.11, 0x664334);
  if (flags.includes('shortcut'))
    for (const z of [-2.6, 2.6])
      for (const i of sides) {
        b(2 + i * 0.4, 0.19, z, 0.15, 0.48, 0.15, oak);
        b(2 + i * 0.4, 0.28, z, 0.17, 0.12, 0.17, brass);
      }
}

export function winch(b: Box, light: Light, x: number, y: number, z: number, lowered: boolean) {
  for (const side of sides) {
    b(x + side * 0.49, y + 0.61, z, 0.14, 1.23, 0.15, oak);
    b(x + side * 0.49, y + 1.14, z, 0.18, 0.16, 0.19, brass);
  }
  b(x, y + 0.89, z, 1.43, 0.13, 0.14, brass);
  b(x + 0.7, y + 0.69, z, 0.1, 0.46, 0.14, oak);
  b(x + 0.81, y + 0.51, z, 0.28, 0.13, 0.13, brass);
  if (!lowered) {
    for (let i = -2; i <= 2; i++)
      b(x + i * 0.14, y + 0.89, z, 0.11, 0.56, 0.55, 0xd4ae67, -1, undefined, 0.7);
    b(x, y + 1.55, z, 0.14, 0.14, 0.14, 0xffcf73, -2, undefined, 0, 0.785);
    light(x, y + 1, z + 0.22, 2, 0xffbf65);
  }
}

export function lens(b: Box, x: number, y: number, z: number, on: boolean) {
  b(x, y + 0.16, z, 0.84, 0.32, 0.74, slate, 4);
  b(x, y + 0.71, z, 0.39, 0.86, 0.41, oak, 3);
  for (const h of [0.4, 1.03]) b(x, y + h, z, 0.53, 0.12, 0.56, brass);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    b(
      x + 0.51 * Math.cos(angle),
      y + 1.6 + 0.51 * Math.sin(angle),
      z,
      0.12,
      0.44,
      0.26,
      brass,
      -1,
      undefined,
      0,
      angle,
    );
  }
  for (const angle of [0, Math.PI / 4])
    b(x, y + 1.6, z, 0.65, 0.65, 0.14, on ? 0xffdc75 : 0x65d6dd, -2, undefined, 0, angle);
  b(x, y + 1.6, z + 0.08, 0.31, 0.31, 0.06, 0xfffee1, -2, undefined, 0, 0.785);
}

export function ruinGate(b: Box, light: Light, x: number, z: number, flags: string[]) {
  const open = lensIds.every((id) => flags.includes(id));
  for (const i of sides) {
    b(x + i, 1.51, z, 0.75, 3.1, 0.9, slate, 4);
    for (const h of [0.35, 2.75]) b(x + i, h, z, 0.91, 0.29, 1.04, 0x9e977c, 0);
  }
  b(x, 3.1, z, 3.24, 0.5, 1.08, 0x848270, 4);
  b(x, 3.43, z, 3.42, 0.17, 1.2, 0x62805f, 1);
  for (const [i, id] of lensIds.entries())
    b(
      x + i - 1,
      3.1,
      z + 0.56,
      0.27,
      0.27,
      0.08,
      flags.includes(id) ? 0xffdf80 : 0x384853,
      -2,
      undefined,
      0,
      0.785,
    );
  b(x + 1.38, 1.6, z, 0.16, 0.5, 0.51, flags.includes('mirror3') ? 0xffe383 : brass, -2);
  if (!open) {
    b(x, 1.36, z - 0.23, 1.31, 2.78, 0.31, 0x464150, 4);
    b(x, 1.6, z, 0.64, 0.64, 0.18, brass, -1, undefined, 0, 0.785);
    b(x, 1.6, z + 0.12, 0.39, 0.39, 0.1, 0x374250, -1, undefined, 0, 0.785);
  } else light(x, 1.52, z, 3.84, 0xffc45e);
}
