import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const lakeReports: Record<string, string> = {
  see12: '手掌貼住鼓皮，一長一短。東岸的試冰石也跟著亮了兩下。',
  first12: '試冰印紋浮了出來。沿著刻痕往北，能看見東橋頭的巡燈。',
  middle12: '巡冰班全員到齊。橫橋落穩了，對面就是西岸定拍的星盤。',
  last12: '星位對齊了。北岸的銅管一根接一根亮起，最矮的那根還綁著孩子的手套。',
};

const sides = [-1, 1],
  snow = 0xe1f2ff, dark = 0x273457, slate = 0x475979, wood = 0x733e37, oak = 0xbc7151,
  red = 0xca3347, brass = 0xd9943e, amber = 0xffcd76, blue = 0x318ab2, aqua = 0x67ffef;
const thin = (x: number, z: number) => Math.abs(z) <= 3 && Math.abs(x) <= (Math.abs(z) === 3 ? 1 : 2);
const rim = [10, 10, 10, 10, 10, 10, 9, 9, 7, 7, 2, 1];

export function lakeGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(z);
  if (a > 11 || Math.abs(x) > rim[a]) return true;
  if (thin(x, z)) return z !== 0 || !flags.includes('middle12');
  return (x === -9 && z === 3) || (z === -3 && Math.abs(x) === 5);
}

export const lakePath = (x: number, z: number) =>
  (x === 0 && Math.abs(z) >= 4) ||
  (z === 6 && x >= -6 && x <= 5) ||
  (z === 4 && Math.abs(x) <= 7) ||
  (x === 7 && z >= -2 && z <= 4) ||
  (z === 0 && Math.abs(x) <= 7) ||
  (x === -7 && z >= -4 && z <= 4) ||
  (z === -4 && Math.abs(x) <= 8) ||
  (Math.abs(x) === 8 && z <= -4 && z >= -6);

export function lakeFloor(b: Box, x: number, z: number, flags: string[]) {
  if (lakeGap(x, z, flags)) return;
  const a = Math.abs(x), t = Math.abs(z), path = lakePath(x, z);
  if (thin(x, z) || (z >= 4 && a <= 1) || (z === 0 && a === 3)) {
    const across = z === 0;
    for (let j = -1; j <= 1; j++)
      b(x + (across ? j / 3 : 0), -.065, z + (across ? 0 : j / 3), across ? .309 : 1, .16,
        across ? 1 : .309, (x + z + j) % 3 ? oak : 0xd69a62, 3);
    for (const s of sides) {
      if (across) b(x, .045, s * .43, 1, .077, .09, brass);
      else b(x + s * .39, .028, z, .056, .03, .07, dark);
    }
    return;
  }
  const stage = z <= -5 && z >= -8 && a <= 4;
  const shore = z >= 5 || z <= -8 || a >= rim[t] - 1;
  const seed = Math.sin(x * 41 + z * 73);
  b(x, -.46, z, 1, .85, 1, stage || shore ? slate : blue);
  b(x, -.044, z, .998, .087, .998,
    stage ? (path ? 0x8c88a6 : 0x596082) : shore ? (path ? 0xbbced7 : snow)
      : path ? 0xa7e0e9 : seed > .52 ? 0x6fbad7 : 0x619ec3, stage ? 4 : -1);
  if (stage) {
    const r = Math.hypot(x, z + 6);
    if (r > 1.7 && r < 2.5) b(x, .015, z, .35, .04, .35, flags.includes('stand12') ? aqua : brass);
  } else if (path && (x + z) % 2 === 0) {
    for (const s of sides) b(x + s * .15, .012, z + s * .17, .13, .026, .21, shore ? 0x8997ac : 0x5e90b6);
  } else if (!path && shore && seed > .1) b(x, .01, z, .83, .09 * seed, .86, 0xf6fcff);
  else if (!shore && seed < -.25) b(x, .006, z + .27 * seed, .22 - .38 * seed, .014, .048, 0xbce8fe);
  if (!shore && ((a === 3 && t <= 2) || (t === 3 && a === 2) || (t === 4 && a <= 1)))
    for (let j = -1; j <= 1; j++)
      b(x - Math.sign(x) * (.36 + j * .04), .013, z + j * .3, .21, .047, .3, 0xe4fbff);
}

// The gold fish and the expanding pressure rings share a centre, even with motion disabled.
export const lakeIce = `
  varying vec3 p;
  uniform float time;
  uniform vec3 fish;
  void main(){
    vec2 q=floor(p.xz*32.)/32.;
    float d=length(q-fish.xz);
    float ring=fract(d*.93-time*.57);
    float eddy=sin(q.y*3.+sin(q.x*2.))+cos(q.x*3.-q.y);
    float ice=sin(q.x*2.+q.y*4.+eddy*.9)*.42+sin(q.x*7.-q.y*2.+eddy)*.18;
    float edge=smoothstep(1.45,3.25,length(q*vec2(1.28,1.)));
    vec3 c=mix(vec3(.035,.135,.32),vec3(.085,.54,.65),.25+edge*.54+ice*.24);
    float seam=abs(sin(q.x*3.+q.y*4.+eddy*.66));
    c+=vec3(.14,.21,.22)*edge*step(seam,.052);
    c+=vec3(.08,.15,.18)*smoothstep(.43,.53,ice);
    c+=vec3(.51,.56,.47)*step(.93,ring)*(1.-smoothstep(.3,1.95,d));
    gl_FragColor=vec4(c,1.);
  }`;

export function swim(fish: Group, now: number, atDrum: number) {
  const a = now * .69 + 1.02;
  if (atDrum) {
    fish.position.set(.54 + .52 * Math.sin(a), -.15, atDrum * (2.06 + .21 * Math.sin(a * 3)));
    fish.rotation.y = -atDrum * .6 + .14 * Math.sin(now * 4);
  } else {
    fish.position.set(1.18 * Math.sin(a), -.15, 2.6 * Math.cos(a));
    fish.rotation.y = Math.atan2(-1.18 * Math.cos(a), 2.6 * Math.sin(a)) + .13 * Math.sin(now * 4);
  }
}

export function lakeDetails(b: Box, light: Light, fish: Group, flags: string[]) {
  b(0, -.39, 0, 24, .19, 22, 0xffffff, -3);
  b(0, -.92, 0, 64, .83, 64, snow);
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const z = s * (12 + i);
      b(0, -.39, z, 32, .67, 1, snow);
      b(0, -.076, z, 2, .14, 1, s > 0 ? oak : 0xb8cbd9, s > 0 ? 3 : -1);
    }
    for (let j = 0; j < 7; j++) {
      const h = 1.1 + .95 * Math.sin(j * 3.86);
      const x = s * (2.8 + j * 1.84);
      b(x, h * .4 - .21, -12 - (j % 2), 1.95, h, 3.8, slate, 4);
      b(x, h * .9 - .21, -12 - (j % 2), 2, .23, 3.82, snow);
    }
  }
  // A narrow fish run through the basin. The outlying pool holds the fishing line.
  for (const s of sides) {
    b(s * .17, 0, .07, .18, .044, .21, 0xff8354, -2, fish);
    b(s * .085, 0, .46, .15, .04, .18, amber, -2, fish);
    b(s * .077, .061, -.23, .047, .027, .064, dark, -1, fish);
    for (let i = 0; i < 3; i++) {
      const x = s * (.45 + i * .15);
      b(x, -.04, i * .29, .092, .047, .23, 0x85e8ff, -2, fish);
      b(x, -.04, i * .29 + .14, .13, .04, .056, blue, -2, fish);
    }
  }
  b(0, 0, -.059, .27, .11, .56, amber, -2, fish);
  b(0, 0, .25, .14, .073, .28, 0xff9569, -2, fish);
  b(0, .057, -.08, .09, .02, .26, 0xfff2bc, -2, fish);
  b(-9, .59, 2.62, .055, 1.37, .068, oak, -1, undefined, .64);
  b(-9, .42, 3.04, .022, 1.38, .022, snow);
  b(-9, -.09, 3.04, .13, .14, .13, red);

  // Two copper inlays trace the pressure rings on the old bandstand.
  for (const r of [1.31, 1.62]) for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24;
    b(Math.sin(a) * r, .012, -6 + Math.cos(a) * r, .12, .024, .12, i % 4 ? brass : snow);
  }
  for (const s of sides) {
    // The old stage is built around the same two shore drums.
    for (let i = 0; i < 4; i++) {
      const x = s * (1.2 + i * 1.05), z = -6 + i * .33;
      b(x, .03, z, .9, .057, .072, brass);
      b(x + s * .46, .03, z + .16, .064, .057, .4, brass);
    }
    for (const z of [-4, 4]) {
      b(s * 1.62, .65, z, .16, 1.33, .16, wood);
      b(s * 1.62, 1.39, z, .28, .36, .28, z === 4 || flags.includes('stand12') ? amber : blue, -2);
      b(s * 1.62, 1.62, z, .4, .1, .4, snow);
      light(s * 1.62, 1.35, z, 1.84, z === 4 ? amber : aqua);
    }
    for (const z of [-1, 1]) {
      b(s * 2.83, .44, z * .62, .21, .92, .21, wood);
      b(s * 2.83, .96, z * .62, .26, .16, .26, flags.includes('middle12') ? aqua : amber, -2);
      if (s > 0 && flags.includes('middle12')) b(0, .36, z * .54, 5.55, .062, .059, wood);
    }
    // Stepped snow banks surround the basin.
    for (let i = -13; i <= 13; i++) {
      const x = (rim[Math.min(11,Math.abs(i))] + .52) * s;
      const h = .89 + .23 * Math.sin(i * 8 + s);
      b(x + s * 4, h / 2 - .61, i, 8, h, 1, slate, 4);
      if (i % 3 === 0 && Math.abs(i) < 10) {
        for (let j = 0; j < 3; j++) {
          const u = x + s * (.7 + .49 * j), v = i - .29 * j;
          const top = h + .18 + .29 * j;
          b(u, top / 2 - .15, v, .93, top, 1.08, 0x637b97, 4);
          b(u, top - .15, v, .94, .14, 1.09, snow);
        }
      }
      b(x + s * 4, h - .61, i, 8, .16, 1, snow);
    }
    for (let j = 0; j < 5; j++) {
      const x = s * (2.2 + j * 1.27);
      b(x, .26, 9.4, .13, .52, .13, wood);
      if (j < 4) b(x + s * .63, .42, 9.4, 1.26, .11, .14, oak);
    }
  }
}

export function lakePipes(b: Box, parent: Group, x: number, z: number, lit: boolean) {
  b(x, .3, z, 3, .6, .89, dark, 4, parent);
  for (let i = -3; i <= 3; i++) {
    const h = 3 + Math.sign(x) * i * .43, u = x + i * .407;
    b(u, .55 + h / 2, z, .36, h, .49, brass, -1, parent);
    b(u - .08, .55 + h / 2, z + .25, .065, h, .02, 0xffdfae, -1, parent);
    b(u, h + .14, z + .26, .31, .16, .052, lit ? aqua : dark, -2, parent);
    b(u, h + .56, z, .42, .12, .57, snow, -1, parent);
    if (i * Math.sign(x) === -3) {
      b(u, 1.45, z + .28, .45, .12, .17, red, -1, parent);
      b(u, 1.23, z + .32, .27, .33, .17, red, -1, parent);
      b(u + .14, 1.26, z + .32, .14, .14, .15, red, -1, parent);
    }
  }
  for (const y of [.72, .95]) b(x, y, z + .26, 2.98, .1, .11, wood, -1, parent);
}

function flag(b: Box, x: number, z: number, up: boolean) {
  b(x, .88, z, .1, 1.78, .1, wood);
  b(x, 1.79, z, .21, .14, .21, brass);
  const h = up ? 1.57 : .64;
  for (let i = 0; i < 4; i++)
    b(x + .09 + i * .14, h - .032 * i, z, .15, .43 - i * .08, .095, i === 1 ? snow : red);
}

export function lakeProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const done = flags.includes(id), glow = done ? aqua : amber;
  if (id === 'see12' || id === 'tell12') {
    for (const y of [.14, .27, .4, .53])
      b(x, y, z, 1.42, .13, 1.37, y === .27 ? red : y === .4 ? brass : wood);
    b(x, .61, z, 1.22, .08, 1.17, 0xffe5be);
    for (const s of sides) {
      for (let i = -2; i <= 2; i++) b(x + .27 * i, .33, z + s * .695, .067, .32, .061, brass, -1, undefined, 0, i % 2 ? .47 : -.47);
      b(x + s * .53, .12, z, .27, .24, 1.65, dark);
    }
    b(x, .66, z, .34, .032, .34, done ? red : blue);
    light(x, .72, z, 1.93, glow);
    return .68;
  }
  if (id === 'iceLine') {
    const up = flags.includes('iceSignal');
    flag(b, x, z, up);
    flag(b, 5, 5, up);
    // The line passes under the timber landing.
    for (const s of sides) {
      const span = s < 0 ? 4.5 : 3.5;
      const v = s < 0 ? 4 : 5;
      b(s * (1.5 + span / 2), .071, v, span, .066, .061, red);
      for (let i = 0; i < 2; i++) {
        b(s * (1.74 + i * .22), .075, v, .11, .11, .17, brass);
      }
    }
    b(x, .51, z, .71, .59, .51, dark);
    for (const s of sides) {
      b(x + s * .3, .63, z, .15, .82, .7, brass);
      b(x + s * .22, .16, z + .48, .16, .14, .19, red);
    }
    for (let i = 0; i < 5; i++) b(x, .51 + i * .1, z + .28, .47, .067, .14, up ? red : 0x95dffb);
    return 1.86;
  }
  if (id === 'iceScore') {
    b(x, .62, z, 1.42, 1.24, .42, slate, 4);
    for (const s of sides) {
      const u = x + s * .31;
      b(u, .61, z + .23, .25, .24, .05, amber);
      b(u - s * .15, .69, z + .23, .083, .13, .05, amber);
      for (let i = 0; i < 4; i++) b(u + (i - 1.5) * .073, .8, z + .23, .048, i === 1 ? .24 : .16, .04, amber);
    }
    b(x, 1.27, z, 1.51, .12, .52, snow);
    return 1.35;
  }
  if (!['first12','middle12','last12'].includes(id)) return;
  b(x, .32, z, 1.19, .64, .76, dark, 4);
  b(x, .72, z, 1.29, .15, .88, brass);
  if (id === 'first12') {
    b(x, 1.33, z, 1.14, 1.14, .22, slate);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++)
      b(x + i * .34, 1.33 + j * .34, z + .14, .28, .28, .063, i === j || j === 0 ? glow : dark, -2);
  } else if (id === 'middle12') {
    for (const s of sides) {
      b(x + .31 * s, .96, z, .6, .27, .78, red, -1, undefined, 0, .18 * s);
      b(x + .31 * s, 1.09, z, .52, .081, .69, snow, -1, undefined, 0, .18 * s);
      for (let j = -1; j <= 1; j++) b(x + .31 * s, 1.15, z + .19 * j, .32, .04, .06, done ? blue : dark, -1, undefined, 0, .18 * s);
    }
  } else {
    b(x, 1.43, z, 1.29, 1.29, .28, dark, -1, undefined, 0, .785);
    for (let i = 0; i < 8; i++) {
      const t = i * Math.PI / 4;
      b(x + Math.cos(t) * .56, 1.43 + Math.sin(t) * .56, z + .16, .16, .16, .07, i % 2 ? brass : glow, -2);
    }
    b(x, 1.43, z + .16, .35, .35, .07, glow, -2, undefined, 0, .785);
  }
  light(x, 1.21, z + .34, 1.78, glow);
  return id === 'last12' ? 2.32 : id === 'first12' ? 1.9 : 1.2;
}
