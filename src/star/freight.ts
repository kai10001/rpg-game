import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const freightReports: Record<string, string> = {
  see11: '鉗口缺了一個角，剪出的票孔像小小的袖口。把鉗子放下，車輪又往回轉了半圈。',
  first11: '煞車燈從車尾往車頭一盞盞亮起。最後一節空座車終於停穩了。',
  middle11: '油壓升起，橋板橫過車鉤。可以從這裡直達南邊的回送星盤。',
  last11: '回送車次一一對上，目的地只剩一個亮著的「〇」。北側的鋼索突然繃緊了。',
};
const track = (z: number) => z >= 0 && z <= 2;
export function freightGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 11) return true;
  if (Math.abs(z) >= 10) return a > 1;
  if (z === 9) return a > 6;
  if (z === -9) return a > 5;
  if (Math.abs(z) === 8) return a > 9;
  if (z >= 6 || z <= -6) return a > 10;
  // The recessed siding ends at the east buffer. The west service crossing stays open.
  return track(z) && x <= 4 && x !== -8 && !(x === 1 && flags.includes('middle11'));
}
export const freightPath = (x: number, z: number) =>
  (x === 0 && (z >= 5 || z <= -2)) ||
  (z === 6 && x >= -10 && x <= 9) ||
  (x === -8 && z >= -2 && z <= 6) ||
  (x === 6 && z >= -3 && z <= 6) ||
  (x === 1 && z >= -2 && z <= 6) ||
  (z === -2 && x >= -8 && x <= 8) ||
  (z === -5 && x >= -7 && x <= 1) ||
  (x === -7 && z >= -7 && z <= -2);

const wood = 0x713d34,
  oak = 0xb46741,
  iron = 0x363447,
  black = 0x1a1c32,
  rail = 0xb0b4c1,
  brass = 0xe39943,
  cream = 0xffefc9,
  coal = 0x302837,
  teal = 0x166565,
  red = 0xa93847,
  green = 0x62ffe1,
  amber = 0xffb553,
  stop = 0xff5335,
  sides = [-1, 1];

export function freightFloor(b: Box, x: number, z: number, flags: string[]) {
  if (freightGap(x, z, flags)) return;
  const path = freightPath(x, z),
    board = z >= 4 || z <= -8;
  if (track(z) && x <= 4) {
    for (let j = -1; j <= 1; j++) b(x, -0.09, z + j / 3, 1, 0.18, 0.306, x === 1 ? teal : oak, 3);
    for (const s of sides) b(x + s * 0.42, 0.029, z, 0.086, 0.054, 1, brass);
    return;
  }
  b(
    x,
    -0.47,
    z,
    0.998,
    0.94,
    0.998,
    path ? 0xf2c581 : board ? 0x955b45 : x > 1 ? 0x667884 : 0x6b5c70,
    board ? 3 : path ? 0 : 4,
  );
  if (x <= 4 && (z === 3 || z === -1)) b(x, 0.028, z + (z === 3 ? -0.41 : 0.41), 0.72, 0.053, 0.09, cream);
  if (path && (z === 6 || z === -2)) for (const s of sides) b(x, 0.018, z + s * 0.37, 1, 0.034, 0.036, brass);
}

// Local origin sits on the siding. The whole consist backs east as one unit.
function train(b: Box, chassis: Group, flags: string[], prop: () => Group) {
  // Fade the boiler, cab and chairs separately. The chassis stays visible below the crossing.
  let p = chassis;
  const section = () => {
    p = prop();
    chassis.add(p);
  };
  const part = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    mat = -1,
    angle = 0,
  ) => b(x, y, z, w, h, d, c, mat, p, 0, angle);
  const fog = flags.includes('tell11');
  for (const [x, w] of [
    [-2.74, 6.02],
    [3, 2.86],
  ]) {
    part(x, 0.19, 1, w, 0.51, 1.88, iron);
    part(x, 0.53, 1, w, 0.15, 1.99, red);
    for (const s of sides)
      for (const k of sides) {
        const a = x + k * (w / 2 - 0.53);
        part(a, -0.14, 1 + s * 0.79, 0.78, 0.72, 0.28, black);
        part(a, -0.14, 1 + s * 0.95, 0.48, 0.46, 0.1, brass);
      }
  }
  part(1, -0.26, 1, 1.67, 0.19, 0.31, iron);
  section();
  // Brass-banded boiler, stack and headlamp.
  part(-3.87, 1.29, 1, 3.46, 1.14, 1.59, teal);
  part(-3.87, 1.92, 1, 3.42, 0.22, 1.2, teal);
  for (const x of [-5.46, -4.06, -2.51]) part(x, 1.36, 1, 0.14, 1.39, 1.64, brass);
  part(-5.04, 2.44, 1, 0.57, 1.06, 0.62, iron);
  part(-5.04, 2.94, 1, 0.87, 0.23, 0.86, brass);
  part(-5.04, 3.08, 1, 0.67, 0.09, 0.65, black);
  part(-5.68, 1.42, 1, 0.18, 0.62, 0.68, amber, -2);
  part(-3.25, 2.16, 1, 0.54, 0.42, 0.62, brass);
  for (let i = 0; i < 4; i++) part(-4.58 + i * 0.19, 1.64, 1.81, 0.092, 0.26, 0.053, black);
  for (const s of sides) {
    part(-3.98 + s * 0.88, 0.54, 2, 0.37, 0.08, 0.09, cream);
    part(-1 + s * 0.81, 0.78, 2.04, 0.35, 0.08, 0.064, brass);
  }
  part(-3.98, 1.27, 1.88, 3.43, 0.11, 0.11, rail);
  for (const x of [-5.43, -2.55]) part(x, 1.27, 1.89, 0.23, 0.33, 0.22, brass);
  section();
  part(-1, 1.03, 1, 2.32, 0.98, 1.93, teal);
  part(-1, 2.24, 1, 2.27, 1.58, 1.83, black);
  part(-1, 3.14, 1, 2.69, 0.24, 2.18, iron);
  part(-1, 3.28, 1, 2.3, 0.13, 1.87, teal);
  for (let i = -2; i <= 2; i++) part(-1 + i * 0.29, 3.38, 1, 0.13, 0.077, 0.99, iron);
  for (const s of sides) {
    part(-1 + s * 1.04, 2.26, 1.93, 0.16, 1.59, 0.18, brass);
    part(-1, 2.26 + s * 0.73, 1.93, 2.26, 0.13, 0.2, brass);
    part(-1 + s * 0.83, 1, 2, 0.23, 0.24, 0.06, flags.includes('last11') ? green : amber, -2);
  }
  if (fog) {
    part(-1, 2.26, 1.94, 1.93, 1.32, 0.054, 0x80adbf);
    const sweater = ['##   ##', ' ##### ', '#######', '#######', '# ### #', '  ###  ', '  ###  ', '  ###  '];
    sweater.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (v === '#')
          part(
            -1 + (i - 3) * 0.136,
            2.75 - j * 0.137,
            1.98,
            0.14,
            0.14,
            0.048,
            j === 4 || j === 7 ? cream : red,
          );
      }),
    );
    for (const s of sides) part(-1 + s * 0.75, 2.33, 1.98, 0.036, 0.68, 0.032, cream, -1, s * 0.23);
  } else {
    part(-1, 1.81, 1.99, 1.03, 0.41, 0.26, red);
    part(-1, 2.35, 1.97, 0.74, 0.68, 0.33, 0xedb57f);
    part(-1, 2.7, 1.98, 0.82, 0.23, 0.44, wood);
    part(-1.22, 2.57, 2.16, 0.27, 0.17, 0.1, wood);
    part(-1, 2.05, 2.14, 0.68, 0.21, 0.12, wood);
    part(-1, 2.12, 2.21, 0.22, 0.053, 0.05, 0xf6ba87);
    part(-1, 2.26, 2.16, 0.1, 0.13, 0.088, 0xb0734c);
    for (let i = -2; i <= 2; i++) part(-1 + i * 0.121, 1.94, 2.16, 0.075, 0.12, 0.072, wood);
    part(-1.07, 2.81, 2, 0.56, 0.135, 0.33, wood);
    for (const s of sides) {
      part(-1 + s * 0.16, 2.37, 2.151, 0.09, 0.098, 0.05, black);
      part(-1 + s * 0.323, 2.19, 2.147, 0.085, 0.21, 0.06, wood);
      part(-1 + s * 0.41, 1.67, 2.15, 0.24, 0.21, 0.22, 0xedb57f);
    }
  }
  section();
  // The cushions still carry unpunched tickets.
  for (const s of sides)
    for (const t of sides) {
      const x = 3 + s * 0.67,
        z = 1 + t * 0.47;
      part(x, 0.79, z, 0.86, 0.38, 0.77, wood);
      part(x, 1.05, z, 0.94, 0.17, 0.78, red);
      part(x, 1.43, z - 0.33, 0.94, 0.82, 0.15, teal);
      part(x, 1.86, z - 0.33, 0.99, 0.09, 0.16, brass);
      part(x, 1.81, z - 0.33, 0.43, 0.24, 0.13, black);
      part(x, 1.15, z + 0.13, 0.37, 0.041, 0.24, cream);
      for (const k of sides) part(x + k * 0.46, 1.19, z, 0.077, 0.2, 0.66, oak);
    }
}

export function freightCrane(b: Box, p: Group, x: number, z: number, flags: string[]) {
  const loose = flags.includes('stand11');
  for (const s of sides) {
    b(x + s * 2.07, 0.4, z, 0.82, 0.81, 0.83, iron);
    b(x + s * 2.07, 2.46, z, 0.32, 4.42, 0.39, teal, -1, p);
    b(x + s * 1.56, 4.04, z, 0.17, 1.57, 0.19, brass, -1, p, 0, s * 0.76);
    b(x + s * 2.07, 4.95, z, 0.26, 0.32, 0.31, loose ? green : stop, -2, p);
    for (let i = 0; i < 4; i++) b(x + s * 2.07, 1.06 + i * 0.34, z + 0.21, 0.34, 0.14, 0.05, brass, -1, p);
  }
  b(x, 4.65, z, 5.29, 0.38, 0.53, oak, 3, p);
  b(x, 4.34, z, 1.16, 0.42, 0.61, iron, -1, p);
  const h = loose ? 1.28 : 2.56;
  for (const s of sides) b(x + s * 0.235, 4.26 - h / 2, z, 0.054, h, 0.064, rail, -1, p);
  b(x, 4.24 - h, z, 0.69, 0.36, 0.4, brass, -1, p);
  b(x, 3.98 - h, z, 0.11, 0.33, 0.13, iron, -1, p);
  b(x + 0.16, 3.8 - h, z, 0.41, 0.1, 0.13, iron, -1, p);
}

export function freightYard(b: Box, light: Light, flags: string[], engine: Group, prop: () => Group) {
  b(0, -1.35, 0, 63, 0.27, 61, 0x424053, 7);
  train(b, engine, flags, prop);
  for (let j = -18; j <= 5; j++) b(j * 0.86, -0.99, 1, 0.26, 0.18, 2.64, wood, 3);
  const lit = flags.includes('first11');
  for (const s of sides) {
    b(-5.51, -0.81, 1 + s * 0.74, 20.02, 0.19, 0.12, rail);
    for (const z of [-10, 10]) {
      b(s * 1.47, 0.21, z, 0.15, 0.47, 2.9, iron);
      b(s * 1.47, 0.5, z, 0.18, 0.12, 2.93, brass);
      b(s * 1.41, 0.93, z, 0.16, 1.72, 0.16, iron);
      b(s * 1.41, 1.81, z, 0.29, 0.33, 0.28, z > 0 || flags.includes('tell11') ? green : amber, -2);
    }
    // Side sidings for coal and produce.
    b(s * 12.69, -0.77, 0, 2.28, 0.66, 23, iron, 4);
    for (const k of sides) b(s * 12.69 + k * 0.71, -0.34, 0, 0.12, 0.18, 23, rail);
    for (const z of [-7, -3, 5, 9]) {
      const x = s * 12.69;
      b(x, 0.07, z, 2.02, 0.73, 3.33, wood, 3);
      for (const k of sides) b(x + k * 0.98, 0.58, z, 0.14, 0.69, 3.34, teal);
      for (let j = -1; j <= 1; j++) {
        b(x, 0.62, z + j, 1.72, 0.44, 0.85, s < 0 ? coal : oak, 4);
        if (s > 0) b(x, 0.85, z + j, 0.12, 0.074, 0.86, brass);
      }
    }
    for (const z of [-11.86, 11.86]) {
      b(0, -0.73, z + s * 0.69, 32, 0.12, 0.13, rail);
      for (let j = 0; j < 4; j++) {
        const x = s * (3.31 + j * 3.24);
        b(x, -0.24, z, 3.12, 0.61, 1.86, iron);
        b(x, 0.17, z, 2.92, 0.27, 1.79, wood, 3);
        for (const k of sides) {
          b(x + k * 1.32, 0.47, z, 0.17, 0.67, 1.82, brass);
          b(x + k * 0.59, 0.46, z, 1.08, 0.49, 1.56, coal, 4);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (2.32 + i * 1.9),
        z = i < 3 ? 9.47 : i < 4 ? 8.47 : 7.47;
      b(x, 0.33, z, 0.14, 0.75, 0.15, iron);
      b(x, 0.61, z, 1.83, 0.086, 0.13, oak);
    }
    for (let j = 0; j < 6; j++) {
      const a = -3 + s * (0.65 + j * 0.41);
      b(a, 0.057, -3.01, 0.19, 0.092, 0.27, brass);
      b(a, 0.057, -7.03, 0.19, 0.092, 0.27, brass);
    }
    b(1 + s * 0.57, 0.065, -0.42, 0.11, 0.17, 0.78, brass);
    if (!flags.includes('middle11')) b(1, 0.18, 1 + s * 1.58, 1.06, 0.27, 0.13, iron);
    b(-3 + s * 3.13, 0.021, -5, 0.1, 0.039, 4.84, brass);
    b(-3, 0.021, -5 + s * 2.39, 6.31, 0.039, 0.1, brass);
  }
  for (let j = 0; j < 5; j++) {
    const z = -1 + j;
    b(4.65, 0.15, z, 0.17, 0.36, 0.69, iron);
    b(4.65, 0.37, z, 0.159, 0.08, 0.42, lit ? green : stop, -2);
  }
  // Two frayed ends of the hoist cable mark the break in the loading bay.
  for (let j = 0; j < 20; j++) {
    if (j === 9 || j === 10) continue;
    const x = -5.95 + j * 0.31;
    b(
      x,
      0.058,
      -5.42 + Math.cos(j * 0.53) * 0.35,
      0.32,
      0.094,
      0.19,
      flags.includes('stand11') ? wood : rail,
    );
  }
  light(5.13, 0.77, 1, 2, lit ? green : stop);
  light(-3, 2.4, -7.83, 2.73, flags.includes('stand11') ? green : amber);
  light(0, 0.58, -11, 2, flags.includes('tell11') ? green : amber);
}

export function freightProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const c = flags.includes(id) ? green : amber;
  if (id === 'tell11') {
    b(x, 0.079, z, 1.21, 0.15, 0.68, teal);
    for (const s of sides) b(x + s * 0.48, 0.18, z, 0.08, 0.11, 0.69, brass);
    light(x, 0.45, z, 1.7, green);
    return 0.24;
  }
  if (id === 'peachBay') {
    const loaded = flags.includes('peachesLoaded');
    b(x, 0.16, z, 1.74, 0.32, 0.92, wood, 3);
    for (const s of sides) {
      const a = x + s * 0.42;
      b(a, 0.36, z, 0.78, 0.093, 0.81, cream);
      if (!loaded) {
        for (let j = -2; j <= 2; j++) b(a + j * 0.136, 0.425, z, 0.064, 0.035, 0.53 + (j % 2) * 0.14, brass);
        continue;
      }
      b(a, 0.64, z, 0.74, 0.56, 0.77, oak, 3);
      for (const y of [0.52, 0.81]) b(a, y, z, 0.78, 0.061, 0.81, brass);
      for (const k of sides)
        for (const t of sides) {
          b(a + k * 0.179, 0.99, z + t * 0.17, 0.311, 0.27, 0.29, t < 0 ? 0xff9774 : 0xffbe80);
          b(a + k * 0.179, 1.14, z + t * 0.17, 0.16, 0.051, 0.088, 0x65ad58);
        }
    }
    return loaded ? 1.19 : 0.48;
  }
  if (!['see11', 'first11', 'middle11', 'last11', 'zeroStub'].includes(id)) return;
  b(x, 0.39, z, 1.18, 0.78, 0.78, iron);
  b(x, 0.82, z, 1.23, 0.09, 0.89, brass);
  if (id === 'see11') {
    for (const s of sides) {
      b(x + s * 0.14, 1.27, z, 0.14, 0.87, 0.17, green, -1, undefined, 0, s * 0.46);
      b(x - s * 0.174, 1.74, z, 0.23, 0.23, 0.18, teal);
    }
    b(x, 1.5, z + 0.11, 0.19, 0.18, 0.08, brass);
    b(x + 0.31, 0.896, z + 0.22, 0.52, 0.05, 0.28, cream);
  } else if (id === 'first11') {
    b(x, 1.37, z, 1.14, 1.13, 0.21, black);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        b(
          x + 0.34 * i,
          1.37 + j * 0.34,
          z + 0.12,
          0.27,
          0.26,
          0.09,
          flags.includes(id) ? green : i === j ? stop : iron,
          -2,
        );
  } else if (id === 'middle11') {
    for (const s of sides) {
      b(x + 0.4 * s, 1.13, z, 0.18, 0.52, 0.23, brass);
      b(x + 0.4 * s, 1.42, z, 0.29, 0.13, 0.28, rail);
    }
    b(x, 1.35, z, 0.75, 0.17, 0.2, c, -2);
    b(x, 1.53, z, 0.13, 0.37, 0.13, iron);
    b(x, 1.75, z, 0.65, 0.13, 0.18, red);
  } else if (id === 'last11') {
    b(x, 1.35, z, 1.12, 1, 0.14, teal);
    for (const s of sides) {
      b(x + s * 0.26, 1.35, z + 0.09, 0.054, 0.55, 0.05, c, -2);
      b(x, 1.35 + s * 0.26, z + 0.09, 0.56, 0.054, 0.05, c, -2);
    }
    b(x, 1.35, z + 0.1, 0.14, 0.15, 0.07, cream, -2);
  } else {
    b(x, 0.9, z, 0.92, 0.065, 0.57, cream);
    for (let j = -1; j <= 1; j++) b(x + j * 0.16, 0.94, z, 0.066, 0.03, 0.07, black);
    b(x + 0.31, 0.97, z + 0.24, 0.14, 0.08, 0.56, red);
    b(x + 0.31, 0.68, z + 0.51, 0.095, 0.61, 0.074, red);
  }
  b(x, 0.6, z + 0.407, 0.71, 0.087, 0.051, c, -2);
  light(x, 0.72, z + 0.45, 1.42, id === 'see11' ? green : c);
  return id === 'zeroStub' ? 1.02 : 1.97;
}
