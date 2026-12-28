import type { Box, Light } from './landmarks';
import { archWidth } from './maps';
import { woodlandFloor } from './forest';

const slate = 0x58647b,
  sandstone = 0xcab889,
  bronze = 0xc79050,
  moss = 0x526f56,
  wood = 0x603c3b;
const sides = [-1, 1];

export function archPath(x: number, z: number) {
  if (z <= 0 || Math.abs(x) <= 1 || (z === 2 && x >= -6 && x < 0)) return 2;
  if (
    (z === 6 && x >= -6 && x < 0) ||
    (x === -5 && z >= 3 && z <= 6) ||
    (z === 2 && x >= 2 && x <= 6) ||
    (z === 6 && x >= 2 && x <= 7) ||
    (x === 7 && z >= 3 && z <= 5)
  )
    return 1;
  return 0;
}

export function archFloor(b: Box, x: number, z: number, rng: () => number) {
  const path = archPath(x, z);
  if (path !== 2) return woodlandFloor(b, x, 0, z, rng, path, Math.abs(x) > 9 || z > 11);
  const edge = z <= 0 && Math.abs(x) === archWidth(z);
  const worn = z > 1 && (Math.abs(x) > 1 || (x !== 0 && rng() < 0.48));
  b(x, -0.53, z, 1, 1, 1, 0x465569, 4);
  b(x, -0.068, z, 0.986, 0.14, 0.986, edge ? 0xb9b194 : worn ? 0x78867b : 0x95a6b3, 0);
  if (edge || worn) {
    b(x + 0.32, 0.013, z - 0.28, 0.33, 0.03, 0.42, moss, 1);
    b(x + 0.11, 0.012, z - 0.18, 0.16, 0.026, 0.13, moss, 1);
  }
  if (z > 1 && x === 0 && z % 2 === 0) {
    b(x, 0.019, z, 0.09, 0.026, 0.59, bronze);
    b(x, 0.019, z, 0.31, 0.026, 0.09, bronze);
  }
}

function pillar(b: Box, x: number, z: number, h: number) {
  b(x, h / 2 - 0.15, z, 0.7, h + 0.3, 0.72, slate, 4);
  b(x, h, z, 0.98, 0.24, 0.94, sandstone, 0);
  b(x, h + 0.14, z - 0.07, 0.83, 0.13, 0.82, moss, 1);
  b(x, h - 0.29, z, 0.77, 0.11, 0.8, bronze);
  b(x - 0.2, h - 0.18, z + 0.4, 0.21, 0.76, 0.11, moss);
}

export function bridge(b: Box, light: Light, flags: string[]) {
  const lit = flags.includes('seal'),
    clear = flags.includes('guardian');
  const fire = lit ? 0xffd67a : 0x586066;
  for (const s of sides) {
    // Remnants of the old spans frame the open water.
    for (const [x, z, h] of [
      [4.9, -3.9, 1.4],
      [5.8, -7.6, 3.3],
      [8.6, -7.6, 2.7],
      [3.2, -10, 1.1],
    ]) {
      pillar(b, s * x, z, h + s * 0.28);
    }
    for (let i = 0; i < 3; i++) {
      b(
        s * (5.98 + i * 0.39),
        3.56 + i * 0.3 + s * 0.28,
        -7.6,
        0.55,
        0.58,
        0.6,
        slate,
        4,
        undefined,
        0,
        s * 0.52,
      );
      b(
        s * (8.44 - i * 0.32),
        3.03 + i * 0.31 + s * 0.28,
        -7.6,
        0.51,
        0.54,
        0.6,
        slate,
        4,
        undefined,
        0,
        -s * 0.49,
      );
    }
    // Twelve brass marks, one for each count before the handover.
    for (let i = 0; i < 6; i++) {
      const z = -0.35 - i * 0.55;
      b(s * 0.93, 0.026, z, 0.44, 0.04, 0.11, fire, lit ? -2 : -1);
    }
    for (const z of [-1, -2, -3, -5, -6, -7, -9, -10]) {
      const x = s * (archWidth(z) + 0.48);
      const post = z !== -2 && z !== -6;
      b(x, 0.21, z, 0.17, 0.54, 1, slate, 4);
      b(x, 0.55, z, 0.24, 0.13, 1, sandstone, 0);
      if (post) b(x, 0.36, z, 0.38, 1.1, 0.4, slate, 4);
      if (z === -1 || z === -9) {
        const on = z === -1 ? lit : clear;
        b(x, 1.11, z, 0.28, 0.46, 0.28, on ? 0xffd081 : 0x41465b, on ? -2 : -1);
        b(x, 1.39, z, 0.47, 0.13, 0.46, bronze);
        if (on) light(x, 1.11, z, 2.54, 0xffac44);
      }
    }
    // Roots fan out from the guardian. The severed ends remain after the battle.
    for (const dz of [-1, 1])
      for (let i = 0; i < 13; i++) {
        if (clear && i < 9) continue;
        const x = s * (0.37 + i * 0.25),
          z = -6 + dz * (0.3 + i * 0.12 + 0.28 * Math.sin(i * 0.63));
        b(x, 0.11, z, 0.45, 0.34 - i * 0.014, 0.36, wood, 3);
        if (i % 3 === 0) b(x, 0.26, z, 0.09, 0.065, 0.31, clear ? moss : 0xbd7542);
      }
    if (!clear)
      for (let i = 0; i < 9; i++)
        b(
          s * (0.1 + i * 0.37),
          0.32 + 0.22 * Math.sin(i),
          -6.66,
          0.57,
          0.75,
          0.41,
          wood,
          3,
          undefined,
          0,
          s * 0.7,
        );
    // The nest sits above roots growing around the east abutment.
    for (let i = 0; i < 6; i++) b(7 + s * i * 0.31, 0.09, 1.41 + i * 0.14, 0.51, 0.22, 0.24, wood, 3);
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    b(
      2.29 * Math.cos(a),
      0.031,
      -6 + 2.29 * Math.sin(a),
      0.13,
      0.045,
      0.13,
      clear ? 0xffd87b : bronze,
      clear ? -2 : -1,
    );
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    b(0.92 * Math.cos(a), 0.038, -6 + 0.92 * Math.sin(a), 0.112, 0.04, 0.112, bronze);
  }
  for (let i = -6; i <= 6; i++) {
    b(i * 0.24, 0.027, -6, 0.18, 0.04, 0.09, bronze);
    b(0, 0.027, -6 + i * 0.24, 0.09, 0.04, 0.18, bronze);
  }
  if (lit && !clear) light(0, 1.12, -6.2, 5, 0xe0802a);
  if (clear) {
    // Blue checked wrapping left in the split bark.
    b(-1.8, 0.07, -6.12, 0.68, 0.09, 0.55, 0x6599b2);
    for (const i of sides) b(-1.8 + i * 0.18, 0.125, -6.12, 0.05, 0.023, 0.53, 0xe8ddb7);
    b(-1.8, 0.19, -6.12, 0.35, 0.14, 0.24, 0xd99647);
    for (let z = -7; z >= -10; z--) b(0, 0.037, z, 0.12, 0.055, 0.55, 0xffd688, -2);
  }
  if (!lit && !flags.includes('lift')) {
    b(0, 0.61, 0, 2.95, 1.22, 0.94, 0x8a7971, 4);
    b(-0.3, 1.28, 0, 2.25, 0.22, 0.86, moss, 1);
    for (const i of sides) b(i * 0.98, 0.59, 0, 0.15, 1.27, 1, bronze);
  }
  if (!lit)
    for (let i = -3; i <= 3; i++) {
      b(i * 0.44, 0.64, -0.51, 0.037, 1.3, 0.04, 0x79ddd6, -2);
      light(i * 0.44, 0.56, -0.51, 1.28, 0x43dedd);
    }
}

// The inverted roofs and windows share the water's ripples, so the city stays below the surface.
export const archWater = `
varying vec3 p;
uniform float time;
float hash(float n){return fract(sin(n*34.33)*4304.41);}
void main(){
  vec2 q = p.xz;
  float wave = sin(q.y*24.+sin(q.x*4.+time)*1.3+time)+sin(q.x*4.+q.y*17.-time);
  float glint = smoothstep(1.42,1.98,wave);
  float deep = smoothstep(2.,15.,-q.y);
  vec3 color = mix(vec3(.028,.17,.22),vec3(.057,.07,.18),deep);
  color += vec3(.08,.34,.39)*glint*(1.-deep*.74);
  color += vec3(.04,.09,.15)*pow(max(0.,cos(q.x*1.7+sin(q.y*.7)+wave*.21)),5.);
  #ifdef CITY
    q.x += .016*wave;
    q.y += .014*wave;
    vec2 tile = vec2(q.x*1.13, q.y+18.);
    float tower = floor(tile.x);
    float h = 1.9 + hash(tower+17.)*3.9;
    float dx = abs(fract(tile.x)-.5);
    float roof = h + max(0.,1.-dx*2.4)*1.14;
    if(tile.y>=0. && tile.y<roof && dx<.46){
      color *= .48;
      vec2 window = fract(tile * vec2(3.,1.9));
      float rnd = hash(tower*3. + floor(tile.x*3.) + floor(tile.y*1.9)*5.);
      if(tile.y<h && abs(window.x-.5)<.14 && abs(window.y-.5)<.17 && rnd>.26)
        color += mix(vec3(.35,.8,1.),vec3(1.,.66,.23),step(.45,rnd));
      if(abs(tile.y-roof)<.049) color += vec3(.35,.26,.11);
    }
    float spark = hash(floor(q.x*3.) + floor(q.y*3.)*113.);
    if(spark>.94 && length(fract(q*3.)-.5)<.074) color+=vec3(.63,.83,1.);
  #endif
  gl_FragColor=vec4(color,1.);
}`;

// The two keepers pass the lamp across the break in the relief.
export function relief(b: Box, light: Light, x: number, z: number) {
  const back = z - 0.8;
  b(x, 1.35, back, 3.5, 2.7, 0.48, slate, 4);
  b(x, 2.78, back, 3.84, 0.25, 0.74, sandstone, 0);
  b(x - 0.63, 2.94, back, 2.24, 0.13, 0.65, moss, 1);
  for (const s of sides) {
    b(x + s * 1.61, 1.4, back + 0.25, 0.25, 2.66, 0.32, sandstone, 0);
    const a = x + s * 0.79,
      h = s < 0 ? 1.14 : 0.87,
      c = s < 0 ? 0xd3bd8f : 0x91c9bf;
    b(a, h + 0.04, back + 0.3, 0.46, h, 0.15, c);
    const head = h * 1.5 + 0.35;
    b(a, head, back + 0.3, 0.43, 0.44, 0.17, c);
    b(a, head + 0.18, back + 0.39, 0.53, 0.13, 0.14, bronze);
    if (s < 0) {
      b(a, head + 0.3, back + 0.37, 0.28, 0.15, 0.11, bronze);
      b(a, head + 0.04, back + 0.4, 0.37, 0.07, 0.09, slate);
      b(a - 0.28, 1.53, back + 0.38, 0.27, 0.24, 0.13, bronze);
    } else {
      b(a + 0.24, head - 0.05, back + 0.39, 0.15, 0.46, 0.11, bronze);
      b(a, 0.66, back + 0.37, 0.64, 0.37, 0.11, c);
    }
    b(a, h - 0.17, back + 0.4, 0.51, 0.09, 0.08, bronze);
    b(a - s * 0.33, 1.31, back + 0.37, 0.63, 0.17, 0.15, c, -1, undefined, 0, -s * 0.32);
    b(a, 0.42, back + 0.34, 0.77, 0.16, 0.19, bronze);
  }
  for (let i = 0; i < 5; i++)
    b(
      x + 0.13 * (i % 2),
      0.3 + 0.52 * i,
      back + 0.25,
      0.06,
      0.59,
      0.045,
      0x212335,
      -1,
      undefined,
      0,
      i % 2 ? 0.24 : -0.24,
    );
  b(x + 0.16, 2.44, back + 0.27, 0.085, 0.54, 0.07, 0x1f2233, -1, undefined, 0, -0.49);
  b(x + 0.4, 2.32, back + 0.27, 0.46, 0.063, 0.07, 0x1f2233, -1, undefined, 0, 0.32);
  b(x, 1.62, back + 0.44, 0.32, 0.45, 0.24, 0xffdd8b, -2);
  b(x, 1.9, back + 0.44, 0.45, 0.12, 0.28, bronze);
  light(x, 1.65, back + 0.52, 2.5, 0xffab42);
}

export function sealLamp(b: Box, light: Light, x: number, z: number, lit: boolean) {
  for (const s of sides) {
    b(x + s * 1.42, 0.58, z, 0.38, 1.16, 0.43, slate, 4);
    b(x + s * 1.42, 1.19, z, 0.55, 0.14, 0.58, bronze);
    b(x + s * 1.42, 1.5, z, 0.31, 0.48, 0.33, lit ? 0xffd782 : 0x76f0ec, -2);
    light(x + s * 1.42, 1.53, z, 2.36, lit ? 0xffaa42 : 0x55efee);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    b(
      x + 0.62 * Math.cos(a),
      0.037,
      z + 0.62 * Math.sin(a),
      0.14,
      0.062,
      0.14,
      lit ? 0xffd782 : 0x76f0ec,
      -2,
    );
  }
}
