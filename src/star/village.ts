import type { Group } from 'three';
import type { Box, Light } from './landmarks';

const sides = [-1, 1],
  oak = 0x50303a,
  timber = 0x9e5639,
  brass = 0xe5ae53,
  stone = 0xb9afb3;
export function cobbles(x: number, z: number) {
  return (
    Math.abs(x) <= 1 ||
    x * x + z * z <= 15 ||
    (z >= 0 && z <= 2 && x >= -8 && x <= 12) ||
    (z >= 4 && z <= 6 && x >= -14 && x <= 6) ||
    (z === -7 && x >= 0 && x <= 11) ||
    (z === -8 && x === 2) ||
    (x === 11 && z >= -2 && z <= 2)
  );
}
export function footpath(x: number, z: number) {
  return (
    (z === 8 && x >= -2 && x <= 10) ||
    (z === 10 && x >= -8 && x <= 10) ||
    (x === -6 && z === 9) ||
    (x === 10 && z === 9) ||
    (x === 6 && z >= 3 && z <= 8) ||
    (x === -12 && z >= 7 && z <= 10) ||
    (x === -7 && z === 3) ||
    (x === -3 && z === 3) ||
    (x === 10 && z <= -7)
  );
}

export function squareLamp(x: number, z: number, b: Box, light: Light) {
  b(x, 0.79, z, 0.97, 0.53, 0.87, 0x424362);
  for (const y of [0.6, 1.02, 2.39]) b(x, y, z, 1.17, 0.14, 1, brass);
  for (const i of sides) for (const j of sides) b(x + i * 0.47, 1.7, z + j * 0.37, 0.093, 1.36, 0.093, oak);
  for (const side of sides) {
    b(x, 1.72, z + side * 0.26, 0.65, 0.65, 0.08, 0x84ffee, -2, undefined, 0, Math.PI / 4);
    b(x, 1.72, z + side * 0.31, 0.16, 1.04, 0.06, 0xfffbd1, -2);
    b(x, 1.72, z + side * 0.31, 0.97, 0.16, 0.06, 0xfffbd1, -2);
  }
  for (let j = 0; j < 4; j++) b(x, 2.52 + j * 0.14, z, 1.43 - j * 0.32, 0.16, 1.2 - j * 0.25, 0x335566);
  b(x, 3.12, z, 0.24, 0.24, 0.24, brass, -1, undefined, 0, 0.78);
  light(x, 1.69, z + 0.36, 4.8, 0x41d9f6);
  light(x, 0.21, z + 0.76, 3.1, 0x409092);
}

export function villageStreets(b: Box, flags: string[]) {
  // Brass inlay on the common, leaving the middle free for pedestrians.
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24;
    b(Math.sin(a) * 2.78, 0.019, Math.cos(a) * 2.78, 0.13, 0.024, 0.13, j % 3 ? 0xc9985c : 0xffdf97);
  }
  for (const i of sides) {
    // Stone bridge above the tailrace, with a clear north turn onto the exposed bank.
    const z = 5 + i * 1.46;
    for (let j = -1; j <= 1; j++) {
      b(-10 + j, 0.24, z, 0.99, 0.46, 0.23, stone, 4);
      b(-10 + j, 0.51, z, 1, 0.11, 0.28, 0x80798a);
    }
    for (const x of [-11.48, -8.52]) {
      b(x, 0.36, z, 0.34, 0.72, 0.36, stone, 4);
      b(x, 0.79, z, 0.43, 0.14, 0.45, 0x706478);
      b(x, 0.96, z, 0.22, 0.22, 0.22, brass);
    }
  }
  // The three spillways follow the weir levers, from left to right.
  const low = flags.includes('weir');
  for (let i = -1; i <= 1; i++) {
    const x = -10 + i;
    const raised = low && i !== 0;
    b(x, 0.65, -4.38, 0.86, 2, 0.14, oak);
    b(x, raised ? 1.27 : 0.66, -4.26, 0.78, 1.12, 0.13, timber, 3);
    for (const y of [0.26, 1.02]) b(x, y + (raised ? 0.61 : 0), -4.18, 0.8, 0.09, 0.09, brass);
    if (raised) {
      b(x, 0.05, -4.13, 0.69, 1.14, 0.15, 0xffffff, -3);
      b(x, -0.52, -3.99, 0.86, 0.09, 0.46, 0xbbe3eb);
    }
  }
  // The boatwright hauls skiffs ashore here, south of the bridge.
  for (let j = 0; j < 6; j++) b(-8.31, 0.046, 8.04 + j * 0.43, 1.21, 0.1, 0.41, timber, 3);
  for (let j = 0; j < 12; j++) {
    const z = 7 + j * 0.39;
    b(-11.68, 0.27, z, 0.3, 0.78, 0.32, 0x366451);
    b(-11.68, 0.76 + Math.sin(j) * 0.12, z, 0.1, 0.43, 0.09, 0x8b9e47);
  }
  if (low) {
    for (let j = 0; j < 18; j++) {
      const x = -11.85 - Math.abs(Math.sin(j * 7)) * 0.53,
        z = 3.4 - j * 0.4;
      b(x, 0.056, z, 0.13 + (j % 3) * 0.1, 0.11, 0.23, j % 2 ? 0x787777 : 0xa0998e);
    }
  }
}

export function northGate(x: number, y: number, z: number, b: Box, light: Light, flags: string[]) {
  // Put the threshold just beyond the return tile so arriving from the forest stays clear.
  z -= 1.53;
  const open = flags.includes('bell');
  for (const side of sides) {
    const u = x + side * 1.62;
    b(u, y + 1.47, z, 0.44, 3.06, 0.53, oak);
    b(u, y + 0.42, z, 0.73, 0.84, 0.77, stone, 4);
    for (const k of [0.93, 2.39, 2.92]) b(u, y + k, z, 0.57, 0.14, 0.66, brass);
    const v = u + side * 0.47;
    b(v, y + 2.32, z + 0.21, 0.05, 1.26, 0.05, oak);
    b(v, y + 1.91, z + 0.21, 0.39, 0.57, 0.38, open ? 0x9dfff9 : 0xffb05b, -2);
    for (const k of [1.59, 2.22]) b(v, y + k, z + 0.21, 0.45, 0.12, 0.47, brass);
    light(v, y + 1.87, z + 0.35, 2.37, open ? 0x65ffff : 0xff8020);
    for (let j = 0; j < 2; j++) b(x + side * 3.32, y + 0.47 + j * 0.49, z, 2.96, 0.18, 0.16, timber);
    for (let j = 0; j < 5; j++) b(x + side * (2.18 + j * 0.57), y + 0.62, z, 0.17, 1.24, 0.21, oak);
    b(x, y + 3.34, z + side * 0.46, 5, 0.22, 1.13, 0x395579, 8, undefined, side * 0.47);
  }
  b(x, y + 3.62, z, 5.24, 0.13, 0.19, brass);
  b(x, y + 2.98, z, 4.84, 0.29, 0.69, timber);
  for (const [i, id] of ['roof', 'flame', 'stone'].entries()) {
    const lit = flags.includes(id) || open;
    b(
      x + (i - 1) * 0.66,
      y + 2.61,
      z + 0.37,
      0.36,
      0.36,
      0.11,
      lit ? 0xffe48a : 0x42253a,
      lit ? -2 : -1,
      undefined,
      0,
      Math.PI / 4,
    );
  }
  if (!open) {
    for (let j = -4; j <= 4; j++) b(x + j * 0.31, y + 1.13, z, 0.18, 2.26, 0.18, oak);
    for (const k of [0.39, 1.38, 2.15]) b(x, y + k, z + 0.14, 2.95, 0.17, 0.17, timber);
    b(x, y + 1.35, z + 0.29, 0.48, 0.48, 0.15, brass, -1, undefined, 0, Math.PI / 4);
  } else
    for (let j = 0; j < 7; j++) {
      b(x, y + 0.046, z + 1 - j * 0.58, 2.48, 0.061, 0.52, 0xc5c8a8, 0);
      for (const i of sides) b(x + i * 1.17, y + 0.09, z + 1 - j * 0.58, 0.1, 0.07, 0.42, 0xa8ffea, -2);
    }
}

export function sluiceWheel(x: number, y: number, z: number, b: Box, rotor: Group, low: boolean) {
  const axis = x - 1.66;
  rotor.position.set(axis, y + 0.85, z);
  b(axis, y + 0.88, z - 0.49, 0.31, 2.27, 0.24, oak);
  b(axis, y + 0.83, z, 0.28, 0.28, 1.32, brass);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b(0, 0, 0, 0.094, 2.51, 0.23, timber, -1, rotor, 0, a);
    for (const side of sides)
      b(Math.cos(a) * 1.18, Math.sin(a) * 1.18, side * 0.36, 0.18, 0.66, 0.14, oak, -1, rotor, 0, a);
    b(Math.cos(a) * 1.26, Math.sin(a) * 1.26, 0, 0.12, 0.35, 0.96, 0xbe7643, -1, rotor, 0, a);
  }
  b(axis, y + 0.86, z + 0.52, 0.38, 0.38, 0.18, timber);
  b(x, y + 0.38, z, 0.94, 0.76, 0.62, oak);
  b(x, y + 0.79, z, 1.04, 0.13, 0.73, timber);
  for (let i = -1; i <= 1; i++) {
    const v = z + (low && i !== 0 ? -0.18 : 0.16);
    b(x + i * 0.31, y + 0.94, v, 0.08, 0.33, 0.09, brass);
    b(x + i * 0.31, y + 1.12, v, 0.18, 0.13, 0.16, low ? 0x77e8d7 : 0xd35d39);
  }
}
