import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import type { Structure } from './maps';
import { cases } from './inquiry';

const inquiry = cases[19];
export const alleyReports: Record<string, string> = {
  see19: '那枚「母」字還在找它的左鄰。腳邊的碎紙，聞起來有一點酸。',
  traceA19: inquiry.clues[0][1],
  traceB19: inquiry.clues[1][1],
  traceC19: inquiry.clues[2][1],
  deduce19: inquiry.explain,
  first19: '燈一盞盞亮了，飛蛾從濕紙上散開。被啃穿的小洞，拼起來像一個「獸」字。',
  middle19: '水推動齒輪，兩根送版軌咬住了北臺。現在能沿東橋直達試印臺。',
  last19: '花邊印齊了，紙背卻有一道斷線。跟著紅線往西，能聽見一陣咬牙聲。',
};
export const alleyHints: Record<string,string> = {
  first19: '點亮整排誘蛾燈，把燐蛾引離上了麵糊的紙。按下時，四鄰也會翻轉。',
  middle19: '從左上接通每一段水管，讓水輪帶動送版橋。',
  last19: '依行列數字印出連續的花紋，兩段之間至少留一格白。',
};

const lower = [11,11,11,11,11,10,9,6,3,1];
const upper = [8,10,10,10,9,8,5,3,1];
export const alleyHeight = (z: number) => z >= 2 ? 0 : z === 1 ? .6 : z === 0 ? 1.2 : 1.8;
export function alleyGap(x: number,z: number,flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z)>11) return true;
  if (z>=2) return a > lower[z-2];
  if (z<=-3) return a > upper[-z-3] || (z>=-5 && a<3);
  // People climb the old west stair. A geared ramp carries heavy formes up the east side.
  return x!==-7 && !(x===6 && flags.includes('middle19'));
}
export const alleyPath = (x:number,z:number) =>
  (x===0 && (z>=7 || z<=-6)) ||
  (z===7 && x>=-7 && x<=3) || (z===6 && x>=-10 && x<=-4) ||
  (x===-7 && z>=-3 && z<=7) || (z===-3 && x>=-7 && x<=-5) ||
  (z===4 && x>=-7 && x<=10) || (x===-1 && z>=3 && z<=7) ||
  (x===6 && z>=-6 && z<=4) || (x===10 && z===3) ||
  (x===-5 && z>=-6 && z<=-3) || (z===-6 && x>=-9 && x<=6);

const sides=[-1,1], iron=0x35495f, lead=0x8298a3, brass=0xd68d49, gilt=0xffc665,
  teal=0x28676c, cyan=0x6effe6, ink=0x241b34, wine=0x70283b, red=0xd94337,
  wood=0x683037, oak=0xa95432, dough=0xe2a86b, cream=0xffedbe, plaster=0x92809a;

export function alleyFloor(b:Box,x:number,z:number,flags:string[]) {
  if (alleyGap(x,z,flags)) return;
  const y=alleyHeight(z), path=alleyPath(x,z), seed=Math.cos(x*7.3-z*2.4);
  if(z<2 && z>-3) {
    const lift=x>0, incline=z>=0;
    for(let j=-1;j<=1;j++) {
      const h=y-(incline?j*.2:0);
      b(x,h-.16,z+j/3,1.29,.31,.321,lift ? oak : plaster);
      if(lift) for(const d of sides) b(x+.37*d,h+.03,z+j/3,.078,.074,.33,brass);
    }
    for(const d of sides) {
      const u=x+.617*d;
      b(u,y+.03,z,.109,1.28,.126,lift ? teal : wood);
      b(u,y+.69,z,.156,.146,.16,lift ? cyan : gilt,-2);
      b(u,y+.48,z,.093,.101,incline ? 1.19 : 1,brass,-1,undefined,incline ? .54 : 0);
    }
    return;
  }
  b(x,y/2-.77,z,1,y+1.21,1,iron);
  if(z>=2 && x<5) {
    b(x,y-.081,z,.986,.16,.976,path ? 0xd59260 : seed>.3 ? 0x995144 : 0x884543);
    if(path && seed<-.15) b(x,y+.01,z,.68,.025,.064,0xae623c);
  } else {
    for(let j=-1;j<=1;j++) b(x,y-.09,z+j/3,1,.177,.321,path ? 0xc99666 : seed>0 ? 0x62556d : 0x79657b);
    if (x===6 && z>=-6 && z<=4) for(const d of sides)
      b(x+.37*d,y+.014,z,.083,.048,1,brass);
  }
  for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]) {
    if(!alleyGap(x+dx,z+dz,flags)) continue;
    const u=x+.45*dx,v=z+.45*dz;
    b(u,y-.11,v,dx?.16:1,.268,dz?.16:1,brass);
    b(u,y-.42,v,dx?.18:1,.18,dz?.18:1,teal);
    if((x+z)%2===0) {
      b(u,y/2-.58,v,.17,y+1.47,.19,wood);
      b(u,y+.17,v,.21,.093,.228,lead);
    }
  }
}

// Print and metal type share the same artwork. Only the metal face is mirrored.
export type Letter = (g:Group, text:string, x:number,y:number,z:number,size:number, reverse?:boolean, color?:string) => void;
export type AlleyMotion = { wheel:Group; pinion:Group; runner:Group; feet:Group[] };

function pendant(b:Box,light:Light,x:number,y:number,z:number) {
  b(x,y,z,.38,.67,.35,0xffad52,-2);
  for(const d of sides) {
    b(x,y+d*.35,z,.46,.092,.42,wine);
    b(x+d*.17,y,z+.18,.045,.68,.045,oak);
  }
  b(x,y-.54,z,.073,.29,.063,red);
  light(x,y,z,1.84,0xff973e);
}

function gear(b:Box,g:Group,x:number,y:number,z:number,n:number,r:number) {
  g.position.set(x,y,z);
  for(let j=0;j<n;j++) {
    const a=j*2*Math.PI/n, u=Math.sin(a)*r,v=Math.cos(a)*r;
    b(u,v,0,r*6.49/n,.315,.47,teal,-1,g,0,-a);
    b(u,v,.251,r*6.37/n,.15,.075,brass,-1,g,0,-a);
    b(u*1.146,v*1.146,0,r*2.86/n,.21,.37,brass,-1,g,0,-a);
    if(j%2===0) b(u,v,.306,.076,.077,.067,gilt,-1,g);
  }
  for(let j=0;j<4;j++) b(0,0,0,.127,r*1.96,.22,iron,-1,g,0,j*Math.PI/4);
  b(0,0,.163,.59,.59,.45,brass,-1,g,0,.785);
  b(0,0,.421,.32,.32,.14,teal,-1,g);
}

export function alleyDetails(b:Box,light:Light,flags:string[],motion:AlleyMotion,root:Group,letter:Letter) {
  b(0,-1.52,0,82,.21,78,0xffffff,-3);
  const active=flags.includes('middle19');
  // A pair of meshed wheels turns the side rails. The stairs stay clear of the machinery.
  gear(b,motion.wheel,-.64,.852,-1.26,16,1.65);
  gear(b,motion.pinion,2.08,.852,-1.26,8,.825);
  for(const d of sides) {
    const u=d<0 ? -3.64 : 3.95;
    b(u,.14,-1.78,.46,3.12,.58,wood);
    b(u,1.68,-1.78,.65,.28,.75,brass);
    b(u,1.145,-1.43,.31,.31,.31,active?cyan:ink,active?-2:-1);
  }
  b(.29,.84,-1.86,7.44,.35,.34,iron);
  for(let i=0;i<3;i++) b(4.94,.62+i*.225,-1.63,1.88,.119,.14,i===1&&active ? cyan : brass);
  for(let j=0;j<2;j++) {
    const x=5.47+j*1.06;
    b(x,-.66,.1,.14,1.59,3.75,teal);
    for(const z of [-1.68,1.79]) b(x,.02,z,.21,.54,.28,brass);
  }
  // The backs of the type cases form the two walls of the alley. Their dividers follow the radicals.
  for(const d of sides) {
    for(let i=0;i<5;i++) {
      const x=d*(2.58+i*2.69), z=-11.91-i*.29, h=4.83+(i%3)*1.02;
      b(x,h/2-1,z,2.72,h+1.91,1.11,wood);
      for(let j=0;j<6;j++) {
        const y=h-j*.55-.85;
        for(let k=-2;k<=2;k++) {
          const u=x+.485*k;
          b(u,y,z+.58,.458,.512,.19,(j+k)%3 ? oak : wine);
          b(u,y,z+.69,.21,.106,.046,brass);
        }
      }
      b(x,h-.36,z+.23,2.72,.16,1.65,brass);
      b(x,h-.16,z+.14,2.94,.27,1.91,teal);
      b(x,h-.95,z+.83,.81,.82,.157,ink);
      letter(root,(d<0?'火米艸人手':'水金木口食')[i],x,h-.95,z+.93,.72);
      if (i%2===0) pendant(b,light,x-d*1.15,h-1.27,z+1.09);
    }
    // Pressroom entry and the two chains of the hoist.
    b(d*1.29,3.12,-11.41,.31,3.91,.38,wood);
    b(d*1.29,4.3,-11.41,.41,.23,.42,brass);
    pendant(b,light,d*1.04,3.64,-11.2);
    for(let j=0;j<10;j++) {
      const x=d*(12.37+Math.sin(j*16)*.36), z=j*1.74-9.4, h=1.58+.86*Math.sin(j*4.2);
      b(x,h/2-1.21,z,1.63,h+1.48,1.67,iron);
      b(x,h-.49,z,1.69,.12,1.73,brass);
      b(x,h-.17,z,1.48,.54,1.47,teal);
      b(x,h+.13,z,.91,.084,.9,lead);
    }
  }
  b(0,4.71,-11.42,3.92,.39,.48,brass);
  b(0,4.92,-11.42,4.23,.14,.65,iron);
  b(0,4.47,-11.16,2.11,.78,.13,wine);
  letter(root,'麥粉印刷間',0,4.48,-11.065,.391);
  for(let j=0;j<7;j++) b(0,1.62+j*.22,-11.85-j*.57,2.35,.31,.59,j%2 ? lead : iron);
  // A letter waiting to be shelved uses the drawer pull as a foothold.
  for(const [u,v,c] of [[-3.11,6.53,'字'],[.94,6.55,'行'],[-3.78,2.57,'火'],[8.78,-4.44,'心']] as const) {
    const h=alleyHeight(Math.round(v)) + .15;
    for(const d of sides) b(u+.097*d,h-.064,v,.056,.172,.067,brass);
    block(b,letter,root,c,u,h+.131,v,.315);
  }
  // Paper scraps and paste lead to the moths. The red twine continues to the west binding rack.
  for(let i=0;i<11;i++) {
    const u=7.23+.29*i,v=5.84+.49*Math.sin(i*6.95);
    b(u,.029,v,.16,.055,.19,dough);
    if(i%3===0) b(u-.21,.024,v-.25,.35,.034,.24,cream);
  }
  for(let i=-5;i<=6;i++) {
    const z=-6.17;
    if(i!==-3) b(i,1.829,z,.99,.048,.048,red);
    if(i===-2 || i===-4) for(const d of sides)
      b(i+(i===-2?-.52:.52),1.846,z+d*.065,.31,.04,.047,d<0?cream:red);
  }
  if(flags.includes('sortLoan') && !flags.includes('sortFound')) {
    for(let j=0;j<22;j++) {
      const u=-10+Math.min(19,j)*.65, v=6.43+Math.min(j,3)*.26+Math.max(j-19,0)*.21;
      b(u,.035,v+(j%2?.11:-.11),.21,.04,.097,ink);
    }
  }
  if(flags.includes('tell19')) {
    b(0,1.98,-8,.79,.36,.57,wood);
    b(0,2.61,-8,1.51,.99,.095,cream);
    letter(root,'酵母',0,2.64,-7.94,.61,false,'#532437');
    b(.59,2.27,-7.922,.16,.16,.044,red);
    light(0,2.94,-8.12,1.19,gilt);
  }
}


export function alleyFurniture(b:Box,light:Light,[x,z,w,,kind]:Structure,flags:string[],g:Group,letter:Letter) {
  const y=alleyHeight(z);
  const put=(a:number,h:number,v:number,sx:number,sy:number,sz:number,c:number,roll=0) =>
    b(x+a,y+h,z+v,sx,sy,sz,c,-1,g,0,roll);
  if(kind==='drawers' || kind==='shelf') {
    const tall=kind==='shelf', rows=tall?3:4;
    put(0,.18,0,w,.36,.81,wood);
    for(let j=0;j<rows;j++) {
      put(0,.33+j*.382,0,w+.08,.052,.91,wood);
      for(let k=0;k<w*2;k++) {
        const u=(k-w+.5)*.479, v=(j+k)%5===0 ? .166 : 0;
        put(u,.518+j*.382,v,.448,.33,.77,j%2?oak:wine);
        put(u,.53+j*.382,v+.411,.21,.12,.04,cream);
        put(u,.529+j*.382,v+.457,.11,.068,.054,brass);
      }
    }
    put(0,.355+rows*.382,0,w+.18,.135,1,teal);
    if(!tall) {
      for(let i=-2;i<=2;i++) {
        put(i*.52,2.18,0,.47,.51,.47,iron);
        letter(g,(x<0?'麥食米酉火':'言心目足鳥')[i+2],x+i*.52,y+2.2,z+.243,.41);
      }
    }
    return;
  }
  if(kind==='loom' || kind==='drying') {
    const twine=kind==='loom';
    for(const d of sides) {
      put(d*(w/2-.12),1.13,0,.18,2.33,.28,wood);
      put(d*(w/2-.12),2.31,0,.25,.19,.31,brass);
    }
    put(0,2.09,0,w,.14,.18,oak);
    if(twine) {
      for(let j=-2;j<=2;j++) {
        const snapped=j===0 && !flags.includes('stand19');
        put(j*.83,.39,0,.65,.78,.65,wine);
        for(const h of [.1,.73]) put(j*.83,h,0,.82,.13,.77,brass);
        for(let k=-1;k<=1;k++) {
          const len=snapped ? .48 : 1.38;
          put(j*.83+k*.14,2.083-len/2,0,.052,len,.069,k ? red : cream,snapped?k*.33:0);
        }
      }
    } else for(let j=-2;j<=2;j++) {
      const h=j%2?1.24:1.05;
      put(j*.52,2-h*.5,0,.451,h,.053,cream);
      put(j*.52,2.04,0,.086,.263,.154,wood);
      for(let i=-1;i<=1;i++) put(j*.52+i*.113,1.56,.034,.039,.43+i*.13,.018,iron);
      for(let i=0;i<3;i++) put(j*.52+.095*i-.16,2-h+.083*i,.027,.087,.095,.042,ink);
    }
    return;
  }
  if(kind==='controls') {
    put(0,.99,0,2.86,1.92,.58,iron);
    for(let i=-2;i<=2;i++) {
      const u=i*.533;
      const on=flags.includes('first19') || i===0;
      put(u,1.29,0,.49,1.16,.71,brass);
      b(x+u,y+1.29,z+.395,.37,.93,.14,on?gilt:ink,on?-2:-1,g);
      if(on) light(x+u,y+1.28,z+.46,1.62,0xff9d42);
      for(const h of [.99,1.54]) put(u,h,.49,.45,.038,.052,wine);
    }
    put(0,2.01,0,3.14,.18,.97,teal);
    return;
  }
  if(kind==='press') {
    put(0,.54,0,2.79,1.08,.91,wood);
    for(const d of sides) {
      put(d*1.22,1.79,0,.18,1.8,.23,teal);
      put(d*1.21,2.69,0,.29,.19,.34,brass);
    }
    put(0,2.44,0,2.78,.23,.32,teal);
    put(0,2.34,0,.19,1.53,.2,brass);
    put(0,3.01,0,1.25,.119,.15,oak,.31);
    put(0,1.56,0,2.09,.245,.83,iron);
    put(0,1.11,.05,1.72,.06,.99,cream);
    if(flags.includes('last19')) {
      put(0,.89,.527,1.72,.48,.039,cream);
      for(let j=-4;j<=4;j++) put(j*.174,.87,.565,.114,.114,.046,wine,.785);
    }
    return;
  }
  if(kind==='cart') {
    for(const d of sides) {
      put(d*.855,.37,0,.57,.57,.81,iron,.785);
      put(d*.855,.37,.44,.18,.18,.14,brass);
    }
    put(0,.59,0,2.84,.17,.92,wood);
    for(let j=0;j<3;j++) {
      const h=.35+(j%2)*.29;
      put(j*.87-.87,.67+h/2,0,.77,h,.77,cream);
      put(j*.87-.87,.67+h/2,0,.105,h+.04,.81,red);
    }
    return;
  }
  put(0,.411,0,2.78,.82,.82,wood);
  put(0,.863,0,3.04,.16,.93,oak);
  if(kind==='counter') {
    for(const d of sides) put(d*1.3,1.58,-.25,.124,2.47,.12,wood);
    for(let j=-4;j<=4;j++) {
      put(j*.343,2.56,0,.345,.114,1.32,j%2 ? wine : red);
      put(j*.343,2.381,.62,.331,.34,.077,j%2 ? wine : red);
    }
    for(let j=-1;j<=1;j++) {
      put(.69*j,1.05,0,.54,.17,.47,teal);
      put(.69*j,1.17,0,.41,.14,.33,cream);
    }
    pendant(b,light,x+.99,y+1.89,z+.32);
  } else {
    for(let i=0;i<3;i++) {
      put(-.89,1.046+i*.206,0,.86,.191,.66,cream);
      put(-.89,1.113+i*.206,0,.899,.049,.68,red);
    }
    for(let j=0;j<4;j++) put(.71,1.03+j*.21,0,.93,.184,.89,brass);
    put(.71,1.85,0,1.08,.12,.95,dough);
    put(.71,1.96,0,.21,.11,.17,oak);
  }
}

function block(b:Box,letter:Letter,g:Group,c:string,x:number,y:number,z:number,size:number) {
  b(x,y,z,size,size,.42,lead,-1,g);
  b(x,y,z+.216,size*.91,size*.91,.057,iron,-1,g);
  letter(g,c,x,y,z+.255,size*.91,true);
}

export function alleyProp(b:Box,light:Light,id:string,x:number,z:number,flags:string[],motion:AlleyMotion,root:Group,letter:Letter) {
  const y=alleyHeight(z), done=flags.includes(id);
  if(id==='see19') {
    if(flags.includes('tell19')) {
      for(const d of sides) b(x+.19*d,y+.03,z,.13,.067,.21,ink);
      return .25;
    }
    motion.runner.position.set(x,y,z);
    motion.runner.userData.home=x;
    block(b,letter,motion.runner,'母',0,.72,0,.79);
    for(const [k,foot] of motion.feet.entries()) {
      foot.position.set(k ? .216 : -.216,.36,0);
      motion.runner.add(foot);
      b(0,-.149,0,.089,.31,.12,brass,-1,foot);
      b(.025,-.28,.068,.21,.127,.279,ink,-1,foot);
    }
    light(x,y+.83,z,1.84,0xff953e);
    return 1.21;
  }
  if(id==='tell19') {
    b(x,y+.21,z,1.46,.38,.78,wood);
    b(x,y+.44,z,1.53,.13,.87,cream);
    block(b,letter,root,'母',x-.31,y+.859,z,.58);
    block(b,letter,root,'酵',x+.31,y+.859,z,.58);
    light(x,y+1.11,z,1.69,cyan);
    return 1.27;
  }
  if(id==='oldForm') {
    for(const d of sides) b(x+.414*d,y+.84,z,.083,1.77,.12,oak);
    b(x,y+1.35,z,1.17,.97,.11,cream);
    b(x,y+1.83,z,1.32,.081,.14,red);
    letter(root,'粥棚',x,y+1.43,z+.07,.45,false,'#612236');
    for(const d of sides) b(x,y+1.12+d*.063,z+.069,.76,.044,.028,wood);
    return 1.91;
  }
  if(id==='warmSort') {
    b(x,y+.36,z,1.13,.71,.76,oak);
    b(x,y+.748,z,1.23,.11,.85,brass);
    b(x,y+.43,z+.403,1.02,.426,.071,cream);
    letter(root,flags.includes('sortFound')?'帶回家':'帶回　',x,y+.46,z+.45,.32,false,'#812f2a');
    if(flags.includes('sortLoan') && !flags.includes('sortFound')) {
      block(b,letter,root,'家',x,y+1.205,z,.532);
      for(const d of sides) b(x+.139*d,y+.922,z,.089,.224,.11,iron);
      light(x,y+1.26,z,1.39,gilt);
    }
    return 1.52;
  }
  if(!(id in alleyReports)) return;
  b(x,y+.431,z,1.17,.84,.78,wood);
  b(x,y+.873,z,1.33,.099,.93,brass);
  if(!done) light(x,y+1.79,z-.09,1.42,gilt);
  if (id==='traceC19') {
    b(x,y+1.54,z,1.38,1.44,.099,wine);
    b(x,y+1.54,z+.067,1.24,1.31,.071,cream);
    for(const [i,dish] of ['煎麥餅','烤麵包','包心菜'].entries()) letter(root,dish,x,y+1.99-i*.43,z+.114,.365,false,'#602735');
    return 2.28;
  }
  if (id==='traceA19' || id==='traceB19' || id==='deduce19') {
    if(id==='deduce19' && done) {
      b(x,y+1.39,z,1.98,1.04,.134,cream);
      letter(root,'烤麵包',x,y+1.44,z+.082,.53,false,'#532037');
      letter(root,'燙',x+.758,y+1.076,z+.084,.24,false,'#ac2f20');
      return 1.98;
    }
    for(const d of sides) {
      b(x,y+1.31+.365*d,z,1.96,.106,.48,lead);
      b(x+.924*d,y+1.32,z,.096,.82,.49,lead);
    }
    for(let j=-1;j<=1;j++) {
      const u=x+j*.59;
      if(id==='traceB19') {
        if(j) block(b,letter,root,j<0?'包':'烤',u,y+1.31,z,.553);
        else {
          b(u-.117,y+1.31,z,.289,.542,.42,iron);
          letter(root,'麥',u-.118,y+1.313,z+.224,.285,true);
        }
      } else if (id==='traceA19') block(b,letter,root,['一','二','三'][j+1],u,y+1.31,z,.551);
      else b(u,y+1.31,z,.524,.524,.39,flags.includes(['traceA19','traceB19','traceC19'][j+1])?teal:ink);
    }
    if(id==='traceA19') {
      b(x,y+.52,z+.42,1.16,.46,.04,cream);
      letter(root,'三二一',x,y+.55,z+.46,.331,false,'#431d31');
    }
    return 1.77;
  }
  if (id==='middle19') {
    b(x,y+1.261,z,.799,.81,.36,teal,-1,undefined,0,.785);
    for(let j=0;j<3;j++) b(x,y+1.293,z+.24,.89,.078,.1,brass,-1,undefined,0,j*Math.PI/3);
    b(x,y+1.294,z+.32,.236,.231,.14,done ? cyan : gilt,-2);
  } else {
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const on=done || i===-j;
      b(x+i*.33,y+1.46+j*.315,z,.314,.304,.24,iron);
      b(x+i*.33,y+1.46+j*.315,z+.145,.205,.194,.074,on ? id==='first19' ? gilt : cyan : ink,on?-2:-1);
    }
  }
  return 1.96;
}

export function moveAlley(m:AlleyMotion,time:number,flags:string[],still:boolean) {
  const angle=flags.includes('middle19') && !still ? time*.4 : 0;
  m.wheel.rotation.z=angle;
  m.pinion.rotation.z=-angle*2+Math.PI/8;
  if (m.runner.userData.home === undefined) return;
  const beat=still || flags.includes('see19') ? 0 : time*4.8;
  m.runner.position.x=m.runner.userData.home+.34*Math.sin(beat*.58);
  m.runner.position.y=Math.abs(Math.sin(beat))*.093;
  m.runner.rotation.z=.1*Math.sin(beat);
  for(const [k,foot] of m.feet.entries()) foot.rotation.z=(k ? -1 : 1)*.55*Math.sin(beat);
}

// An upside-down 門 reserves the spot while 家 is out on loan.
export function loanTray(b:Box, light:Light, letter:Letter, root:Group, x:number, z:number, returned:boolean) {
  b(x,.403,z,1.69,.81,.91,wood);
  b(x,.83,z,1.78,.096,.94,brass);
  for(const d of sides) {
    b(x+.79*d,1.21,z,.09,.73,.61,oak);
    b(x,1.21+d*.33,z,1.59,.09,.61,oak);
  }
  for(let j=-1;j<=1;j++) {
    const u=x+j*.499;
    if(j===0 && !returned) {
      b(x,1.21,z,.467,.466,.44,teal,-1,root,0,Math.PI);
      letter(root,'門',x,1.21,z+.23,-.45,true);
    } else block(b,letter,root,['安','家',returned?'門':'室'][j+1],u,1.21,z,.457);
  }
  if(!returned) {
    b(x,.576,z+.51,.5,.366,.059,cream,-1,undefined,0,.104);
    letter(root,'飯',x,.604,z+.558,.26,false,'#7b3632');
  }
  light(x,1.57,z-.12,1.47,returned ? cyan : gilt);
}
