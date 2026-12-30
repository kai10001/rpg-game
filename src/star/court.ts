import type { Group } from 'three';
import type { Box, Light } from './landmarks';
import type { Structure } from './maps';

export const courtReports: Record<string, string> = {
  see18: '借書證上的名字洇開了，只有「有人候讀」那一欄的紅戳還很清楚。',
  first18: '抽屜裡的濕書按號立好了。最晚還的那本，書脊上還沾著麵粉。',
  middle18: '六盞蓮燈各歸其位，浮橋接上了東岸的攔墨柵。',
  last18: '散字順著冰槽滑進接字盆。盆底有一點墨，一直不肯化開。',
};

export const courtHints: Record<string, string> = {
  first18: '把六批還書分進抽屜。每行、每列和粗框各用一次 1 到 6 號。',
  middle18: '每行、每列和每區各點一盞蓮燈，連斜角也要隔開，讓橋面升起。',
  last18: '帶著冰槽裡的散字滑行，收齊星光，再回到金色的接字盆。',
};

const south = [10, 10, 9, 8, 6, 4, 2, 1], north = [9, 9, 8, 6, 3, 1];
export const courtHeight = (z: number) => z >= 4 ? 0 : z === 3 ? .6 : z > -4 ? 1.2 : z === -4 ? 1.5 : 1.8;

// A low receiving yard, two raised work decks and a higher, clean catchment.
// Both banks have permanent stairs. The movable span is only a shortcut.
export function courtGap(x: number, z: number, flags: string[]) {
  const a = Math.abs(x);
  if (Math.abs(z) > 11) return true;
  if (z >= 4) return a > south[z - 4];
  if (z <= -6) return a > north[-z - 6];
  if (z <= -4) return a !== 7;
  if (z === 3) return a < 6 || a > 8;
  if (a <= 3) return z !== 1 || !flags.includes('middle18');
  return a > (z === -3 ? 10 : 11);
}

export const courtPath = (x: number, z: number) =>
  x === 0 && (z >= 5 || z <= -7) ||
  z === 6 && Math.abs(x) <= 7 ||
  Math.abs(x) === 7 && z >= -7 && z <= 6 ||
  z === 1 && Math.abs(x) <= 7 ||
  z === -1 && x >= -10 && x <= -5 ||
  z === -2 && x >= 7 && x <= 10 ||
  z === -7 && Math.abs(x) <= 7;

const sides = [-1, 1], ink = 0x201732, plum = 0x693450, brick = 0xa34439, wood = 0x64313a, oak = 0xae6044,
  jade = 0x338989, deep = 0x245163, mint = 0x80fff1, cherry = 0xee5b76, gold = 0xffb338, brass = 0xcf8644,
  cream = 0xffe7ae, paper = 0xfff0cb, stone = 0x796d8c, slate = 0x484165;

export function courtFloor(b: Box, x: number, z: number, flags: string[]) {
  if (courtGap(x, z, flags)) return;
  const y = courtHeight(z), path = courtPath(x, z), seed = Math.sin(4 * x + 7 * z);
  if (Math.abs(x) <= 3 && z === 1) {
    for (let j = -1; j <= 1; j++) b(x+j/3,y-.113,z,.315,.22,1.29,j ? brick : oak);
    for (const s of sides) {
      b(x,y-.22,z+s*.54,1,.23,.14,wood);
      b(x,y+.24,z+s*.61,1,.09,.08,brass);
      b(x,y+.14,z+s*.61,.115,.54,.12,brick);
      b(x,y+.43,z+s*.61,.17,.13,.17,mint,-2);
    }
    return;
  }
  const stairs = z === 3 || z === -4;
  b(x,y/2-.55,z,1,y+.49,1,slate);
  if (stairs) {
    const rise = z === 3 ? .2 : .1;
    for (let j=-1; j<=1; j++) {
      const h = y-j*rise;
      b(x,h-.274,z+j/3,1,.54,.33,stone);
      b(x,h-.053,z+j/3,path ? .8 : 1,.093,.326,path ? brass : 0xb39794);
    }
    return;
  }
  if (x < -3 && z >= -3 && z <= 2 || z >= 4 && Math.abs(x) >= 3) {
    for (let j=-1; j<=1; j++) b(x+j/3,y-.157,z,.324,.31,1,path ? 0xd68550 : seed > .1 ? oak : 0x964d3d);
  } else {
    b(x,y-.16,z,.987,.316,.987,path ? 0xd69f75 : seed > .32 ? stone : 0x615d82);
    if (path && (z+x)%3 === 0) {
      b(x,y+.006,z,.28,.02,.28,plum);
      b(x,y+.017,z,.15,.018,.15,cream);
    } else if (!path && seed > .52) b(x+.13,y+.006,z+.09,.53,.018,.21,0x8581ac);
  }
  for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    if (!courtGap(x+dx,z+dz,flags)) continue;
    const u=x+dx*.46,v=z+dz*.46;
    b(u,y-.16,v,dx ? .16 : 1,.38,dz ? .16 : 1,0xb69283);
    b(u,y-.34,v,dx ? .19 : 1,.073,dz ? .19 : 1,brass);
    if (y && (x+z)%2 === 0) {
      b(u,y/2-.19,v,.21,y+.55,.21,wood);
      b(u,y+.11,v,.23,.1,.23,brass);
    }
  }
}

// Ripples and diluted ink on the same plane as the floating paper lanterns.
export const inkRain = `varying vec3 p;
uniform float time;
void main() {
  vec2 q = p.xz * .74;
  float age = fract(time*.76 + fract(sin(dot(floor(q),vec2(17.3,62.1)))*917.3));
  float d = length(fract(q)-.5);
  float ring = (1.-smoothstep(.006,.026,abs(d-age*.48))) * (1.-age);
  float wash = sin(p.z*3.6+time*.57+sin(p.x*2.3+p.z+time*.27))*.5+.5;
  float shine = pow(wash,13.) * pow(.5+.5*cos(p.x*3.2+p.z*11.+time),4.);
  float court = 1.-smoothstep(7.,21.,length(p.xz));
  vec3 col = vec3(.065,.052,.134) + court*(vec3(.046,.041,.112)*wash +
             ring*vec3(.17,.28,.36) + vec3(.34,.24,.36)*shine);
  gl_FragColor = vec4(col,1.);
}`;

function book(b: Box,x: number,y: number,z: number,c: number) {
  b(x,y+.081,z,.56,.14,.4,c);
  b(x,y+.079,z+.039,.49,.077,.373,cream);
  b(x-.13,y+.161,z,.094,.026,.24,paper);
}

function handprint(b: Box,x: number,y: number,z: number,cat: boolean) {
  b(x,y,z,.19,.145,.038,oak);
  for (let j=0; j<(cat ? 4 : 5); j++) {
    const dx=(j-(cat ? 1.5 : 2))*.057;
    b(x+dx,y+.154-dx*dx*5,z,.038,cat ? .047 : .092,.04,oak);
  }
}

function lotus(b: Box, x: number,y: number,z: number,r: number,c: number) {
  b(x,y,z,r*1.61,.09,r*.88,deep);
  b(x,y+.01,z,r*1.06,.09,r*1.34,jade);
  for (let i=0; i<8; i++) {
    const a=Math.PI*i*.25, dx=Math.cos(a), dz=Math.sin(a);
    b(x+dx*r*.48,y+r*.28,z+dz*r*.48,r*.38,r*.61,r*.37,c,-1,undefined,.91*dz,-.91*dx);
    b(x+dx*r*.23,y+r*.37,z+dz*r*.23,r*.23,r*.5,r*.24,cream,-1,undefined,.5*dz,-.5*dx);
  }
  b(x,y+r*.59,z,.23*r,.29*r,.23*r,gold,-2);
}

function lamp(b: Box, light: Light, x: number,y: number,z: number) {
  b(x,y,z,.34,.61,.34,0xffb049,-2);
  for(const d of sides) {
    b(x,y+d*.31,z,.39,.089,.39,brick);
    b(x,y+d*.17,z,.356,.032,.356,oak);
  }
  b(x,y-.5,z,.067,.32,.067,cherry);
  light(x,y,z,1.72,0xff9427);
}

export function courtDetails(b: Box, light: Light, flags: string[], prop: () => Group) {
  b(0,-.39,0,82,.24,78,0xffffff,-3);
  const bridge = flags.includes('middle18'), caught = flags.includes('tell18');
  // A moon gate to Type Alley. Its archivolts frame the basin from the receiving yard.
  for (let j=0;j<12;j++) {
    b(0,1.57+j*.14,-11.9-j*.64,3.25,.34,.66,j%2 ? stone : slate);
    for (const s of sides) {
      b(s*1.65,1.77+j*.14,-11.9-j*.64,.22,.33,.68,wood);
      if (j%3===1) {
        b(s*1.65,2.19+j*.14,-11.9-j*.64,.13,1.11,.12,brick);
        lamp(b,light,s*1.65,2.94+j*.14,-11.9-j*.64);
      }
    }
  }
  for (let i=-12;i<=12;i++) {
    const a = i * Math.PI/17;
    for(const [r,c] of [[2.4,plum],[2.17,brass],[2.01,cream]]) {
      b(r*Math.sin(a),3.26+r*Math.cos(a),-11.39,.49,r===2.4?.43:.16,r===2.4?.53:.62,c,-1,undefined,0,-a);
    }
  }
  for (const s of sides) {
    // Banks of reeds absorb the last purple wash before it reaches the alley.
    for (let i=0;i<14;i++) {
      const x=s*(9.3+i*.34), z=-8.41+Math.sin(i*37)*1.06, h=1.67+1.23*Math.cos(i*16);
      b(x,-.17,z,.85,.24,.82,deep);
      for (const d of sides) {
        b(x+.13*d,h*.42,z,.12,h+.43,.16,jade,-1,undefined,0,-.14*d);
        b(x+.23*d,h*.86,z,.12,.59,.24,d===1 ? 0xa9cb87 : 0x52897e,-1,undefined,0,-.51*d);
      }
    }
    b(s*8.52,1.47,-11.56,12.68,4.78,.67,0x514266);
    for (let j=0;j<5;j++) {
      const x=s*(3.31+2.48*j);
      b(x,2.66,-11.18,2.14,1.96,.16,wood);
      for(let k=-2;k<=2;k++) {
        b(x+k*.38,2.71,-11.07,.31,1.62,.095,j%2 ? 0xaf7255 : 0x85616a);
        for(const dy of [-.53,.24,.63]) b(x+k*.38,2.71+dy,-11.01,.315,.059,.05,wood);
      }
      b(x-1.18,1.9,-11.18,.24,4,.61,brick);
      if(j%2===0) lamp(b,light,x,3.09,-10.69);
    }
    for(let j=0;j<4;j++) {
      b(s*8.52,3.86+j*.19,-11.44,12.88,.22,1.87-j*.41,j===0 ? brass : deep);
    }
    for(let j=0;j<41;j++) b(s*(2.22+.315*j),4.12,-10.9,.113,.144,1.09,jade,-1,undefined,.64);
    b(s*2.05,1.34,-11.35,1.02,2.86,1.08,slate);
    lamp(b,light,s*1.59,4.32,-10.87);
    // Sluice markings and the book runners' two fixed flights of steps.
    for (const z of [-5,-4,3]) for (const d of sides) {
      const x=s*7+d*(z===3 ? 1.44 : .56), y=courtHeight(z);
      b(x,y+.14,z,.12,.93,.13,brick);
      b(x,y+.62,z,.18,.17,.18,cream,-2);
      b(x,y+.45,z,.092,.089,1.095,brass,-1,undefined,z===3 ? .53 : .29);
    }
    for (const z of [-3,0,2]) {
      const x=s*3.67;
      b(x,.67,z,.14,2.02,.14,wood);
      b(x,1.66,z,.3,.1,.3,brass);
    }
    for(const [x,z,r] of [[2,-4,.63],[4,-4.53,.37],[3.04,2.92,.52],[8.79,-4.5,.59],[10.6,6.4,.61],[6.32,9.6,.33],[2.37,10,.34]]) {
      lotus(b,x*s,-.239,z,r,s===-1 ? 0xfb94b2 : cherry);
    }
    for (let j=0;j<3;j++) {
      const x=s*(1+j), y=bridge ? .86 : -.21;
      lotus(b,x,y,1.84,.47,bridge ? mint : 0xcf688b);
      if(bridge) light(x,1.26,1.82,1.37,0x37dccf);
    }
  }
  // The cistern's oversized folded leaves catch the ink falling from wet spines.
  lotus(b,0,-.206,-2.55,2.46,0xdb6a9d);
  const bloom=prop();
  for(const d of sides) for(let i=0;i<4;i++) {
    const a=d*(.78-.117*i);
    b(d*(.68-.08*i),1.56+.095*i,-2.55,.23,1.94,1.43-.08*i,i===0 ? plum : paper,-1,bloom,0,-a);
    if(i===3) for(let j=0;j<4;j++)
      b(d*(.15+j*.11),1.39+j*.23,-1.93,.058,.19,.036,wood,-1,bloom,0,-a);
  }
  b(0,1.12,-2.54,.14,.74,1.47,brass,-1,bloom);
  light(0,1.56,-2.39,3.89,0xffbe57);
  // Scattered strokes collect above the lip after the ice channel is cleared.
  if (flags.includes('last18') && !caught) {
    for(let i=0;i<8;i++) b(Math.sin(i*7)*.41,2+i*.13,-2.32,.063,.18,.061,cream,-2,bloom,0,i);
  }
  // The lead sorts slide into the basin once the channel is cleared.
  for(let j=0;j<7;j++) {
    const x=-3+j*.34;
    b(x,1.815,-8,.332,.045,.35,deep);
    for (const s of sides) b(x,1.844,-8+s*.215,.341,.086,.081,brass);
    if(!flags.includes('last18') && j%2===0) b(x,1.898,-8,.16,.135,.14,ink);
    if(flags.includes('last18')) b(x,1.85,-8,.248,.032,.036,mint,-2);
  }
  // The basin exists even before the story marker, and remains after the word is returned.
  b(0,2.16,-8,1.24,.66,.91,slate);
  b(0,2.53,-8,1.57,.19,1.11,brass);
  b(0,2.64,-8,1.37,.071,.94,ink);
  for(const d of sides) {
    b(.72*d,2.72,-8,.11,.22,1.11,cream);
    b(0,2.72,-8+.49*d,1.52,.22,.115,cream);
    if(caught) b(.34*d,4.13,-8.32,.14,1.31,.87,paper,-1,undefined,0,-d*.47);
  }
  if (caught) {
    light(0,2.78,-7.65,1.19,gold);
    for(const d of sides) {
      b(d*.44,4.11,-8.32,.067,1.32,.91,plum,-1,undefined,0,-d*.47);
      b(d*.28,4.03,-8.32,.037,.84,.9,brass,-1,undefined,0,-d*.47);
    }
  } else if (flags.includes('last18')) light(0,2.82,-8,2.51,mint);
}

// These furnishings share their footprints with the map solids.
export function courtFurniture(b: Box, light: Light, [x, z, , , kind]: Structure, flags: string[], g: Group) {
  const y=courtHeight(z);
  const put=(u:number,h:number,v:number,w:number,t:number,d:number,c:number,roll=0,tilt=0) =>
    b(x+u,y+h,z+v,w,t,d,c,-1,g,tilt,roll);
  if(kind==='plant') {
    put(0,.29,0,2.94,.58,.89,slate);
    put(0,.56,0,3,.08,.94,brass);
    for(let j=-4;j<=4;j++) {
      const u=j*.31,h=1.47+Math.sin(j*8)*.71;
      put(u,.56+h*.5,0,.084,h,.083,jade);
      for(const d of sides) put(u+.13*d,h+.51+d*.15,0,.14,.61,.28,d>0 ? 0x61b398 : deep,-d*.83);
    }
    return;
  }
  if (kind==='controls') {
    // Silt travels between the brass bars into a tray. A torn net hangs off one end.
    put(0,.32,0,2.97,.65,.89,deep);
    put(0,.67,0,2.93,.15,.94,ink);
    for(let j=-6;j<=6;j++) put(j*.213,.77,0,.066,.063,1,brass);
    for(const d of sides) {
      put(d*1.33,.68,0,.18,1.32,.21,wood);
      put(d*1.33,1.38,0,.22,.12,.28,brass);
    }
    for(let i=0;i<5;i++) {
      put(i*.14-.16,1.05+i*.055,0,.04,.49,.06,cream);
      put(.13,.97+i*.093,0,.68,.028,.06,cream,.35);
    }
    return;
  }
  if (kind==='drying' || kind==='shelf') {
    const stack=kind==='shelf';
    for(const d of sides) put(1.29*d,1.11,0,.14,2.21,.24,brick);
    put(0,2.09,0,3.05,.14,1.03,brass);
    for(let i=-6;i<=6;i++) put(i*.232,2.26+.15*(i/6)**4,0,.218,.22,1.04,deep,0,.18);
    if(stack) {
      for(let j=0;j<4;j++) {
        put(0,.23+j*.47,0,2.6,.1,.67,oak);
        for(let i=-6;i<=6;i++) {
          const h=.32+.042*Math.sin(i*j+1);
          put(i*.178,.28+j*.47+h*.5,0,.16,h,.42,[jade,brick,plum,brass][(i+6+j)%4]);
          put(i*.178,.39+j*.47,.225,.154,.046,.058,cream);
        }
      }
    } else {
      put(0,1.81,0,2.72,.044,.062,ink);
      for(let i=-2;i<=2;i++) {
        const u=i*.45,h=.97+.21*Math.sin(i+x), c=x===-10 ? cherry : jade;
        put(u,1.81-h/2,0,.391,h,.041,flags.includes('first18') ? cream : 0xb0b0b8);
        put(u,1.8,0,.085,.23,.112,c);
        for(let j=0;j<3;j++) put(u+.1-j*.102,1.42,.031,.032,.27+.081*j,.02,slate);
      }
    }
    return;
  }
  if(kind==='shelter') {
    put(0,.25,0,2.8,.42,.77,wood);
    for(let i=-2;i<=2;i++) {
      const u=i*.48, h=1.15+Math.sin(i*7)*.25;
      put(u,h,0,.07,h*1.6,.07,brass);
      put(u,.85,0,.27,1.06,.35,[cherry,jade,plum,cream,brick][i+2],-.09);
      put(u,.89,0,.299,.091,.39,ink);
      put(u+.07,h*1.8,0,.22,.068,.078,oak);
    }
    return;
  }
  const bench=kind==='bench';
  const top = bench ? .51 : .88;
  put(0,top-.076,0,2.96,.15,.91,oak);
  for(const d of sides) put(1.2*d,top*.5,0,.18,top,.73,wood);
  if(bench) {
    put(0,.91,-.39,2.88,.32,.106,brick);
    if(flags.includes('printReturned')) {
      book(b,x+.28,y+top,z,jade);
      put(.63,.69,.2,.48,.52,.058,paper);
      handprint(b,x+.63,y+.64,z+.24,false);
    }
    for(let j=0;j<2;j++) put(-.98+j*.39,.64,0,.21,.24,.21,j ? jade : cream);
  } else if(kind==='drawers') {
    for(let j=0;j<3;j++) for(let i=-2;i<=2;i++) {
      const v=flags.includes('first18') ? .02 : .13*Math.cos(i+j);
      put(i*.54,j*.271+.16,v,.51,.247,.75,wood);
      put(i*.54,j*.271+.16,v+.4,.19,.066,.083,brass);
    }
    for(let j=0;j<4;j++) book(b,x-.76,y+top+j*.152,z,j%2 ? jade : plum);
    lamp(b,light,x+.84,y+1.39,z);
  } else if(kind==='press') {
    put(0,1.03,0,2.1,.24,.69,ink);
    for(let j=0;j<6;j++) put(j*.34-.85,1.19,0,.16,.14,.71,brass);
    for(const d of sides) put(d*1.21,1.29,0,.14,1.11,.24,brick);
    put(0,1.74,0,2.72,.14,.28,oak);
    for(let i=-3;i<=3;i++) put(i*.35,1.48,0,.19,.48,.079,stone);
  } else {
    for(const d of sides) put(d*1.32,1.23,-.32,.14,2.45,.17,brick);
    put(0,2.39,-.12,3.24,.18,1.27,deep);
    for(let i=-6;i<=6;i++) put(i*.26,2.47+i*i*.005,-.11,.24,.122,1.34,jade,0,.14);
    for(let i=0;i<3;i++) book(b,x+.52,y+top+i*.156,z,i%2 ? brick : deep);
    put(-.52,.912,0,.78,.05,.54,paper);
    put(-.38,.96,0,.21,.048,.21,brick);
    lamp(b,light,x+1.2,y+1.89,z+.34);
  }
}

export function courtProp(b: Box, light: Light, id: string, x: number,z: number,flags: string[]) {
  const y=courtHeight(z), done=flags.includes(id);
  if (id==='tell18') return 1.13;
  if (id==='jadeLeaf' || id==='plumLeaf') {
    const green=id==='jadeLeaf';
    for(const d of sides) b(x+d*.48,y+.71,z,.091,1.39,.12,wood);
    b(x,y+1.38,z,1.15,.082,.084,brass);
    if(!green || !flags.includes('printSaved')) {
      b(x,y+.92,z,.79,.94,.058,paper);
      handprint(b,x+.134,y+.83,z+.052,!green);
      for(let j=0;j<2;j++) b(x-.23+j*.073,y+.93,z+.05,.039,.53-j*.15,.034,slate);
    }
    b(x,y+1.4,z,.22,.31,.148,green ? mint : cherry,-2);
    return 1.57;
  }
  if (id==='floodRule') {
    b(x,y+1.13,z,.42,2.35,.23,wood);
    for(let i=0;i<10;i++) b(x-.06,y+.22+i*.193,z+.13,i%3 ? .13 : .31,.046,.076,i===2 ? cherry : cream);
    b(x,y+2.34,z,.53,.12,.34,brass);
    return 2.43;
  }
  if(!(id in courtReports)) return;
  b(x,y+.413,z,.93,.82,.79,wood);
  b(x,y+.84,z,1.16,.11,.98,brass);
  if (id==='see18') {
    b(x,y+.93,z,1.03,.09,.85,deep);
    b(x,y+1.36,z,.72,.88,.104,paper,-1,undefined,-.38);
    for(let i=0;i<3;i++) b(x-.214+i*.14,y+1.45,z+.022,.046,.45-i*.087,.072,ink,-1,undefined,-.38);
    b(x+.18,y+1.25,z+.113,.215,.219,.056,brick,-1,undefined,-.38);
    b(x+.16,y+1.21,z+.162,.051,.085,.045,cream,-2);
    for(const s of sides) b(x+.26*s,y+1.04,z+.23,.061,.15,.059,mint,-2);
  } else if (id==='last18') {
    for(let j=-2;j<=2;j++) {
      b(x+j*.203,y+.96,z,.179,.14,.83,0x92d5e1);
      b(x+j*.203,y+1.08,z+(done ? -.34 : .28*Math.sin(j*2)),.15,.15,.14,j%2 ? ink : gold);
    }
  } else if (id==='first18') {
    for(let j=0;j<2;j++) for(let i=-1;i<=1;i++) {
      const u=x+i*.325, h=y+1.07+j*.31, v=z+(done ? 0 : .099*Math.sin(i+j));
      b(u,h,v,.3,.289,.68,done ? jade : brick);
      b(u,h,v+.35,.138,.077,.067,done ? mint : cream);
    }
    b(x,y+1.55,z,1.13,.071,.73,wood);
    book(b,x,y+1.59,z,done ? jade : cream);
  } else {
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      b(x+.44*Math.cos(a),y+.97,z+.37*Math.sin(a),.13,.13,.13,done ? mint : gold,-2);
    }
    lotus(b,x,y+.99,z,.66,done ? mint : cherry);
  }
  light(x,y+1.26,z+.35,done ? .91 : 1.43,done ? mint : gold);
  return id==='see18' || id==='first18' ? 1.84 : id==='last18' ? 1.19 : 1.52;
}
