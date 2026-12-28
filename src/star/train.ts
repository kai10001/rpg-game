import type { Box, Light } from './landmarks';
import { carPaint } from './station';

export const gangways = [-20, -14, -3, 6, 15];
export const trainFlags = ['porter', 'ticket', 'railkeeper', 'cargoBrake'];
export function trainGate(x: number) {
  if (x <= -20) return 'railkeeper';
  if (x <= -14) return 'ticket';
  if (x >= 15) return 'cargoBrake';
  if (x >= -3) return 'porter';
}

const brass = 0xe2a458,
  oak = 0x57303a,
  iron = 0x303443,
  coal = 0x19192c,
  warm = 0xffcf81,
  mint = 0x62fbe2,
  red = 0xfa5946;
const sides = [-1, 1];
const cars = [
  [-24, -15, iron],
  [-13, -4, carPaint[0]],
  [-2, 5, carPaint[1]],
  [7, 14, carPaint[2]],
  [16, 24, carPaint[3]],
];

export function trainDetails(b: Box, light: Light, flags: string[]) {
  const snow = flags.includes('whistle'),
    clear = flags.includes('railkeeper');
  // The four enamel bands follow the consist visible from platform zero.
  for (const [index, [left, right, paint]] of cars.entries()) {
    const x = (left + right) / 2,
      w = right - left + 1,
      cab = left === -24,
      freight = left >= 7;
    b(x, 1.96, -4.29, w, 3.86, 0.16, paint);
    b(x, 3.71, -4.15, w, 0.11, 0.18, brass);
    b(x, 1.04, -4.12, w, 0.12, 0.16, brass);
    b(x, 0.02, 0, w, 0.04, 2.85, cab ? 0x414050 : freight ? 0x865242 : paint);
    for (const side of sides) {
      b(x, 0.05, side * 1.29, w, 0.026, 0.07, brass);
      if (index === 1 && side === 1) continue;
      b(x, 0.19, side * 4.48, w, 0.4, 0.14, paint);
      b(x, 0.39, side * 4.48, w, 0.07, 0.16, brass);
    }
    for (let i = 0; i < 3; i++) {
      const u = x + ((i - 1) * w) / 3;
      b(u, 2.37, -4.11, 2.38, 1.97, 0.16, oak);
      b(u, 2.39, -4, 2.12, 1.68, 0.09, snow ? 0x6896ad : 0x18254c, -2);
      // Harbour warehouses give way to snowy ridges when the whistle is pulled.
      for (let j = -4; j <= 4; j++) {
        const v = u + j * 0.22,
          h = 0.53 + 0.32 * Math.cos(v * 2.45);
        b(v, 1.57 + h * 0.5, -3.93, 0.223, h, 0.06, snow ? 0x345079 : 0x215277, -2);
        b(v, 1.58 + h, -3.88, snow ? 0.22 : 0.09, snow ? 0.14 : 0.055, 0.04, snow ? 0xe0fdff : warm, -2);
        b(v, 2.51 + 0.38 * Math.sin(j * 4 + u), -3.91, snow ? 0.075 : 0.034, 0.054, 0.05, 0xcbf6ff, -2);
      }
      if (!snow) {
        for (let j = 0; j < 4; j++)
          b(u - 0.78 + j * 0.5, 1.68 + 0.07 * (j % 2), -3.84, 0.29, 0.028, 0.04, 0x74e7fb, -2);
      }
      b(u, 2.4, -3.85, 0.077, 1.73, 0.09, iron);
      for (const s of sides) {
        b(u + s * 1.11, 2.38, -3.98, 0.27, 1.91, 0.26, cab || freight ? iron : 0x782a41);
        b(u + s * 1.11, 2.1, -3.94, 0.31, 0.11, 0.32, brass);
      }
      b(u, 3.41, -3.96, 1.19, 0.15, 0.23, warm, -2);
      light(u, 3.29, -3.78, 2.81, snow ? 0x95dafe : 0xff9d44);
    }
    // The number of brass studs identifies the coach even without colour.
    for (let i = 0; i < index; i++) b(left + 0.65 + 0.24 * i, 0.067, 0, 0.15, 0.04, 0.56, brass);
  }
  // The conductor clips one half of the ticket and leaves the stub beside the ledger.
  b(2, 0.94, -2.71, flags.includes('ticket') ? 0.22 : 0.48, 0.063, 0.23, 0xffedb7);
  b(2, 0.98, -2.71, 0.07, 0.023, 0.078, 0x8a2f37);
  // A pressure line from the gauges to both safety cut-outs.
  for (const y of [3.78, 3.96]) {
    b(-19.5, y, -3.85, 9.98, 0.11, 0.13, 0xb96841);
    for (let x = -24; x <= -15; x += 2) b(x, y, -3.85, 0.15, 0.18, 0.19, brass);
  }
  for (const x of [-22.59, -17.4]) {
    b(x, 3.32, -3.81, 0.12, 1.27, 0.17, 0xb96841);
    for (const s of sides) b(x + s * 0.15, 2.86, -3.67, 0.34, 0.075, 0.09, red, -1, undefined, 0, s * 0.52);
  }
  // The platform door is on the side of the passenger car.
  for (const [x, w] of [
    [-11.65, 3.7],
    [-5.85, 4.7],
  ]) {
    b(x, 0.19, 4.48, w, 0.4, 0.14, carPaint[0]);
    b(x, 0.39, 4.48, w, 0.07, 0.16, brass);
  }
  for (let i = 0; i < 3; i++) b(-9, -0.06 - i * 0.22, 4.55 + i * 0.29, 1.53, 0.15, 0.3, brass);
  for (const s of sides) b(-9 + s * 0.8, 0.36, 4.45, 0.08, 0.79, 0.09, brass);
  // Tie-down rings, a trail of coal dust and a torn baggage label.
  for (const s of sides)
    for (let j = 0; j < 4; j++) {
      b(17 + j * 2, 0.042, s * 1.58, 0.21, 0.06, 0.34, brass);
      b(17 + j * 2, 0.08, s * 1.58, 0.12, 0.02, 0.22, iron);
    }
  b(20.46, 1.34, 0, 0.52, 0.048, 0.31, 0xffeac6);
  for (let i = 0; i < 21; i++)
    b(21.02 + i * 0.1, 0.08, Math.sin(i * 2.31) * (0.2 + i * 0.057), 0.1, 0.066, 0.105, coal);
  for (const x of gangways) {
    const gate = x === 6 ? undefined : trainGate(x),
      shut = gate && !flags.includes(gate);
    b(x, 0.032, 0, 1, 0.07, 9, coal);
    for (const s of sides) {
      b(x, 0.44, 3 * s, 0.92, 0.85, 2.97, iron);
      for (let i = -1; i <= 1; i++) b(x + i * 0.31, 0.88, 3 * s, 0.19, 0.13, 2.97, 0x575966);
      const post = shut || s < 0 ? 2.42 : 0.91;
      b(x, post / 2, s * 1.51, 0.34, post, 0.32, brass);
      b(x, post + 0.06, s * 1.51, 0.35, 0.28, 0.33, shut ? red : mint, -2);
      if (shut) light(x, 2.43, s * 1.51, 1.48, 0xff5638);
    }
    for (let i = -2; i <= 2; i++) {
      b(x + i * 0.21, 0.076, 0, 0.14, 0.04, 2.85, 0x968680);
      if (shut) b(x, 0.74, i * 0.56, 0.13, 1.45, 0.078, iron);
    }
    if (shut) for (const h of [0.32, 1.39]) b(x, h, 0, 0.19, 0.13, 3, h > 1 ? red : brass);
  }
  // Live traction cables terminate at the same two signals as in the encounter.
  for (const s of sides) {
    b(-17, 0.05, s * 1.71, 5, 0.07, 0.1, iron);
    b(-18, 0.061, s * 1.35, 0.078, 0.068, 2.51, clear ? iron : brass);
    b(-18, 0.21, s * 2.63, 0.62, 0.41, 0.61, iron);
    b(-18, 1.09, s * 2.63, 0.15, 2.18, 0.16, iron);
    b(-18, 2.17, s * 2.63, 0.74, 1.27, 0.51, coal);
    for (const k of sides)
      b(-18, 2.17 + k * 0.29, s * 2.63 + 0.28, 0.41, 0.37, 0.09, clear ? 0x425365 : k === 1 ? red : warm, -2);
    if (!clear) light(-18, 2.22, s * 2.63 + 0.37, 2.27, 0xff461f);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    b(
      -18 + Math.cos(a) * 1.64,
      0.056,
      Math.sin(a) * 1.64,
      0.27,
      0.052,
      0.27,
      clear ? iron : i % 2 ? brass : coal,
    );
  }
  // Sleeve, knitting needles and the wool that used to lie on the platform.
  if (flags.includes('stay') || flags.includes('rush')) {
    b(-11, 1.08, -2.48, 0.8, 0.2, 0.51, 0xa73447);
    for (const s of sides) b(-11 + s * 0.27, 1.2, -2.48, 0.08, 0.05, 0.51, warm);
    if (flags.includes('stay'))
      for (const s of sides)
        b(-11 + s * 0.1, 1.36, -2.49, 0.044, 0.66, 0.05, brass, -1, undefined, 0, s * 0.54);
  }
}

export function coachProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  if (id === 'whistle') {
    const pulled = flags.includes('whistle');
    b(x, 0.68, z, 0.38, 1.36, 0.38, iron);
    for (let i = 0; i < 5; i++) b(x - 0.36 + i * 0.19, 1.53, z, 0.2, 0.72 - i * 0.12, 0.72 - i * 0.12, brass);
    b(x - 0.47, 1.53, z, 0.039, 0.5, 0.5, oak);
    b(x + 0.27, 1.06, z + 0.24, 0.064, pulled ? 1.35 : 0.78, 0.066, warm);
    b(x + 0.27, pulled ? 0.41 : 0.7, z + 0.24, 0.42, 0.095, 0.12, pulled ? mint : red, -2);
    light(x, 1.51, z + 0.25, 2.27, pulled ? 0x5ce4ed : 0xffb345);
  } else if (id === 'post') {
    b(x, 0.81, z, 0.93, 1.62, 0.77, 0x972637);
    b(x, 1.7, z, 1.09, 0.18, 0.91, 0xb64837);
    b(x, 1.28, z + 0.4, 0.73, 0.24, 0.06, brass);
    b(x, 1.28, z + 0.44, 0.58, 0.105, 0.045, coal);
    b(x, 0.7, z + 0.41, 0.47, 0.28, 0.06, 0xffecce);
    for (const s of sides)
      b(x + s * 0.11, 0.74, z + 0.45, 0.23, 0.035, 0.04, oak, -1, undefined, 0, s * 0.49);
    const delivered = flags.includes('post');
    b(x + 0.39, 1.94, z, 0.13, 0.51, 0.13, brass);
    b(x + 0.25, 2.13, z, 0.36, 0.2, 0.13, delivered ? mint : warm, -2);
    light(x, 1.39, z + 0.5, 1.73, delivered ? 0x4fd9c9 : 0xff9c37);
  } else if (id === 'cargoBrake') {
    const on = flags.includes(id);
    b(x, 0.47, z, 0.8, 0.94, 0.81, iron);
    b(x, 1.22, z, 0.1, 0.94, 0.1, brass, -1, undefined, 0, on ? 0.54 : -0.54);
    b(x + (on ? -0.23 : 0.23), 1.6, z, 0.36, 0.23, 0.23, on ? mint : red, -2);
    light(x, 1.51, z + 0.2, 1.73, on ? 0x59ebee : 0xf76f34);
  } else return false;
  return true;
}
