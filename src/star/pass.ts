import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import { snowRoad } from './cedar';

export const passReports: Record<string,string> = {
  see17: '「我在山口」。繩子另一端傳來一陣輕顫，像有人把這句話重說了一遍。',
  first17: '暖水順著銅管淌下，凍在槽底的白繩終於浮了起來。上面還纏著一小截紅毛線。',
  middle17: '引繩拉緊，橋板貼上了北崖。沿著青色繩結往上，就是隘頂的滑輪。',
  last17: '最後一塊冰滑出了輪槽。白旗越過山谷，停在隘頂的收旗架上。',
};

const sides = [-1,1], snow = 0xeaf8ff, stone = 0x697fa1, slate = 0x425275, ink = 0x2c2740,
  pine = 0x166e71, oak = 0x975136, wood = 0x572f32, brass = 0xd98b3c, red = 0xb62438,
  ice = 0x87e3ff, mint = 0x6effd7, gold = 0xffb046, cream = 0xffecb0;

const approach = [11,11,10,8,6,4,2,1], summit = [9,10,10,9,7,5,2,1];
export function passHeight(x: number,z: number) {
  if (z>=4 || x<=-4 || (x < -1 && z !== -6)) return 0;
  if (z<=-4) return x===-3 ? .6 : x===-2 ? 1.2 : 1.8;
  return z===3 ? .6 : z<0 ? 1.8 : 1.2;
}
export function passGap(x: number,z: number,flags:string[]) {
  if (Math.abs(z)>11) return true;
  if (z>=4) return Math.abs(x)>approach[z-4];
  // The lee route climbs the western saddle. Only the east span depends on the rope puzzle.
  if (x<=-4) return z < -7 || x < (z===-7 ? -8 : -11);
  if (x<-1) return z!==-6;
  if (z<=-4) return x>summit[-z-4];
  if (z<0) return x!==6 || !flags.includes('middle17');
  if (z===3) return x!==5 && x!==9;
  return x<4 || x>11;
}
export const passPath = (x:number,z:number) =>
  x===0 && (z>=5 || z<=-8) ||
  z===6 && x>=-5 && x<=9 ||
  x===-6 && z>=-3 && z<=6 ||
  z===-3 && x>=-10 && x<=-5 ||
  x===-5 && z>=-6 && z<=-3 ||
  z===-6 && x>=-5 && x<=7 ||
  (x===5 || x===9) && z>=1 && z<=6 ||
  z===1 && x>=5 && x<=9 ||
  x===6 && z>=-6 && z<=1 ||
  x===7 && z===-7 ||
  x===1 && z>=-8 && z<=-5 ||
  z===-8 && x>=0 && x<=2;

export function passFloor(b: Box,x: number,z: number,flags: string[]) {
  if(passGap(x,z,flags)) return;
  const y=passHeight(x,z),seed=Math.sin(5.3*x+7.12*z);
  if (x===6 && z<0 && z>=-3) {
    for(let i=-1;i<=1;i++) b(x,y-.105,z+i/3,1.35,.2,.303,i?oak:0xbb7441);
    for(const d of sides) {
      b(x+d*.56,y-.15,z,.115,.179,1,wood);
      b(x+d*.61,y+.41,z,.11,.9,.11,wood);
      b(x+d*.61,y+.78,z,.08,.08,1,cream);
      b(x+d*.61,y+.84,z,.164,.17,.154,mint,-2);
    }
    return;
  }
  const saddle=z===-6 && (x===-3||x===-2);
  if (saddle || z===3 && x>0 || x===6 && z===0) {
    for(let j=-1;j<=1;j++) {
      const h=y+(saddle?j:-j)*.2;
      b(x+(saddle?j/3:0),h/2-2.31,z+(saddle?0:j/3),saddle?.33:1,h+4.53,saddle?1:.33,slate,4);
      b(x+(saddle?j/3:0),h-.04,z+(saddle?0:j/3),saddle?.33:1,.08,saddle?1:.33,0xcba37c);
    }
    return;
  }
  const path=passPath(x,z), porch=x<=-7 && z>=-6 && z<=-2;
  b(x,y/2-2.32,z,1,y+4.46,1,slate,4);
  if(porch) {
    for(let d=-1;d<=1;d++) b(x+d/3,y-.091,z,.32,.2,1,path?0xd18650:oak);
  } else {
    b(x,y-.085,z,1,.18,1,path ? 0xb6997d : z<=-4?0x9ab6d3:0xc4d5e4);
    if(path && seed>-.46) for (const d of sides) b(x+d*.114,y+.018,z+d*.18,.113,.025,.23,0x7a6967);
    if(!path && seed<.1) b(x+.065,y+.024,z,.87,.064-.054*seed,.83,snow);
  }
  for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    if(!passGap(x+dx,z+dz,flags)) continue;
    const u=x+dx*.48,v=z+dz*.48;
    b(u,y-1.67+.47*seed,v,dx?.48:1,2.4-.87*seed,dz?.48:1,stone);
    b(u,y-.27,v,dx?.52:1,.5,dz?.52:1,0x8ba0bf);
    b(u,y+.018,v,dx?.55:1,.135,dz?.55:1,snow);
    if(dz===1 && seed>.24) for(let i=-1;i<=1;i++) {
      const h=.33+.79*seed-.27*Math.abs(i);
      b(u+i*.183,y-h/2,v+.2,.124,h,.087,ice);
    }
  }
}

export function passDetails(b: Box, light: Light, flags: string[], flag: Group, cable: Group) {
  snowRoad(b,1.8,false);
  const ready=flags.includes('last17'), sent=flags.includes('tell17'), thaw=flags.includes('first17');
  // One flag travels from the entrance to the high winch. The knots face the reader on both banks.
  for(const north of [false,true]) {
    const x=north?2:0, z=north?-9.14:3.91, y=north?1.8:0;
    for(const s of sides) {
      const u=x+s*2.22;
      b(u,y+1.95,z,.16,4.07,.17,wood);
      b(u,y+4.03,z,.22,.25,.22,brass);
      for(let i=0;i<4;i++) b(u,y+.84+i*.16,z,.21,.093,.23,i%2?red:cream);
      b(u,y+3.43,z,.31,.31,.31,pine);
    }
    b(x,y+3.53,z,4.52,.074,.084,cream);
    if(ready!==north) continue;
    flag.position.set(x,y+3.49,z);
    for(let j=-11;j<=11;j++) {
      const u=j*.179,h=2.08+.89*Math.abs(j/11),f=.084*Math.sin(j*.88);
      b(u,-h/2,f,.182,h,.067,j%4?0xfffdf3:snow,-1,flag);
      for(const k of [-.21,-h+.19]) b(u,k,f+.03,.183,.104,.105,0x414b84,-1,flag);
      if(j%4===0) b(u,-.032,.02,.077,.31,.17,red,-1,flag);
      if(Math.abs(j)===11) b(u,-h-.13,f,.11,.31,.076,red,-1,flag);
      if(j%3===0) b(u,-h+.39,f+.066,.14,.14,.05,brass,-1,flag,0,.785);
    }
    for(const s of sides) {
      const v=s<0?-.76:-1.39;
      b(0,v,.134,4.1,.071,.084,wood,-1,flag);
      for(const i of (s<0?[-9,-8,-4,-1,0,1,5,7]:[-8,-5,-4,0,4,5,8])) {
        const u=i*.171;
        b(u,v,.181,.123,.245,.12,pine,-1,flag,0,.39);
        b(u,v,.26,.141,.088,.057,brass,-1,flag,0,-.34);
      }
      if(north) b(1.67,v,.22,.15,.165,.14,sent?red:gold,-1,flag,0,.785);
    }
  }
  // Right-hand pulleys keep the hauling cable clear of the knots.
  const run=Math.hypot(13.05,1.8);
  b(3.22,4.43,-2.615,.056,Math.hypot(run,2),.055,wood,-1,cable,-Math.atan2(13.05,1.8),-Math.atan2(2,run));
  for(const [x,y,z] of [[2.22,3.53,3.91],[4.22,5.33,-9.14]]) {
    b(x,y,z,.35,.34,.25,brass,-1,undefined,0,.785);
    b(x,y,z+.15,.149,.149,.112,ink);
  }
  // The old guide rope links the bell posts even while the footbridge is raised.
  for(const d of sides) {
    b(6+d*.62,2.23,-2,.061,.061,4.18,cream,-1,undefined,.146);
    for(const v of [0,-4]) {
      const y=passHeight(6,v);
      b(6+d*.62,y+.47,v,.16,1.24,.15,wood);
      b(6+d*.62,y+1.1,v,.21,.19,.21,flags.includes('middle17')?mint:gold,-2);
    }
    if(!flags.includes('middle17')) for(let j=0;j<4;j++)
      b(6+d*.305,1.34+j*.24,-.48-.09*j,.59,.25,.16,oak,-1,undefined,-.37);
  }
  // Steam reservoir and copper pipe feeding the iced winch.
  b(10,1.64,0,2.87,.93,.87,wood,3);
  b(10,2.11,0,2.66,.094,.67,thaw?pine:ice);
  for(let j=-1;j<=1;j++) {
    b(10+j*.77,2.2,0,.46,.18,.47,thaw?0x5baebb:snow);
    b(10+j*.77,1.66,.48,.23,.28,.083,thaw?gold:slate,thaw?-2:-1);
  }
  for(const s of sides) b(7.66,1.39,s*.19,3.04,.128,.127,thaw?brass:stone);
  // Snow poles repeat the same red and white bindings from hearth to ridge.
  for(const [x,z] of [[-5,7],[-5,2],[-5,-2],[-8,-3],[-4,-6],[0,-5],[4,-5],[8,-6],[10,3.9]]) {
    const y=passHeight(x,z), safe=x<0&&flags.includes('arrowHome');
    b(x+.39,y+.66,z,.122,1.46,.13,wood);
    for(let i=0;i<5;i++) b(x+.39,y+.64+i*.146,z,.153,.145,.16,i%2?snow:red);
    b(x+.39,y+1.42,z,.19,.19,.2,safe?gold:snow,safe?-2:-1);
    if(safe) light(x+.39,y+1.41,z,1.38,gold);
  }
  if (flags.includes('vow2-1')) {
    b(3.37,.72,5,.11,1.43,.11,wood);
    b(3.37,1.55,5,.72,.72,.15,brass,-1,undefined,0,.32);
    b(3.37,1.55,5.11,.54,.54,.08,cream,-2,undefined,0,.32);
  } else for (const i of [-1,0,1]) b(i*.3,.06,7,.24,.1,.79,pine);
  for(let i=0;i<5;i++) {
    const x=3+i*.78, z=-4.4-i*.42;
    for(const d of sides) b(x+d*.17,1.91,z+d*.19,.15,.033,.25,0x6883a2);
  }
  const sled=flags.includes('sledHome');
  b(-7,.38,6,2.57,.39,.96,sled?red:wood);
  for(let i=-1;i<=1;i++) {
    const x=-7+i*.79;
    b(x,.84,6,.71,.53,.77,sled?ink:0x997553);
    b(x,1.14,6,.55,.1,.55,slate);
    b(x,.88,6,.085,.64,.8,cream);
  }
  if(sled) for(const d of sides) {
    b(-7,.115,6+d*.41,2.79,.16,.14,red);
    b(-5.58,.29,6+d*.41,.13,.52,.127,red,-1,undefined,0,-.54);
    b(-6.9,.23,6+d*.49,.54,.17,.046,brass);
  }
}

export function passProp(b: Box, light: Light, id: string, x:number,z:number,flags:string[]) {
  const y=passHeight(x,z), done=flags.includes(id);
  if (id==='see17'||id==='tell17') {
    for(const d of sides) b(x+d*.27,y+.07,z,.198,.094,.59,pine,-1,undefined,0,.24*d);
    if (!done) light(x,y+.32,z,2.09,cream);
    return .58;
  }
  if (id==='turnFlag') {
    const flipped=flags.includes('arrowHome');
    b(x,y+1.21,z,.137,2.54,.132,wood);
    b(x,y+2.52,z,.21,.18,.21,brass);
    if(flipped) {
      b(x-.64,y+1.91,z,1.31,.82,.088,red);
      b(x-.67,y+1.94,z+.054,.78,.102,.072,cream);
      for(const d of sides) b(x-.94,y+1.94+d*.122,z+.064,.36,.082,.074,cream,-1,undefined,0,d*.74);
    } else for(let i=0;i<6;i++) b(x-.067,y+1.57+i*.133,z,.38,.174,.22,i%2?red:0x942035,-1,undefined,0,-.27);
    light(x,y+1.88,z+.28,1.36,flipped?gold:ice);
    return 2.61;
  }
  if(id==='notchRoll') {
    b(x,y+1,z,.21,1.95,.19,wood);
    b(x,y+1.59,z,1.28,1.01,.15,oak);
    for(let j=-2;j<=2;j++) {
      b(x+j*.21,y+1.61,z+.1,.056,.69,.07,ink);
      if(j===2) b(x+.412,y+1.44,z+.145,.148,.19,.09,cream,-1,undefined,0,.6);
    }
    b(x,y+2.13,z,1.42,.12,.24,snow);
    return 2.23;
  }
  if (!(id in passReports)) return;
  b(x,y+.49,z,1.12,.96,.91,wood,3);
  b(x,y+1,z,1.27,.11,.99,brass);
  if (id==='last17') {
    b(x,y+1.51,z,.82,.82,.38,done?oak:ice,-1,undefined,0,.785);
    b(x,y+1.51,z+.228,.62,.62,.14,pine);
    b(x,y+1.51,z+.35,.17,.18,.25,gold);
    b(x,y+1.51,z+.51,.95,.106,.1,brass,-1,undefined,0,done?-.58:.58);
    for (const s of sides) b(x+s*.48,y+.66,z+.5,.077,.71,.06,cream);
  } else {
    for (let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
      const on=done || (i===0&&j<=0);
      b(x+i*.31,y+1.11,z+j*.28,.25,.092,.217,on?mint:ink,on?-2:-1);
    }
  }
  light(x,y+1.21,z+.28,1.34,done?mint:gold);
  return id==='last17'?2.14:1.29;
}
