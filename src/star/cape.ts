import type { Box, Light } from './landmarks';
import { devices } from './devices';

const gold = 0xf1b664,
  bronze = 0xab633e,
  jade = 0x377775,
  dark = 0x26304c,
  stone = 0x536484,
  snow = 0xe4f7ff,
  red = 0xc33441,
  ice = 0x73f6ff,
  wood = 0x704036;
const sides = [-1, 1];
const summit = 1.5;
export const capeHeight = (z: number) => Math.max(0, Math.min(summit, (1 - z) * 0.5));
const vent = (a: number, z: number) => a >= 3 && a <= 4 && z >= 3 && z <= 5;
export function capeGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (z <= 0) return z < -9 || a > (z >= -2 ? 1 : Math.min(4, 5 - Math.abs(z + 5)));
  if (vent(a, z)) return z !== 4 || !flags.includes('windValve');
  return z > 9 || a > (z === 1 ? 9 : z <= 5 ? 10 : z === 6 ? 9 : z === 7 ? 8 : z === 8 ? 6 : 3);
}
export function capePath(x: number, z: number) {
  const a = Math.abs(x);
  return (
    a <= 1 ||
    z < 0 ||
    (a <= 7 && (z === 2 || z === 6)) ||
    (z === 4 && a <= 8) ||
    (a === 6 && z <= 6) ||
    (x <= -7 && z === 1)
  );
}
export function capeFloor(b: Box, x: number, z: number, flags: string[], rng: () => number) {
  if (capeGap(x, z, flags)) return;
  const a = Math.abs(x),
    y = capeHeight(z);
  if (vent(a, z)) {
    for (let i = -1; i <= 1; i++) b(x + i / 3, -0.05, z, 0.31, 0.14, 1, bronze);
    for (const s of sides) b(x, 0.02, z + s * 0.39, 1, 0.05, 0.1, gold);
    return;
  }
  const depth = 5 + y;
  b(x, y - depth / 2 - 0.1, z, 1, depth, 1, rng() > 0.5 ? stone : 0x465575, 4);
  if (z <= 0 && z >= -2) {
    for (let j = -1; j <= 1; j++) {
      b(x, y - 0.25 - j / 6, z + j / 3, 1, 0.5, 0.34, stone);
      b(x, y + 0.01 - j / 6, z + j / 3 + 0.12, 1, 0.03, 0.08, a === 1 ? gold : snow);
    }
    return;
  }
  const path = capePath(x, z);
  b(x, y - 0.07, z, 0.998, 0.14, 0.998, z < 0 ? 0x718aa2 : path ? 0x9fb6c1 : 0xd4e6f3);
  if (z < 0) {
    const r = Math.hypot(x, z + 5);
    if (r > 3.5 || z <= -8) b(x, y + 0.01, z, 0.97, 0.04, 0.97, snow);
    else if ((x + z) % 2) b(x, y + 0.005, z, 0.88, 0.015, 0.88, 0x647c97);
  } else if (path) {
    b(x, 0.009, z, 0.82, 0.022, 0.82, (x + z) % 2 ? 0xb1c3cd : 0x8da2b5);
    if (a === 1) b(x * 0.72, 0.03, z, 0.085, 0.035, 1, bronze);
    if (z === 2 && a <= 6) b(x, 0.03, z, 1, 0.04, 0.13, flags.includes('organ') ? gold : jade);
    if (a === 0 && z % 2)
      for (const s of sides) b(s * 0.13, 0.031, z + 0.22 * s, 0.12, 0.024, 0.23, 0x58647b);
  } else if (rng() > 0.3) b(x, 0.004, z, 0.97, 0.13 * rng(), 0.9, snow);
}

function pipe(b: Box, x: number, y: number, z: number, h: number, w: number, on: boolean) {
  b(x, y + h / 2, z, w, h, w, bronze);
  b(x - w * 0.22, y + h / 2, z + w * 0.51, w * 0.18, h, 0.025, gold);
  for (const t of [0.17, h - 0.13]) {
    b(x, y + t, z, w * 1.14, 0.17, w * 1.14, jade);
    b(x, y + t + 0.08, z, w * 1.18, 0.055, w * 1.18, gold);
  }
  b(x, y + h, z, w * 1.16, 0.082, w * 1.16, snow);
  b(x, y + h + 0.041, z, w * 0.83, 0.03, w * 0.83, dark);
  b(x, y + h - 0.42, z + w * 0.52, w * 0.77, 0.22, 0.05, on ? ice : dark, on ? -2 : -1);
}

export function capeWorks(b: Box, light: Light, flags: string[]) {
  const played = flags.includes('organ'),
    calm = flags.includes('gale'),
    relieved = flags.includes('windValve');
  // Snow breaking through the cloud deck below the maintenance balconies.
  b(0, -4.92, 0, 70, 0.14, 72, 0xffffff, -3);
  for (const s of sides) {
    for (let i = 0; i < 14; i++) {
      const x = s * (8 + (i % 4) * 2.3 + (i > 8 ? 5 : 0)),
        z = -18 + 1.95 * i;
      const h = 2.9 + 1.9 * Math.cos(5.21 * i + s);
      for (let j = 0; j < 4; j++) {
        const u = x + Math.sin(i * 3 + j * 1.7) * 0.89,
          v = z + Math.cos(i * j) * 0.73,
          peak = h * (1 - j * 0.22);
        b(u, -5 + peak / 2, v, 1.16, peak, 1.18, 0x607ca1);
        b(u, peak - 5, v, 1.19, 0.17, 1.22, snow);
        b(u + 0.11, peak - 4.79, v, 0.73, 0.36, 0.81, snow);
      }
    }
    // Brass air ducts and the two inspection covers above them.
    const u = s * 3.5;
    for (const x of [u - 0.53, u + 0.53]) {
      b(x, -0.78, 4, 0.72, 0.86, 3.1, bronze);
      for (let i = 0; i < 4; i++) b(x, -0.78, 2.63 + i * 0.92, 0.8, 0.94, 0.12, gold);
    }
    for (const t of sides) {
      b(u, 0.07, 4 + t * 1.5, 2, 0.16, 0.11, jade);
      for (const k of sides) b(u + k * 0.98, 0.21, 4 + t * 1.34, 0.15, 0.5, 0.15, gold);
      if (!relieved) b(u + t * 0.95, 0.34, 4, 0.1, 0.76, 0.94, bronze);
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (2.17 + 0.85 * i),
        z = -9.46 + i * 0.54;
      pipe(b, x, 0.28, z, 3.65 + 0.52 * i + (i % 2) * 1.05, 0.71, played);
      b(x, -2.35, z, 0.92, 5.85, 1.4, stone, 4);
      if (played) light(x, 3.52 + 0.52 * i + (i % 2) * 1.05, z + 0.4, 1.34, ice);
    }
    for (let i = 0; i < 3; i++) {
      const u = s * (5.15 + i * 0.64),
        z = -4.7 + i * 0.92;
      pipe(b, u, -3, z, 5.23 + 0.4 * i, 0.52, played);
      b(u, -4, z, 0.78, 2.4, 1.12, stone, 4);
      b(u, -0.4, z, 0.71, 0.18, 0.93, jade);
    }
    b(s * 5.85, -0.4, -3.85, 1.18, 0.17, 3.61, jade);
    for (let i = 0; i < 5; i++) {
      const x = s * (2.5 + 1.45 * i);
      b(x, 0.36, 0.55, 0.105, 0.76, 0.105, wood);
      b(x, 0.75, 0.55, 0.14, 0.07, 0.14, gold);
      if (i < 4) b(x + s * 0.725, 0.53, 0.55, 1.45, 0.047, 0.05, bronze);
    }
    for (let i = 0; i < 36; i++) {
      const z = 9.7 + i * 0.44;
      b(s, 0.72, z, 0.07, 0.07, 0.46, gold);
      if (i % 2 === 0) b(s, 0.31, z, 0.115, 0.86, 0.12, wood);
      if (s === 1) b(0, -0.085, z, 2.1, 0.16, 0.4, i % 2 ? wood : bronze);
    }
    // The five marks on the gate read left to right like the highland chimes.
    const x = s * 1.62;
    b(x, 0.85, 0.56, 0.42, 2.02, 0.46, jade);
    for (const y of [0.4, 1.8]) b(x, y, 0.56, 0.55, 0.12, 0.54, gold);
    b(x, 2.06, 0.56, 0.23, 0.4, 0.23, played ? ice : 0xff9b4a, -2);
    light(x, 2.05, 0.56, 2.1, played ? ice : 0xff9b4a);
    for (let i = 0; i < 4; i++) {
      const z = -3.5 - i * 0.96,
        edge = s * (i === 0 ? 3.44 : 4.41);
      b(edge, 1.85, z, 0.17, 0.7, 0.17, bronze);
      b(edge, 2.2, z, 0.24, 0.08, 0.24, snow);
      if (i > 0) b(edge, 2.04, z, 0.07, 0.075, 0.99, gold);
    }
    // The archive is carved into the lee side of the summit.
    b(x, 1, -10.4, 1.25, 7.3, 1.35, stone, 4);
    b(x, 4.68, -10.4, 1.29, 0.17, 1.36, snow);
    b(s * 1.09, 2.88, -9.64, 0.19, 2.8, 0.19, bronze);
    b(s * 1.09, 3.06, -9.5, 0.23, 0.52, 0.2, flags.includes('reply') ? ice : gold, -2);
    // Red pennants point downwind on both service balconies.
    for (const [a, z] of [
      [9.8, 1.84],
      [2.6, 8.84],
    ]) {
      const x = s * a;
      b(x, 1, z, 0.095, 2.1, 0.095, wood);
      b(x + 0.34, 1.83, z, 0.66, 0.34, 0.06, red);
      b(x + 0.78, 1.76, z, 0.25, 0.29, 0.06, snow);
      b(x + 1.03, 1.7, z, 0.32, 0.24, 0.06, red);
    }
  }
  if (!played) {
    for (let i = -4; i <= 4; i++) b(i * 0.33, 0.84, 0.56, 0.3, 1.16, 0.18, jade);
    for (const y of [0.39, 1.36]) b(0, y, 0.56, 3.17, 0.13, 0.24, gold);
    for (const [i, n] of devices.organ.goal.entries())
      b((i - 2) * 0.49, 0.62 + n * 0.18, 0.71, 0.16, 0.16, 0.08, 0xffce82, -2, undefined, 0, 0.785);
  }
  if (!calm) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 14; j++) {
        const t = j * 0.45 + 2.3 * i;
        b(
          (j - 6.5) * 0.48,
          1.85 + i * 0.29 + 0.12 * Math.sin(t),
          -6.55,
          0.49,
          0.047,
          0.065,
          i === 1 ? ice : snow,
          -2,
          undefined,
          0,
          0.11 * Math.cos(t),
        );
      }
  }
  b(0, -1.72, -10.28, 2.3, 6.41, 1.59, stone, 4);
  b(0, 3, -10.88, 2.2, 3.01, 0.12, flags.includes('reply') ? 0x42687f : dark);
  if (!flags.includes('reply'))
    for (let i = -3; i <= 3; i++) {
      b(i * 0.29, 2.84, -9.77, 0.278, 2.72, 0.092, wood);
      for (const y of [1.86, 3.81]) b(i * 0.29, y, -9.69, 0.29, 0.089, 0.084, bronze);
    }
  b(0, 4.32, -10.1, 3.29, 0.45, 1, bronze);
  b(0, 4.61, -10.09, 3.43, 0.18, 1.1, snow);
  // Compass rose in the stone. All twelve bearings mark places to listen.
  for (let i = 0; i < 48; i++) {
    const t = (Math.PI * i) / 24;
    for (const r of [2.81, 3.15])
      b(Math.cos(t) * r, 1.535, -5 + Math.sin(t) * r, 0.145, 0.055, 0.145, i % 4 ? jade : gold);
    if (i % 4 === 0)
      b(Math.cos(t) * 2.42, 1.54, -5 + Math.sin(t) * 2.42, 0.26, 0.062, 0.26, calm ? gold : ice, -2);
  }
  for (const s of sides) {
    b(0, 1.537, -5 + s * 1.12, 0.11, 0.05, 2.3, gold);
    b(s * 1.12, 1.537, -5, 2.3, 0.05, 0.11, gold);
  }
  // A frayed haul line and a nest above the west supply hoist.
  b(-8.5, 0.93, 0.56, 0.15, 2.09, 0.18, wood);
  b(-8.5, 1.94, 0.56, 1.83, 0.18, 0.22, wood);
  b(-9.14, 1.32, 0.56, 0.064, 1.25, 0.07, gold);
  for (let i = 0; i < 8; i++)
    b(
      -7.83 + 0.38 * Math.sin(i),
      1.98 + 0.08 * (i % 3),
      0.55 + 0.29 * Math.cos(i),
      0.46,
      0.09,
      0.14,
      i % 2 ? bronze : wood,
      -1,
      undefined,
      0,
      0.26 * Math.cos(i),
    );
  for (let i = 0; i < 5; i++) b(-7 + i * 0.48, 0.06, 1.3 + 0.19 * Math.sin(i), 0.29, 0.05, 0.08, gold);
}

export function capeProp(
  b: Box,
  light: Light,
  id: string,
  x: number,
  y: number,
  z: number,
  flags: string[],
  notes: number[],
) {
  const on = flags.includes(id);
  if (id === 'organ') {
    b(x, 0.44, z, 2.22, 0.82, 0.73, wood);
    b(x, 0.88, z, 2.35, 0.12, 0.84, bronze);
    for (let i = 0; i < 4; i++) {
      const u = x - 0.72 + i * 0.48;
      b(u, 0.99, z + 0.12, 0.41, 0.13, 0.48, on || notes.includes(i) ? ice : 0xffecbf, -2);
      pipe(b, u, 0.79, z - 0.27, 1.89 - 0.25 * i, 0.32, on || notes.includes(i));
    }
    for (const s of sides) {
      b(x + s * 0.53, 0.1, z + 0.57, 0.64, 0.15, 0.46, dark);
      b(x + s * 0.53, 0.26, z + 0.57, 0.51, 0.23, 0.31, 0xa84432);
    }
    light(x, 1, z + 0.46, 2, on ? ice : gold);
    return 2.72;
  }
  if (id === 'windValve') {
    pipe(b, x, 0, z, 1.38, 0.56, on);
    for (let i = 0; i < 12; i++) {
      const t = (Math.PI * i) / 6;
      b(
        x + 0.48 * Math.cos(t),
        0.98 + 0.48 * Math.sin(t),
        z + 0.43,
        0.125,
        0.27,
        0.11,
        on ? jade : red,
        -1,
        undefined,
        0,
        t,
      );
      if (i % 3 === 0) b(x, 0.98, z + 0.43, 0.06, 0.94, 0.07, gold, -1, undefined, 0, t);
    }
    b(x, 0.98, z + 0.54, 0.16, 0.16, 0.13, on ? ice : gold, -2);
    light(x, 0.98, z + 0.63, 1.42, on ? ice : gold);
    return 1.6;
  }
  if (id === 'flute') {
    for (const s of sides) b(x + s * 0.58, 0.32, z, 0.1, 0.67, 0.53, wood);
    b(x, 0.68, z, 1.58, 0.13, 0.67, jade);
    for (let i = 0; i < 7; i++) {
      const u = x + (i - 3) * 0.158,
        h = 0.84 - 0.081 * i;
      b(u, 0.74 + h / 2, z, 0.128, h, 0.14, gold);
      b(u, 0.9, z + 0.09, 0.156, 0.117, 0.06, on ? ice : red);
    }
    if (on)
      for (let i = 0; i < 3; i++)
        b(x - 0.5 + i * 0.39, 0.85, z + 0.24, i === 2 ? 0.36 : 0.12, 0.048, 0.06, ice, -2);
    light(x, 1.25, z + 0.15, 1.78, on ? ice : gold);
    return 1.65;
  }
  if (id === 'reply') {
    for (let i = 0; i < 11; i++) {
      const v = z + Math.sin(i * 0.72) * 0.18;
      b(x + (i - 5) * 0.14, y + 0.133, v, 0.19, 0.12, 0.43, i === 1 || i === 9 ? gold : red);
    }
    light(x, y + 0.25, z, on ? 1 : 2.53, 0xff7c55);
    return 0.45;
  }
  if (id === 'toStacks') {
    if (flags.includes('reply')) light(x, y + 0.14, z, 2.3, ice);
    return 1.92;
  }
}

export const capeClouds = `varying vec3 p;
uniform float time;
void main(){
 float a = p.x - time*1.24;
 float n = sin(p.z*2.+sin(a*.52))*.24 + sin(p.z*.85+sin(a*.33))*.42 + sin(p.z*4.0+a*.63)*.07;
 vec3 sky = mix(vec3(.21,.32,.51),vec3(.59,.77,.91),.46+n*.48);
 gl_FragColor = vec4(sky + step(.39,n)*.07 + step(.51,n)*.08,1.);
}`;
