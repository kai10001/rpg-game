import type { Box, Light } from './landmarks';

const oak = 0x663334,
  ink = 0x282339,
  brass = 0xe4a758,
  red = 0xb62e41,
  paper = 0xffe4b6,
  mint = 0x81fff1;
const sides = [-1, 1];
export const vaultPath = (x: number, z: number) =>
  Math.abs(x) <= 1 || (z === 4 && x >= -4 && x < 0) || (z === -7 && x === 2);

export function vaultHall(b: Box, light: Light, flags: string[]) {
  const read = flags.includes('proof'),
    won = flags.includes('pagekeeper'),
    free = flags.includes('ledger'),
    lit = flags.includes('blind');
  // Two facing pages share the red binding that runs down the entry carpet.
  b(0, 0.815, -3, 6.84, 0.04, 5.09, oak);
  for (const s of sides) {
    const x = s * 1.62;
    b(x, 0.84, -3, 3.2, 0.04, 4.84, brass);
    b(x, 0.864, -3, 3.07, 0.02, 4.66, read ? 0xffe7be : 0xac8d81);
    b(s * 2.91, 0.881, -3, 0.039, 0.01, 4.41, red);
    for (let i = 0; i < 7; i++) {
      const z = -4.79 + i * 0.56;
      b(s * 1.6, 0.883, z, 2.31, 0.012, 0.025, 0xc0925e);
      if (read)
        for (let k = 0; k < 4; k++) {
          const w = 0.13 + ((i * 5 + k * 3 + s + 1) % 7) * 0.046;
          b(s * (0.73 + k * 0.53), 0.888, z - 0.09, w, 0.015, 0.077, won ? 0xa97740 : 0x82504c);
        }
    }
    b(s * 0.15, 0.89, -3, 0.14, 0.025, 4.76, 0xd5a668);
    for (const z of [0, -1]) {
      const y = z === 0 ? 0.4 : 0.8;
      b(s * 4.235, y - 0.12, z + 0.5, 8.47, 0.08, 0.035, brass);
      b(s * 1.35, y + 0.013, z, 0.087, 0.019, 1, brass);
    }
    for (const z of [0, -5.84]) {
      const a = s * (z === 0 ? 1.46 : 3.41),
        y = z === 0 ? 0.4 : 0.8;
      b(a, y + 0.78, z, 0.22, 1.56, 0.27, ink);
      b(a, y + 1.57, z, 0.39, 0.14, 0.42, brass);
      b(a, y + 1.84, z, 0.23, 0.43, 0.29, (z === 0 ? read : won) ? mint : 0xffc466, -2);
      b(a, y + 2.1, z, 0.38, 0.12, 0.4, oak);
      light(a, y + 1.8, z + 0.12, 2, (z === 0 ? read : won) ? mint : 0xff9c3a);
    }
    if (!read) b(0, 1.38, 0, 2.94, 0.16, 0.09, red, -1, undefined, 0, s * 0.24);
    if (!won) {
      b(s * 3.53, 1.72, -7, 0.11, 1.84, 1.01, oak);
      b(s * 3.53, 2.62, -7, 0.15, 0.09, 1.01, brass);
    }
  }
  b(0, 0.91, -2.93, 0.17, 0.027, 5, red);
  for (let i = 0; i < 7; i++)
    b(0, 0.935, -4.8 + i * 0.6, 0.072, 0.01, 0.12, read ? 0xffdf92 : brass, read ? -2 : -1);
  if (!read) {
    b(0, 1.38, 0.1, 0.62, 0.62, 0.13, brass, -1, undefined, 0, 0.785);
    b(0, 1.38, 0.17, 0.53, 0.53, 0.11, red, -1, undefined, 0, 0.785);
    b(0, 1.38, 0.24, 0.22, 0.22, 0.08, 0xffebad, -2, undefined, 0, 0.785);
  }
  // Drawers retract into the side stacks after the keeper releases the loan register.
  if (!won) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.94;
      b(x, 1.6, -6, 0.92, 1.61, 0.54, oak);
      for (let j = 0; j < 3; j++) {
        const y = 1.08 + j * 0.5;
        b(x, y, -5.71, 0.83, 0.43, 0.12, 0x9c563b);
        b(x, y + 0.05, -5.64, 0.39, 0.12, 0.03, paper);
        b(x, y - 0.09, -5.61, 0.23, 0.077, 0.1, brass);
      }
    }
    b(0, 2.41, -6, 6.75, 0.15, 0.76, brass);
    b(0, 1.58, -5.56, 6.61, 0.16, 0.057, red);
  }
  // The blue thread in the door is the one trace left by the seventh letter.
  b(0.85, 0.82, -7.85, 0.046, 0.025, 0.65, 0x64aeec);
  b(0.74, 0.82, -7.53, 0.22, 0.025, 0.046, 0x64aeec);
  // Midnight seal above the card slot.
  if (!free) {
    b(0, 1.95, -8.14, 2.19, 2.34, 0.16, ink);
    b(0, 1.64, -8.04, 0.84, 0.36, 0.08, brass);
    b(0, 1.64, -7.98, 0.63, 0.12, 0.08, oak);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    b(
      Math.sin(a) * 0.93,
      3.51 + Math.cos(a) * 0.93,
      -7.94,
      0.12,
      0.28,
      0.13,
      free ? mint : brass,
      -2,
      undefined,
      0,
      -a,
    );
  }
  b(0, 3.87, -7.87, 0.081, 0.77, 0.1, paper, -2);
  b(free ? 0.24 : -0.046, 3.71, -7.78, 0.085, 0.6, 0.09, red, -1, undefined, 0, free ? -0.87 : 0.15);
  light(0, 3.55, -7.84, 3, free ? mint : 0xffad50);
  // Paper shavings and a trail of paste lead towards the cart.
  for (let i = 0; i < 22; i++)
    b(
      -6 + Math.sin(i * 4) * 0.93,
      0.814,
      -0.78 - i * 0.21,
      0.06 + (i % 4) * 0.036,
      0.022,
      0.065,
      i % 3 ? paper : brass,
    );
  b(6.53, 3.29, -4, 4, 0.19, 0.23, oak);
  for (const s of sides) b(6.52 + s * 1.89, 2.05, -4, 0.12, 2.52, 0.23, brass);
  for (let i = 0; i < 7; i++) {
    const x = 4.91 + i * 0.54;
    b(x, lit ? 3.08 : 2.04, -4, 0.55, lit ? 0.31 : 2.42, 0.13, i % 2 ? 0x253654 : 0x2e4163);
    b(x, lit ? 2.92 : 0.88, -4, 0.54, 0.09, 0.15, brass);
    if (!lit) b(x, 1.95, -3.9, 0.16, 0.16, 0.08, brass, -1, undefined, 0, 0.785);
    if (lit) {
      b(x, 2.87, -7.22, 0.47, 1.53, 0.08, 0xf5c886, -2);
      b(x, 2.75, -7.16, 0.038, 0.69, 0.08, oak);
      b(x, 2.41, -7.11, 0.45, 0.31, 0.09, paper);
      b(x, 2.39, -7.04, 0.1, 0.11, 0.04, red);
    }
  }
  if (lit) light(6.5, 2.66, -7.06, 3, 0xffcc69);
  else b(4, 1.86, -7, 0.92, 2.12, 0.92, ink);
  // Leave the night clerk's tea on the dry end of the desk, away from the proofs.
  b(-7.86, 0.91, 6.16, 0.36, 0.035, 0.31, brass);
  b(-7.86, 1.04, 6.16, 0.22, 0.23, 0.22, paper);
  b(-7.86, 1.16, 6.16, 0.17, 0.01, 0.17, oak);
  b(-7.71, 1.05, 6.16, 0.105, 0.12, 0.065, paper);
  // Flour dust from the binding table to the seventh volume.
  for (let i = 0; i < 15; i++)
    b(5.62 + Math.cos(i) * 0.33, 0.055, 2.54 + i * 0.12, 0.065, 0.02, 0.054, paper);
}

export function vaultProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  y: number,
  z: number,
  flags: string[],
) {
  if (id === 'blind') {
    const raised = flags.includes(id);
    b(x, y + 0.49, z, 0.61, 0.98, 0.45, oak);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      b(
        x + 0.46 * Math.sin(a),
        y + 0.94 + 0.46 * Math.cos(a),
        z + 0.24,
        0.42,
        0.1,
        0.11,
        brass,
        -1,
        undefined,
        0,
        -a,
      );
      b(
        x + 0.24 * Math.sin(a),
        y + 0.94 + 0.24 * Math.cos(a),
        z + 0.24,
        0.054,
        0.48,
        0.06,
        oak,
        -1,
        undefined,
        0,
        -a,
      );
    }
    b(x, y + 0.94, z + 0.32, 0.24, 0.24, 0.19, raised ? mint : brass, -2);
    b(x + (raised ? 0.43 : -0.43), y + 0.94, z + 0.4, 0.15, 0.16, 0.32, red);
    light(x, y + 0.94, z + 0.4, 1.5, raised ? mint : 0xffaf40);
    return 1.45;
  }
  if (id !== 'proof' && id !== 'flour' && id !== 'ledger') return;
  const read = flags.includes(id),
    recipe = id === 'flour',
    card = id === 'ledger';
  const color = read ? mint : 0xffd074;
  b(x, y + 0.45, z, 1.21, 0.9, 0.78, oak, 3);
  b(x, y + 0.9, z, 1.5, 0.12, 1, brass);
  b(x, y + 0.97, z, 1.43, 0.05, 0.95, ink);
  if (recipe) {
    for (let i = 0; i < 6; i++) {
      const u = x - 0.48 + i * 0.19;
      b(u, y + 0.44, z + 0.41, 0.17, 0.69, 0.09, [red, 0x26636b, 0x79426e][i % 3]);
      b(u, y + 0.67, z + 0.46, 0.15, 0.045, 0.03, brass);
    }
  }
  if (card) {
    for (let i = 0; i < 7; i++) {
      b(x, y + 1.04 + i * 0.08, z, 0.92, 0.067, 0.63, paper);
      b(x, y + 1.04 + i * 0.08, z + 0.32, 0.14, 0.08, 0.04, red);
    }
    b(x, y + 1.8, z, 0.78, 0.5, 0.075, color, -2);
    for (let i = 0; i < 3; i++) b(x - 0.08, y + 1.91 - i * 0.1, z + 0.05, 0.45 - i * 0.06, 0.053, 0.03, oak);
    b(x + 0.26, y + 1.72, z + 0.05, 0.13, 0.13, 0.04, red);
  } else {
    b(x, y + 1.21, z, 1.28, 0.77, 0.11, recipe ? red : brass, -1, undefined, -0.72);
    for (const s of sides)
      b(
        x + s * 0.29,
        y + 1.28,
        z + 0.07,
        0.57,
        0.69,
        0.046,
        recipe ? paper : 0xfff4d9,
        recipe ? -1 : -2,
        undefined,
        -0.72,
      );
    if (recipe || read) {
      b(x + 0.24, y + 1.28, z + 0.14, 0.24, 0.21, 0.045, recipe ? 0xc19560 : 0xe69b27, -1, undefined, -0.72);
      for (let j = 0; j < 4; j++)
        b(
          x + 0.14 + 0.071 * j,
          y + 1.41,
          z + 0.048,
          0.051,
          0.19 - 0.024 * Math.abs(j - 1),
          0.039,
          recipe ? 0xc19560 : 0xe69b27,
          -1,
          undefined,
          -0.72,
        );
      for (let j = 0; j < 3; j++)
        b(
          x - 0.28,
          y + 1.43 - j * 0.09,
          z - 0.019 + j * 0.079,
          0.4 - j * 0.047,
          0.04,
          0.035,
          recipe ? oak : 0xd58824,
        );
    }
  }
  const h = card ? 2.08 : 1.62;
  if (!read) b(x, y + h + 0.18, z, 0.18, 0.18, 0.13, color, -2, undefined, 0, 0.785);
  light(x, y + h - 0.23, z + 0.18, read ? 1.45 : 2.6, color);
  return h;
}
