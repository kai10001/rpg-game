import type { Box, Light } from './landmarks';

export const spireHeight = (z: number) =>
  z <= -7 ? 3.2 : z === -6 ? 2.46 : z <= 2 ? 1.8 : z === 3 ? 1.2 : z === 4 ? 0.6 : 0;
export const pawlsReleased = (flags: string[]) => flags.includes('westPawl') && flags.includes('eastPawl');
export const spirePath = (x: number, z: number) =>
  Math.abs(x) <= 1 ||
  (z === 7 && Math.abs(x) <= 5) ||
  (Math.abs(x) === 7 && z <= 6) ||
  (z === 0 && Math.abs(x) <= 6);

export function spireGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (z > 10 || z < -10) return true;
  if (z >= 5) return a > (z === 10 ? 4 : z === 9 ? 6 : 8);
  if (z <= -7) return a > 4;
  if (z <= -5) return a > 1 || !flags.includes('eclipse');
  if (a >= 6) return a > 8 || z < -2;
  if (a === 5) return z !== 0 || !pawlsReleased(flags);
  if (z === 3 || z === 4) return a > 2;
  return a * a + (z + 1) ** 2 > 17;
}

const brass = 0xd5964d,
  oak = 0x713836,
  night = 0x252039,
  iron = 0x4d516b,
  gold = 0xffda80,
  ivory = 0xffe6c1,
  cyan = 0x79fff0,
  red = 0xbd3646,
  sides = [-1, 1];

export function spireFloor(b: Box, x: number, z: number, flags: string[]) {
  const a = Math.abs(x),
    y = spireHeight(z);
  if (spireGap(x, z, flags)) {
    const n = Math.cos(32 * x + z * 119 + x * z * 4.61);
    if (n > 0.58) b(x, n - 1.5, z, 0.063, 0.085, 0.063, ivory, -2);
    return;
  }
  const stairs = z === 3 || z === 4 || z === -6 || z === -5;
  const planks = (a >= 6 && z <= 4) || (a === 5 && z === 0);
  const face = z <= 2 && z >= -4 && a <= 4;
  const color = face ? 0x465370 : z <= -7 ? 0xd9bda0 : spirePath(x, z) ? 0xaa7861 : 0x69526a;
  if (planks || stairs) {
    for (let j = -1; j <= 1; j++) {
      const h = y - (stairs ? j * 0.195 : 0);
      b(x, h - 0.18, z + j / 3, 0.996, 0.35, 0.324, planks ? oak : iron, planks ? 3 : 4);
      b(x, h + 0.005, z + j / 3 + 0.12, 0.99, 0.022, 0.045, planks ? brass : gold, planks ? -1 : -2);
    }
    if (planks && z !== 0) for (const s of sides) b(x + s * 0.34, y + 0.014, z, 0.062, 0.028, 1, brass);
  } else {
    b(x, y - 1.37, z, 1, 2.6, 1, night, 4);
    b(x, y - 0.058, z, 0.996, 0.124, 0.996, color, face ? 4 : z >= 5 ? 3 : 0);
  }
  for (const s of sides) {
    if (spireGap(x + s, z, flags)) b(x + s * 0.45, y + 0.075, z, 0.1, 0.16, 0.99, brass);
    if (spireGap(x, z + s, flags)) b(x, y + 0.075, z + s * 0.45, 0.99, 0.16, 0.1, brass);
  }
  if (a === 1 && z >= 5) b(x * 1.32, 0.029, z, 0.05, 0.035, 1, brass);
}

export function spireHall(b: Box, light: Light, flags: string[], rotor: import('three').Group) {
  const fire = flags.includes('lastFire'),
    won = flags.includes('eclipse'),
    dawn = flags.includes('sunrise');
  // The service drums turn below the walks, leaving the exits and the clock face clear.
  for (const s of sides) {
    for (const z of [2.91, -3.84]) {
      const x = s * (z > 0 ? 4 : 5.47),
        y = z > 0 ? 0.22 : 1.24;
      b(x, y - 0.58, z, 0.72, 1.5, 0.72, iron);
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        b(
          x + Math.sin(a) * 1.18,
          y,
          z + Math.cos(a) * 1.18,
          i % 2 ? 0.35 : 0.46,
          i % 2 ? 0.18 : 0.36,
          i % 2 ? 0.35 : 0.46,
          i % 2 ? oak : brass,
        );
      }
      b(x, y, z, 2.1, 0.13, 0.27, brass);
      b(x, y, z, 0.27, 0.13, 2.1, brass);
      b(x, y + 0.26, z, 0.46, 0.12, 0.46, gold);
    }
    for (const z of [-2.32, 2.33, 4.29]) {
      const x = s * 8.34,
        y = spireHeight(Math.round(z));
      b(x, y + 0.67, z, 0.26, 1.34, 0.24, iron);
      b(x, y + 1.39, z, 0.39, 0.11, 0.39, brass);
      b(x, y + 1.64, z, 0.24, 0.4, 0.24, gold, -2);
      light(x, y + 1.6, z, 2, 0xffab48);
    }
    for (const z of [2.37, -4.35]) {
      const x = s * (z > 0 ? 1.95 : 1.41);
      b(x, 2.52, z, 0.32, 1.5, 0.36, night);
      b(x, 3.31, z, 0.44, 0.13, 0.45, brass);
      b(x, 3.59, z, 0.23, 0.47, 0.23, (z > 0 ? fire : won) ? cyan : gold, -2);
      light(x, 3.58, z, 2, (z > 0 ? fire : won) ? cyan : 0xff932e);
    }
    if (!fire && pawlsReleased(flags)) b(s * 4.49, 2.45, 0, 0.1, 0.13, 1.05, red);
  }
  if (!fire) for (const s of sides) b(0, 2.59, 2.36, 3.98, 0.13, 0.13, brass, -1, undefined, 0, s * 0.18);
  if (!won) for (const s of sides) b(0, 2.66, -4.35, 2.98, 0.11, 0.11, iron, -1, undefined, 0, s * 0.28);

  // The hands were arrested one stroke before midnight.
  for (let i = 0; i < 96; i++) {
    const a = (i * Math.PI) / 48,
      u = Math.sin(a),
      v = -Math.cos(a);
    const mark = i % 8 === 0;
    b(u * 3.32, 1.835, -1 + v * 3.32, 0.225, 0.056, 0.225, mark ? gold : brass, mark ? -2 : -1);
    if (i % 2 === 0) b(u * 2.53, 1.838, -1 + v * 2.53, 0.14, 0.063, 0.14, mark ? ivory : brass);
    if (mark) {
      const active = won || (i === 0 ? flags.includes('eastPawl') : i === 88 && flags.includes('westPawl'));
      b(u * 2.94, 1.862, -1 + v * 2.94, 0.31, 0.091, 0.31, active ? cyan : gold, -2);
      if (active) light(u * 2.94, 1.91, -1 + v * 2.94, 1.16, cyan);
    }
  }
  b(0, 1.88, -2.22, 0.104, 0.058, 2.55, ivory);
  for (let j = 1; j <= 12; j++) b(-0.083 * j, 1.88, -1 - 0.144 * j, 0.17, 0.08, 0.21, brass);
  b(0, 1.92, -1, 0.59, 0.12, 0.59, brass);
  b(0, 2, -1, 0.31, 0.07, 0.31, won ? cyan : red, -2);
  for (let i = 0; i < 12; i++)
    b(7 + Math.cos(i * 7) * 0.36, 1.84, 1.97 - i * 0.22, 0.15 + (i % 3) * 0.07, 0.038, 0.19, night);

  // The town answers the card on the fifth page of the sunrise scene.
  for (let i = -11; i <= 11; i++) {
    const x = i * 1.31,
      h = 3.8 + 1.9 * Math.cos(i * 2.85) + 0.98 * Math.sin(i * 5.3);
    b(x, h / 2, -13.8, 1.27, h, 1.74, night);
    b(x, h, -13.8, 1.41, 0.18, 1.81, iron);
    for (let k = 0; k < 4; k++) b(x, h + 0.18 + k * 0.16, -13.8, 1.29 - k * 0.32, 0.17, 1.74, iron);
    if (i % 3 === 0) b(x + 0.39, h + 0.62, -13.8, 0.22, 0.92, 0.26, night);
    for (let j = 0; j < 6; j++)
      for (const s of sides) {
        if (h - j * 0.7 < 0.5) continue;
        b(x + s * 0.25, h - 0.4 - j * 0.7, -12.91, 0.21, 0.37, 0.09, dawn ? gold : iron, dawn ? -2 : -1);
      }
  }
  // Cast bell, oak yoke and the escape wheel visible behind it.
  rotor.position.set(0, 5.79, -11.44);
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    b(
      Math.sin(a) * 3.44,
      Math.cos(a) * 3.44,
      0,
      0.32,
      i % 3 ? 0.14 : 0.64,
      0.24,
      i % 3 ? brass : won ? cyan : gold,
      -2,
      rotor,
      0,
      -a,
    );
  }
  for (const s of sides) {
    b(s * 2.16, 5.64, -10.26, 0.49, 4.97, 0.63, oak, 3);
    for (const y of [3.48, 6.93, 7.87]) b(s * 2.16, y, -10.26, 0.62, 0.21, 0.81, brass);
    b(s * 1.65, 7.44, -10.27, 0.23, 1.62, 0.43, brass, -1, undefined, 0, -s * 0.79);
    b(s * 1.8, 5.27, -10.11, 0.069, 3.49, 0.07, brass);
  }
  b(0, 8.15, -10.26, 5.39, 0.41, 0.81, oak, 3);
  b(0, 7.65, -10.09, 0.39, 0.79, 0.45, brass);
  for (let i = 0; i < 11; i++) {
    const r = 1.63 + 0.104 * i + 0.85 * (i / 10) ** 6;
    b(0, 7.32 - i * 0.216, -10.06, r, 0.23, r * 0.59, i === 1 || i === 8 || i === 10 ? gold : 0xb86933, 4);
  }
  b(0, 4.91, -10.04, 0.41, 0.54, 0.45, night);
  b(0, 4.67, -10.04, 0.68, 0.27, 0.64, brass);
  for (let i = -3; i <= 3; i++)
    b(0.27 * i, 6.17, -9.34, 0.14, 0.14, 0.15, won ? cyan : gold, -2, undefined, 0, 0.785);
  light(0, 5.79, -9.04, won ? 6 : 3, won ? 0xffce76 : 0xc26241);
}

export function spireProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  y: number,
  z: number,
  flags: string[],
) {
  if (id === 'lastFire') {
    const out = flags.includes(id);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      b(
        x + 0.78 * Math.sin(a),
        y + 0.16,
        z + 0.78 * Math.cos(a),
        0.38,
        0.34,
        0.38,
        i % 2 ? iron : 0x987469,
        4,
      );
    }
    for (let i = -1; i <= 1; i++) {
      b(x + i * 0.32, y + 0.19, z, 0.29, 0.25, 1.24, out ? night : oak);
      const h = out ? 0.055 : i ? 0.55 : 0.98;
      b(
        x + i * 0.27,
        y + 0.32 + h / 2,
        z,
        0.23,
        h,
        0.35,
        out ? 0x9a5140 : i ? 0xff792b : gold,
        out ? -1 : -2,
        undefined,
        0,
        i * 0.19,
      );
    }
    if (!out) light(x, y + 0.82, z, 4.55, 0xff7c25);
    // The seventh place is set with a small two-handled cup.
    b(x + 1.21, y + 0.28, z + 0.4, 0.47, 0.56, 0.47, oak, 3);
    b(x + 1.21, y + 0.72, z + 0.4, 0.23, 0.32, 0.25, ivory);
    for (const s of sides) b(x + 1.21 + s * 0.17, y + 0.75, z + 0.4, 0.14, 0.12, 0.09, gold);
    b(x + 1.21, y + 0.89, z + 0.4, 0.17, 0.024, 0.18, oak);
    return out ? 0.69 : 1.39;
  }
  if (id === 'westPawl' || id === 'eastPawl') {
    const on = flags.includes(id),
      dir = on ? 1 : -1;
    b(x, y + 0.41, z, 1.1, 0.82, 0.72, iron);
    b(x, y + 0.86, z, 1.23, 0.1, 0.81, brass);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      b(
        x + Math.sin(a) * 0.55,
        y + 1.44 + Math.cos(a) * 0.55,
        z,
        0.24,
        i % 2 ? 0.12 : 0.26,
        0.21,
        brass,
        -1,
        undefined,
        0,
        -a,
      );
    }
    b(x, y + 1.44, z + 0.18, 0.14, 1.47, 0.16, night, -1, undefined, 0, -dir * 0.82);
    b(x + 0.52 * dir, y + 1.94, z + 0.21, 0.33, 0.29, 0.33, on ? cyan : red, -1);
    b(x, y + 1.44, z + 0.32, 0.32, 0.32, 0.13, on ? cyan : gold, -2, undefined, 0, 0.785);
    for (let i = 0; i < (id === 'westPawl' ? 11 : 12); i++)
      b(x - 0.43 + i * 0.076, y + 0.46, z + 0.38, 0.036, i % 5 ? 0.18 : 0.34, 0.05, ivory);
    light(x, y + 1.4, z + 0.37, 1.86, on ? cyan : gold);
    return 2.14;
  }
  if (id === 'relayKit') {
    b(x, y + 0.3, z, 0.99, 0.59, 0.76, oak, 3);
    for (const s of sides) {
      b(x + s * 0.44, y + 0.87, z, 0.075, 1.24, 0.075, brass);
      b(x + s * 0.22, y + 0.72, z, 0.26, 0.34, 0.26, cyan);
      b(x + s * 0.22, y + 0.95, z, 0.12, 0.13, 0.12, brass);
    }
    b(x, y + 1.49, z, 0.96, 0.085, 0.098, brass);
    for (const s of sides) b(x, y + 0.32, z + 0.4, s > 0 ? 0.39 : 0.12, s > 0 ? 0.12 : 0.39, 0.05, ivory);
    light(x, y + 0.75, z + 0.22, 2.06, cyan);
    return 1.54;
  }
  if (id === 'sunrise') {
    const lit = flags.includes(id);
    b(x, y + 0.22, z, 1.39, 0.44, 0.96, iron, 4);
    b(x, y + 0.48, z, 1.51, 0.11, 1.07, brass);
    b(x, y + 0.82, z, 0.54, 0.64, 0.54, lit ? gold : night, lit ? -2 : -1);
    b(x, y + 1.2, z, 0.72, 0.12, 0.72, brass);
    b(x, y + 1.42, z, 0.28, 0.28, 0.28, ivory, -2, undefined, 0, 0.785);
    b(x + 0.47, y + 0.67, z + 0.33, 0.53, 0.36, 0.07, ivory);
    b(x + 0.6, y + 0.64, z + 0.39, 0.15, 0.14, 0.04, red);
    if (lit) light(x, y + 0.86, z + 0.16, 3.47, gold);
    return 1.59;
  }
}
