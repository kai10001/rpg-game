import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { cases } from './inquiry';
import { snowPine } from './ridge';

const inquiry = cases[16];
export const cedarReports: Record<string, string> = {
  see16: '掛號牌背面寫著「少一齒」。送修日期是七年前的今天，取件人那欄只畫了兩顆松果。',
  traceA16: inquiry.clues[0][1],
  traceB16: inquiry.clues[1][1],
  traceC16: inquiry.clues[2][1],
  deduce16: inquiry.explain,
  first16: '退件都歸回原格了。放銅齒的抽屜底下有道爪痕，一直刮到西邊的鴉巢。',
  middle16: '運料橋放平了。推著銅管走過去，正好能接上東邊試音廊的滑軌。',
  last16: '每排都只剩一個氣孔在吐霧。最矮那根管子一吸氣，雪地裡跟著響起了鼾聲。',
};

const sides = [-1, 1], snow = 0xe4f5ff, slate = 0x515d7d, rock = 0x384669, ice = 0x98e3fa,
  oak = 0x9c5738, wood = 0x663439, dark = 0x33253b, copper = 0xcd7233, gold = 0xf8b645,
  cream = 0xffedbf, teal = 0x197476, mint = 0x75ffde, red = 0xc22d3e, ink = 0x2e5579;

const yard = [11,11,11,11,11,11,10,8,5,2,1];
export const cedarHeight = (z: number) => z > 0 ? 0 : z === 0 ? .6 : 1.2;

// The two arms of the station share a southern yard. The quiet snowfield belongs to the east arm.
export function cedarGap(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11) return true;
  const a = Math.abs(x);
  if (z > 0) return a > yard[z-1];
  if (z === 0) return a !== 5 && a !== 8;
  if (z <= -8) {
    if (z === -8 && x >= -6 && x <= -5) return false;
    return x < (z === -8 ? 0 : -1) || x > [8,6,2,1][-z-8];
  }
  if (a <= 2) return z !== -4 || !flags.includes('middle16');
  return a > (z === -7 ? 9 : z === -1 ? 10 : 11);
}

export const cedarPath = (x: number, z: number) =>
  (x === 0 && (z >= 2 || z <= -8)) ||
  (z === 6 && x >= -7 && x <= 10) ||
  (z === 4 && x >= -7 && x <= 7) ||
  (z === 2 && x >= -5 && x <= 5) ||
  (x === 7 && z >= 4 && z <= 6) ||
  (x === -7 && z >= 4 && z <= 6) ||
  (Math.abs(x) === 5 && z >= -4 && z <= 4) ||
  (Math.abs(x) === 8 && z >= -4 && z <= 1) ||
  (z === 1 && Math.abs(x)>=5 && Math.abs(x)<=8) ||
  (z === -4 && Math.abs(x) <= 9) ||
  (x === -7 && z <= -4 && z >= -7) ||
  (x === 4 && z <= -4 && z >= -8) ||
  (z === -8 && x >= 0 && x <= 4);

export function cedarFloor(b: Box, x: number, z: number, flags: string[]) {
  if (cedarGap(x,z,flags)) return;
  const y = cedarHeight(z), seed = Math.sin(11.6*x+4.39*z);
  if (Math.abs(x) <= 2 && z === -4) {
    for (let j=-1; j<=1; j++) b(x+j/3,y-.09,z,.31,.18,1.26,j ? 0xb86434 : oak);
    for (const s of sides) {
      b(x,y-.19,z+s*.54,1,.32,.15,wood);
      b(x,y+.028,z+s*.34,1,.062,.09,gold);
      b(x,y+.38,z+s*.61,.11,.81,.11,wood);
      b(x,y+.76,z+s*.61,1,.085,.096,copper);
      b(x,y+.85,z+s*.61,.12,.13,.12,mint,-2);
    }
    return;
  }
  if (!z) {
    for(let j=-1;j<=1;j++) {
      const h=y-j*.2;
      b(x,h/2-1.07,j/3,1.06,h+2,.33,slate,4);
      b(x,h-.075,j/3,1.09,.15,.331,0xdaa96e);
    }
    for(const s of sides) {
      b(x+s*.52,.61,0,.082,1.16,.09,wood);
      b(x+s*.52,1.22,0,.096,.092,1.21,gold,-1,undefined,.54);
    }
    return;
  }
  const path = cedarPath(x,z), deck = z>=2 && z<=6 && x>=-5 && x<=8 || z<=-1 && z>=-6 && Math.abs(x)<=5;
  b(x,y/2-2.45,z,1,y+4.74,1,rock,4);
  if (deck) {
    for(let j=-1;j<=1;j++)
      b(x,y-.07,z+j/3,1,.155,.316,path ? 0xd49555 : seed > 0 ? 0x99573d : 0xa66746);
    for(const s of sides) b(x+s*.39,y+.02,z+s*.31,.057,.023,.055,dark);
  } else {
    b(x,y-.085,z,1,.18,1,path ? 0xb6a38e : seed>.48 ? snow : 0xb8d2e6);
    if (path && seed>-.35) for(const s of sides) b(x+s*.11,y+.017,z+s*.16,.11,.03,.214,0x837974);
    if (!path && seed<-.38) b(x+.09,y+.015,z,.78,.094,.76,snow);
  }
  for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    if (Math.abs(z+dz)>11 || !cedarGap(x+dx,z+dz,flags)) continue;
    const u=x+dx*.48, v=z+dz*.48;
    b(u,y-1.68+seed*.41,v,dx?.43:1,2.56-seed*.78,dz?.43:1,slate);
    b(u,y-.18,v,dx?.46:1,.48,dz?.46:1,snow);
    if ((z===1 && dz<0 || z===-1 && dz>0 || Math.abs(x)===3 && dx===-Math.sign(x)) && !(x===0 && z===1)) {
      b(u,y+.3,v,.108,.68,.108,wood);
      b(u,y+.61,v,dx?.074:1,.085,dz?.074:1,oak);
      b(u,y+.69,v,.148,.124,.148,snow);
    }
  }
}

// A lower forest shows through the chasm. Continue the two roads past their transfer tiles.
export function snowRoad(b: Box, north: number, through: boolean) {
  b(0,-4.54,0,74,.15,72,0xffffff,-3);
  for (const s of sides) {
    for (let i=0; i<18; i++) {
      const z=i*2-17, x=s*(14.35+Math.sin(i*5.17+s));
      for (let j=0;j<3;j++) {
        const u=x+s*j*1.91, h=1.45*j+1.45*Math.sin(i*2.87+s)-2.8;
        b(u,h/2-2.4,z,2.3,h+4.8,2.1,slate,4);
        b(u,h,z,2.4,.23,2.17,snow);
        if ((j+i)%2) snowPine(b,undefined,u,h,z,3.25+Math.cos(i*1.5));
      }
    }
    if (s===-1 && !through) continue;
    for(let i=12;i<=22;i++) {
      const z=s*i,y=s<0?north:0;
      b(0,y/2-2.5,z,3,y+5,1,slate,4);
      b(0,y,z,3,.1,1,snow);
      b(0,y+.046,z,1.25,.037,1,0xb5a290);
      for(const d of sides) b(d*.12,y+.079,z+.19*d,.14,.022,.24,0x796862);
    }
  }
}

export function cedarDetails(b: Box, light: Light, flags: string[]) {
  snowRoad(b,1.2,true);
  if (flags.includes('tell16')) {
    b(2.84,1.26,-8.24,4.1,.08,1.53,snow);
    squirrels(b,2.84,1.21,-8.22);
  }
  const linked=flags.includes('middle16'), tuned=flags.includes('last16');
  for(const s of sides) {
    // Bridge rails meet the tracks leading to the two workshops.
    for(const d of sides) {
      b(s*4,1.24,-4+d*.34,3,.057,.09,gold);
      b(s*2.63,1.86,-4+d*.69,.18,1.34,.16,wood);
      b(s*2.63,2.55,-4+d*.69,.23,.18,.22,linked?mint:copper,-2);
    }
    if(!linked) for(let i=0;i<5;i++) b(s*(2.31-i*.112),1.35+i*.256,-4,.18,.281,1.17,oak,-1,undefined,0,s*.39);
    snowPine(b,undefined,s*1.48,-4.55,-6+s,3.2);
    // Copper speaking tubes turn up beside the two stairs.
    for(let i=0;i<3;i++) {
      const x=s*(3.26+i*.42);
      b(x,.71,.24,.23,1.5,.23,copper);
      b(x,1.45,.24,.32,.15,.32,teal);
      b(x,.13,1.36,.18,.19,2.33,copper);
      b(x,.14,1.46,.23,.24,.14,dark);
    }
  }
  // The upper register faces the wind. Graduated pipes share a single wooden windchest.
  b(7,1.53,-7,4.86,.65,.92,wood,3);
  for (let i=0;i<7;i++) {
    const x=5.17+i*.61,h=3.37-.33*i;
    b(x,1.84+h/2,-7,.39,h,.386,copper);
    b(x-.081,1.84+h/2,-6.8,.083,h,.041,gold);
    for(const v of [2.01,1.68+h]) b(x,v,-7,.46,.14,.46,teal);
    b(x,1.86+h,-7,.48,.13,.48,gold);
    b(x,1.93+h,-7,.33,.04,.33,dark);
    b(x,1.54,-6.51,.17,.16,.09,tuned?mint:dark,tuned?-2:-1);
  }
  if (tuned) light(7,1.65,-6.36,2.22,mint);
  // Copper offcuts, a stolen tooth and a blue egg among the twigs.
  for (const s of sides) b(-9+s*.84,2.02,-6,.14,1.67,.23,wood);
  b(-9,2.79,-6,2.66,.18,.89,oak);
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6;
    b(-9+.62*Math.cos(a),2.98+(j%3)*.088,-6+.32*Math.sin(a),.91,.091,.134,j%3?wood:copper,-1,undefined,0,.4*Math.sin(j));
  }
  b(-9,3.19,-6,.32,.44,.28,ice);
  b(-8.56,3.37,-6,.08,.61,.089,gold,-1,undefined,0,-.53);
  for(let i=-1;i<=1;i++) {
    b(-9+i*.68,1.59,-6,.59,.66,.63,teal);
    b(-9+i*.68,1.97,-6,.61,.17,.65,copper);
    b(-9+i*.68,2.06,-6,.44,.05,.46,dark);
  }
  if(flags.includes('vow2-1')) {
    b(1.91,.75,5.96,.13,1.54,.15,wood);
    b(1.91,1.66,5.96,.74,.79,.12,gold,-1,undefined,0,.24);
    b(1.91,1.66,6.04,.58,.64,.08,cream,-2,undefined,0,.24);
  } else for(let i=-1;i<=1;i++) b(i*.3,.059,7,.24,.091,.65,teal);
}

// Traced in the snow by Ido, facing one another.
function squirrels(b: Box,x:number,y:number,z:number) {
  const print = [
    '  ###    # #  ',' #   #  ##### ','#  # #  ## ## ','# ## #  ######',
    '#   # ######  ',' #  #####  #  ','  ## ###  ##  ','     ###  #   ','    ## ####   ',
  ];
  for (const s of sides) {
    for(const [row,line] of print.entries()) for (let i=0;i<line.length;i++) {
      if(line[i]==='#') b(x+s*(15-i)*.132,y+.105,z+(row-4)*.145,.136,.018,.149,ink);
    }
    if (s===1) {
      b(x+.31,y+.12,z-.062,.29,.04,.36,oak);
      for(let i=0;i<3;i++) b(x+.31,y+.145,z-.192+i*.13,.32,.019,.047,gold);
    } else for (const j of [4,5,6]) b(x-(12-j)*.13,y+.12,z+(j-7)*.146,.17,.031,.157,teal);
  }
}

export function cedarProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[], fork: Group) {
  const y=cedarHeight(z), done=flags.includes(id);
  if (id==='tell16') {
    if(!done) light(x,y+.15,z,2.54,cream);
    return .45;
  }
  if (id==='redSled') {
    if (flags.includes('sledHome')) {
      for(const d of sides) b(x,.054,z+d*.38,2.51,.038,.076,slate);
      b(x,.075,z,.62,.104,.33,oak);
      for(const d of sides) b(x+d*.16,.14,z,.078,.06,.083,gold);
      return .34;
    }
    const fixed=flags.includes('sledFixed');
    for (const s of sides) {
      b(x,y+.18,z+s*.38,2.24,.16,.145,fixed || s<0 ? red : wood);
      b(x+1.16,y+.36,z+s*.38,.144,.48,.14,red,-1,undefined,0,-.54);
      b(x+s*.72,y+.34,z, .11,.37,.88,oak);
    }
    for(let i=-3;i<=3;i++) b(x+i*.268,y+.55,z,.23,.14,.91,i%2 ? red : 0xe24a31);
    if (!fixed) {
      b(x-.14,y+.181,z+.457,.47,.19,.026,dark);
      for(const s of sides) b(x-.16+s*.22,y+.32,z+.41,.42,.108,.12,oak,-1,undefined,0,s*.43);
      light(x,y+.62,z,1.21,cream);
    } else {
      b(x-.14,y+.21,z+.47,.53,.2,.04,copper);
      for(const s of sides) b(x-.14+s*.15,y+.22,z+.502,.078,.086,.035,gold);
      b(x-.68,.87,z,.82,.52,.68,teal);
      b(x-.68,.87,z,.116,.55,.699,cream);
    }
    return 1;
  }
  if (!(id in cedarReports) && id!=='cedarLedger') return;
  const trace=id.startsWith('trace'), frame=id==='traceB16';
  const w=trace?2.12:id==='middle16'?1:1.52;
  b(x,y+.45,z,w-.18,.88,.8,wood,3);
  b(x,y+.91,z,w,.15,.96,oak);
  b(x,y+.68,z+.412,w-.24,.083,.045,copper);
  if(!done) light(x,y+1.24,z+.18,1.69,trace?ice:gold);
  if(id==='see16'||id==='deduce16') {
    const counter=id==='see16', repaired=flags.includes('deduce16');
    b(x,y+1.02,z,1.21,.088,.65,teal);
    if(counter) {
      b(x-.46,y+1.09,z,.22,.06,.42,cream);
      for(const d of sides) b(x-.46,y+1.13,z+d*.081,.11,.03,.109,copper);
    }
    if (counter ? !done : flags.includes('see16')) {
      fork.position.set(x,y+1.04,z);
      b(0,.29,0,.17,.58,.19,wood,-1,fork);
      b(0,.55,0,.65,.132,.16,gold,-1,fork);
      for(const d of sides) {
        const h=d<0&&!repaired?.19:.88;
        b(d*.27,.57+h/2,0,.114,h,.143,d<0&&repaired?ice:copper,-1,fork);
        b(d*.27,.55+h,0,.15,.105,.179,gold,-1,fork);
      }
      if(repaired) b(-.36,1.43,0,.23,.082,.115,ice,-1,fork);
      return 2.56;
    }
  } else if(trace) {
    b(x,1.73,z-.18,2.01,1.51,.19,wood);
    b(x,1.74,z-.069,1.85,1.32,.07,frame?0xb98652:id==='traceA16'?cream:teal);
    if(id==='traceC16') {
      for(let i=-1;i<=1;i++) {
        const u=x+i*.54,h=i<0?1.07:.78;
        b(u,1.19+h/2,z,.105,h,.092,gold);
        if(i>=0) b(u+(i?-.103:.103),1.19+h,z,.251,.083,.117,cream);
        b(u,1.34,z+.05,.31,.14,.092,red);
      }
    } else {
      for (const n of frame?[4]:[2,4]) {
        const u=x+(frame?-.14:n===2?-.46:.46);
        for(let j=0;j<n;j++) for(let i=0;i<16;i++) {
          const a=i*Math.PI/8, r=.106*(j+1);
          b(u+r*Math.cos(a),1.74+r*Math.sin(a),z,.043,.053+r*.4,.035,frame?dark:ink,-1,undefined,0,a);
        }
      }
      if (frame) {
        b(x+.61,1.72,z,.077,.82,.06,dark);
        b(x+.48,2.1,z,.31,.08,.06,dark);
      } else for(const d of sides) b(x+d*.43,1.027,z+.2,.062,.055,.41,copper);
    }
    for(const d of sides) b(x+d*.93,1.72,z-.01,.132,1.62,.19,oak);
    if (done) b(x,2.49,z-.13,.38,.106,.23,mint,-2);
    return 2.55;
  } else if (id==='first16') {
    for(let i=-1;i<=1;i++) for(let j=0;j<3;j++) {
      const v=y+1.12+j*.35, u=x+i*.46;
      b(u,v,z,.44,.331,.68,oak);
      b(u,v,z+.376,.18,.091,.096,done?gold:cream);
    }
    return 2.02;
  } else if (id==='cedarLedger') {
    for(const s of sides) {
      b(x+s*.29,y+1.05,z,.55,.106,.76,cream,-1,undefined,0,.16*s);
      for (let i=-1;i<=1;i++) b(x+s*.29,y+1.12,z+i*.16,.39,.034,.05,ink,-1,undefined,0,.16*s);
    }
  } else {
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const on=done ? id==='middle16'||i===j : i+j===0;
      b(x+.24*i,y+1.05,z+j*.242,.183,.13,.184,on?mint:slate,on?-2:-1);
    }
  }
  return 1.28;
}
