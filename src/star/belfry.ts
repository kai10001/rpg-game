import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const belfryReports: Record<string, string> = {
  see14: '裂口還很新。從前繫著銅環的皮帶，如今勉強拉住了懸在谷口的半環。',
  first14: '一面鏡子對準一個村。最小的那面朝著羊毛梯田的搖籃棚。',
  middle14: '融雪水灌滿橋下的配重箱。東岸的鎖扣落了下來，橋板已經踩得穩了。',
  last14: '摸過印紋，指腹先碰到一排凸釘，然後是一個孩子的腳印。',
};

const southEdge = [8, 7, 6, 3, 1, 1], northEdge = [9, 8, 6, 2, 1];
const sides = [-1, 1], bronze = 0xb86a32, gold = 0xffbe61, dark = 0x392d42, wood = 0x69372e,
  pine = 0x247e7c, snow = 0xe3f3ff, iron = 0x485372, slate = 0x657997, red = 0xc83838,
  ice = 0x85e7f6, lightBlue = 0xb7f8ff, violet = 0x9585ff;

// The west workshop stays level with the approach. The old stone crossing climbs up to the bell.
export function belfryHeight(x: number, z: number) {
  if (z <= -7) return 1.8;
  if (z === -6 && Math.abs(x) < 3) return (x + 3) * .3;
  return x < 3 ? 0 : Math.min(3, Math.max(0, -1-z)) * .6;
}

export function belfryGap(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11) return true;
  if (z <= -7) return x < (z === -7 ? 1 : -1) || x > northEdge[-z-7];
  if (z >= 6) return x < -southEdge[z-6] || x > 1;
  if (Math.abs(x) < 3) return z !== -6 && !(z === 1 && flags.includes('middle14'));
  if (x < 0) return x < (z > 3 ? -9 : -11);
  if (z === -3 || z === -2) return x !== 6 && x !== 9;
  return x > (z >= 4 ? 8 : 11) || z === 5;
}

export const belfryPath = (x: number, z: number) =>
  (x === 0 && (z >= 7 || z <= -8)) ||
  (z === 7 && x >= -6 && x <= 0) ||
  (x === -6 && z >= -6 && z <= 7 && z !== 3) ||
  (x === -4 && z >= 1 && z <= 4) ||
  (z === 4 && x >= -6 && x <= -4) ||
  (z === -3 && x >= -10 && x <= -6) ||
  (z === 1 && x >= -7 && x <= 9) ||
  (z === -6 && x >= -6 && x <= 6) ||
  ((x === 6 || x === 9) && z >= -5 && z <= 3) ||
  (z === -5 && x >= 4 && x <= 9) ||
  (x === 4 && z >= -7 && z <= -5) ||
  (z === -7 && x >= 1 && x <= 4) ||
  (x === 1 && z <= -7) ||
  (z === 3 && x >= 6 && x <= 10);

export function belfryFloor(b: Box, x: number, z: number, flags: string[]) {
  if (belfryGap(x,z,flags)) return;
  const y = belfryHeight(x,z), path = belfryPath(x,z);
  if (Math.abs(x) < 3 && (z === -6 || z === 1)) {
    const stone = z === -6;
    b(x,y-.23,z,1,.46,1.38,stone ? slate : wood,stone ? 4 : 3);
    for (const s of sides) {
      b(x+s*.235,y+.02,z,.44,.06,1.2,stone ? 0xafa8a1 : 0xdd994d);
      b(x,y-.23,z+s*.69,1,.18,.09,stone ? iron : bronze);
      if (stone && s<0 && x>=1) continue;
      b(x,y+.31,z+s*.67,.1,.63,.1,stone ? iron : wood);
      b(x,y+.61,z+s*.67,1.06,.076,.073,stone ? snow : gold,-1,undefined,0,stone ? .29 : 0);
      if (!stone) b(x,y+.68,z+s*.67,.14,.1,.14,lightBlue,-2);
    }
    if (stone) {
      const h=.31 + .28*x*x;
      b(x,y-.38-h/2,z,1,h,1.07,slate);
      b(x,y-.37-h,z,1,.25,1.19,iron);
    }
    return;
  }
  const stairs = x>0 && (z === -3 || z === -2);
  const ground = stairs ? y-.3 : y;
  b(x,(ground-5)/2,z,1,ground+5,1,iron,4);
  // Fractured rock, snow cornices and icicles on the exposed cliff faces.
  if (!stairs && Math.abs(z)<11) for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const u=x+dx*.49, v=z+dz*.49;
    if (!belfryGap(x+dx,z+dz,flags) || (Math.abs(x)===3 && z===1) || (Math.abs(x)===3 && z===-6)) continue;
    const f=.5+.5*Math.sin(x*46.5+z*5.4+dx);
    b(u,y-1.5-f,v,1-.61*Math.abs(dx),2.72+f,1-.61*Math.abs(dz),f>.49?0x515876:0x68718b);
    b(u,y-.27,v,1-.56*Math.abs(dx),.43,1-.56*Math.abs(dz),slate);
    b(u,y-.03,v,1-.47*Math.abs(dx),.12+f*.1,1-.47*Math.abs(dz),snow);
    if (f>.48) for(let j=0;j<3;j++) {
      const length=.27+f*.67-j*.113;
      b(u+dx*.23+dz*(j-1)*.15,y-length*.5,v+dz*.23+dx*(j-1)*.15,.078,length,.08,0xa2daee);
    }
  }
  b(x,ground-.18,z,1,.35,1,slate,4);
  if (stairs) {
    for (let j=-1; j<=1; j++) {
      b(x,y-.16-j*.1,z+j/3,1,.34-j*.2,.34,0xab9380);
      for (const s of sides) b(x+s*.43,y+.02-j*.2,z+j/3,.12,.05,.34,gold);
    }
    return;
  }
  const seed = .5+.5*Math.cos(9.23*x+3.42*z);
  b(x,y-.038,z,1,.08,1,path ? 0xbc9876 : (seed>.6 ? 0xabc2d4 : 0xc0d5e3));
  if (path) {
    b(x,y+.014,z,.96,.032,.91,(x+z)%2 ? 0xbd9978 : 0xab8b76);
    if (seed>.34) b(x+.33,y+.036,z+.34,.27,.04,.12,0xd1c7ba);
    if (seed>.52) for(const s of sides) b(x+s*.13,y+.036,z+s*.16,.11,.01,.18,0x81665f);
  } else if (seed>.34) {
    b(x,y+.025,z,.96,seed*.09,.93,snow);
  }
}

export type Signals = { pennant: Group; ring: Group; sparks: Group; plates: Group };

export function belfryDetails(b: Box, light: Light, flags: string[], parts: Signals) {
  b(0,-4.72,0,72,.12,72,0xffffff,-3);
  // Isolated spurs, well below the walking surface, give the moving cloud layer depth.
  for (const s of sides) {
    for (let i=0; i<15; i++) {
      const x = s*(13.8 + Math.cos(i*2.13)*1.13 + (i%3)*2), z = i*2.4 - 17;
      for (let j=0; j<3; j++) {
        const y = -1.66 + 2.34*Math.cos(i*7.6+s) - j*.79, u = x-j*.88, v = z+j*.42;
        b(u,y/2-2.5,v,1.57,y+5,1.85,slate,4);
        b(u,y,v,1.61,.19,1.89,snow);
      }
    }
    for (let j=0; j<12; j++) {
      const z = s*(12+j), y = s<0 ? 1.8 : 0;
      b(0,y/2-2.55,z,2.82,y+5,1,slate,4);
      b(0,y-.03,z,2.83,.12,1,snow);
      b(0,y+.036,z,1.55,.03,1,0xb79876);
      for(const d of sides) b(.18*d,y+.061,z+.22*d,.15,.016,.21,0x765a4b);
      for (const d of sides) {
        const x = d*(2.16+Math.sin(j*3.9+d)*.5), h = y+.26+Math.cos(j*1.44)*.35;
        b(x,h/2-2.5,z,1.4,h+5,1,slate,4);
        b(x,h,z,1.44,.17,1,snow);
      }
    }
    // Guide ropes stop at the bridge landings and at the lunch hoist.
    for (let z=-5; z<=4; z++) {
      if (z === 1 || s<0 && z===3 || s>0 && (z===-2 || z===-3)) continue;
      const x=s*2.57, y=belfryHeight(s*3,z);
      b(x,y+.39,z,.12,.86,.13,wood);
      b(x,y+.83,z,.17,.11,.18,z%3===0 ? red : snow);
      b(x,y+.51,z,.07,.067,1,gold);
    }
    for (const z of [-2,-3]) for (const u of [6,9]) {
      const y=belfryHeight(u,z), x=u+s*.57;
      b(x,y+.23,z,.14,1.03,.16,wood);
      b(x,y+.76,z,.14,.13,1.19,bronze,-1,undefined,.54);
    }
    // Filling the counterweight lowers the deck into its catches.
    const x=s*2.79, down=flags.includes('middle14');
    for (const d of sides) {
      b(x,.24,1+d*.68,.24,.93,.24,iron);
      b(x,.75,1+d*.68,.3,.13,.3,down ? lightBlue : gold,-2);
      b(s*2.44,-.67,1+d*.54,.19,1.47,.16,bronze);
    }
    b(s*2.34,down ? -1.62 : -.32,1,.38,.78,1.31,iron);
    b(s*2.13,down ? -1.5 : -.44,1,.06,.31,1.14,down ? ice : dark,down ? -2 : -1);
    if (!down) {
      for(let j=0;j<4;j++) b(s*2.28,.06+j*.23,1,.19,.204,1.24,wood,3);
      b(s*2.23,.51,1,.31,.13,1.38,bronze);
    }
  }
  for (const x of [3,4,5,7,8,10,11]) {
    b(x,2.14,-3.62,.1,.74,.1,wood);
    b(x,2.52,-3.62,.16,.16,.16,red);
    b(x,2.34,-3.62,1,.061,.07,gold);
  }
  for (const x of [-7,-6,3,4,5,6,7,8]) {
    const z=x<0?7.47:4.42;
    b(x,.36,z,.137,.75,.13,wood);
    b(x,.74,z,.16,.14,.17,snow);
    b(x,.42,z,1,.09,.11,bronze);
  }
  // Copper scraped bare on the east abutment leads to the mud shell's feeding ground.
  for(let j=0;j<8;j++) {
    b(3+j*.53,.13,.42,.53,.21,.18,j%3 ? pine : bronze);
    b(3+j*.47,.09,1.68,.3,.12,.26,j%2 ? 0x755344 : pine);
  }
  for (let i=0; i<5; i++) {
    b(-7+i,.45, -6.47,.14,.97,.16,wood);
    b(-7+i,.56, -6.47,1,.09,.08,bronze);
  }
  // A marker at half mast is visible from the broken ring on the southern lip.
  const sent = flags.includes('lunchSent');
  const mast = sent ? 1.18 : -.16;
  b(.18,sent?0:-1.19,3.42,.14,sent?4.19:3.11,.15,wood);
  b(.18,sent?2.1:.37,3.42,.22,.21,.22,gold);
  parts.pennant.position.set(.22,mast,3.42);
  for(let i=0;i<6;i++) {
    b(.1+i*.19,-i*.035,0,.2,.74-i*.061,.084,i===1 ? snow : red,-1,parts.pennant);
  }

  for(let i=0;i<7;i++) {
    const x=-2.41+i*.425;
    b(x,1.56-i*.32,3.4,.55,.059,.061,dark,-1,undefined,0,-.64);
  }
  b(.32,-2.68,3.41,1.62,1.18,1.21,slate,4);
  b(.32,-2.07,3.41,1.66,.12,1.23,snow);
  for (const x of [-2.7,1.38]) {
    b(x,.4,5.63,.15,.87,.16,wood);
    b(x,.86,5.63,.16,.14,.17,red);
  }
  // Both ends of the last lead remain visible after committing to one circuit.
  const touch = flags.includes('vow2-0'), mirror = flags.includes('vow2-1');
  const south = mirror ? gold : bronze, north = touch ? violet : bronze;
  const m = mirror ? -2 : -1, n = touch ? -2 : -1;
  b(1.47,1.88,-7.3,.082,.08,1.44,north,n);
  b(4.76,1.88,-6.59,6.66,.08,.082,north,n);
  b(.53,1.88,-7.69,.08,.08,.7,south,m);
  // The south lead descends with the old bridge before following the west cliff.
  b(.53,1.57,-7.05,.08,.08,1.02,south,m,undefined,.73);
  b(-1.17,.83,-6.52,3.62,.08,.08,south,m,undefined,0,.29);
  b(-2.91,.18,-6.51,.08,.41,.08,south,m);
  b(-2.91,.089,-3.32,.08,.08,6.47,south,m);
  b(-4.04,.089,-.11,2.33,.08,.08,south,m);
  b(-5.18,.089,1.43,.08,.08,3.2,south,m);
  for (const s of sides) {
    b(1+s*.47,2.14,-8,.16,.71,.18,wood);
    b(1+s*.33,2.58,-8,.14,.42,.15,bronze,-1,undefined,0,.81*s);
    b(1+s*.19,2.73,-8,.14,.14,.17,(s>0?touch:mirror) ? violet : gold,-2);
  }
  if (touch || mirror) {
    b(1,2.73,-8,.38,.11,.13,touch ? violet : gold,-2);
    light(1,2.73,-7.9,1.63,touch ? violet : gold);
  }
}

// The silent bell still hangs from its truss, with a split down the bronze skirt.
export function belfryFrame(b: Box, frame: Group, x: number, y: number, z: number) {
  frame.position.set(x,y,z);
  for (const s of sides) {
    b(s*1.35,1.98,0,.22,3.96,.41,wood,3,frame);
    b(s*1.35,.28,0,.42,.56,.68,slate,4,frame);
    b(s*1.35,3.46,0,.33,.26,.47,bronze,-1,frame);
    b(s*1.01,3.56,0,.16,1.12,.25,bronze,-1,frame,0,s*.82);
    b(s*.83,4.34,0,2.07,.24,1.3,pine,-1,frame,0,-s*.26);
    b(s*.83,4.53,0,2.07,.18,1.35,snow,-1,frame,0,-s*.26);
    b(s*1.76,4.16,0,.22,.34,1.42,gold,-1,frame);
    b(s*.22,3.43,0,.14,.69,.23,gold,-1,frame);
  }
  b(0,3.94,0,3.55,.27,.67,wood,3,frame);
  b(0,.97,0,.21,.63,.24,dark,-1,frame);
  b(0,.65,0,.38,.4,.41,bronze,-1,frame);
  for (let j=0;j<10;j++) {
    const w=[2.14,2,1.83,1.58,1.5,1.5,1.48,1.36,1.16,.82][j], h=1.12+j*.214;
    const color = [0,2,6,9].includes(j) ? gold : j===5 ? pine : bronze;
    b(0,h,0,w,.227,w*.55,color,-1,frame);
    b(0,h,0,w*.77,.227,w*.77,color,-1,frame);
    b(-w*.27,h,w*.39,.069,.216,.04,gold,-1,frame);
    if (j<6) b(.13+.06*Math.abs(2-j),h,w*.392,.074,.25,.052,dark,-1,frame,0,j<2?.32:-.32);
  }
}

export function belfryRack(b: Box, frame: Group, parts: Signals, x: number, y: number, z: number, flags: string[]) {
  const mirror = x<0, on = flags.includes(mirror ? 'vow2-1' : 'vow2-0');
  const set = flags.includes(mirror ? 'first14' : 'last14');
  frame.position.set(x,y,z);
  b(0,.26,0,2.87,.51,.79,wood,3,frame);
  b(0,.57,0,2.99,.1,.86,bronze,-1,frame);
  if (!mirror) parts.plates.position.set(x,y+.6,z);
  for (let j=-1;j<=1;j++) {
    const u=j*.92;
    b(u,.39,.405,.57,.11,.042,on ? gold : iron,on ? -2 : -1,frame);
    if (mirror) {
      b(u,.92,0,.12,.72,.16,pine,-1,frame);
      const h=1.35+(j===0?.24:0), tilt=set ? j*.26 : -.7;
      b(u,h,0,.8,1.06,.19,bronze,-1,frame,0,tilt);
      b(u,h,.115,.63,.87,.094,on ? 0xfff6ae : set ? ice : 0x597783,set ? -2 : -1,frame,0,tilt);
      b(u,h,.178,.084,.65,.026,snow,-2,frame,0,-.58+tilt);
    } else {
      b(u,1.07,-.24,.16,1.04,.13,bronze,-1,frame);
      b(u,1.56,-.24,.53,.17,.25,gold,-1,frame);
      b(u,.13,.12,.77,.23,.59,set ? pine : iron,-1,parts.plates);
      for (const k of sides) b(u+k*.18,.26,.14,.13,.078,.16,on ? violet : gold,on ? -2 : -1,parts.plates);
    }
  }
}

export function belfryProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[], parts: Signals) {
  const y = belfryHeight(x,z), done = flags.includes(id);
  if (id === 'see14') {
    b(x,.16,z,.87,.34,.64,wood);
    b(x-.44,.85,z-.21,.15,1.63,.16,wood);
    b(x+.09,1.62,z-.21,1.14,.14,.16,bronze);
    parts.ring.position.set(x+.44,.68,z-.08);
    for (const s of sides) for(let i=-4;i<=4;i++) {
      const a=i*.325;
      const u=.58*Math.cos(a), h=.58*Math.sin(a);
      if (s<0) b(x-u,h+.94,z,.17,.224,.19,i%3 ? bronze : gold,-1,undefined,0,-a);
      else b(u,h,0,.17,.224,.19,i%3 ? gold : bronze,-1,parts.ring,0,a);
    }
    b(x+.51,1.36,z-.07,.16,.56,.28,red);
    if (!done) light(x+.16,.86,z+.08,1.12,gold);
    return 1.82;
  }
  if (id === 'lunchCable') {
    const sent=flags.includes('lunchSent');
    for (const s of sides) {
      b(x+s*.34,.81,z+.19,.14,1.63,.19,wood);
      b(x+s*.27,1.42,z+.24,.12,.51,.52,bronze);
    }
    b(x,1.48,z+.28,.87,.25,.3,iron);
    if (!sent) {
      b(x,.74,z+.34,.53,.68,.5,slate);
      b(x,1.06,z+.34,.56,.17,.55,gold);
      b(x,.72,z+.34,.55,.18,.53,red);
      light(x,1,z+.42,1.22,gold);
    } else for(const s of sides) b(x+s*.16,1.06,z+.52,.19,.65,.11,s<0 ? red : snow);
    return 1.73;
  }
  if (id === 'frostNames') {
    b(x,.88,z,.81,1.75,.46,slate,4);
    b(x,1.8,z,.91,.15,.57,snow);
    for(let j=0;j<7;j++) b(x,.38+j*.18,z+.24,j===6?.79:.24+j%3*.13,.058,.052,j===6?red:gold);
    light(x,.56,z+.28,1.23,gold);
    return 1.92;
  }
  if (id === 'first14' || id === 'last14') {
    const south=id==='first14', ink=south?gold:violet;
    b(x,y+.24,z,1.03,.51,.87,iron,4);
    b(x,y+.54,z,1.09,.105,.96,bronze);
    b(x,y+.62,z,.95,.084,.81,dark);
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const on=done || i===j;
      b(x+i*.29,y+.7,z+j*.24,.19,south?.076:.14,.16,on?ink:slate,on?-2:-1);
    }
    light(x,y+.75,z,done?1:1.76,ink);
    return .94;
  }
  if (id === 'middle14') {
    b(x,.055,z,.86,.11,.97,iron);
    for (const s of sides) b(x+s*.27,.15,z,.092,.15,.72,done?ice:bronze);
    b(x,.14,z,.58,.17,.106,done?ice:gold,-2);
    b(x,.18,z,.26,.17,.29,done?ice:gold,-2);
    light(x,.26,z,1.38,done?ice:gold);
    return .42;
  }
  if (id === 'tell14') {
    parts.sparks.position.set(x,y+1.01,z);
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      b(.28*Math.cos(a),.29*Math.sin(a),0,.26,.075,.077,j%2?lightBlue:violet,-2,parts.sparks,0,a);
    }
    light(x,y+1,z+.13,2.48,violet);
    return 1.38;
  }
}
