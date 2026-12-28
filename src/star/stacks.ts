import type { Box, Light } from './landmarks';
import { devices } from './devices';

const sides = [-1, 1],
  oak = 0x542b37,
  cedar = 0x9b5231,
  brass = 0xe0a252,
  linen = 0xffe5b5,
  ink = 0x281f38,
  teal = 0x277569,
  cyan = 0x8afff1,
  red = 0xb23542;
const tabs = [0xc8483b, 0x367b96, 0xf0ad46, 0x62b888];
export const stacksPath = (x: number, z: number) =>
  Math.abs(x) <= 1 || (Math.abs(x) <= 3 && z >= 3) || (z === 4 && x < 0) || (z === 2 && x > 0);

export function stacksHall(b: Box, light: Light, flags: string[]) {
  const opened = flags.includes('catalog'),
    pass = flags.includes('shelfLatch');
  // The old rails disappear under the false bookcase.
  for (const s of sides) {
    b(0, 0.044, -7.26 + s * 0.12, 8, 0.033, 0.061, brass);
    for (let i = 0; i < 7; i++) b(s * (0.6 + i * 0.47), 0.065, -7.26, 0.045, 0.035, 0.3, oak);
    for (const z of [-6.6, -3.4]) {
      const x = s * 2.54;
      b(x, 1.18, z, 0.14, 2.38, 0.14, oak);
      b(x, 2.39, z, 0.41, 0.13, 0.41, brass);
      b(x, 2.71, z, 0.28, 0.54, 0.28, opened ? cyan : 0xffca79, -2);
      b(x, 3.01, z, 0.44, 0.12, 0.44, ink);
      light(x, 2.68, z + 0.14, 2.4, opened ? cyan : 0xff903f);
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (2.59 + j * 2.18);
      b(x, 3.62, -7.47, 0.67, 0.36, 0.08, ink);
      b(x, 3.62, -7.42, 0.56, 0.26, 0.04, brass);
      for (let k = 0; k <= j; k++) b(x + (k - j / 2) * 0.116, 3.62, -7.387, 0.047, 0.159, 0.03, oak);
    }
    // Counter queue and the brass wheels' tracks through the bindery.
    b(s * 2.84, 0.03, 5.08, 0.08, 0.028, 4.4, brass);
    b(4.77, 0.045, 2 + s * 0.33, 3.72, 0.036, 0.08, brass);
    b(5, 1.21, 2 + s * 0.46, 0.89, 2.44, 0.095, oak);
    b(5, 2.38, 2 + s * 0.46, 0.98, 0.14, 0.19, brass);
  }
  b(5, 2.54, 2, 1, 0.24, 1.04, cedar);
  if (!pass) {
    for (let i = 0; i < 6; i++) {
      b(5, 0.21 + i * 0.38, 2, 0.88, 0.35, 0.83, i % 2 ? oak : cedar);
      b(5, 0.39 + i * 0.38, 2, 0.94, 0.04, 0.89, brass);
    }
  } else light(5, 0.23, 2, 1.79, cyan);
  for (let i = 0; i < 7; i++)
    b(0, 0.059, -6.96 + i * 0.21, 0.1, 0.022, 0.128, opened ? cyan : brass, opened ? -2 : -1);
  // One umbrella still has its brass claim tag. The space beside it is empty.
  for (const x of [-9.42, -9, -8.58]) b(x, 0.34, 7, 0.08, 0.68, 0.62, oak);
  for (const s of sides) b(-9, 0.58, 7 + s * 0.28, 0.96, 0.12, 0.1, brass);
  b(-9.2, 0.61, 7, 0.23, 1.14, 0.24, 0x444876);
  b(-9.2, 1.33, 7, 0.063, 0.45, 0.08, brass);
  b(-9.08, 1.52, 7, 0.25, 0.08, 0.08, brass);
  b(-8.98, 1.45, 7, 0.06, 0.19, 0.08, brass);
  b(-9.11, 0.95, 7.16, 0.17, 0.21, 0.05, linen);
  if (opened)
    for (let i = 0; i < 5; i++) b(-9.23 + i * 0.15, 0.025, 6.53 - i * 0.15, 0.16, 0.017, 0.12, 0x699cbf);
  // Seven brass studs bind the floor mosaic, one for each edition.
  for (const s of sides) {
    b(s * 0.58, 0.043, -1.8, 1.15, 0.016, 1.23, brass);
    b(s * 0.58, 0.055, -1.8, 1.01, 0.013, 1.09, teal);
    for (let i = -1; i <= 1; i++)
      b(s * 0.55, 0.068, -1.78 + i * 0.235, i === 1 ? 0.49 : 0.73, 0.011, 0.055, brass);
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 8;
      b(s * 1.68 * Math.sin(t), 0.043, -1.8 + s * 1.47 * Math.cos(t), 0.088, 0.019, 0.088, brass);
    }
  }
  for (let i = -3; i <= 3; i++) b(0, 0.072, -1.8 + i * 0.168, 0.118, 0.015, 0.082, linen);
  // Wet prints lead from the cape to the return desk.
  for (let i = 0; i < 5; i++) b(i % 2 ? -0.23 : 0.15, 0.043, 8.23 - i * 0.37, 0.14, 0.016, 0.22, 0x467c87);
  // The aisle ends at a warning cord tied across the damaged stack.
  for (const x of [-9.62, -6.42]) {
    b(x, 0.44, -1.57, 0.081, 0.89, 0.081, oak);
    b(x, 0.94, -1.57, 0.14, 0.16, 0.14, brass);
  }
  for (let i = 0; i < 16; i++)
    b(
      -9.52 + i * 0.2,
      0.7 + 0.13 * Math.cos((i * Math.PI) / 7.5),
      -1.57,
      0.206,
      0.092,
      0.08,
      i % 3 ? red : linen,
    );
  // Ink escapes the damaged bindings. The tide mark survives cleanup.
  const clear = flags.includes('spill');
  for (let i = 0; i < 34; i++) {
    const u = Math.sin(i * 5.3),
      v = Math.cos(i * 5.3),
      r = 0.2 + (i % 7) * 0.21;
    b(
      -8 + u * r,
      0.036 + i * 0.0004,
      -4.22 + v * r * 0.76,
      clear ? 0.14 : 0.4 + r * 0.31,
      0.031,
      clear ? 0.09 : 0.53,
      clear ? 0x635671 : i % 3 ? ink : 0x453366,
    );
  }
  for (let i = 0; i < 7; i++) {
    const h = 0.19 + Math.sin(i * 5) * 0.14;
    b(-8.9 + i * 0.32, h / 2, -6.49, 0.16, h, 0.04, ink);
    if (!clear) b(-8.88 + i * 0.33, 0.04, -6.34 + i * 0.15, 0.11, 0.04, 0.32, ink);
  }
  if (!clear) light(-8, 0.19, -4.4, 3.8, 0x9256ff);
  // Pages from the press reflect the player's decision in the seventh edition.
  if (flags.includes('vow3-0') || flags.includes('vow3-1')) {
    for (let j = -2; j <= 2; j++) {
      if (flags.includes('vow3-0'))
        for (let i = 0; i < 4; i++)
          b(8 + j * 0.81, 1.96 - i * 0.134, -7.17, 0.24 + (i % 2) * 0.18, 0.036, 0.03, i % 2 ? red : ink);
      else b(8 + j * 0.81, 1.5, -7.17, 0.21, 0.057, 0.03, brass);
    }
  }
}

export function stacksProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  z: number,
  flags: string[],
  order: number[],
) {
  const on = flags.includes(id);
  if (id === 'catalog') {
    const cards = on ? devices.catalog.goal : order;
    b(x, 0.47, z, 2.85, 0.92, 0.85, oak);
    b(x, 0.96, z, 3.02, 0.13, 0.98, cedar);
    for (let i = 0; i < 4; i++) {
      const u = x + (i - 1.5) * 0.68,
        filled = i < cards.length;
      b(u, 0.49, z + 0.42, 0.61, 0.66, 0.085, cedar);
      b(u, 0.55, z + 0.48, 0.34, 0.18, 0.05, brass);
      b(u, 0.38, z + 0.52, 0.19, 0.07, 0.05, ink);
      b(u, 1.05, z, 0.6, 0.06, 0.76, ink);
      b(u, 1.24, z - 0.25, 0.55, 0.48, 0.071, filled ? linen : oak);
      b(u, 1.46, z - 0.19, 0.41, 0.11, 0.081, filled ? tabs[cards[i]] : brass);
      if (filled)
        for (let k = 0; k <= cards[i]; k++)
          b(u + (k - cards[i] / 2) * 0.08, 1.26, z - 0.2, 0.039, 0.15, 0.06, ink);
    }
    light(x, 1.31, z + 0.22, 2.1, on ? cyan : 0xffb349);
    return 1.58;
  }
  if (id === 'shelfLatch') {
    b(x, 0.51, z, 0.27, 1.02, 0.34, oak);
    for (let j = 0; j < 12; j++) {
      const t = (j * Math.PI) / 6;
      b(
        x + 0.4 * Math.cos(t),
        1 + 0.4 * Math.sin(t),
        z + 0.12,
        0.101,
        0.232,
        0.12,
        on ? teal : brass,
        -1,
        undefined,
        0,
        t,
      );
      if (j < 3) b(x, 1, z + 0.12, 0.06, 0.83, 0.09, cedar, -1, undefined, 0, t * 2);
    }
    b(x, 1, z + 0.18, 0.14, 0.14, 0.14, on ? cyan : linen, -2);
    light(x, 1, z + 0.24, 1.47, on ? cyan : 0xffab43);
    return 1.47;
  }
  if (id === 'embark3') {
    const ready = flags.includes('scholar');
    b(x, 0.39, z, 0.84, 0.78, 0.67, oak);
    for (const s of sides) {
      b(x + s * 0.36, 0.84, z, 0.76, 0.11, 0.94, teal, -1, undefined, 0, s * 0.14);
      b(x + s * 0.34, 0.92, z, 0.67, 0.1, 0.84, linen, -1, undefined, 0, s * 0.14);
      for (let i = -2; i <= 2; i++)
        b(x + s * 0.34, 1, z + i * 0.123, 0.48, 0.022, 0.038, ink, -1, undefined, 0, s * 0.14);
      if (ready)
        for (let i = 0; i < 3; i++)
          b(x + s * (0.19 + i * 0.19), 1.33 + i * 0.28, z + 0.12 * i, 0.047, 0.22, 0.043, cyan, -2);
    }
    light(x, 1.23, z, 2.12, ready ? cyan : brass);
    return 1.81;
  }
  if (id === 'recipe') {
    b(x, 0.39, z, 0.58, 0.74, 0.46, oak);
    b(x, 0.77, z, 0.99, 0.09, 0.78, cedar);
    b(x, 0.83, z, 0.68, 0.026, 0.65, linen);
    for (let i = 0; i < 3; i++) b(x - 0.08, 0.85, z - 0.2 + i * 0.124, 0.39, 0.013, 0.033, oak);
    for (let i = 0; i < 14; i++)
      b(x + Math.sin(i * 7) * 0.26, 0.866, z + 0.17 + Math.cos(i * 4) * 0.14, 0.05, 0.026, 0.04, 0xfffbea);
    light(x, 0.99, z, 1.52, 0xffcc65);
    return 0.97;
  }
  if (id === 'toVault') {
    light(x, 0.3, z, 2.38, cyan);
    return 1.91;
  }
}
