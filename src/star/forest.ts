import type { Box, Light } from './landmarks';

const bark = 0x523337,
  wood = 0xa46543,
  cut = 0xe4ab69,
  moss = 0x437353;
const sides = [-1, 1];

// Worn earth from the ford to camp, then around the woodpile to the pass and lodge.
export function trailPath(x: number, z: number) {
  const spine = z >= 9 ? 0 : z > 3 ? -1 : z >= 0 ? 1 : z > -4 ? 2 : z < -8 ? -1 : 0;
  if (
    Math.abs(x - spine) <= 1 ||
    (z >= 1 && z <= 4 && x >= -4 && x <= 1) ||
    (x >= 2 && x <= 7 && (z === 0 || z === -1)) ||
    (x >= 6 && x <= 8 && z >= -4 && z <= -2) ||
    (z === -4 && x >= 0 && x <= 5) ||
    (z === -12 && x === 1)
  )
    return 2;
  if (
    (z === 4 && x >= -9 && x <= 8) ||
    (x === -9 && z >= 4 && z <= 9) ||
    (z === 9 && x >= -9 && x <= -2) ||
    (x === -7 && z >= 1 && z <= 4) ||
    (x === 8 && z >= -1 && z <= 4) ||
    (z === -10 && x >= 1 && x <= 10) ||
    (x === 10 && z >= -9 && z <= -7) ||
    (z === -7 && x >= -9 && x < 0)
  )
    return 1;
  return 0;
}

export function forestFloor(b: Box, x: number, y: number, z: number, random: () => number) {
  if (z === -5 || z === -6) {
    if (x >= 5 && x <= 9) b(x, 0.82, z, 1, 1.94, 1, 0x866765, 4);
    return;
  }
  const path = trailPath(x, z);
  const planks = (z === 7 || z === 8) && Math.abs(x) <= 1;
  const terrace = z <= -2 && z >= -4 && x >= 5 && x <= 9;
  const stones = x === -9 && (z === 6 || z === 7);
  if (terrace || planks) {
    b(x, y - 1.08, z, 1, 2, 1, 0x514649, 4);
    const step = terrace && z > -4;
    for (let i = -1; i <= 1; i++)
      b(x, y - 0.12 - (step ? i * 0.2 : 0), z + i / 3, 0.99, 0.235, 0.312, i === 0 ? 0xe6b883 : 0xffdcaa, 3);
    return;
  }
  if (stones) {
    b(x, y - 0.19, z, 1.01, 0.22, 1.01, 0xffffff, -3);
    b(x, y - 0.11, z, 0.81, 0.23, 0.8, 0xc1bbad, 0);
    return;
  }
  woodlandFloor(b, x, y, z, random, path, Math.abs(x) > 10 || Math.abs(z) > 12);
}

export function woodlandFloor(b: Box, x: number, y: number, z: number, random: () => number, path: number, verge: boolean) {
  const color =
    path === 2 ? 0xffdfa6 : path === 1 ? 0xb2a07e : verge ? 0x557076 : random() > 0.5 ? 0x9cb5a6 : 0x89aaa0;
  b(x, y - 1, z, 1.005, 2, 1.005, color, path ? 7 : 2);
  if (random() < 0.52) return;
  const a = x + random() * 0.68 - 0.34,
    v = z + random() * 0.68 - 0.34;
  if (path) {
    for (let i = 0; i < 3; i++)
      b(a + i * 0.13, y + 0.012, v + random() * 0.15, 0.09, 0.02, 0.06, i === 1 ? 0xcf9554 : 0x845941);
  } else {
    const patch = random();
    if (patch < 0.28) {
      for (let i = 0; i < 3; i++)
        b(a + i * 0.1, y + 0.04, v + i * 0.075, 0.17, 0.09, 0.21, i === 1 ? 0x595c5b : 0x444950);
    } else if (patch < 0.38) {
      for (let i = 0; i < 2; i++) {
        b(a + i * 0.22, y + 0.11, v, 0.09, 0.24, 0.08, 0xc7a57c);
        b(a + i * 0.22, y + 0.22 + i * 0.05, v, 0.18 + i * 0.06, 0.105, 0.2, 0xbf6846);
      }
    } else {
      const size = 0.1 + random() * 0.34;
      for (let i = -1; i <= 1; i++)
        b(
          a + size * 0.25 * i,
          y + 0.1,
          v,
          size * 0.31,
          size * (1 + random() * 0.45),
          size * 0.33,
          i ? moss : 0x799049,
          -1,
          undefined,
          0,
          i * -0.67,
        );
    }
  }
}

export function forestDetails(b: Box, light: Light, flags: string[]) {
  // Lichen, exposed rock and roots break up the escarpment on both sides of the stairs.
  for (let x = -14; x <= 14; x++) {
    if (Math.abs(x) < 2 || (x >= 5 && x <= 9) || (x === 10 && flags.includes('box2'))) continue;
    const d = 0.12 + 0.1 * Math.sin(x * 14);
    b(x, 0.82, -5.53, 1, 1.87, 2.04, 0x6f7276, 0);
    for (let j = 0; j < 3; j++)
      b(x, 0.27 + j * 0.56, -4.64, 1, 0.55, 0.34 + d * (j + 1), j === 1 ? 0x444b59 : 0x616372, 0);
    b(x, 1.73, -4.7, 0.73 + d, 0.15, 0.48 + d, moss, 1);
    for (let j = 0; j < 3; j++) {
      const h = 0.32 + 0.24 * Math.cos(j * 7 + x);
      b(x + j * 0.29 - 0.31, 1.76 - h / 2, -4.37 + d * 1.5, 0.125, h, 0.13, j % 2 ? 0x527b45 : 0x396e53);
    }
  }
  for (const i of sides) {
    for (const z of [6.64, 8.36]) {
      b(1.4 * i, 0.39, z, 0.16, 0.94, 0.16, bark);
      b(1.4 * i, 0.74, z, 0.2, 0.1, 0.2, cut);
    }
    b(1.4 * i, 0.62, 7.5, 0.12, 0.1, 1.85, wood);
    // Only the ford is marked with warm guide lights. Blue is reserved for the checkpoint.
    b(1.4 * i, 1.02, 6.64, 0.27, 0.39, 0.27, 0xffd883, -2);
    b(1.4 * i, 1.25, 6.64, 0.38, 0.11, 0.38, bark);
    light(1.4 * i, 1.02, 6.78, 2.5, 0xffa13c);
    for (let j = 0; j < 5; j++) {
      const z = -1.89 - j * 0.53;
      b(7 + i * 1.73, (-1 - z) * 0.6 + 0.28, z, 0.11, 0.91, 0.12, bark);
      b(7 + i * 1.73, (-1 - z) * 0.6 + 0.76, z, 0.15, 0.1, 0.65, wood, -1, undefined, 0.54);
    }
  }
  // Fireflies cluster near still water and the canopy gap at the north pass.
  for (const [x, y, z] of [
    [-7.9, 0, 5.53],
    [10.9, 0, 0.5],
    [0.28, 1.8, -12.7],
  ]) {
    for (let i = 0; i < 9; i++) {
      const a = x + 1.36 * Math.sin(i * 7),
        v = z + 0.65 * Math.cos(i * 13),
        h = y + 0.22 + ((i * 7) % 9) * 0.17;
      b(a, h, v, 0.053, 0.057, 0.052, 0xc4ffac, -2);
      if (i % 3 === 1) light(a, h, v, 0.93, 0x69ec96);
    }
  }
  // Beeswax waymarks on forks, in the same ochre as the canvas shelter.
  for (const [x, y, z, dir] of [
    [-1.46, 0, 4.57, -1],
    [2.53, 0, -1.53, 1],
    [1.57, 1.8, -10, 1],
  ]) {
    b(x, y + 0.59, z, 0.1, 1.19, 0.12, bark);
    b(x, y + 0.95, z, 0.82, 0.23, 0.12, wood);
    b(x + dir * 0.38, y + 0.95, z, 0.17, 0.17, 0.12, cut, -1, undefined, 0, 0.785);
    b(x, y + 0.67, z, 0.13, 0.16, 0.14, 0xe9ad52);
  }
  // Moths feed among the cream blossoms. Empty cocoons remain after the encounter.
  for (let n = 0; n < 17; n++) {
    const x = -8 + Math.sin(n * 2.4) * 1.93,
      z = 1 + Math.cos(n * 2.4) * 1.27;
    b(x, 0.19, z, 0.07, 0.36, 0.08, moss);
    for (const i of sides)
      b(x + i * 0.07, 0.39, z, 0.16, 0.14, 0.18, n % 4 ? 0xe5b68b : 0xdf8782, -1, undefined, 0, i * 0.48);
    b(x, 0.41, z + 0.06, 0.09, 0.1, 0.11, 0xe3a141);
  }
  for (let i = 0; i < 4; i++) {
    b(-9.96 + i * 0.18, 0.31, 2.69, 0.08, 0.44, 0.09, wood);
    b(-9.96 + i * 0.18, 0.38, 2.7, 0.15, 0.27, 0.18, 0xb8a49a);
  }
  for (const [x, z] of [
    [-7, 5.51],
    [-6, 5.52],
    [2, 6.59],
    [3, 6.58],
    [5, 7.56],
    [8, 7.53],
    [9.57, 1],
    [9.62, -1],
  ]) {
    for (let i = 0; i < 6; i++) {
      const u = x + 0.34 * Math.sin(i * 7),
        v = z + 0.14 * Math.cos(i * 2);
      const h = 0.22 + 0.21 * (i % 3);
      b(u, h / 2, v, 0.061, h, 0.07, 0x728847);
      if (i % 3 === 2) b(u, h, v, 0.078, 0.21, 0.09, 0xab6a39);
    }
  }
  // Scattered feathers lead from the pass to the nest.
  for (let i = 0; i < 9; i++) {
    const x = 3 + i * 0.74,
      z = -10.61 + Math.sin(i * 5) * 0.58;
    b(x, 1.84, z, 0.26, 0.05, 0.11, 0x242336, -1, undefined, 0, 0.18);
    b(x + 0.08, 1.86, z, 0.16, 0.03, 0.05, 0x9994a7);
  }
  if (!flags.includes('box2')) {
    for (let j = 0; j < 3; j++) b(10, 1.93 + j * 0.15, -7.14, 0.59, 0.14, 0.34, j === 1 ? bark : cut);
  } else {
    b(10, 0.54, -5.55, 1, 0.19, 3.48, 0x39333b, -1, undefined, 0.54);
    for (const i of sides) {
      b(10 + i * 0.41, 0.98, -5.51, 0.089, 0.1, 3.58, cut, -1, undefined, 0.54);
      b(10 + i * 0.41, 2.06, -7.15, 0.15, 0.64, 0.15, bark);
      b(10 + i * 0.41, 2.18, -7.15, 0.18, 0.1, 0.18, cut);
    }
    for (let j = 0; j <= 10; j++)
      b(10, 0.08 + 0.18 * j, -4.02 - 0.3 * j, 0.92, 0.11, 0.155, j % 2 ? wood : cut);
  }
}
