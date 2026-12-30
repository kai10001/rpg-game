import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { cases } from './inquiry';

const cords = cases[13];
export const terraceReports: Record<string, string> = {
  see13: '鈴殼裡空空的，羊角上的毛線卻還在抖。西邊羊欄又傳來兩下。',
  traceA13: cords.clues[0][1],
  traceB13: cords.clues[1][1],
  traceC13: cords.clues[2][1],
  deduce13: cords.explain,
  first13: '浮冰滑出攔木閘。卡在冰裡的杉枝上，還纏著七年前用來報警的黑線。',
  middle13: '索上的小燈全亮了。沿著橋板往上走，就到舊水渠。',
  last13: '山泉淌進洗毛槽。水聲裡還夾著兩下輕響，從下層的搖籃傳來。',
};

const sides = [-1, 1],
  wood = 0x63372c, oak = 0xac5d34, honey = 0xe69a4f, brass = 0xe4a541,
  slate = 0x4b546e, grey = 0x94a1b6, ink = 0x201d39, cream = 0xffeed0, snow = 0xe2f4ff,
  blue = 0x28799b, red = 0xb23144, teal = 0x187970, lit = 0xffdc79, mint = 0x70fce4;

const width = [11, 11, 11, 11, 11, 11, 11, 10, 9, 6, 2, 1];
export function terraceHeight(z: number) {
  if (z >= 3) return 0;
  if (z >= -2) return z === 2 ? .6 : 1.2;
  return z === -3 ? 1.8 : z === -4 ? 2.46 : 3.2;
}
export function terraceGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11 || a > width[Math.abs(z)]) return true;
  if (z === 2) return a !== 6;
  if (z === -3 || z === -4) return a !== 7 && !(a === 0 && flags.includes('middle13'));
  return false;
}
export const terracePath = (x: number, z: number) =>
  (z === 6 && x >= -8 && x <= 10) ||
  (x === 0 && (z >= 4 || z <= 0)) ||
  (z === 0 && Math.abs(x) <= 8) ||
  (Math.abs(x) === 6 && z >= 0 && z <= 6) ||
  (Math.abs(x) === 7 && z <= 0 && z >= -7) ||
  (z === -5 && Math.abs(x) <= 7) ||
  (x === -3 && z >= 4 && z <= 7) ||
  (x === -8 && z <= -5 && z >= -7);

export function terraceFloor(b: Box, x: number, z: number, flags: string[]) {
  const a = Math.abs(x), y = terraceHeight(z);
  if (Math.abs(z) > 11 || a > width[Math.abs(z)]) return;
  const path = terracePath(x,z), wet = flags.includes('last13');
  const seed = Math.sin(x * 48.3 + z * 71.7);
  if (terraceGap(x,z,flags)) {
    if (z === 2) {
      b(x, .4, z, 1, 1.16, 1, 0x92775c, 4);
      b(x, .99, z, 1, .09, 1, 0x86a356);
      b(x, .8, z + .51, .99, .12, .12, oak);
      if (a % 2) b(x, .58, z + .52, .13, .74, .14, wood);
      for (let j = -1; j <= 1; j++) {
        b(x + j*.28, 1.14, z + .19, .11, .31 + seed*.11, .08, 0x65863c);
        b(x + j*.28, 1.32 + seed*.05, z + .19, .18, .13, .19, (j+x)%3 ? cream : 0xffad35);
      }
    } else {
      // The upper retaining wall borders the headrace. Only the stone stairs and lowered bridge cross it.
      if (z === -4) {
        b(x, 1.44, z, 1, 3.18, 1, 0x74768b, 4);
        b(x, 3.09, z, 1, .13, 1, 0x99ac91);
        if (a % 3 === 1) b(x, 2.22, z + .52, .41, 1.83, .17, slate);
      } else {
        b(x, .38, z, 1, 1.08, 1, slate, 4);
        b(x, .96, z, 1, .058, 1, 0x337e9c, wet || x < 0 && flags.includes('first13') ? -3 : -1);
        if (x < 0 && !flags.includes('first13')) b(x,.99,z,.84,.13,.73,snow);
        for (const s of sides) b(x, 1.1, z + s*.44, 1, .24, .105, grey);
      }
    }
    return;
  }
  if (z === 2 || z === -3 || z === -4) {
    const plank = x === 0;
    for (let j = -1; j <= 1; j++) {
      const h = y - .19*j;
      if (!plank) b(x, h / 2 - .13, z + j/3, 1, h, .34, slate, 4);
      b(x, h - .08, z + j/3, 1, .16, .325, plank ? oak : 0xc9b497, plank ? 3 : -1);
      for (const s of sides) b(x+s*.42, h+.016, z+j/3, .072, .046, .27, plank ? honey : cream);
    }
    return;
  }
  const high = z < -4;
  const color = high ? seed > .45 ? 0xdcefff : 0xb4cdd6
    : z < 2 ? (seed > 0 ? 0x639676 : 0x5d896e) : seed > .52 ? 0x90ae56 : 0x80a14f;
  b(x, (y - 1) / 2, z, 1, y + .92, 1, high ? slate : 0x665344, 4);
  b(x, y - .044, z, 1, .088, 1, path ? high ? 0xa59381 : seed>.55 ? 0xd79c64 : 0xcf905c : color);
  if (path && seed > .42) {
    for (const s of sides) b(x + s*.18, y+.012, z+s*.16, .17, .026, .26, high ? 0x766867 : 0xb58250);
  } else if (!path && !high && seed > .13) {
    for (let i=-1; i<=1; i++) b(x+i*.12,y+.086,z+seed*.26,.067,.14+.062*seed,.076,0x567937,-1,undefined,0,-i*.38);
    if (seed > .76) b(x, y+.22, z+seed*.26, .14,.13,.136, seed>.94 ? 0xffcc50 : cream);
  }
}

// The head turns about the neck. The west goat sends two pulses for each one from the east.
function goat(b: Box, head: Group, x: number, z: number, east = false, sleeping = false) {
  const dir = east ? -1 : 1, y = sleeping ? .38 : .78;
  const wool = east ? 0xc8b4a0 : cream;
  for (const s of sides) for (const f of sides) {
    b(x+s*.37,y-.31,z+f*.21,.17,sleeping ? .14 : .76,.18,0x9f6d4c);
    b(x+s*.37,.09,z+f*.21,.19,.16,.2,ink);
  }
  b(x,y,z,1.16,.64,.72,wool);
  for (let i=-1; i<=1; i++) {
    b(x+i*.34,y+.27,z,.39,.26,.63,i === 0 ? snow : wool);
    b(x+i*.35,y,z+.33,.38,.53,.16,wool);
  }
  b(x-.63*dir,y+.17,z,.28,.19,.22,wool,-1,undefined,0,-dir*.55);
  head.position.set(x+.49*dir,y+.09,z+.06);
  head.rotation.y = -dir*.42;
  const part = (u:number,h:number,v:number,w:number,d:number,l:number,c:number,angle=0) =>
    b(u*dir,h,v,w,d,l,c,-1,head,0,angle*dir);
  part(.17,.24,0,.55,.51,.59,0xb5845a);
  part(.41,.105,0,.39,.29,.46,cream);
  part(.61,.145,0,.08,.11,.29,wood);
  part(.3,-.1,0,.15,.23,.21,wool);
  for (const s of sides) {
    part(.28,.29,s*.297,.12,sleeping ? .04 : .106,.04,ink);
    part(.015,.32,s*.39,.14,.13,.35,oak);
    part(.08,.59,s*.164,.147,.38,.14,wood,.47);
    part(-.08,.76,s*.164,.3,.117,.14,honey,.14);
    part(-.24,.68,s*.164,.135,.23,.14,wood,-.36);
  }
  part(.065,.62,0,.19,.062,.51,red);
  part(.03,-.008,0,.16,.15,.68,teal);
  part(.11,-.17,.33,.22,.24,.21,brass);
  part(.11,-.27,.33,.28,.064,.26,honey);
  part(.11,-.31,.33,.19,.026,.16,ink);
}

function cradles(b: Box, row: Group, x: number, z: number, awake: boolean) {
  row.position.set(x,.24,z);
  for (let i=-1;i<=1;i++) {
    const u = i*1.42, cover = [teal,red,blue][i+1];
    for (const s of sides) {
      b(u+s*.51,.165,z,.16,.32,1.13,wood);
      b(u+s*.55,.36,0,.13,.52,1.09,oak,-1,row);
      b(u,.22,s*.48,1.13,.27,.11,wood,-1,row);
      b(u,.4,s*.48,1.19,.1,.14,honey,-1,row);
    }
    b(u,.16,0,1.02,.23,.97,cream,-1,row);
    b(u,.38,-.242,.79,.19,.41,snow,-1,row);
    b(u,.52,-.21,.34,.24,.33,0xe8aa76,-1,row);
    b(u,.61,-.31,.4,.19,.23,cover,-1,row);
    b(u,.45,.17,.91,.29,.54,cover,-1,row);
    b(u,.607,.25,.91,.045,.072,cream,-1,row);
    b(u,.31,.565,.16,.16,.05,awake ? lit : brass,awake ? -2 : -1,row,0,.785);
  }
}

export function terraceDetails(b: Box, light: Light, flags: string[], east: Group) {
  goat(b,east,4,4,true);
  const awake = flags.includes('deduce13'), water = flags.includes('last13');
  // The two western cords run side by side. Only the grey one loses a pulse at its knot.
  b(-4.39,1.29,3.86,4.64,.108,.096,ink);
  b(-4.39,1.35,3.86,4.64,.018,.109,grey);
  b(-4.39,1.02,3.86,4.64,.084,.084,grey);
  for (const s of sides) b(-4.9,1.02,3.86+s*.053,.3,.104,.118,grey,-1,undefined,0,s*.75);
  b(2.66,1.14,3.86,2.13,.081,.081,snow);
  for (const s of sides) {
    b(s*2.12,1.08,3.76,.11,2.11,.13,wood);
    b(s*2.12,2.18,3.76,.25,.27,.25,awake ? lit : brass,awake ? -2 : -1);
    for (let j=0; j<6; j++) {
      const x = s*(2.3+j*1.32);
      b(x,.48,9.43,.16,.98,.16,wood);
      b(x,1,9.43,.18,.09,.19,honey);
      if (j<5) for (const h of [.34,.73]) b(x+s*.66,h,9.43,1.32,.126,.104,oak);
    }
    for (let j=0; j<5; j++) {
      const x = s*(2+j*1.82);
      b(x,3.48,-9.19,.15,1.4,.16,wood);
      b(x,4.2,-9.19,.25,.13,.29,snow);
      if (j<4) b(x+s*.91,3.9,-9.19,1.88,.11,.13,oak);
    }
    // Snow gives way to the sheltered meadow as the terraces descend.
    for (let z=-12;z<=12;z++) {
      const x=(width[Math.min(Math.abs(z),11)]+.5)*s;
      const h = terraceHeight(z)-.19+.25*Math.sin(z*3.6+s);
      b(x+s*6,h/2-1.2,z,12,h+2.32,1,slate,4);
      b(x+s*6,h,z,12,.18,1,z < -3 ? snow : 0x607848);
      for (let j=0;j<3;j++) {
        const u=x+s*(.63+j*1.13), v=h+.29*(j+1)+.25*Math.sin(z*6.9+j*6);
        b(u,v-.45,z,1.08,.82,1,slate,4);
        b(u,v,z,1.09,.16,1,z < -3 ? snow : 0x87974c);
      }
    }
    for (let i=0;i<12;i++) {
      b(0,s<0 ? 3.1 : -.1,s*(12+i),60,.18,1,s<0 ? snow : 0x748746);
      b(0,s<0 ? 3.2 : 0,s*(12+i),1.7,.06,1,s<0 ? 0xa59381 : 0xcf905c);
      for (const d of sides) {
        const h=s<0?3.2:0;
        for (let j=0; j<5; j++) {
          const u=d*(4.28+j*2.64+Math.cos(j*7.41+i)*.42), v=s*(12+i);
          const cover=s<0 ? snow : (j%2 ? 0x92aa51 : 0x627b43);
          b(u,h+.18,v,2.18,.38,.95,cover);
          b(u+.38,h+.44,v,1.42,.27,.85,cover);
        }
        const step = 2.36 + Math.sin(i*3.17)*.61;
        b(d*.21,h+.05,s*(12+i)+d*.17,.19,.037,.29,s<0?0x716360:0xa5643c);
        b(d*step,h+.24,s*(12+i),.79,.53,.72,s<0?grey:0x517c42);
        b(d*step,h+.52,s*(12+i),.71,.16,.69,s<0?snow:0x95a952);
      }
    }
    for (const z of [2,-3,-4]) {
      const x = (z===2?6:7)*s, y = terraceHeight(z);
      for (const k of sides) {
        b(x+k*.53,y+.35,z,.1,.84,.13,wood);
        b(x+k*.53,y+.8,z,.19,.17,.21,awake ? lit : honey,awake ? -2 : -1);
      }
    }
    for (let i=0;i<5;i++) {
      const x=s*(1.74+i*1.05);
      b(x,1.52,2.09,.16,.18,.16,awake ? lit : oak,awake ? -2 : -1);
      b(x,1.31,2.09,.071,.4,.071,wood);
    }
  }
  b(0,2.11,3.76,4.4,.098,.14,oak);
  // A canvas windbreak shelters the cots against the retaining wall.
  for(let j=-5;j<=5;j++) {
    b(j*.386,2.23,3.36,.39,.079,.92,j%2 ? teal : 0xf4d499,-1,undefined,.26);
  }
  for (let j=-5;j<=5;j++) {
    const u=j*.36;
    b(u,1.91,3.75,.32,.33,.085,j%2 ? teal : red);
    b(u,1.73,3.75,.19,.095,.085,cream);
  }
  if (awake) light(0,.47,4.18,2.3,lit);
  // Apron of the upper headrace and the wash troughs on the middle shelf.
  for (const x of [-4,5,9]) {
    b(x,2.16,-3.47,.91,1.96,.14,slate);
    const running = flags.includes(x < 0 ? 'first13' : 'last13');
    for (const s of sides) {
      b(x+s*.33,2.12,-3.31,.14,2.14,.29,grey);
      b(x+s*.12,2.09,-3.24,.196,2.21,.14,running ? 0x5edcde : 0x537186,running ? -2 : -1);
    }
    if (running) b(x,1.15,-3.02,.67,.18,.67,snow);
  }
  for (let i=0;i<3;i++) {
    const x=2.34+i*1.68;
    b(x,1.46,-1,1.52,.52,.94,wood,3);
    b(x,1.74,-1,1.37,.071,.78,water ? 0x45dce0 : 0x412e34,water ? -2 : -1);
    for (let j=0;j<3;j++) b(x-.4+j*.41,water ? 1.85 : 1.77,-1,.37,.14,.58,cream);
  }
  for (const x of [1.69,6.31]) b(x,2.43,-1.28,.129,2.46,.14,wood);
  b(4,3.56,-1.28,4.71,.1,.13,oak);
  for (let j=0;j<5;j++) {
    const x = 2.33+j*.83;
    for (const s of sides) b(x+s*.127,3.09,-1.28,.194,1.03,.15,[cream,red,honey,teal,cream][j]);
    b(x,2.6,-1.28,.43,.176,.14,[cream,red,honey,teal,cream][j]);
    b(x,3.13,-1.28,.53,.093,.22,wood);
  }
  for (const s of sides) {
    b(s*.67,1.82,-2,.2,1.27,.21,wood);
    b(s*.67,2.5,-2,.32,.14,.33,brass);
    if (flags.includes('middle13')) {
      b(s*.57,2.94,-3.5,.077,.085,3.65,honey,-1,undefined,.585);
      for(const z of [-3,-4]) b(s*.57,terraceHeight(z)+.31,z,.1,.76,.12,wood);
    }
  }
  if (!flags.includes('middle13')) {
    for (let j=0;j<4;j++) b(0,3.08-j*.26,-4.51,1.2,.22,.16,oak);
  }
}

export function headrace(b: Box, p: Group, litUp: boolean) {
  for (let i=-2;i<=2;i++) {
    const x=3+i;
    b(x,3.67,-8,.99,.95,.96,slate,4,p);
    b(x,4.17,-8,.99,.13,.94,snow,-1,p);
    if (i%2===0) {
      b(x,4.69,-8,.58,1.21,.75,grey,4,p);
      b(x,5.31,-8,.78,.15,.89,snow,-1,p);
    } else {
      for (let j=0;j<4;j++) b(x,4.49,-8.25+j*.18,.94,.58,.145,oak,-1,p);
      b(x,4.55,-7.66,.48,.51,.21,litUp?mint:ink,-2,p);
    }
  }
  b(3,5.21,-8,4.3,.29,.46,oak,-1,p);
  for (let i=-3;i<=3;i++) b(3+i*.37,3.23,-6,.23,.046,.16,litUp ? mint : brass,-2);
}

export function terraceProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[], moving?: Group) {
  const done = flags.includes(id), glow = done ? mint : lit, y = terraceHeight(z);
  if (id === 'see13' || id === 'traceA13') {
    goat(b,moving!,x,z,false,id === 'see13');
    if (id === 'see13') {
      b(x+.67,.074,z+.46,.5,.15,.29,red);
      b(x+.77,.52,z+.24,.052,.96,.059,red,-1,undefined,.41);
      b(x+.79,.068,z-1.3,.047,.049,2.71,red);
    }
    if (!done) light(x+.42,y+.9,z+.24,.92,lit);
    return id === 'see13' ? 1.38 : 1.84;
  }
  if (id === 'deduce13') {
    cradles(b,moving!,x,z,done);
    for(let i=0; i<3; i++) {
      const on=flags.includes(['traceA13','traceB13','traceC13'][i]);
      b(x+(i-1)*.26,.12,z+.57,.16,.19,.13,on ? lit : wood,on ? -2 : -1);
    }
    return 1.13;
  }
  if (id === 'tell13') {
    b(x,.046,z,.87,.09,.72,teal);
    for (const s of sides) b(x+s*.21,.102,z,.12,.038,.42,lit,-2);
    light(x,.26,z,1.72,mint);
    return .27;
  }
  if (id === 'middle13') {
    // The treadle is flush with the path to the bridge.
    b(x,y+.05,z,1.19,.1,.88,brass);
    b(x,y+.116,z,1.09,.04,.78,teal);
    for (let i=-1;i<=1;i++) for (const s of sides)
      b(x+i*.31,y+.15,z+s*.17,.22,.038,.22,done || i===s ? glow : ink,-2);
    light(x,y+.22,z,1.45,glow);
    return .24;
  }
  if (!['traceB13','traceC13','first13','last13','bellTongues'].includes(id)) return;
  if (id === 'bellTongues') {
    b(x,y+.82,z,1.44,1.64,.44,slate,4);
    b(x,y+1.68,z,1.65,.15,.62,snow);
    for (let i=-2;i<=2;i++) {
      const h=y+.51+.22*Math.abs(i);
      b(x+i*.234,h+.22,z+.249,.067,.51,.125,brass);
      b(x+i*.234,h,z+.26,.194,.19,.168,i?brass:lit,-2);
    }
    light(x,y+.51,z+.35,1.58,brass);
    return 1.76;
  }
  b(x,y+.37,z,1.19,.74,.76,wood,3);
  b(x,y+.78,z,1.33,.127,.92,oak);
  if (id === 'traceB13') {
    for (const s of sides) {
      b(x+s*.285,.952,z,.582,.19,.74,cream,-1,undefined,0,s*.16);
      for (let j=-1;j<=1;j++) b(x+s*.295,1.059,z+j*.18,.365,.03,.059,j?ink:red,-1,undefined,0,s*.16);
    }
    b(x,1.01,z+.37,.081,.054,.19,red);
  } else if (id === 'traceC13') {
    for (let j=-1;j<=1;j++) {
      const u=x+j*.41;
      for (const h of [.886,1.48]) b(u,h,z,.37,.12,.46,honey);
      for (let k=0;k<4;k++) b(u,1.01+k*.114,z,.344,.102,.389,[ink,grey,snow][j+1]);
    }
    b(x,1.17,z+.218,.163,.135,.13,grey,-1,undefined,0,.74);
  } else if (id === 'first13') {
    for (let j=-1;j<=1;j++) b(x+j*.37,y+1.09,z,.32,done ? .31 : .54,.54,done?blue:snow);
    b(x,y+.46,z+.393,.94,.083,.047,glow,-2);
  } else {
    for (const s of sides) b(x+s*.4,y+1.12,z,.24,.59,.24,brass);
    b(x,y+1.35,z,1.1,.18,.18,glow,-2);
    b(x,y+1.55,z,.19,.46,.19,slate);
    b(x,y+1.82,z,.77,.14,.22,red);
  }
  light(x,y+1.04,z+.29,1.54,glow);
  return id === 'last13' ? 1.9 : id === 'traceC13' ? 1.55 : 1.3;
}
