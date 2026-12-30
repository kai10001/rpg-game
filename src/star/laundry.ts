import type { Group } from 'three';
import type { Box, Light } from './landmarks';

export const laundryReports: Record<string, string> = {
  see15: '掌印底下還有一圈更小的指尖。西邊的燈一晃，布上的影子便撲了一下。',
  first15: '烘燈都熱了。凍住的布角落下一滴水，底下的銅盆輕輕響了一聲。',
  middle15: '最後一塊冰滑出軌道。西邊的運衣橋可以推車過去了。',
  last15: '夜班的衣夾都掛回原位了。每年第一場雪，簿上總有兩個人來領同一條床單。',
};

const south = [10,10,10,10,9,8,5,2,1], north = [10,11,11,11,10,10,9,7,5,2,1];
const sides = [-1,1], snow = 0xe2f4ff, ice = 0x8de1ee, slate = 0x647495, rock = 0x455172,
  oak = 0xa86038, wood = 0x613338, dark = 0x332940, cream = 0xffedc4, brass = 0xda873a,
  honey = 0xffc75d, red = 0xc7404b, teal = 0x158478, blue = 0x386397, plum = 0x873971;

export const laundryHeight = (z: number) => z <= 0 ? 1.2 : z === 1 ? .6 : 0;
export function laundryGap(x: number, z: number, flags: string[]) {
  if (Math.abs(z) > 11) return true;
  if (z >= 3) return Math.abs(x) > south[z-3];
  if (z >= 0) return x !== 7 && !(x === -5 && flags.includes('middle15'));
  if (Math.abs(x) > north[-z-1]) return true;
  // The channels below the two wringers drain back into the mill race.
  return z >= -3 && (x === -3 || x === 4);
}

export const laundryPath = (x: number, z: number) =>
  (x === 0 && (z >= 3 || z < 0)) ||
  (z === 7 && x >= -4 && x <= 7) ||
  (z === 5 && x >= -9 && x <= 7) ||
  (x === -5 && z >= -5 && z <= 5) ||
  (x === 7 && z >= -6 && z <= 7) ||
  (z === -5 && x >= -8 && x <= 8) ||
  ((x === -8 || x === 9) && z <= -3 && z >= -6) ||
  (z === -3 && (x <= -5 && x >= -8 || x >= 7 && x <= 9)) ||
  (z === -6 && x >= 7 && x <= 9);

// White water is confined to the race. Outside the headwalls the snow shelves end in cloud.
export function laundryFloor(b: Box, x: number, z: number, flags: string[]) {
  const race = z >= 0 && z <= 2 && Math.abs(x) <= 11;
  const drain = z < 0 && z >= -3 && (x === -3 || x === 4);
  const y = laundryHeight(z), seed = Math.sin(x*4.7+z*17.31);
  if (race || drain) {
    const h = drain ? .97 : -.22;
    b(x,h-1.6,z,1,3,1,rock);
    b(x,h-.08,z,1,.16,1,seed > .35 ? 0x4599aa : 0x3785a1);
    if (seed>-.65) b(x,h+.018,z+seed*.28,.38+seed*.15,.026,.053,ice);
    if (drain && z===-1) {
      b(x,.38,-.5,.78,1.2,.12,0x65d3e4);
      for (const s of sides) b(x+s*.25,.36,-.42,.073,1.24,.08,ice);
      b(x,-.14,-.27,.86,.15,.48,snow);
    }
  }
  if (laundryGap(x,z,flags)) return;
  if (race) {
    const cart = x === -5;
    if (cart) {
      const tilt = z===1 ? .54 : 0, length = tilt ? 2.34 : .5, v = z + (z-1)*.25;
      b(x,y-.11,v,1.25,.24,length,0xc8834b,-1,undefined,tilt);
      for (const s of sides) b(x+s*.4,y+.044,v,.098,.068,length,brass,-1,undefined,tilt);
    } else for (let i=-1; i<=1; i++) {
      const step = Math.max(0,Math.min(1.2,y-i*.2));
      b(x,step-.1,z+i/3,1.25,.2,.33,0x90a7b4);
      for (const s of sides) b(x+s*.44,step+.03,z+i/3,.094,.06,.34,snow);
    }
    for (const s of sides) {
      const u=x+s*.62;
      b(u,y+.24,z,.12,1.14,.13,wood);
      b(u,y+.8,z,.108,.1,1.18,cart ? honey : teal,-1,undefined,.54);
    }
    return;
  }
  const path = laundryPath(x,z), boards = z===3 || z===-1 || z>=4 && x>=6 && z<=6;
  b(x,y/2-2.16,z,1,y+4.2,1,rock,4);
  b(x,y-.15,z,1,.23,1,slate);
  if (boards) {
    for (let i=-1;i<=1;i++) b(x+i/3,y-.055,z,.319,.128,1,path ? 0xe4ae64 : 0x9e6646);
    for (const s of sides) b(x+s*.33,y+.024,z+s*.34,.061,.03,.061,dark);
  } else if (path) {
    b(x,y-.036,z,1,.08,1,0x927568);
    b(x,y+.008,z,.93,.044,.94,seed>.2 ? 0xc6a57e : 0xd9b58a);
    if (seed>0) for (const s of sides) b(x+s*.13,y+.037,z+s*.19,.115,.02,.2,0x83675b);
  } else {
    b(x,y-.027,z,1,.075,1,seed>.42 ? snow : z<0 ? 0xb1c9dd : 0x94b1b4);
    if (seed<-.2) b(x+.14,y+.021,z-.1,.7,.089,.78,snow);
  }
  if (Math.abs(z)===11) return;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    if(!laundryGap(x+dx,z+dz,flags)) continue;
    const u=x+dx*.48, v=z+dz*.48;
    if (z===3 && dz<0 || z===-1 && dz>0 || dx && (x+dx===4 || x+dx===-3)) {
      b(u,y-.13,v,dx?.16:1,.34,dz?.16:1,wood);
      if (dx || Math.abs(x)>2) b(u,y+.25,v,.13,.59,.14,oak);
    } else {
      b(u,y-1.5+seed*.47,v,dx?.48:1,2.1-seed*.9,dz?.48:1,slate);
      b(u,y-.24,v,dx?.53:1,.48,dz?.53:1,0x7b93a7);
      b(u,y+.027,v,dx?.57:1,.15,dz?.57:1,snow);
    }
  }
}

export function laundryDetails(b: Box, light: Light, flags: string[], wheel: Group) {
  const warm = flags.includes('first15');
  b(0,-4.17,0,70,.14,68,0xffffff,-3);
  for (const s of sides) {
    // The stream starts at the eastern wheel and tumbles over the western lip.
    b(s*11.49,-2.1,1,.13,3.8,2.94,s===1 ? slate : 0x4fa5c7);
    for (let i=0;i<11;i++) {
      const h = s<0 ? 1.2 : 0, v = s*(12+i);
      b(0,h/2-2.05,v,3,h+4,1,slate,4);
      b(0,h-.03,v,3,.08,1,snow);
      b(0,h+.019,v,1.54,.04,1,0xd1ab84);
      for (const d of sides) b(d*.16,h+.045,v+d*.26,.13,.017,.24,0x846b63);
    }
    for(let i=0;i<18;i++) {
      const z = i*1.98-17, x = s*(14.3+1.31*Math.sin(i*3.54));
      for (let j=0;j<3;j++) {
        const y = -2.26 + 1.44*j + 1.81*Math.cos(i*5.38+s);
        const u=x+s*j*.96;
        b(u,y/2-2.15,z,2.41,y+4.3,2.03,slate,4);
        b(u,y,z,2.5,.22,2.11,snow);
      }
    }
    for(const j of [-1,1]) {
      const x=s*3.37+j*.24;
      b(x,.32,1,.53,1.44,.98,slate,4);
      b(x,1.06,1,.56,.14,1.01,snow);
    }
    b(s*3.36,2.69,1,.18,3.98,.2,wood);
    b(s*3.36,4.72,1,.27,.29,.26,brass);
    for (let i=0;i<4;i++) b(s*3.36,3.96+i*.113,1,.24,.061,.26,i%2 ? cream : red);
    b(s*3.36,1.95,1,.22,.19,.27,brass);
    for(const x of [2,6,9]) {
      b(s*x,1.78,-.57,.13,1.21,.16,wood);
      b(s*x,2.43,-.57,.18,.13,.19,snow);
    }
    // Old night line above the yard, held together by several mismatched repairs.
    b(s*4.23,2.39,-8.48,.15,2.55,.16,wood);
    b(s*4.23,3.69,-8.48,.22,.12,.2,honey);
    b(s*2.12,3.51,-8.48,4.27,.068,.072,oak,-1,undefined,0,s*.07);
    const sock = s<0 ? red : teal;
    b(s*1.13,3.18,-8.48,.27,.52,.08,sock);
    b(s*1.19,2.94,-8.48,.39,.18,.08,sock);
    b(s*1.13,3.38,-8.48,.28,.09,.1,cream);
    b(s*1.13,3.46,-8.42,.081,.22,.1,brass);
  }
  for (let i=-1;i<=1;i++) b(i*.14,3.37,-8.48,.123,.139,.15,i ? cream : red);
  b(0,4.46,1,6.83,.096,.093,wood);
  for(let i=-4;i<=4;i++) b(i*.69,4.42,1.13,.096,.31,.154,i%2 ? brass : oak);
  if (!flags.includes('middle15')) {
    for(let j=0;j<3;j++) b(-5,.13+j*.17,2.34,1.17,.13,.43,oak);
    for(const s of sides) {
      b(-5+s*.29,.44,2.29,.62,.68,.49,ice,-1,undefined,0,.31*s);
      b(-5+s*.29,.8,2.29,.53,.074,.38,snow,-1,undefined,0,.31*s);
    }
  }
  // Flume, paddles and the intake above the rinse trough.
  wheel.position.set(9.45,1.03,1);
  for(const s of sides) {
    b(9.45+s*1.49,.15,1,.32,2.17,.45,wood);
    b(9.45+s*1.49,1.31,1,.41,.16,.53,brass);
    b(9.45,1.06,1+s*.48,.2,.24,1.26,wood);
  }
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6, u=Math.cos(a), h=Math.sin(a);
    b(u*1.23,h*1.23,0,.24,.47,.76,oak,-1,wheel,0,a);
    for (const s of sides) {
      b(u*1.07,h*1.07,s*.37,.14,.62,.128,wood,-1,wheel,0,a);
      b(u*.53,h*.53,s*.37,1.05,.105,.099,j%2 ? brass : oak,-1,wheel,0,a);
    }
  }
  b(0,0,0,.48,.48,.94,brass,-1,wheel);
  b(10.94,1.73,1,1.12,.18,.72,wood);
  b(10.54,1.08,1,.29,1.36,.63,ice);
  for(let i=0;i<6;i++) b(10.17+i*.21,-.08,1.13+Math.sin(i)*.41,.31,.15,.24,snow);
  for(const x of [-9,-8,-7]) {
    const on=warm || x===-8;
    b(x,2.58,3,.31,.41,.27,on ? honey : dark,on ? -2 : -1);
    b(x,2.88,3,.51,.2,.45,red);
    if(on) light(x,2.55,3.2,1.72,honey);
  }
  // The previous relay choice changes the signal used at the intake.
  if (flags.includes('vow2-1')) {
    b(1.63,.62,8,.11,1.29,.12,wood);
    b(1.63,1.38,8,.68,.84,.15,brass,-1,undefined,0,.28);
    b(1.63,1.38,8.09,.51,.69,.09,cream,-2,undefined,0,.28);
    light(1.63,1.41,8.13,1.23,honey);
  } else if (flags.includes('vow2-0')) {
    b(0,.05,8,1.01,.09,.82,wood);
    for(const x of [-.33,0,.33]) b(x,.115,8,.25,.064,.68,teal);
    for (const d of sides) b(d*.34,.17,8,.12,.07,.14,0xcdb7ff,-2);
  }
}

// The handprints and the stitched line are on opposite faces of the same sheet.
export function longSheet(b: Box, sheet: Group, thawed: boolean) {
  sheet.position.set(0,4.43,1);
  const put = (x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0) =>
    b(x,y,z,w,h,d,color,-1,sheet,0,angle);
  for(let j=-12;j<=12;j++) {
    const u=j*.24, hem=-2.64+.082*Math.cos(j*.93), f=.016*Math.cos(j*1.66);
    put(u,hem/2,f,.244,-hem,.089,j%4 ? cream : 0xffdfa7);
    for(const v of [-.17,hem+.21]) {
      put(u,v,0,.244,.104,.14,teal);
      put(u,v-.09,0,.244,.049,.147,red);
    }
    put(u,hem-.061,0,.106,.18,.077,thawed?cream:ice);
    if(!thawed && j%2) put(u,hem-.18,0,.065,.22+.11*Math.cos(j*4),.063,ice);
    put(u,-1.42,.074,.126,.023,.034,oak);
    for(const h of [-.66,-2.05]) put(u,h,-.094,.157,.04,.06,red);
  }
  for (const s of sides) {
    put(s*2.88,-1.32,0,.08,2.56,.137,teal);
    for(let j=0;j<7;j++) {
      const x=(j-3)*.76, y=s<0 ? -.91 : -1.9, ink=s<0 ? plum : teal;
      const size=s<0 ? .97 : .61+.06*j;
      put(x,y,.088,.41*size,.32*size,.036,ink);
      put(x,y-.176*size,.088,.234*size,.112*size,.039,ink);
      put(x-.235*size,y+.048,.089,.105*size,.238*size,.042,ink,.57);
      for(let i=0;i<4;i++) {
        const len=[.23,.301,.273,.186][i];
        put(x+(i-1.5)*.109*size,y+(.125+len/2)*size,.088,.081*size,len*size,.037,ink,(1.5-i)*.094);
      }
      // Each year's new outline still encloses last winter's print.
      if (s>0 && j>0) put(x,y-.064,.115,.162,.075,.03,0x74b5a6);
    }
  }
  put(-2.29,-1.32,-.11,.062,.93,.056,slate,-.45);
  put(-2.17,-1.81,-.11,.53,.051,.057,red,.34);
}

export function laundryRack(b: Box, rack: Group, x: number, z: number, flags: string[]) {
  const y=laundryHeight(z), day=z===-4, heat=z===3;
  rack.position.set(x,y+2.32,z);
  for(const s of sides) {
    b(x+s*1.42,y+1.14,z,.122,2.43,.21,wood);
    b(x+s*1.42,y+2.39,z,.21,.18,.26,brass);
  }
  b(x,y+2.32,z,3.11,.119,.14,oak);
  if (day) {
    const east=x>0, collected=east && flags.includes('quiltFound');
    for(const s of sides) b(s*.84,-.083,0,.12,.31,.23,honey,-1,rack);
    if (collected) return;
    b(0,-.86,0,2.46,1.67,.114,plum,-1,rack);
    b(0,-.86,.069,2.29,1.52,.04,cream,-1,rack);
    for(let j=-2;j<=2;j++) for(let i=-1;i<=1;i++) {
      b(j*.43,-.86+i*.435,.123,.305,.305,.045,(i+j)%2 ? teal : red,-1,rack,0,.785);
      b(j*.43,-.86+i*.435,.16,.12,.12,.038,honey,-1,rack);
    }
    b(.76,-1.46,.192,.79,.32,.056,cream,-1,rack);
    for (let i=0;i<(east?2:3);i++) {
      const u=.76+(i-(east?.5:1))*.244;
      b(u,-1.46,.24,.16,.144,.088,east ? blue : oak,-1,rack,0,east?.72:0);
      if(east) b(u,-1.59,.25,.063,.21,.075,blue,-1,rack,0,i?.31:-.31);
    }
    return;
  }
  for(let i=-1;i<=1;i++) {
    const u=i*.85, color=heat ? [blue,red,teal][i+1] : i ? 0xb4c4db : cream;
    const h=heat ? 1.19 : 1.46+.21*Math.sin(i+x);
    b(u,-h/2,0,.72,h,.094,color,-1,rack);
    b(u,-h+.17,0,.73,.117,.13,heat ? cream : blue,-1,rack);
    for(const s of sides) b(u+s*.22,-.057,0,.082,.29,.178,oak,-1,rack);
    if(!heat) for(const s of sides) b(u+s*.17,-h,0,.21,.31,.075,color,-1,rack,0,s*.17);
  }
  if (!heat && x<0 && !flags.includes('stand15')) {
    b(0,-.9,.091,.54,.41,.08,dark,-1,rack);
    for(let i=0;i<6;i++) b((i-2.5)*.102,-.61,.091,.066,.41-.043*Math.abs(i-2.5),.084,dark,-1,rack,0,(2.5-i)*.13);
  }
}

export function washTrough(b: Box, x: number, z: number) {
  const rinse=x>7;
  b(x,.28,z,2.96,.58,.94,wood,3);
  b(x,.581,z,2.72,.06,.78,rinse ? 0x37b9c8 : 0x558995);
  for (const s of sides) {
    b(x,.61,z+s*.44,2.98,.19,.11,oak);
    b(x+s*1.43,.62,z,.105,.18,.98,oak);
    b(x+s*.96,.36,z,.11,.71,1.05,slate);
  }
  for(let i=0;i<7;i++) {
    b(x-.42+.25*i,.676,z+Math.sin(i)*.21,.31,.115,.29,i%3 ? snow : rinse ? teal : plum);
    b(x-.38+.25*i,.76,z+Math.sin(i)*.21,.134,.106,.12,cream);
  }
  b(x-.92,.84,z,.61,.91,.095,brass,-1,undefined,-.53);
  for(let j=-2;j<=2;j++) b(x-.92,.84+j*.127,z+.075-j*.077,.55,.064,.075,wood,-1,undefined,-.53);
}

export function laundryProp(b: Box, light: Light, id: string, x: number, z: number, flags: string[]) {
  const y=laundryHeight(z), done=flags.includes(id);
  if(id==='see15' || id==='tell15') {
    const back=id==='tell15';
    for(const s of sides) b(x+s*.32,y+.049,z,.24,.046,.37,back?red:teal,-1,undefined,0,-s*.23);
    if(!done) light(x,y+.21,z,1.57,back ? honey : ice);
    return .49;
  }
  if(id==='middle15') {
    b(x,.046,z,.96,.106,.92,wood);
    for (const s of sides) b(x+s*.29,.126,z,.09,.09,.87,brass);
    for(let i=-1;i<=1;i++) b(x,.14,z+i*.23,.59,.09,.125,done?honey:ice,-2);
    light(x,.28,z,1.42,done?honey:ice);
    return .39;
  }
  if(id==='eastQuilt' || id==='westQuilt') {
    b(x,y+.08,z,.97,.11,.65,oak);
    for (const s of sides) b(x+s*.32,y+.16,z,.11,.072,.47,cream);
    if(flags.includes('twinKnots') && !flags.includes('quiltFound')) light(x,y+.22,z,1.36,honey);
    return .43;
  }
  if(id==='winterPost') {
    b(x,y+.96,z,.45,2.02,.44,wood);
    for(let j=0;j<11;j++) b(x-.06,y+.37+j*.13,z+.23,j%3?.176:.36,.034,.042,j===9?red:cream);
    b(x,y+1.98,z,.59,.13,.59,brass);
    b(x,y+2.08,z,.58,.101,.59,snow);
    light(x,y+.51,z+.23,1.27,honey);
    return 2.13;
  }
  if(id!=='first15' && id!=='last15' && id!=='clothTags') return;
  const hot=id==='first15', tags=id==='clothTags';
  b(x,y+.43,z,1.15,.89,.87,wood,3);
  b(x,y+.91,z,1.23,.092,.89,oak);
  if(tags) {
    b(x,y+1.13,z,.96,.38,.68,brass);
    for(let i=-1;i<=1;i++) {
      b(x+i*.29,y+1.36,z,.27,.26,.43,[teal,red,cream][i+1]);
      b(x+i*.29,y+1.36,z,.05,.27,.44,snow);
    }
    b(x,y+1.13,z+.35,.56,.26,.064,cream);
    for(const s of sides) b(x+s*.115,y+1.13,z+.4,.124,.14,.052,blue,-1,undefined,0,.65);
    if(!flags.includes('twinKnots')) light(x,y+1.41,z+.17,1.42,honey);
  } else {
    b(x,y+1.08,z,1.08,.13,.76,hot?dark:cream,-1,undefined,.28);
    for(let i=-1;i<=1;i++) for(const s of sides) {
      const on=done || i===s;
      b(x+i*.31,y+1.18-s*.044,z+s*.162,hot?.22:.123,hot?.11:.25,.23,on?(hot?honey:teal):slate,on && hot ? -2 : -1,undefined,.28);
    }
    if(!hot) for(let i=-2;i<=2;i++) b(x+i*.2,y+.74,z+.48,.107,.28,.11,done?brass:cream,-1,undefined,0,done?0:.42*i);
    light(x,y+1.2,z+.12,1.41,hot?honey:ice);
  }
  return tags?1.58:1.34;
}
