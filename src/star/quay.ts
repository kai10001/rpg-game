import type { Box, Light } from './landmarks';

// Earlier saves may already have read the doorframe before the voyage was added.
export const lowTide = (flags: string[]) =>
  flags.includes('tell5') || flags.includes('chalk') || flags.includes('ferry');
const oldLane = (x: number, z: number) => x >= -9 && x <= -5 && z >= -1 && z <= 2;

export function quayWater(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (a > 11 || Math.abs(z) > 10 || a + Math.abs(z) > 19) return true;
  if (z <= -9) return a > 1;
  if (z === -8 && (x >= 5 || x <= -10)) return true;
  if (oldLane(x, z)) return !lowTide(flags);
  if (x < -1 && x >= -4) {
    if (z === 7 || z === -5 || (z === 1 && lowTide(flags))) return false;
    return x !== -2 || (z >= -4 && z <= 0);
  }
  if (x >= 3 && x <= 4) return z !== 4 && !(z === -3 && flags.includes('quayBridge'));

  if (z >= 9) return x < -9 || x > 4 || (x >= -5 && x <= -3);
  if (x > 5 && z === 8) return true;
  return x === 11 && (z <= -3 || z >= 5);
}

export function quayPath(x: number, z: number) {
  if (
    (Math.abs(x) >= 3 && Math.abs(x) <= 4) ||
    (x === -2 && z === -5) ||
    (x < -4 && z === 7) ||
    (x >= 5 && z === 4) ||
    (x >= 5 && z === -4) ||
    (x <= -5 && z === -5) ||
    (x === 2 && z >= 0 && z <= 2)
  )
    return 2;
  if (Math.abs(x) <= 1 || oldLane(x, z) || x === -10 || (x === 6 && z >= -3 && z <= 3)) return 1;
  return 0;
}

const wood = 0x764734,
  copper = 0xd69757,
  salt = 0xb9c8b5,
  blue = 0x5bf3ea;
export function quayFloor(b: Box, x: number, z: number) {
  const kind = quayPath(x, z),
    n = Math.abs(13 * x + 7 * z);
  if (kind === 2) {
    const cross = Math.abs(x) < 5 || z === 7;
    b(x, -0.2, z, 1, 0.25, 1, 0x44323a);
    for (let i = -1; i <= 1; i++) {
      b(
        x + (cross ? i / 3 : 0),
        -0.055,
        z + (cross ? 0 : i / 3),
        cross ? 0.316 : 1,
        0.11,
        cross ? 1 : 0.316,
        (n + i) % 4 ? 0xcb9766 : 0xefba82,
        3,
      );
    }
    for (const side of [-1, 1]) b(x + side * 0.34, 0.007, z + side * 0.35, 0.052, 0.014, 0.052, 0x4e4650);
    return;
  }
  const sand = x >= 7 && z > 4;
  b(x, -0.25, z, 1, 0.42, 1, 0x31405b);
  b(
    x,
    -0.09,
    z,
    0.987,
    0.18,
    0.987,
    sand ? 0xffdca8 : oldLane(x, z) ? 0x88d6cc : kind ? 0xa6b8c5 : 0x768ea8,
    sand ? 7 : kind ? 0 : 4,
  );
  if (sand) {
    for (let i = 0; i < 3; i++)
      b(
        x + 0.36 * Math.sin(n + i),
        0.025,
        z + 0.4 * Math.cos(2 * n - i),
        0.14,
        0.06,
        0.095,
        i ? 0xffe0ad : 0xc27866,
        -1,
        undefined,
        0,
        i * 0.31,
      );
  } else if (Math.abs(x) === 1) {
    b(x * 1.34, 0.012, z, 0.065, 0.02, 0.97, 0xd9b577);
    if (z % 2 === 0) b(x * 1.34, 0.027, z, 0.2, 0.04, 0.2, copper, -1, undefined, 0, 0.785);
  }
}

export function quayDetails(b: Box, light: Light, flags: string[]) {
  const low = lowTide(flags),
    unlocked = flags.includes('ferry');
  // Continue the canals past the camera edge without extending the playable grid.
  b(0, -0.24, 0, 88, 0.24, 80, 0xffffff, -3);
  for (const side of [-1, 1]) {
    // Scattered tidal reeds, mussel-covered stones and broken piles along the seawall.
    for (const [i, z] of (side < 0
      ? [-8.2, -7.4, -6.7, -2, -1.4, 3.4, 4.2, 5.1]
      : [-5, -4.2, 0.1, 0.8, 5, 5.8, 6.4, 7.25]
    ).entries()) {
      const x =
        side * (Math.abs(z) > 6 || (side > 0 && Math.abs(z) > 3) ? 11.05 : 11.97) +
        side * 0.38 * Math.cos(i * 2);
      for (let j = 0; j < 3; j++)
        b(
          x + side * j * 0.23,
          -0.07,
          z + 0.34 * Math.sin(i + j),
          0.65 + 0.29 * j,
          0.36 + 0.12 * Math.cos(i * 3 + j),
          0.96,
          0x527277,
          4,
          undefined,
          0.27,
          i * 0.68,
        );
      for (let j = -2; j <= 2; j++) {
        const h = 0.91 + 0.45 * Math.sin(j * 3 + i);
        b(
          x + j * 0.15,
          h * 0.36,
          z + j * 0.12,
          0.064,
          h,
          0.084,
          j % 2 ? 0x49967f : 0x91ab63,
          -1,
          undefined,
          0.21 * j,
          -j * 0.19,
        );
        if (j % 2)
          b(
            x + j * 0.23,
            h * 0.83,
            z + j * 0.2,
            0.09,
            0.29,
            0.09,
            0xbc8755,
            -1,
            undefined,
            0.21 * j,
            -j * 0.19,
          );
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = side * (5 + i * 1.4),
        z = 11.42 + Math.cos(i * 4);
      b(x, 0.12, z, 0.28, 1.4, 0.28, wood, 3, undefined, 0.1, i * 0.09);
      b(x, 0.59, z, 0.35, 0.11, 0.35, 0x7cb29f);
    }
    // Tie rings and distance markers along the raised causeway.
    for (const z of [-7, -1, 3, 6, 9]) {
      const x = side * (side === -1 && z === -1 ? 1.49 : 2.42);
      b(x, 0.21, z, 0.29, 0.52, 0.35, 0x647689, 4);
      b(x, 0.5, z, 0.33, 0.1, 0.4, copper);
      b(x, 0.61, z, 0.13, 0.16, 0.14, wood);
    }
    b(side * 1.77, 0.06, -8.5, 0.41, 0.3, 1.95, 0x8295a4, 4);
  }
  for (const z of [-5, 1, 7]) {
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      b(0.82 * Math.cos(a), 0.023, z + 0.82 * Math.sin(a), 0.127, 0.022, 0.127, j % 4 ? 0xca975b : blue, -2);
    }
    for (const i of [-1, 1]) {
      b(0, 0.03, z + i * 0.38, 0.085, 0.035, 0.53, copper);
      b(i * 0.38, 0.03, z, 0.53, 0.027, 0.085, copper);
      for (const j of [-1, 1]) b(i * 0.23, 0.03, z + j * 0.23, 0.12, 0.04, 0.12, salt);
    }
    b(0, 0.053, z, 0.25, 0.07, 0.25, blue, -2);
  }
  // Brass ferrules mark each crossing. Only the lamps along the return route turn on at ebb.
  for (const [x, z] of [
    [-2.52, 7],
    [-4.47, 7],
    [2.55, 4],
    [4.45, 4],
    [-2.52, -5],
    [-4.47, -5],
    [-2.52, 1],
    [-4.47, 1],
    [2.55, -3],
    [4.45, -3],
  ]) {
    const on = z === 1 ? low : z === -3 ? flags.includes('quayBridge') : true;
    for (const side of [-1, 1]) {
      b(x, 0.12, z + side * 0.56, 0.17, 0.92, 0.17, wood);
      b(x, 0.48, z + side * 0.56, 0.21, 0.12, 0.21, copper);
    }
    if (on) {
      b(x, 0.68, z - 0.56, 0.21, 0.25, 0.21, z === 1 ? blue : 0xffda8c, -2);
      b(x, 0.84, z - 0.56, 0.29, 0.08, 0.27, wood);
      light(x, 0.67, z - 0.56, 1.85, z === 1 ? 0x2aeada : 0xff9945);
    }
  }
  if (!flags.includes('quayBridge')) {
    for (let i = 0; i < 6; i++) b(4.32, 0.13 + i * 0.25, -3, 0.14, 0.225, 0.98, 0xd89d65, 3);
    for (const side of [-1, 1]) b(4.22, 0.72, -3 + side * 0.33, 0.09, 1.5, 0.1, wood);
  }
  // The last courses of the drowned row of houses still break the surface.
  for (const [x, z, h] of [
    [-9.16, -0.14, 1.6],
    [-6.68, -0.14, 0.96],
    [-5.81, -0.14, 0.45],
    [-9.2, 1.91, 0.52],
    [-5.2, 1.95, 0.65],
  ]) {
    for (let j = 0; j < h / 0.28; j++)
      b(x, j * 0.28 - 0.08, z, j % 2 ? 0.78 : 0.87, 0.264, 0.45, j === 1 ? 0x468284 : 0x75869c, 4);
    b(x, h - 0.04, z, 0.87, 0.11, 0.48, 0x6d996d, 1);
  }
  // Broken floor tiles and the remains of a wet doormat lead to the threshold.
  if (low) {
    b(-8, 0.027, 0.44, 1.29, 0.047, 0.57, 0x993e37);
    for (let i = -1; i <= 1; i++) b(-8 + i * 0.47, 0.06, 0.44, 0.09, 0.023, 0.54, copper);
    for (let i = 0; i < 7; i++)
      b(
        -8.9 + i * 0.51,
        0.02,
        1.52 + 0.32 * Math.cos(i * 2),
        0.39,
        0.04,
        0.3,
        i % 2 ? 0x86968a : 0x59898d,
        0,
      );
  }
  for (let i = 0; i < 7; i++) {
    const x = -5.23 - (i % 2) * 0.22,
      z = -0.46 - i * 0.52;
    if (!low && z >= -1.5) continue;
    b(x, 0.02, z, 0.145, 0.025, 0.12, 0x20313c);
    for (let j = -1; j <= 1; j++) b(x + j * 0.067, 0.02, z - 0.1, 0.042, 0.023, 0.056, 0x20313c);
  }

  // The trader sells from the stern. Hang the awning over the cargo, clear of the gangway.
  for (const side of [-1, 1]) {
    for (const z of [1.13, 2.36]) b(3.55 + side * 0.53, 1.01, z, 0.068, 1.86, 0.07, wood);
    b(3.55 + side * 0.25, 0.6, 1.62, 0.42, 0.6, 0.63, copper, 3);
  }
  for (let i = -3; i <= 3; i++) {
    b(
      3.55 + i * 0.2,
      2.07 - Math.abs(i) * 0.055,
      1.73,
      0.21,
      0.092,
      1.62,
      i % 2 ? 0xf9d696 : 0xb04443,
      -1,
      undefined,
      0,
      -Math.sign(i) * 0.26,
    );
    b(3.55 + i * 0.2, 1.85 - Math.abs(i) * 0.055, 2.52, 0.2, 0.37, 0.055, i % 2 ? 0xf9d696 : 0xa33342);
  }
  b(4.8, 0.79, 2.51, 1.78, 0.12, 0.56, 0xdb9553, 3);
  for (let i = 0; i < 5; i++) {
    b(4.2 + i * 0.3, 0.96, 2.5, 0.2, 0.24, 0.2, i % 2 ? 0x55c5bd : 0xe19662);
    b(4.2 + i * 0.3, 1.12, 2.5, 0.12, 0.1, 0.12, wood);
  }
  // A net stretched behind the workbench, and the visible result of the choice at the drying yard.
  for (const x of [8, 10.35]) b(x, 1, 0.53, 0.12, 2.28, 0.12, wood);
  b(9.16, 2, 0.53, 2.52, 0.11, 0.13, copper);
  for (let i = 0; i < 12; i++) {
    const x = 8.06 + i * 0.2,
      drop = 1.05 + 0.35 * Math.sin(i * 0.3);
    b(x, 2 - drop / 2, 0.54, 0.024, drop, 0.027, salt);
    for (let j = 1; j <= 5; j++) b(x, 2 - (j * drop) / 5, 0.54, 0.22, 0.025, 0.027, j === 5 ? copper : salt);
  }
  if (flags.includes('vow0-0')) {
    b(10.8, 1.02, 0.53, 0.13, 2.1, 0.14, wood);
    b(10.65, 2.05, 0.53, 1.55, 0.15, 0.16, copper);
    for (const x of [10.53, 11.17]) b(x, 1.29, 0.73, 0.048, 1.53, 0.052, 0xfdd491, -1, undefined, -0.29);
    b(10.85, 0.55, 0.95, 1.06, 0.11, 0.38, 0xcc613f);
  }
  if (flags.includes('vow0-1')) {
    for (let i = 0; i < 11; i++) {
      const x = 6.6 + i * 0.34,
        z = 3.58 + 0.13 * Math.sin(i * 5),
        h = 0.24 + 0.11 * Math.cos(i * 2);
      b(x, h / 2, z, 0.045, h, 0.06, 0x6eb979);
      for (const side of [-1, 1])
        b(x + side * 0.07, h, z, 0.12, 0.084, 0.15, 0xfff6da, -2, undefined, 0, side * 0.56);
      b(x, h, z, 0.1, 0.09, 0.1, 0xffb657, -2);
    }
  }
  // Old lockhouse and iron grille. Its two sidelights inherit the ferry's flames.
  for (const side of [-1, 1]) {
    const x = side * 1.46;
    for (let i = 0; i < 8; i++) b(x, i * 0.45 + 0.15, -9.58, i % 3 ? 0.79 : 1.01, 0.44, 1.12, 0x668093, 4);
    b(x, 3.55, -9.58, 1.2, 0.3, 1.4, 0xcaa773);
    b(x, 1.79, -8.92, 0.36, 0.66, 0.24, unlocked ? blue : 0xffbe67, -2);
    light(x, 1.79, -8.87, 2.75, unlocked ? 0x3edbed : 0xfd852b);
    b(side * 0.96, 2.55, -9.32, 0.41, 1.65, 0.72, salt, 4, undefined, 0, side * 0.78);
  }
  b(0, 3.25, -9.58, 3, 0.53, 1, 0x425978, 4);
  b(0, 3, -8.99, 0.54, 0.54, 0.18, unlocked ? blue : copper, -2, undefined, 0, 0.785);
  if (!unlocked) for (let i = -3; i <= 3; i++) b(i * 0.3, 1.4, -9.73, 0.12, 2.95, 0.16, 0x302e43);
  for (let i = -6; i <= 6; i++) {
    const x = i * 3.43,
      z = -16 - Math.abs(i % 3) * 1.3,
      h = 4 + Math.cos(i * 7) * 2.65;
    b(x, h / 2 - 0.3, z, 3.2, h, 3.2, 0x233956);
    for (let j = 0; j < 3; j++) b(x, h + j * 0.45 - 0.28, z, 3.6 - j * 0.95, 0.51, 3.6 - j * 0.95, 0x234160);
    for (let j = 1; j < h; j += 1.5)
      for (const s of [-1, 1])
        b(x + s * 0.69, j - 0.33, z + 1.62, 0.33, 0.59, 0.08, (i + j) % 3 ? 0x3e6275 : 0xe29d67);
  }
}

// Broken window reflections fade into the deep water beyond the houses.
export const tidalWater = `varying vec3 p; uniform float time;
void main() {
  vec2 q=p.xz;
  float w=sin(q.y*23.+sin(q.x*4.+time)*1.4+time)+sin(q.x*4.+q.y*16.-time);
  float eddy=sin(q.y*2.5+cos(q.x*1.4+time*.4)+w*.38);
  float shore=1.-smoothstep(10.,21.,length(q*.95));
  vec3 color=mix(vec3(.031,.098,.19),vec3(.027,.24,.29),shore*(.84+.15*eddy));
  color+=vec3(.08,.32,.36)*smoothstep(1.57,2.,w)*(.33+.67*shore);
  float lamp=pow(max(0.,cos((abs(q.x)-3.6)*2.65+eddy*.6+w*.41)),10.);
  color+=vec3(.52,.27,.095)*lamp*smoothstep(.35,1.,eddy)*shore;
  gl_FragColor=vec4(color,1.);
}`;
