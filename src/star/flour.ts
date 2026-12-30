import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import type { Site, Structure } from './maps';
import type { Letter } from './alley';

export const flourReports: Record<string, string> = {
  see20: '「放涼」和「趁熱」疊在同一行。兩個字往上鼓，兩個字往紙裡陷。',
  first20: '融水沿銅管流進滾筒。最後一粒冰撞了三下，西爐底下也傳來三聲敲擊。',
  middle20: '版紋咬合，送紙橋橫過墨渠。沿著黃銅輪直走，對岸的校對席亮著燈。',
  last20: '六班校對都簽了名。簿子最底下浮出一個沾著麵粉的小指印，指向北邊的封版臺。',
};
export const flourHints: Record<string, string> = {
  first20: '把冷卻槽的浮冰滑到牆邊才會停。沿途收齊星光，最後停在金色家門。',
  middle20: '按行列數字補齊送紙橋的版紋。數字代表連續亮格，每段至少隔一格。',
  last20: '核對六班的簽到號碼。每行、列和粗框都要填齊 1 到 6，不能重複。',
};

const delivery = [11,11,11,11,11,9,7,5,2,1];
const works = [8,10,11,11,11,11,11,10,8,6,3,1];
export const flourHeight = (z:number) => z >= 2 ? 0 : z === 1 ? .6 : 1.2;
export function flourGap(x:number,z:number,flags:string[]) {
  if (Math.abs(z)>11) return true;
  const a = Math.abs(x);
  if (z>=2) return a>delivery[z-2];
  if (z===1) return a!==5 && a!==6;
  // The two shop stairs and the old north gallery stay usable with the conveyor retracted.
  return a>works[-z] || (z>=-7 && a<3 && !(z===-2 && flags.includes('middle20')));
}
export const flourPath = (x:number,z:number) =>
  (x===0 && (z>=5 || z<=-8)) || (z===6 && x>=-8 && x<=8) ||
  (Math.abs(x)===6 && z>=-2 && z<=6) ||
  (z===-2 && x>=-7 && x<=10) || (x===10 && z===-3) ||
  (x===-7 && z>=-6 && z<=5) || (z===-5 && x>=-10 && x<=-7) ||
  (x===8 && z>=4 && z<=6) || (z===-3 && x===5) ||
  (Math.abs(x)===3 && z>=-8 && z<=-3) || (z===-8 && x>=-3 && x<=3);

const iron=0x352438, black=0x21192c, slate=0x4a4a65, copper=0xc66232, brass=0xf19e43,
  gold=0xffda75, oak=0x8f4833, bark=0x5f2e31, crust=0xda8239, crumb=0xffc777, paper=0xffefd0,
  red=0xde3744, brick=0x963936, jade=0x317574, blue=0x234658, mint=0x81ffeb;
const sides = [-1,1];

export function flourFloor(b:Box,x:number,z:number,flags:string[]) {
  if (flourGap(x,z,flags)) return;
  const y=flourHeight(z), path=flourPath(x,z), seed=Math.sin(192*x-637*z);
  if(z===1) {
    for(let j=-1;j<=1;j++) {
      b(x,y-j*.2-.26,z+j/3,.993,.51,.336,oak);
      b(x,y-j*.2-.03,z+j/3+.123,1,.08,.087,brass);
    }
    return;
  }
  if(z===-2 && Math.abs(x)<3) {
    b(x,y-.31,z,1,.28,1.36,iron);
    for(let j=-1;j<=1;j++) b(x+j/3,y-.103,z,.313,.219,1.22,j ? copper : brass);
    for(const d of sides) {
      b(x,y+.012,z+.61*d,1,.14,.1,jade);
      b(x,y+.209,z+.61*d,.103,.52,.103,brass);
      b(x,y+.49,z+.61*d,1,.066,.08,mint,-2);
    }
    return;
  }
  b(x,y/2-.76,z,1,y+1.22,1,iron);
  if(z>=2) {
    for(let j=-1;j<=1;j++) b(x,y-.084,z+j/3,.997,.163,.318,path ? 0xe9ac6c : seed>0 ? 0xa86348 : 0xb6724b);
    if(z>=6 && z<=8 && x<=-2 && seed>.22) {
      for(let i=0;i<5;i++) b(x-.33+i*.141,.007,z+Math.sin(i*31+x)*.211,.056+seed*.042,.02,.076,paper);
    }
  } else {
    const hot=x<0 && z>-8;
    b(x,y-.09,z,.974,.18,.971,path ? hot ? 0xf39c53 : 0xdcb887 : hot ? seed<0 ? brick : 0xa54d40 : seed<0 ? 0x3c6876 : 0x596978);
    if(z===-2 && Math.abs(x)<=5) for(const d of sides) b(x,y+.012,z+d*.37,1,.037,.06,brass);
    if(!path && (x+z)%3===0) b(x,y+.012,z,.206,.03,.206,hot ? copper : jade);
  }
  for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]) {
    if(!flourGap(x+dx,z+dz,flags)) continue;
    const u=x+.461*dx,v=z+.461*dz;
    b(u,y-.28,v,dx?.14:1,.56,dz?.14:1,bark);
    b(u,y-.024,v,dx?.146:1,.093,dz?.146:1,brass);
    if((x+z)%2===0) {
      b(u,y/2-.59,v,.151,y+1.56,.15,oak);
      b(u,y+.204,v,.19,.094,.19,brass);
    }
  }
}

export type PressMotion = { drum:Group; loaf:Group; puffs:Group[] };

export function runPress(m:PressMotion,now:number,still:boolean,flags:string[]) {
  const cool=flags.includes('first20'), sealed=flags.includes('tell20');
  const t=still ? 1.5 : now*(cool ? 1.35 : 2.3);
  const rise=sealed ? 0 : .5+.5*Math.sin(t);
  m.loaf.scale.y=sealed ? .001 : .36+rise*(cool ? .34 : .84);
  m.drum.rotation.x=still ? .14 : t*.61;
  m.drum.position.y=1.42+.09*rise;
  m.puffs.forEach((cloud,i) => {
    const age=(i/3+(still ? .13 : now*.58))%1;
    cloud.position.set(m.loaf.position.x+(i-1)*.36+Math.sin(age*6+i)*.11,m.loaf.position.y+.312+age*1.13,m.loaf.position.z);
    cloud.scale.setScalar(sealed ? 0 : (cool ? .6 : 1)*Math.sin(age*Math.PI));
  });
}

function lamp(b:Box,l:Light,x:number,y:number,z:number) {
  b(x,y,z,.336,.57,.36,gold,-2);
  for(const d of sides) {
    b(x,y+d*.31,z,.45,.08,.43,copper);
    b(x+.16*d,y,z+.186,.044,.55,.043,bark);
  }
  l(x,y,z,1.86,0xff9234);
}

function loaf(b:Box,g:Group,x:number,y:number,z:number,k:number) {
  b(x,y+.15*k,z,1.24*k,.3*k,.71*k,crust,-1,g);
  b(x,y+.32*k,z,1.07*k,.22*k,.66*k,0xea9244,-1,g);
  b(x,y+.465*k,z,.88*k,.098*k,.52*k,crumb,-1,g);
  for(let j=-1;j<=1;j++) b(x+j*.28*k,y+.414*k,z+.276*k,.097*k,.19*k,.116*k,paper,-1,g,0,-.35);
}

function smile(b:Box,g:Group,x:number,y:number,z:number,k:number,cry=false) {
  const c=cry ? brick : red;
  for(const d of sides) {
    b(x+d*k*.21,y+.12*k,z,.094*k,.178*k,.036,c,-1,g);
    b(x+d*k*.18,y-(cry?.28:.15+.058*d)*k,z,.11*k,.12*k,.036,c,-1,g);
    if(cry) b(x+d*k*.31,y-.024*k,z,.065*k,.129*k,.036,jade,-1,g);
  }
  b(x,y-(cry?.188:.238)*k,z,.31*k,.08*k,.036,c,-1,g);
}

export function flourDetails(b:Box,l:Light,flags:string[],motion:PressMotion,root:Group,letter:Letter,sites:Site[]) {
  b(0,-1.53,0,82,.21,78,0xffffff,-3);
  // Cooling pipes run under the stairs and a pair of guide chains carries the bridge.
  for(const d of sides) {
    for(const z of [-2.45,-1.55]) {
      b(0,.12,z,5.4,.106,.102,brass);
      b(d*2.46,.33,z,.22,1.85,.24,jade);
    }
    for(const x of [5,6]) {
      const u=d*(x===5 ? 4.52 : 6.48);
      b(u,1.06,1,.078,.091,2.31,brass,-1,undefined,.53);
      for(const j of sides) b(u,1.06-j*.53-.31,j+1,.088,.68,.091,jade);
    }
    for(const z of [-6,-3,0,8]) {
      const u=d*(z===8 ? 2.76 : 2.58);
      b(u,flourHeight(z)+.47,z,.174,.96,.18,bark);
      lamp(b,l,u,flourHeight(z)+1.21,z);
    }
    // Paper mills receding along the ink canal.
    for(let j=0;j<4;j++) {
      const x=d*(6.4+j*4.5), z=-15.6+(j%2)*1.8, h=3+j%3;
      b(x,h/2-1.5,z,4.26,h,4.5,blue);
      for(let i=0;i<3;i++) b(x,h-1.38+i*.44,z,4.87-i*1.29,.45,4.96-i*.3,slate);
      for(let i=-1;i<=1;i++) {
        b(x+i,h-2.49,z+2.26,.68,.76,.07,i===j-1 ? jade : 0xffab57,-2);
        b(x+i,h-2.49,z+2.34,.06,.8,.07,iron);
      }
      b(x+d*1.18,h-.39,z-.61,.72,3,.77,brick);
      b(x+d*1.18,h+1.11,z-.61,.97,.24,.96,copper);
    }
  }
  // Scorched crumbs mark the crow's feeding ground. A dark spill leads to the six folios.
  for(let j=0;j<19;j++) {
    const x=-8.78+j*.185,z=-5.85+Math.sin(j*.41)*.39+j*.129;
    b(x,1.213,z,.179,.031,.125,j%3 ? iron : crust);
    if(j%3===0) b(x-.18,1.219,z+.136,.073,.031,.086,gold);
    const r=6.947-j*.153;
    b(r,1.209,-6.96+1.94*Math.abs(Math.sin(j*.133)),.241,.023,.114+j%4*.067,black);
  }
  for(const d of sides) {
    const u=2.53*d;
    for(const z of [-5.11,-.65]) {
      b(u,1.62,z,.086,.074,z< -1?4.97:1.68,brass);
      b(u,1.39,z,.086,.041,z< -1?4.97:1.68,copper);
    }
    // A scarlet sewing thread continues over the gallery toward the next workshop.
    b(d*1.473,1.229,-9.33,.063,.056,3.74,red);
    b(d*1.473,1.56,-10.36,.398,.72,.397,brick);
    for(const j of sides) b(d*1.473,1.56+.339*j,-10.36,.51,.116,.512,brass);
  }
  const ready=flags.includes('middle20');
  if(!ready) for(const d of sides) {
    for(let i=0;i<4;i++) b(d*(2.49-i*.14),.66+i*.023,-2,.134,.37,1.18,brass);
    b(d*2.58,1.42,-2,.084,.26,1.16,red);
  }
  // The rotating copper cylinder lifts when the printed dough rises.
  motion.drum.position.set(0,1.42,3.92);
  for(let i=0;i<16;i++) {
    const a=i*Math.PI/8;
    b(0,.51*Math.cos(a),.51*Math.sin(a),3.15,.128,.217,i%4 ? copper : brass,-1,motion.drum,a);
    for(const d of sides) b(1.54*d,.51*Math.cos(a),.51*Math.sin(a),.154,.21,.23,iron,-1,motion.drum,a);
  }
  const sheet=sites.find(p=>p.id==='see20') ?? {x:0,z:5};
  motion.loaf.position.set(sheet.x,flourHeight(sheet.z)+.578,sheet.z);
  loaf(b,motion.loaf,0,0,0,1.14);
  for(const c of motion.puffs) {
    b(0,0,0,.096,.15,.1,paper,-1,c);
    b(.05,.105,0,.073,.09,.077,crumb,-1,c);
  }
  if(flags.includes('proofHome')) {
    b(3.67,.27,7.06,.75,.49,.099,bark);
    b(3.67,.48,7.12,.68,.88,.074,paper);
    smile(b,root,3.67,.49,7.17,.79);
  }
  // The envelope is opened during Frey's recollection. The chosen edition stays on display.
  const edition=sites.find(p=>p.id==='tell20');
  proof(b,l,root,letter,flags,edition?.x ?? 0,edition?.z ?? -9);
}

function proof(b:Box,l:Light,g:Group,letter:Letter,flags:string[],x:number,z:number) {
  const y=flourHeight(z), corrections=flags.includes('vow3-0'), blank=flags.includes('vow3-1');
  b(x,y+.37,z,2.14,.74,.96,bark);
  b(x,y+.74,z,2.28,.13,1.12,brass);
  b(x,y+1.43,z,1.96,1.36,.11,paper);
  if(corrections) {
    for(let i=0;i<7;i++) b(x-.11+i%3*.103,y+1.96-i*.164,z+.068,1.53-.38*(i%3),.074,.03,i%2?red:iron,-1,g,0,.037*(i%4-1));
    letter(g,'涼',x+.67,y+1.29,z+.1,.44,false,'#bf3336');
  } else if(blank) {
    b(x+.83,y+1.39,z+.13,.11,1.24,.093,brass,-1,g,0,-.21);
    b(x+.96,y+1.99,z+.13,.131,.15,.11,red);
  } else if(flags.includes('tell20')) {
    b(x-.47,y+1.38,z+.076,.47,.414,.025,brick);
    b(x-.47,y+1.14,z+.076,.26,.17,.025,brick);
    for(let i=0;i<4;i++) b(x-.645+i*.116,y+1.70,z+.076,.075,.37-.067*Math.abs(i-1),.025,brick);
    b(x-.183,y+1.476,z+.076,.124,.298,.025,brick,-1,g,0,-.57);
    for(let i=0;i<7;i++) smile(b,g,x+.188+(i%3)*.277,y+1.82-Math.floor(i/3)*.373,z+.084,.313,true);
  } else {
    b(x,y+1.39,z+.09,.16,1.39,.054,red);
    b(x,y+1.39,z+.09,2,.138,.054,red);
    b(x,y+1.39,z+.17,.42,.42,.099,brick,-1,g,0,.785);
    letter(g,'七',x,y+1.39,z+.233,.37);
  }
  if (!flags.includes('tell20')) l(x,y+1.61,z+.21,1.63,gold);
}

export function flourFurniture(b:Box,l:Light,lot:Structure,flags:string[],g:Group,letter:Letter) {
  const [x,z,w,,type]=lot, y=flourHeight(z);
  const put=(u:number,h:number,v:number,a:number,c:number,d:number,color:number,mat=-1,tilt=0,roll=0) =>
    b(x+u,y+h,z+v,a,c,d,color,mat,g,tilt,roll);
  const sign=(text:string,h:number,v:number,k:number) => {
    put(0,h,v,text.length*k+.37,k+.19,.11,brick);
    letter(g,text,x,y+h,z+v+.064,k);
  };
  const bench=(h:number) => {
    for(const d of sides) put(d*(w*.5-.26),h*.5,0,.213,h,.67,bark);
    put(0,h,0,w-.04,.14,.9,oak);
    put(0,h-.104,.395,w-.139,.084,.07,brass);
  };
  if(type==='press') {
    put(0,.32,0,4.66,.64,2.44,iron);
    put(0,.67,.19,4.87,.14,2.37,brass);
    put(0,1.22,-.27,3.81,1.16,1.06,jade);
    put(0,.64,1.42,1.52,.079,.52,paper,-1,-.32);
    put(0,1.75,-.24,3.89,.22,1.37,blue);
    for(const d of sides) {
      put(d*1.94,1.48,.48,.46,2.91,1.32,jade);
      for(const h of [.78,2.26,2.82]) put(d*1.94,h,.48,.56,.15,1.43,brass);
      put(d*1.94,1.47,1.22,.62,.62,.21,copper,-1,0,.785);
      put(d*1.94,1.47,1.37,.26,.26,.16,gold);
      put(d*1.21,2.11,.43,.15,1.16,.23,iron);
      put(d*1.21,2.43,.43,.32,.33,.36,copper);
      lamp(b,l,x+2.23*d,y+2.61,z+1.21);
    }
    put(0,2.8,.42,4.99,.25,1.71,blue);
    put(0,3.02,.42,4.49,.19,1.47,brass);
    sign('麥粉印刷',2.8,1.349,.516);
    loaf(b,g,x,y+3.11,z+.41,1.54);
    for(const d of sides) for(let i=0;i<5;i++) {
      put(d*(1.21+.136*i),3.24+.11*i,.41,.217,.36,.25,crumb,-1,0,-d*.56);
      put(d*(1.11+.116*i),3.23+.133*i,.38,.089,.33,.116,brass,-1,0,d*.37);
    }
  } else if(type==='hearth') {
    put(0,1.31,0,4.91,2.62,.91,brick);
    for(let i=-2;i<=2;i++) put(i*.91,2.59,0,.88,.32,1.04,oak);
    for(const d of sides) {
      const u=d*1.22;
      put(u,2.97,0,.76,1.21,.71,brick);
      put(u,3.62,0,.95,.24,.96,iron);
      put(u,.81,.497,1.95,1.45,.094,bark);
      put(u,.78,.56,1.61,1.17,.092,black);
      put(u,1.46,.51,1.16,.45,.15,black);
      for(let j=-3;j<=3;j++) {
        put(u+.29*j,1.97-j*j*.056,.546,.29,.35,.23,copper,-1,0,-j*.31);
        const h=.36+.59*Math.abs(Math.sin(j*1.84+d));
        put(u+.18*j,.24+h*.5,.63,.21,h,.097,0xff4d15,-2);
        put(u+.18*j,.24+h*.29,.69,.15,h*.58,.089,gold,-2);
      }
      put(u,.26,.77,1.79,.11,.36,slate);
      l(x+u,y+.89,z+.81,3.62,0xff5225);
    }
    sign('餘火',2.58,.58,.37);
  } else if(type==='sacks') {
    for(let i=-1;i<=1;i++) {
      const h=i===0 ? .99 : .75;
      put(i,h*.51,0,.83,h,.76,crumb);
      put(i,h+.08,0,.49,.18,.58,paper);
      put(i,h+.19,0,.36,.09,.47,red);
      put(i,h+.3,0,.56,.14,.55,crumb);
      letter(g,'粉',x+i,y+.44,z+.394,.48,false,'#9e422f');
    }
  } else if(type==='cart') {
    bench(.47);
    for(const d of sides) {
      put(d*.99,.34,.367,.57,.57,.27,iron,-1,0,.785);
      put(d*.99,.34,.53,.26,.26,.17,brass);
    }
    for(let i=-1;i<=1;i++) {
      put(i*.715,.89,0,.613,.73,.624,paper);
      put(i*.715,.9,0,.068,.77,.648,red);
    }
  } else if(type==='controls') {
    bench(.53);
    put(0,.74,0,2.74,.34,.87,blue);
    put(0,.91,0,2.52,.12,.71,jade);
    for(let i=-1;i<=1;i++) {
      put(i*.86,1.32,-.34,.15,1.47,.18,copper);
      put(i*.86,1.79,-.2,.25,.14,.48,brass);
      if(flags.includes('first20')) put(i*.86,1.326,0,.062,.77,.07,mint,-2);
      else put(i*.86,1.06,.047,.51,.27,.43,0xb9ecf7,-1,0,.24);
    }
    put(0,2.12,-.34,2.94,.17,.21,copper);
  } else if(type==='timber') {
    for(let j=0;j<3;j++) for(let i=-3+j;i<=3-j;i++) {
      put(.38*i,.18+.32*j,0,.35,.314,.841,bark);
      put(.38*i,.18+.32*j,.428,.291,.263,.047,crumb);
      put(.38*i,.18+.32*j,.457,.11,.122,.035,oak);
    }
  } else if(type==='drying') {
    for(const d of sides) put(d*1.44,.91,0,.129,1.87,.14,oak);
    put(0,1.72,0,3.11,.081,.074,brass);
    for(const d of sides) for(let i=0;i<2;i++) {
      const u=d*(.47+.61*i);
      put(u,1.29,0,.55,.82,.061,paper);
      put(u,1.72,.066,.096,.182,.11,jade);
      for(let j=0;j<4;j++) put(u-.151+.09*j,1.32,.036,.041,.34+.087*(j%3),.02,iron);
    }
  } else if(type==='shelf') {
    put(0,1.12,0,2.82,2.24,.81,bark);
    for(let i=0;i<3;i++) {
      put(0,.14+i*.68,0,3,.082,1,oak);
      for(const d of sides) {
        const u=d*.68;
        put(u,.49+i*.68,.28,1.03,.52,.46,paper);
        put(u,.49+i*.68,.29,.094,.56,.52,brick);
        letter(g,'一二三四五六'[2*i+(d>0?1:0)],x+u+.26,y+.5+i*.68,z+.531,.35,false,'#65333a');
      }
    }
    sign('舊版',2.28,.47,.42);
  } else if(type==='tea' || type==='desk') {
    bench(.68);
    if(type==='tea') {
      loaf(b,g,x+.47,y+.76,z,1.06);
      put(-.76,1,0,.424,.49,.43,jade);
      put(-.76,1.27,0,.341,.097,.371,brass);
      put(-.99,1.09,0,.27,.16,.141,jade,-1,0,-.48);
      for(const d of sides) put(-.25,.867,.219*d,.18,.247,.193,paper);
    } else {
      for(let i=0;i<5;i++) put(-.73,.8+.083*i,0,.921,.051,.72,paper);
      put(.47,.86,0,.35,.19,.37,black);
      put(.57,1.21,0,.074,.68,.07,red,-1,0,-.28);
      lamp(b,l,x+1.068,y+1.16,z);
    }
  }
}

export function flourProp(b:Box,l:Light,id:string,x:number,y:number,z:number,flags:string[],g:Group,letter:Letter) {
  const done=flags.includes(id);
  const put=(u:number,h:number,v:number,a:number,c:number,d:number,color:number,mat=-1,roll=0) =>
    b(x+u,y+h,z+v,a,c,d,color,mat,g,0,roll);
  if(id==='see20') {
    put(0,.21,-.23,1.74,.41,1.47,bark);
    put(0,.454,-.23,1.83,.14,1.56,oak);
    put(0,.541,-.29,1.52,.061,1.64,paper);
    put(0,.33,.54,1.52,.47,.063,paper);
    if(flags.includes('vow3-1')) put(.52,.6,-.11,.059,.07,.95,brass);
    else {
      letter(g,'放涼',x-.36,y+.343,z+.581,.28,false,'#83313a');
      letter(g,'趁熱',x+.36,y+.343,z+.581,.28,false,'#83313a');
      if(flags.includes('vow3-0')) put(.36,.352,.596,.683,.04,.02,red,-1,.24);
    }
    l(x,y+.84,z,1.83,gold);
    return 1.25;
  }
  if(id==='tell20') return 2.16;
  if(id==='proofClip') {
    put(0,.61,0,.093,1.25,.131,bark);
    put(0,1.24,0,.66,.11,.19,brass);
    if(flags.includes('proofHome')) {
      for(const d of sides) {
        const k=d<0 ? 1 : .72;
        put(.179*d,1-.083*k,0,.26*k,.57*k,.15,jade);
        put(.34*d,.914,0,.13*k,.23*k,.12,jade,-1,d*.42);
        put(.179*d,1.15,0,.27*k,.077,.18,paper);
      }
    }
    put(0,1.29,.14,.36,.51,.19,red);
    put(0,1.29,.243,.28,.34,.02,paper);
    smile(b,g,x,y+1.29,z+.257,.41);
    l(x,y+1.35,z,1.36,0xff7638);
    return 1.57;
  }
  if(id==='inspect-room-reach20-10--5') {
    put(0,.39,0,1.41,.78,.69,bark);
    put(0,.81,0,1.53,.117,.86,brass);
    put(0,1.23,-.115,1.43,1.04,.132,oak);
    put(0,1.23,0,1.27,.915,.073,paper);
    put(0,1.653,.058,.34,.123,.079,brass);
    put(0,.54,.361,1.27,.334,.04,oak);
    put(0,.54,.411,.237,.081,.06,brass);
    if(flags.includes('proofHome')) {
      for(const [u,v,r] of [[-.239,1.341,.75],[.249,1.166,.51]]) {
        smile(b,g,x+u,y+v,z+.069,r);
        put(u,v+.233*r,.073,.59*r,.076*r,.036,bark,-1,.09);
        put(u-.32*r,v+.053*r,.073,.084*r,.421*r,.036,bark);
        put(u+.33*r,v+.091*r,.073,.092*r,.353*r,.036,bark);
        put(u,v-.327*r,.073,.52*r,.087*r,.035,jade);
      }
    } else {
      if(!flags.includes('proofBag')) smile(b,g,x+.27,y+1.19,z+.063,.71);
      for(let j=0;j<4;j++) put(-.263,1.48-j*.139,.053,.52,.052,.037,j===1 ? red : iron);
    }
    put(.54,1.16,.1,.071,.786,.054,red,-1,-.29);
    return 1.74;
  }
  if(id==='ovenTally') {
    put(0,.62,0,1.13,1.26,.53,brick);
    put(0,1.25,0,1.31,.141,.71,oak);
    letter(g,'配給',x,y+.89,z+.278,.416);
    for(let i=0;i<6;i++) put(-.381+i*.15,.411,.278,.039,.31,.04,crumb,-1,-.18);
    return 1.39;
  }
  if(id==='first20' || id==='middle20' || id==='last20') {
    put(0,.42,0,1.06,.84,.79,blue);
    put(0,.84,0,1.14,.131,.89,brass);
    const color=done ? mint : gold;
    if(id==='first20') {
      put(0,1.16,0,.81,.64,.68,jade);
      for(let i=-1;i<=1;i++) put(i*.21,done?1.28:1.53,.01,.19,done?.16:.42,.43,0xcff8ff,-2,i*.28);
      put(0,1.16,.362,.21,.21,.086,color,-2,.785);
    } else if(id==='middle20') {
      for(let j=0;j<8;j++) {
        const a=j*Math.PI/4;
        put(.44*Math.cos(a),1.31+.44*Math.sin(a),0,.153,.382,.234,copper,-1,a);
        put(0,1.31,0,.058,.89,.096,brass,-1,a);
      }
      put(0,1.31,.119,.27,.27,.19,color,-2);
    } else {
      put(0,1.29,0,1.18,.798,.16,paper);
      put(0,1.29,.09,.075,.84,.057,brick);
      for(const d of sides) for(let i=0;i<3;i++) put(.29*d,1.49-i*.19,.101,.35,.07,.04,done ? jade : iron);
    }
    l(x,y+1.48,z,1.84,color);
    return 1.83;
  }
}
