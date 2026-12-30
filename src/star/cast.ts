import { vigilArt } from './vigil';
import { drawVigil } from './vigil-art';
import { recipeSprites } from './recipe';
// Pixel clusters on the same 52 × 64 grid as the original two leads.
// The torso, feet, hair and held prop move independently. Right is mirrored for left.
const palettes = {
  sefi: ['#194142', '#276457', '#67a577', '#512b28', '#9e492a', '#eb9144', '#f0d394'],
  keel: ['#48213d', '#872d44', '#c4574c', '#30202b', '#543635', '#945234', '#f6af38'],
  ido: ['#1b2c52', '#275487', '#478abe', '#241c31', '#432a3f', '#81434a', '#ff6345'],
  frey: ['#462759', '#6a4682', '#b080be', '#72518a', '#b191c1', '#ffe4f8', '#ffe9bb'],
};
export function castFrame(id: string, frame: number, dir: number) {
  if (id!=='breadmaster' && !Object.hasOwn(palettes, id) && !recipeSprites.includes(id) && !vigilArt.includes(id) &&
      !['brine', 'mud', 'warden', 'signal', 'railkeeper', 'inkblot', 'frostback', 'wirebeast', 'icewatch', 'iceecho', 'snag', 'ramguard', 'slag', 'nightbell', 'frostmoth', 'threadbeast', 'forkcrow', 'cedarguard', 'snowecho', 'passguide', 'inkcrab', 'inkwatch', 'pastemoth', 'cordfang', 'cindercrow', 'pagekiln'].includes(id)) return;
  const c = document.createElement('canvas');
  c.width = 52;
  c.height = 64;
  const g = c.getContext('2d')!;
  const [shade, coat, edge, hair, locks, light, scarf] = palettes[id as keyof typeof palettes] ?? [];
  const hunter = id === 'sefi',
    engineer = id === 'ido',
    porter = id === 'keel',
    reader = id === 'frey';
  const dark = '#17172a',
    gold = '#ecab4f',
    cream = '#ffeda9',
    skin = engineer ? '#bf6946' : '#f5ad74',
    shine = engineer ? '#f39a55' : '#ffda99',
    lip = engineer ? '#8f4538' : '#c96c4f';
  const side = dir % 2 === 1,
    back = dir === 2,
    swing = frame === 4,
    foot = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  if (dir === 3) {
    g.translate(52, 0);
    g.scale(-1, 1);
  }
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const oval = (x: number, y: number, w: number, h: number, color: string) => {
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j / (h + 0.2)) ** 2));
      rect(x - r, y + j, 2 * r + 1, 1, color);
    }
  };
  const stitch = (x: number, y: number, dx: number, dy: number, l: number, color: string, w = 2) => {
    for (let i = 0; i < l; i++) rect(Math.round(x + i * dx), Math.round(y + i * dy), w, w, color);
  };
  if (id==='breadmaster') {
    const apron='#ece0bb', gray='#86717a', brown='#58303b', sage='#417377', band='#bc3940';
    rect(16,42,20,15,brown);
    for(const d of [-1,1]) {
      rect(20+d*6,53,10,6,dark);
      oval(26+d*11,38,6,9,brown);
      oval(26+d*11,37,5,8,sage);
      oval(26+d*11,44,4,4,skin);
    }
    rect(17,31,19,21,sage);
    rect(20,34,13,16,apron);
    rect(18,44,17,7,apron);
    rect(21,45,10,2,gold);
    oval(26,24,12,12,brown);
    oval(26,25,10,10,skin);
    rect(15,33,23,3,band);
    stitch(20,35,-.63,1,6,band,3);
    for(const d of [-1,1]) {
      rect(24+5*d,23,4,2,brown);
      rect(25+5*d,26,2,3,dark);
      stitch(25,30,d,.29,6,gray,3);
      rect(25+d*9,18,3,8,gray);
    }
    rect(14,13,25,8,gray);
    rect(15,12,23,7,apron);
    for(const j of [-1,0,1]) {
      oval(26+8*j,9+Math.abs(j)*2,7,6,brown);
      oval(26+8*j,9+Math.abs(j)*2,6,5,apron);
    }
    rect(17,17,19,2,gold);
    return c;
  }
  if (vigilArt.includes(id)) {
    drawVigil(id,foot,swing,rect,oval);
    return c;
  }
  if (recipeSprites.includes(id)) {
    const y=foot+(swing?3:0), violet='#654678', plum='#532945', red='#f24143', brass='#c77338',
      teal='#297b79', mint='#8dfad6', grass='#8ebf47', coal='#30243d', ash='#524759', fire='#ff772d';
    if (id==='unpicker') {
      // A knot of stolen thread trails two open scissors.
      for(const d of [-1,1]) {
        const x=26+15*d;
        oval(x,35-y,6,6,dark);
        oval(x,35-y,4,4,red);
        oval(x,35-y,2,2,plum);
        stitch(x,31-y,d*.29,-1,16,cream,3);
        stitch(x,31-y,-d*.27,-1,15,ash,3);
        stitch(x,39-y,-d*.44,1,14,red);
        stitch(x-d*6,53-y,d,.27,11,red);
      }
      oval(26,28+y,12,16,coal);
      oval(26,27+y,10,13,violet);
      for(let i=0;i<5;i++) stitch(17,19+y+i*5,1,i%2?.37:-.3,17,red);
      oval(26,25+y,9,6,dark);
      for(const d of [-1,1]) rect(24+4*d,22+y,3,6,mint);
      stitch(20,16+y,.72,-1,11,red,3);
      oval(28,6+y,4,3,gold);
    } else if(id==='foldguide') {
      for(const d of [-1,1]) {
        const x=26+d*14;
        rect(x-5,39-y,11,17,coal);
        rect(x-6,53-y,12,4,brass);
        for(let j=0;j<16;j++) {
          const u=26+d*(6+j),v=17+y-Math.floor(j*.47);
          rect(u,v,2,34,plum);
          rect(u,v+3,2,27,j===15 ? red : cream);
          if(j%4===1) rect(u,v+9,1,13,brass);
        }
        stitch(26,44+y,d,-.52,21,red,3);
        rect(x-4,37+y,10,9,teal);
      }
      rect(19,12+y,15,37,dark);
      rect(21,12+y,11,35,red);
      for(let j=0;j<7;j++) rect(23,14+y+5*j,7,2,gold);
      oval(26,22+y,10,8,coal);
      for(const d of [-1,1]) stitch(25+3*d,23+y,d,-.57,6,mint,3);
    } else if(id==='inkscare') {
      rect(23,21+y,6,37,plum);
      rect(7,29+y,39,4,brass);
      for(const d of [-1,1]) {
        const x=25+d*17;
        stitch(x,27+y,d*.28,1,14,teal,5);
        for(let j=0;j<4;j++) stitch(25+d*(j*3),29+y,d*.37,1,24-2*j,grass,3);
        stitch(x,24+y,d,-.69,6,cream);
      }
      oval(26,21+y,12,10,dark);
      rect(18,16+y,17,10,coal);
      for(let j=0;j<6;j++) rect(6+j*3,15-j*2+y,41-j*6,3,j%2?brass:gold);
      rect(21,25+y,11,18,cream);
      for(let j=0;j<4;j++) rect(24,28+3*j+y,6,2,plum);
      rect(17,24+y,19,4,red);
    } else if(id==='rootshade') {
      for(const d of [-1,1]) {
        for(let j=0;j<5;j++) {
          const u=26+d*(15+j),h=13+j*7+d*y;
          stitch(u,h,-d*.57,1,16,coal,4);
          stitch(u,h,-d*.57,1,11,j%2?grass:teal,2);
          rect(u-2,h,4,5,cream);
        }
        stitch(26,44,d,.56,19,brass,3);
        stitch(26+d*5,39,d*.36,1,18,plum,4);
      }
      oval(26,31+y,13,16,coal);
      oval(26,29+y,10,14,violet);
      for(const d of [-1,1]) {
        stitch(25,18+y,d,-.69,15,grass,4);
        stitch(25,18+y,d*.38,-1,12,mint,3);
        stitch(25,31+y,d,-.56,8,cream,3);
        stitch(25+d*4,32+y,d*.19,1,12,teal,3);
      }
      rect(24,15+y,4,13,red);
    } else if(id==='chairwood') {
      for(const d of [-1,1]) {
        const u=26+d*12;
        stitch(u,31+y,d*.29,1,23,dark,6);
        stitch(u,31+y,d*.29,1,22,brass,3);
        rect(u-3,9+y,6,29,plum);
        rect(u-2,9+y,4,23,brass);
        stitch(u,34+y,d*.77,-1,11,teal,4);
        oval(u+8*d,24+y,4,5,coal);
      }
      rect(12,10+y,29,8,plum);
      rect(12,11+y,29,3,gold);
      rect(15,18+y,22,18,coal);
      rect(9,34+y,35,9,plum);
      rect(9,35+y,35,3,brass);
      for(const d of [-1,1]) {
        stitch(25+4*d,26+y,d,-.63,6,fire,3);
        stitch(25+d*4,39+y,d*.13,1,swing?13:8,cream,3);
      }
    } else {
      for(const d of [-1,1]) {
        const u=26+d*17;
        rect(20+9*d,41,13,17,dark);
        rect(21+9*d,52+d*foot,11,4,brass);
        rect(u-4,18+y,9,22,ash);
        oval(u,39-y*d,7,8,coal);
        oval(u,39-y*d,5,6,teal);
        rect(u-5,19+y,12,5,gold);
        rect(u-4,28+y,10,4,fire);
      }
      oval(26,31+y,16,20,dark);
      oval(26,30+y,14,18,plum);
      oval(26,35+y,11,11,brass);
      oval(26,35+y,9,9,coal);
      for(let i=-2;i<=2;i++) {
        const h=14-Math.abs(i)*4+(swing?3:0);
        rect(25+i*3,42+y-h,3,h,fire);
        rect(25+i*3,45+y-h,2,h-3,cream);
      }
      rect(12,10+y,29,7,teal);
      rect(17,6+y,19,5,ash);
      rect(22,3+y,9,4,gold);
      for(const d of [-1,1]) stitch(25+d*3,22+y,d,-.42,7,mint,3);
    }
    return c;
  }
  if (id === 'cindercrow' || id === 'pagekiln') {
    const coal='#292136', ash='#655078', flame='#f75227', glow='#ff9e31', gilt='#fdd76e',
      red='#bc3238', copper='#ab542c', teal='#32757a', jade='#88f6db', y=foot+(swing ? 3 : 0);
    if (id==='cindercrow') {
      for (const d of [-1,1]) {
        // Sparks trail the tips of the charred flight feathers.
        for(let i=0;i<4;i++) {
          const t=12-y*2+i*6, u=26+d*(22-i);
          stitch(u,t,-d*.51,1,18-i,coal,4);
          stitch(u,t,-d*.51,1,6+i,flame,3);
          stitch(u,t,-d*.51,1,3,gilt);
          rect(u-1,t-5,2,2,glow);
        }
        const k=26+d*6;
        stitch(k,42-y,d*.14,1,13+d*foot*2,copper,3);
        stitch(k+d,54+d*foot,d,0,6,gold,2);
        rect(k-2,49,6,3,flame);
      }
      oval(26,36+y,13,13,dark);
      oval(26,36+y,10,11,ash);
      for(let i=-2;i<=2;i++) stitch(25+i*3,30+y,-i*.13,1,15-3*Math.abs(i),i%2 ? glow : flame,3);
      const u=side ? 22 : 26;
      oval(u,21+y,12,11,dark);
      stitch(u-9,17+y,.78,-1,13,flame,4);
      stitch(u-3,17+y,.78,-1,8,gilt,3);
      for(const d of [-1,1]) {
        stitch(u+d,22+y,d,-.49,8,copper,3);
        rect(u+5*d-1,23+y,4,4,gilt);
      }
      if(side) {
        stitch(10,28+y,1,-.34,12,gold,4);
        stitch(10,31+y,1,0,8,cream);
      } else for(let i=0;i<6;i++) rect(21+i,26+y+i,11-2*i,1,i<2?cream:glow);
    } else {
      // The guard carries the six rejected folios as scorched pauldrons.
      for(const d of [-1,1]) {
        const u=26+15*d;
        rect(u-6,35,13,19,coal);
        rect(u-5,38,11,12,teal);
        rect(u-7,50,15,4,copper);
        for(let j=0;j<3;j++) {
          const x=u-6+d*j, v=28-j*6+y;
          rect(x,v,13,10,dark);
          rect(x+1,v+1,11,7,j===0 ? glow : cream);
          rect(x+5,v+1,3,7,red);
          rect(x+9,v+2,1,4,copper);
        }
        stitch(u-1,18+y,d*.51,-1,12,copper,4);
        stitch(u,18+y,d*.51,-1,12,gilt);
        rect(19+7*d,49,14,9,dark);
        rect(20+7*d,52+d*foot,12,4,ash);
      }
      oval(26,35+y,13,16,dark);
      oval(26,36+y,10,12,copper);
      oval(26,36+y,8,10,coal);
      for(let i=-2;i<=2;i++) {
        const h=13-Math.abs(i)*3+(swing?3:0);
        rect(25+i*3,44-h+y,3,h,flame);
        rect(25+i*3,47-h+y,2,h-4,gilt);
      }
      oval(26,20+y,11,10,coal);
      rect(13,12+y,27,6,teal);
      rect(14,12+y,25,2,gold);
      for(const d of [-1,1]) stitch(25+d*3,23+y,d,-.52,6,jade,3);
      rect(22,8+y,8,9,red);
      rect(25,10+y,2,5,gilt);
    }
    return c;
  }
  if (id === 'pastemoth' || id === 'cordfang') {
    const y=foot+(swing ? 4 : 0), teal='#268384', jade='#99f5d8', plum='#60244c',
      red='#ec5354', slate='#49405b', amber='#d87732';
    if(id==='pastemoth') {
      // Paste-stained wings, pinholes and scraps of an old menu.
      for(const d of [-1,1]) {
        const u=26+17*d;
        oval(26+13*d,40-y,9,11,dark);
        oval(26+13*d,40-y,7,9,teal);
        oval(26+14*d,43-y,4,4,jade);
        oval(26+14*d,43-y,2,2,plum);
        for(let j=0;j<18;j++) {
          const x=26+d*(j+5), t=Math.round(27+y-j*.55);
          rect(x,t-9,2,19,dark);
          rect(x,t-7,2,15,j<4?amber:j<15?cream:teal);
          if(j%4===2 && j<14) rect(x,t-4,1,6,plum);
        }
        oval(u,18+y,4,4,plum);
        oval(u,18+y,2,2,gold);
        stitch(25,26+y,d*.64,-1,17,dark);
        oval(26+10*d,10+y,2,2,jade);
      }
      oval(26,36+y,5,13,dark);
      for(let j=0;j<3;j++) rect(23,36+y+4*j,7,2,amber);
      oval(26,29+y,7,7,plum);
      for(const d of [-1,1]) rect(24+d*3+(side?-1:0),26+y,4,5,swing?red:jade);
    } else {
      // A binding beast winds snapped red thread around its horns.
      for(const d of [-1,1]) {
        const u=26+14*d;
        rect(u-5,39+d*y,10,16,slate);
        rect(u-5,52+d*y,10,5,dark);
        for(let i=-1;i<=1;i++) rect(u+i*3-1,51+d*y,2,4,cream);
        oval(u,35+y,10,10,dark);
        oval(u,35+y,8,8,teal);
        rect(u-6,32+y,12,7,plum);
        for(let j=0;j<3;j++) rect(u-5+j*4,31+y,2,9,red);
        stitch(24+8*d,22+y,d*.56,-1,16,dark,5);
        stitch(25+8*d,21+y,d*.56,-1,15,cream,3);
        stitch(26+11*d,15+y,d,-.4,9,red,3);
        stitch(26+19*d,12+y,d*.21,1,11,red);
      }
      oval(26,32+y,15,16,dark);
      oval(26,30+y,13,12,slate);
      for(const d of [-1,1]) {
        stitch(25,21+y,d,.56,11,red,3);
        stitch(25+d*4,31+y,d,-.42,7,jade,3);
        stitch(25+d*6,39+y,-d*.23,1,swing?12:8,cream,3);
      }
      rect(18,35+y,17,6,plum);
      rect(23,34+y,7,4,dark);
      rect(24,18+y,5,7,gold);
    }
    return c;
  }
  if (id === 'inkcrab' || id === 'inkwatch') {
    const violet = '#643778', ink = '#312047', teal = '#46b9b8', glow = '#9cfff2',
      rose = '#df586a', page = '#ffdfad', y = swing ? 3 : foot;
    if (id === 'inkcrab') {
      // Mud and folded scraps collect between the brass ridges on its shell.
      for (const d of [-1,1]) {
        for (let i=0;i<3;i++) {
          const v=39+i*5+y*d;
          stitch(26+d*11,v,d,-.3,9-i,ink,4);
          stitch(26+d*(19-i),v-2,d*.19,1,7,violet,3);
        }
        const h=32+y*d-(swing ? 12 : 0);
        stitch(26+d*13,38,d*.39,-1,39-h,ink,5);
        oval(26+d*19,h,6,8,dark);
        oval(26+d*19,h,5,6,rose);
        rect(24+d*19,h-8,4,6,dark);
        rect(22+d*19,h-2,7,2,gold);
      }
      oval(26,37+y,17,14,dark);
      oval(26,36+y,15,12,violet);
      oval(26,32+y,13,8,teal);
      for (const d of [-1,1]) {
        stitch(26,22+y,d,.54,14,ink,3);
        stitch(26,24+y,d,.54,12,cream);
        stitch(26,27+y,d,.54,11,page);
        rect(26+d*7,32+y,2,6,ink);
      }
      rect(13,37+y,27,9,ink);
      for (const d of [-1,1]) rect(24+d*7+(side?-3:0),39+y,4,3,swing ? gold : glow);
      rect(25,23+y,3,13,rose);
      oval(26,34+y,2,2,gold);
    } else {
      // A night clerk with an empty hood, torn ledger tails and a hooked brush.
      const u = side ? -2 : 0;
      for(let j=-2;j<=2;j++) {
        const h=18-2*Math.abs(j)+y*(j%2 ? -1 : 1), x=23+j*6;
        rect(x,36,6,h,ink);
        rect(x+1,36,4,h-3,j%2 ? violet : teal);
        rect(x+2,38,2,h-7,ink);
        rect(x+1,36+h,3,3,violet);
      }
      oval(26,31+y,14,13,ink);
      oval(26,21+y,13,14,violet);
      oval(26+u,22+y,10,10,dark);
      for(const d of [-1,1]) {
        stitch(26+u,29+y,d,.68,11,page,3);
        stitch(26+u,32+y,d,.68,10,rose,2);
        rect(24+u+d*5,21+y,4,swing?5:2,glow);
        stitch(25,5+y,d*.9,1,10,ink,4);
        stitch(24,7+y,d*.93,1,10,gold);
      }
      rect(9,14+y,34,3,ink);
      rect(13,14+y,26,1,gold);
      rect(24,9+y,4,6,rose);
      const x=swing ? 12 : 7;
      rect(x,18,3,34,gold);
      oval(x+1,16,4,8,ink);
      stitch(x+1,10,-.47,1,8,teal);
      rect(x-2,22,8,4,rose);
      rect(x-1,34+y,7,6,page);
      rect(34,30+y,11,15,page);
      for(let k=0;k<3;k++) rect(36+k*3,32+y,1,7,ink);
      rect(40,40+y,4,3,rose);
    }
    return c;
  }
  if (id === 'snowecho' || id === 'passguide') {
    const guide = id === 'passguide', y = swing ? 3 : foot, blue = '#327f98', frost = '#aeedff',
      white = '#f5f7ed', cord = '#cc3952', coat = guide ? '#215268' : '#7cb5da';
    // Both carry the red binding of the old watch. Only the guide leaves boot prints.
    if (guide) {
      for (const d of [-1,1]) {
        rect(21 + d*7,45+d*foot*2,9,14,dark);
        rect(22 + d*7,47+d*foot*2,7,6,'#935e44');
      }
      rect(6,5,3,54,dark);
      rect(4,6,19,3,gold);
      rect(12,8,2,8,cream);
      rect(8,14,10,12,dark);
      rect(10,16,6,8,swing ? white : gold);
      rect(11,17,3,6,cream);
    } else {
      for (const d of [-1,1]) {
        stitch(25,31+y,d,-.76,20,blue,5);
        stitch(25,30+y,d,-.76,20,white,3);
        rect(5+(d+1)*19,12+y,4,5,frost);
      }
    }
    for(let i=0;i<25;i++) {
      const w=8+Math.floor(i*.31), x=guide?26:26+Math.round(i*.27*Math.sin(i*.18+y));
      const left=guide?w:Math.max(1,12-Math.floor(i*.45));
      rect(x-left,26+y+i,left*2+1,1,dark);
      if(i<23) rect(x-left+2,26+y+i,left*2-3,1,i>19 ? frost : coat);
    }
    oval(26,20+y,13,14,dark);
    oval(26,19+y,12,12,white);
    oval(26,21+y,9,8,blue);
    oval(26,22+y,8,7,dark);
    for(const d of [-1,1]) rect(25+d*4,19+y,3,5,swing ? '#ff9342' : cream);
    rect(14,28+y,24,5,cord);
    for(let i=0;i<15;i++) rect(34+i,27+y+Math.round(3*Math.sin(i*.29+foot)),2,4,cord);
    rect(23,30+y,6,5,gold);
    if (guide) {
      stitch(15,32+y,-.7,.68,11,coat,5);
      oval(8,40+y,4,4,dark);
      const x=swing?47:40;
      stitch(33,33+y,1,swing?-.76:.75,x-32,coat,6);
      oval(x,swing?25:40+y,4,5,dark);
      rect(x-2,swing?21:37+y,5,4,cream);
      rect(24,8+y,4,6,gold);
    } else for(let i=0;i<3;i++) rect(21+i*5,52+y+i%2*4,3,3,frost);
    return c;
  }
  if (id === 'forkcrow') {
    const blue = '#35457d', frost = '#a9ddff', snow = '#f4faff', y = swing ? 5 : foot;
    for (const k of [1, -1]) {
      for (let i = 0; i < 4; i++) {
        const u = 21 + k * (i ? 19 : 16), h = 4 + i * 8 + (swing ? 10 : foot * 3);
        const dx = (22 + k * 4 - u) / 14, dy = (33 + y + i * 2 - h) / 14;
        stitch(u, h, dx, dy, 16, dark, 6);
        stitch(u + 1, h + 2, dx, dy, 15, blue, 3);
        stitch(u + 1, h + 1, dx, dy, 5, frost, 3);
      }
      stitch(19, 39 + y, -.84, .52 + k * .16, 22, dark, 4);
      stitch(22 + k * 5, 41 + y, .12, 1, 15, dark, 3);
      stitch(23 + k * 5, 53 + y, 1, -.3, 6, gold);
      rect(28 + k * 5, 52 + y, 2, 3, dark);
    }
    oval(23, 36 + y, 13, 13, dark);
    oval(25, 36 + y, 9, 11, blue);
    for (let i = 0; i < 3; i++) {
      stitch(21 + i * 4, 28 + y, -.37, 1, 11 - i * 2, frost, 4);
      stitch(17 - i * 3, 31 + y, -.68, 1, 12 - i, dark, 4);
      stitch(16 - i * 3, 33 + y, -.68, 1, 7 - i, blue);
    }
    oval(30, 23 + y, 11, 11, dark);
    oval(30, 20 + y, 9, 6, blue);
    stitch(16, 13 + y, 1, .31, 19, snow, 3);
    rect(30, 20 + y, 7, 6, dark);
    rect(31, 21 + y, 5, 4, swing ? '#ffb32e' : '#67fff7');
    rect(34, 21 + y, 2, 2, snow);
    for (let j = 0; j < 11; j++) rect(39 + j, 22 + y + (j >> 1), 1, 8 - (j >> 1), dark);
    rect(47, 27 + y, 3, 6, dark);
    stitch(39, 23 + y, 1, .4, 9, frost, 1);
    // The salvaged tine hangs from the beak by its bent tip.
    rect(40, 28 + y, 6, 20, dark);
    rect(41, 29 + y, 4, 18, '#c56427');
    rect(41, 29 + y, 2, 16, cream);
    rect(39, 42 + y, 8, 3, gold);
    rect(43, 28 + y, 5, 3, gold);
    return c;
  }
  if (id === 'cedarguard') {
    const bark = '#663039', wood = '#b35a36', teal = '#27868a', ice = '#93ffff';
    const y = swing ? 6 : foot;
    for (const k of [-1, 1]) {
      const x = 26 + 8 * k, a = 26 + 18 * k, h = swing ? 22 : 41 - foot * k;
      rect(x - 6, 45, 12, 16, dark);
      rect(x - 4, 51, 8, 8, wood);
      rect(x - 5, 53, 10, 3, teal);
      stitch(x - 3, 29 + y, k, -.35, 12, dark, 7);
      rect(a - 6, 23, 12, 18, bark);
      oval(a, 25, 7, 8, dark);
      oval(a, 25, 5, 6, wood);
      oval(a, 25, 3, 3, gold);
      rect(a - 7, h - 6, 14, 16, dark);
      rect(a - 5, h - 4, 10, 12, bark);
      for (const j of [-4, 0, 4]) rect(a + j - 1, h, 3, 7, wood);
      rect(a - 6, h - 4, 12, 3, gold);
    }
    rect(13, 24 + y, 26, 27 - y, dark);
    for (let i = 0; i < 4; i++) {
      const h = 27 + y + Math.round(i * (16 - y) / 4);
      rect(15, h, 22, 2, teal);
      rect(18, h, 13, 1, ice);
    }
    rect(14, 43, 24, 6, wood);
    for (const x of [16, 32]) rect(x, 44, 3, 3, gold);
    rect(11, 7 + y, 30, 22, dark);
    rect(13, 8 + y, 26, 19, bark);
    for (const x of [14, 20, 26, 32]) rect(x, 9 + y, 5, 15, wood);
    for (const k of [-1, 1]) {
      stitch(24 + k * 3, 16 + y, k, -.38, 8, dark, 5);
      stitch(25 + k * 4, 17 + y, k, -.4, 5, swing ? 'white' : ice, 3);
      stitch(24, 2 + y, k, .51, 20, dark, 4);
      stitch(24, 1 + y, k, .51, 19, '#eafaff', 3);
    }
    const r = swing ? 8 : 5;
    oval(26, 25 + y, r + 2, r + 2, dark);
    oval(26, 25 + y, r + 1, r + 1, gold);
    oval(26, 25 + y, r - 1, r - 1, dark);
    rect(24, 24 + y, 4, 3, swing ? cream : bark);
    return c;
  }
  if (id === 'frostmoth') {
    const pink = '#ee93dc', indigo = '#663c88', blue = '#15618a', ice = '#a6f8ff';
    const y = swing ? 2 : foot, wing = swing ? -7 : foot * 2;
    for (const k of [-1, 1]) {
      const x = 26 + k * 12;
      stitch(x - 2, 39, k * .36, 1, 17, indigo, 4);
      oval(x, 41 + y, 9, 11, dark);
      oval(x, 41 + y, 8, 9, blue);
      for (let j = 0; j < 3; j++) stitch(x - k * 5, 42 + y + j * 3, k, -.5, 11, j === 1 ? ice : pink);
      for (let i = 0; i < 23; i++) {
        const a = 26 + k * (i + 2), h = 28 - Math.floor(i * (26 - wing) / 31);
        const top = h + Math.max(0, i - 18) * 2, bottom = 38 - Math.floor(i * i / 48);
        rect(a, top, 1, bottom - top, dark);
        if (i < 21) {
          rect(a, top + 2, 1, bottom - top - 4, pink);
          rect(a, top + 5, 1, bottom - top - 9, indigo);
          rect(a, bottom - 6, 1, 4, blue);
        }
      }
      const spot = 25 + wing;
      oval(x + k * 3, spot, 5, 5, blue);
      oval(x + k * 3, spot, 4, 4, '#ffdb40');
      oval(x + k * 3, spot, 2, 2, dark);
      rect(x + k * 3 - 2, spot - 2, 2, 2, 'white');
      stitch(x - k * 5, spot + 7, k, -.32, 13, ice, 1);
      stitch(25 + k * 2, 24 + y, k * .38, -1, 15, dark, 3);
      rect(24 + k * 7, 8 + y, 4, 5, ice);
    }
    oval(26, 36 + y, 5, 13, dark);
    for (const h of [38, 42, 46]) rect(24, h + y, 5, 2, pink);
    oval(26, 30 + y, 7, 7, ice);
    oval(26, 28 + y, 7, 6, dark);
    for (const x of [21, 29]) rect(x, 26 + y, 3, 4, swing ? 'white' : cream);
    return c;
  }
  if (id === 'threadbeast') {
    const shadow = '#4e497e', fold = '#969ddb', linen = '#faf2e3', rope = '#b2533f', y = swing ? 4 : foot;
    for (const k of [-1, 1]) {
      stitch(25, 14 + y, k, -.34, 21, rope, 3);
      for (const j of [-1, 1]) stitch(25 + k * 20, 8 + y, k, j * .85, 5, gold);
    }
    for (let i = -22; i <= 22; i++) {
      const u = Math.abs(i), top = 11 + y + Math.max(0, u - 15) * 4;
      const hem = 52 + y + Math.round(4 * Math.cos(i * .56));
      rect(26 + i, top, 1, hem - top, dark);
      if (u < 21) {
        rect(26 + i, top + 2, 1, hem - top - 5, u > 18 ? shadow : linen);
        rect(26 + i, hem - 6, 1, 3, fold);
      }
    }
    oval(26, 27 + y, 10, 9, shadow);
    oval(26, 28 + y, 9, 8, dark);
    for (const k of [-1, 1]) {
      const a = 24 + k * 12;
      rect(a, 7 + y, 4, 11, rope);
      rect(a + 1, 8 + y, 2, 6, gold);
      stitch(a, 19 + y, k * .16, 1, 23, fold, 2);
      stitch(25 + k * 3, 27 + y, k, -.65, 4, swing ? '#ff724a' : cream, 3);
      const x = 26 + k * 15, h = swing ? 21 : 45 + k * foot;
      oval(x, h, 9, 8, dark);
      oval(x, h - 1, 7, 5, shadow);
      // Each hand leaves six prints on the sheets.
      for (let j = 0; j < 6; j++) {
        const a = x - 8 + j * 3, l = 12 - Math.abs(2 * j - 5);
        rect(a, h + 4, 2, l + 3, dark);
        rect(a, h + l, 2, 4, gold);
      }
      stitch(x - 8, h - 1 + 2 * k, 1, -.25 * k, 16, rope, 3);
    }
    return c;
  }
  if (id === 'slag') {
    const mud = '#774034', copper = '#d37943', patina = '#31857d', ice = '#aff9ff', y = swing ? -8 : 0;
    for (const k of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const a = 23 + k * (15 - 5 * j), h = 32 + 6 * j + k * foot;
        stitch(a, h, k * .52, 1, 15, dark, 5);
        stitch(a + 1, h, k * .52, 1, 11, copper, 3);
        oval(a + 2, h, 4, 4, mud);
      }
    oval(26, 35 + y, 20, 17, dark);
    oval(26, 34 + y, 18, 15, mud);
    for (let j = -1; j <= 1; j++) {
      const x = 26 + j * 11, h = 28 + y + Math.abs(j) * 5;
      oval(x, h, 9, 11, dark);
      oval(x, h, 8, 10, copper);
      oval(x, h - 1, 7, 9, patina);
      stitch(x - 3, h - 5, .3 * j, -1, 10, '#77cbd0', 6);
      stitch(x - 2, h - 6, .3 * j, -1, 10, ice, 3);
      rect(x - 5, h - 2, 3, 3, gold);
    }
    const x = side ? 32 : 26, h = 43 + y;
    oval(x, h, 13, 10, dark);
    oval(x, h - 1, 11, 8, mud);
    rect(x - 10, h - 4, 21, 6, dark);
    for (const k of [-1, 1]) {
      rect(x - 2 + k * 6, h - 3, 5, 4, '#ff700d');
      rect(x - 1 + k * 6, h - 2, 2, 2, cream);
      const jaw = k * (swing ? .56 : -.54);
      stitch(x - 2 + k * 9, h + 3, jaw, 1, 10, copper, 4);
      stitch(x - 1 + k * 9, h + 5, jaw, 1, 8, cream);
    }
    return c;
  }
  if (id === 'nightbell') {
    const bronze = '#975132', indigo = '#352d68', cyan = '#80fff6';
    for (const k of [-1, 1]) {
      const x = 22 + k * (6 + foot), h = 57 - k * foot * 2;
      rect(x - 3, 45, 6, h - 43, bronze);
      rect(x - 4, h, 9, 4, dark);
      rect(x - 2, h - 3, 4, 2, gold);
    }
    for (let j = 0; j < 24; j++) {
      const w = 9 + Math.floor(j / 3);
      rect(22 - w, 28 + j, w * 2, 1, dark);
      rect(24 - w, 28 + j, w * 2 - 4, 1, j === 21 ? gold : indigo);
      rect(25 - w, 28 + j, 4, 1, '#60529a');
    }
    stitch(19, 36, -.5, 1, 12, dark);
    rect(21, 39, 3, 3, gold);
    rect(21, 44, 3, 2, gold);
    const x = swing ? 26 : 21 + foot * 2;
    oval(x, 7, 5, 6, gold);
    oval(x, 7, 3, 4, dark);
    oval(x, 21, 12, 12, dark);
    oval(x, 21, 10, 11, bronze);
    rect(x - 7, 13, 3, 10, gold);
    rect(x - 8, 15, 17, 2, '#cc8455');
    rect(x + 5, 16, 4, 4, '#428575');
    rect(x - 10, 19, 21, 7, dark);
    for (const k of [-1, 1]) rect(x - 1 + k * 5, 20, 3, 4, swing ? 'white' : cyan);
    oval(x, 29, 16, 5, dark);
    rect(x - 13, 25, 27, 5, bronze);
    rect(x - 15, 28, 31, 2, gold);
    const clapper = swing ? 32 : x + foot;
    oval(clapper, 34, 4, 4, gold);
    rect(clapper - 2, 32, 2, 3, cream);
    const h = swing ? 18 : 32 + foot;
    stitch(31, 32, 1, (h - 32) / 10, 11, bronze, 5);
    oval(42, h, 4, 4, dark);
    rect(41, h, 2, 8, gold);
    oval(42, h + 12, 7, 9, dark);
    oval(42, h + 12, 5, 7, cyan);
    rect(40, h + 8, 4, 9, 'white');
    for (const j of [5, 17]) rect(36, h + j, 13, 3, bronze);
    return c;
  }
  if (id === 'snag') {
    const bark = '#573340', grain = '#a05d3e', frost = '#aeeaff', yarn = '#ff5256', y = swing ? 4 : 0;
    for (const k of [-1, 1]) {
      const x = 23 + k * 15, h = swing ? 10 : 26 + k * 5;
      stitch(23 + k * 7, 36 + y, .9 * k, -.5, 10, dark, 6);
      stitch(x, h, 0, 1, 36 - h + y, bark, 5);
      stitch(x + 1, h + 5, k, -.9, 8, grain, 3);
      rect(x, h - 2, 5, 3, frost);
      rect(x + 1, h, 1, 4, frost);
      rect(x - 1, h + 6, 7, 3, yarn);
      for (const j of [0, 1]) {
        const a = 23 + k * (5 + 4 * j);
        stitch(a, 45, k * (.2 + .6 * j), 1, 13, dark, 6);
        stitch(a + 1, 45, k * (.2 + .6 * j), 1, 13, grain, 3);
      }
    }
    for (const [x, h] of [[15, 11], [20, 4], [25, 14], [30, 8]]) {
      rect(x, h + y, 7, 47 - h - y, dark);
      rect(x + 1, h + y, 5, 45 - h - y, bark);
      rect(x + 1, h + y, 2, 17 - h, grain);
      rect(x, h + y, 6, 3, frost);
      rect(x + 3, h + y, 2, 6, frost);
    }
    for (const k of [-1, 1]) {
      stitch(25 + k * 2, 25 + y, k, -.5, 7, dark, 5);
      stitch(26 + k * 3, 26 + y, k, -.5, 5, swing ? 'white' : frost, 3);
      stitch(25 + k * 4, 32 + y, k * .2, 1, 13, grain);
    }
    stitch(14, 33 + y, 1, .27, 22, yarn, 3);
    stitch(14, 38 + y, 1, -.31, 22, '#ffc895');
    stitch(16, 37 + y, -.85, .46, 15, yarn);
    return c;
  }
  if (id === 'ramguard') {
    const rock = '#46516a', rim = '#8ca9a6', moss = '#4b916c', glow = swing ? 'white' : '#77fff5';
    const y = swing ? 5 : 0;
    rect(12, 24, 28, 27, dark);
    rect(14, 25, 24, 23, rock);
    for (const k of [-1, 1]) {
      const x = 26 + k * 8, a = 26 + k * 17;
      rect(x - 6, 48, 12, 13, dark);
      rect(x - 5, 50, 10, 9, rock);
      rect(x - 5, 50, 10, 3, rim);
      oval(a, 32, 8, 8, dark);
      oval(a, 31, 7, 6, rock);
      rect(a - 6, 27, 13, 4, moss);
      rect(a + 2, 30, 3, 7, moss);
      const b = 26 + k * 14;
      oval(b, 14 + y, 10, 11, dark);
      oval(b, 14 + y, 9, 9, '#c99460');
      oval(b, 15 + y, 6, 6, dark);
      oval(b - k, 16 + y, 4, 4, gold);
      rect(b - 2, 13 + y, 4, 4, dark);
      rect(b - 4, 5 + y, 8, 3, cream);
      rect(b + k * 7, 12 + y, 2, 3, '#98694e');
      stitch(x, 30, -k, .68, 8, gold);
    }
    rect(16, 9 + y, 20, 20, dark);
    rect(18, 10 + y, 16, 10, rock);
    rect(17, 10 + y, 18, 3, moss);
    for (const k of [-1, 1]) stitch(25 + k * 3, 19 + y, k, -.4, 5, glow, 3);
    rect(21, 23 + y, 10, 7, rim);
    rect(23, 26 + y, 6, 3, dark);
    const bell = swing ? 23 : 26;
    oval(bell, 39, 5, 5, gold);
    rect(bell - 3, 37, 2, 4, cream);
    rect(bell - 6, 42, 13, 2, cream);
    rect(bell - 1, 44, 3, 2, gold);
    for (const k of [-1, 1]) {
      const punch = swing && k === 1, a = punch ? 40 : 26 + k * 17, h = punch ? 32 : 44;
      const r = punch ? 10 : 8;
      oval(a, h, r, r + 1, dark);
      oval(a, h, r - 1, r, rim);
      oval(a, h + 1, r - 1, r - 1, rock);
      oval(a, h, 3, 4, punch ? glow : dark);
      rect(a - 5, h + 4, 5, 2, moss);
    }
    return c;
  }
  if (id === 'icewatch') {
    const navy = '#202e58', blue = '#3467a6', ice = '#9eeaff', y = Math.abs(foot);
    for (const k of [-1, 1]) {
      const x = 22 + k * (side ? 5 + foot * 2 : 6);
      rect(x - 4, 44, 8, 14 - k * foot, dark);
      rect(x - 4, 56 - k * foot, 10, 4, dark);
      rect(x - 3, 54 - k * foot, 6, 2, ice);
    }
    for (let j = 0; j < 24; j++) {
      const w = 9 + Math.floor(j / 3);
      rect(22 - w, 27 + j + y, 2 * w, 1, dark);
      rect(24 - w, 27 + j + y, 2 * w - 4, 1, j === 20 ? ice : navy);
      rect(26 - w, 27 + j + y, 5, 1, blue);
    }
    stitch(24, 36 + y, .21, 1, 13, dark);
    stitch(18, 39 + y, -.4, 1, 8, blue);
    const x = side ? 26 : 22;
    oval(22, 20 + y, 14, 16, dark);
    oval(22, 20 + y, 12, 14, blue);
    oval(x, 22 + y, 10, 11, ice);
    oval(x, 22 + y, 8, 10, dark);
    rect(x - 7, 16 + y, 14, 3, navy);
    rect(x - 1, 8 + y, 3, 5, gold);
    for (let j = -3; j <= 3; j++) oval(22 + 4 * j, 34 + y - Math.abs(j), 3, 3, '#d2f3ff');
    rect(20, 36 + y, 5, 5, gold);
    rect(4, 20, 3, 40, dark);
    rect(4, 15, 3, 9, ice);
    oval(6, 37 - foot, 4, 4, navy);
    const h = swing ? 19 : 33 + foot * 2;
    stitch(30, 31, 1, (h - 32) / 10, 11, navy, 7);
    stitch(30, 31, 1, (h - 32) / 10, 11, blue, 5);
    oval(42, h, 4, 4, dark);
    rect(41, h, 2, 6, gold);
    rect(35, h + 5, 15, 15, dark);
    rect(37, h + 7, 11, 11, '#e86629');
    rect(39, h + 7, 7, 11, gold);
    rect(41, h + 9, 3, 7, swing ? 'white' : cream);
    rect(36, h + 5, 13, 1, gold);
    rect(36, h + 18, 13, 1, gold);
    return c;
  }
  if (id === 'iceecho') {
    const indigo = '#342857', violet = '#916ce0', ice = '#92f6ff', y = swing ? 2 : 0;
    // Offset the old drummer's reflection a beat behind the mallets.
    for (const k of [-1, 1]) {
      oval(26 + k * 8, 19 - y, 11, 12, '#b496ff80');
      if (swing) {
        stitch(25 + k * 16, 32, k * .24, -1, 17, '#b496ff80');
        oval(26 + k * 20, 14 + k * 4, 4, 4, '#92f6ff88');
      }
      stitch(25 + k * 14, 28, -k * .16, 1, 22, '#9576fd80', 3);
      for (let j = 0; j < 3; j++)
        rect(24 + k * (5 + j * 5), 49, 3, 12 - j * 3, j === 1 ? '#72fbff99' : '#a578ef99');
    }
    oval(26, 35 + y, 16, 14, indigo);
    oval(26, 19 + y, 12, 13, indigo);
    oval(26, 14 + y, 11, 9, violet);
    rect(14, 15 + y, 25, 3, ice);
    rect(18, 18 + y, 17, 8, indigo);
    for (const k of [-1, 1]) {
      rect(25 + k * 4, 20 + y, 3, 5, ice);
      stitch(25, 14 + y, k * .55, -1, 12, ice, 3);
      stitch(25 + k * 10, 29 + y, -k, .65, 11, violet, 3);
      stitch(25 + k * 10, 28 + y, -k, .65, 10, ice, 1);
    }
    rect(13, 39, 27, 15, indigo);
    rect(14, 50, 25, 2, ice);
    for (let j = 0; j < 6; j++) stitch(15 + j * 4, j % 2 ? 49 : 42, .5, j % 2 ? -1 : 1, 8, violet);
    oval(26, 39, 14, 5, indigo);
    oval(26, 39, 12, 3, swing ? 'white' : ice);
    for (const k of [-1, 1]) {
      const x = 26 + k * 16, h = swing ? 37 : 14 + k * 4;
      const tip = x + k * (swing ? -9 : 4);
      stitch(x - 1, 32, (tip - x) / 12, (h - 32) / 12, 13, '#f0ddff', 3);
      oval(tip, h, 5, 5, indigo);
      oval(tip, h, 4, 4, ice);
      oval(tip - 1, h - 1, 2, 2, 'white');
      oval(x, 33, 4, 4, violet);
    }
    return c;
  }
  if (id === 'inkblot') {
    const y = swing ? -5 : 0, purple = '#4c3667', glint = '#9eeaff';
    oval(26,56,22,4,dark);
    for (const s of [-1,1]) {
      const x = 26+s*14;
      stitch(x,47+y,s*.45,-1,16,dark,4);
      oval(x+s*8,25+y,2,3,purple);
      oval(x+s*4,16+y,1,2,glint);
      for (let i=0;i<12;i++) {
        const u=25+s*i, v=23+y-Math.floor(i*.55);
        rect(u,v,2,17,cream);
        if(i>2&&i<10) for(const j of [4,7,10]) rect(u,v+j,2,1,purple);
      }
    }
    oval(26,44+y,16,10,dark);
    oval(26,39+y,13,10,purple);
    oval(26,42+y,11,6,dark);
    for(const x of [20,29])rect(x,39+y,3,swing?6:4,glint);
    rect(24,19+y,3,12,gold);
    rect(28,23+y,2,12,'#db435b');
    return c;
  }
  if (id === 'frostback' || id === 'wirebeast') {
    const wire=id==='wirebeast';
    const [navy,fur,ice,white]=wire ? ['#402b3a','#805042','#e88e43','#ffd690'] : ['#263856','#809cb4','#bcf4fb','#eef9fc'];
    const y=swing?3:0;
    for(const x of [9,16,31,39]){
      rect(x,40,6,17,navy);
      rect(x+1,43,4,9,fur);
      rect(x-1,55,8,4,dark);
    }
    oval(22,36+y,21,14,dark);
    oval(22,35+y,20,12,navy);
    oval(19,31+y,16,10,fur);
    for(let i=0;i<5;i++){
      const x=5+i*6,v=y+Math.abs(i-2)*2;
      stitch(x+4,v+24,-.41,-1,12,navy,5);
      stitch(x+5,v+24,-.41,-1,11,ice,3);
      oval(x+4,v+26,5,5,white);
    }
    if(wire){
      for(const x of [8,16,24]){
        stitch(x,31+y,.27,1,15,dark,4);
        stitch(x+1,31+y,.27,1,15,'#bfced3',2);
        rect(x,36+y,6,3,gold);
      }
      stitch(1,31+y,.34,-1,14,navy,4);
      stitch(2,27+y,.34,-1,10,'#ff6744',2);
    }
    oval(37,35+y,12,12,dark);
    oval(37,35+y,11,10,fur);
    for(const sign of [-1,1]){
      const x=36+sign*6;
      stitch(x,28+y,sign*.56,-1,11,navy,4);
      stitch(x+1,28+y,sign*.56,-1,10,gold,2);
      rect(x,34+y,5,4,dark);
      rect(x+1,35+y,3,2,cream);
    }
    oval(38,43+y,8,5,white);
    rect(35,41+y,7,4,navy);
    return c;
  }
  if (id === 'signal') {
    rect(21,34,10,25,dark);
    rect(24,34,3,24,'#857367');
    rect(14,54,24,6,dark);
    rect(16,54,20,2,gold);
    rect(11,6,30,38,dark);
    rect(14,3,24,43,dark);
    rect(14,6,24,36,'#435064');
    for (const y of [16,32]) {
      oval(26,y,9,8,dark);
      oval(26,y,6,6,y===16?'#ec4931':gold);
      oval(26,y,4,4,swing?'white':y===16?'#ff8932':cream);
      rect(23,y-3,3,3,'#ffffff');
      rect(13,y-9,26,2,'#bd8453');
    }
    return c;
  }
  if (id === 'railkeeper') {
    const steel='#425368', rust='#a94932', edge='#93a4a5', y=swing?2:0;
    for(const k of [-1,1]){
      const x=26+k*11;
      oval(x,52,9,8,dark);
      oval(x,52,6,6,rust);
      oval(x,52,3,3,gold);
      rect(x-5,51,11,2,edge);
      rect(x-3,10,6,17,dark);
      rect(x-5,9,10,4,dark);
      rect(x-4,12,8,2,gold);
      oval(x+2,6,4,2,'#79838f');
      oval(x-1,3,3,2,'#a9adad');
    }
    rect(8,22+y,36,22,dark);
    rect(10,23+y,32,16,steel);
    rect(12,16+y,28,16,dark);
    rect(14,18+y,24,12,steel);
    rect(9,15+y,34,4,dark);
    rect(12,16+y,28,2,gold);
    rect(15,22+y,22,6,dark);
    for(const k of [-1,1]){
      rect(22+k*6,23+y,8,3,'#86f6ee');
      oval(26+k*18,35+y,7,9,dark);
      oval(26+k*18,35+y,5,7,rust);
      rect(23+k*18,32+y,6,2,gold);
    }
    rect(5,39+y,42,11,dark);
    rect(7,40+y,38,7,rust);
    for(let i=0;i<7;i++)rect(10+i*5,42+y,2,5,gold);
    oval(26,36+y,9,9,dark);
    oval(26,36+y,7,7,gold);
    oval(26,36+y,5,5,swing?'#ffffff':cream);
    rect(9,51,34,2,edge);
    return c;
  }
  if (id === 'mud') {
    const y = swing ? 27 : 34;
    for (const k of [-1, 1]) {
      stitch(24 + 6 * k, y - 9, k * 0.61, -1, 11, '#456345', 3);
      stitch(24 + 9 * k, y - 16, k * 0.61, -1, 7, '#ca9947', 3);
      oval(25 + k * 14, y + 9, 7, 10, dark);
      oval(25 + k * 14, y + 9, 6, 8, '#675244');
      oval(25 + k * 14, y + 5, 5, 3, '#a4835b');
    }
    oval(25, 54, 21, 6, dark);
    oval(25, 53, 19, 5, '#765548');
    oval(25, y + 5, 14, 16, dark);
    oval(25, y + 5, 13, 14, '#604a45');
    oval(25, y - 3, 12, 6, '#918054');
    oval(23, y - 7, 9, 4, '#76915b');
    rect(14, y, 23, 8, dark);
    for (const k of [-1, 1]) {
      rect(23 + 6 * k, y + 1, 5, 4, '#93ffe0');
      stitch(22 + 6 * k, y + 12, k * 1.4, 1, 5, '#9d7d52', 3);
    }
    return c;
  }
  if (id === 'warden') {
    const stone = '#537b86',
      shadow = '#344764',
      rim = '#9fc7bc',
      moss = '#83ab61',
      ice = '#9effff';
    for (const k of [-1, 1]) {
      const x = 26 + k * 8;
      rect(x - 6, 39, 12, 22, dark);
      rect(x - 5, 40, 10, 19, shadow);
      rect(x - 5, 46, 10, 7, stone);
      rect(x - 5, 46, 9, 2, rim);
      rect(x - 6, 54, 12, 2, gold);
      rect(x - 7, 57, 14, 4, stone);
      rect(x - 7, 57, 14, 1, moss);
      oval(x + k * 4, 30, 8, 10, dark);
      oval(x + k * 4, 30, 7, 8, stone);
      rect(x + k * 4 - 5, 23, 10, 3, rim);
    }
    rect(14, 18, 24, 26, dark);
    rect(16, 20, 20, 22, shadow);
    rect(17, 19, 18, 9, stone);
    rect(18, 7, 16, 15, dark);
    rect(20, 8, 12, 12, stone);
    rect(16, 6, 20, 6, dark);
    rect(17, 7, 18, 3, rim);
    rect(17, 6, 10, 3, moss);
    rect(19, 9, 3, 5, moss);
    rect(24, 4, 4, 7, gold);
    rect(20, 13, 12, 4, dark);
    rect(21, 14, 10, 2, ice);
    for (let i = 0; i < 3; i++) rect(18 + i * 2, 22 + i * 3, 16 - i * 4, 2, gold);
    for (const k of [-1, 1]) {
      const x = 26 + k * 17,
        y = swing ? 19 : 32;
      stitch(x - 3, y + 5, -k * 0.43, 1, 38 - y, dark, 7);
      stitch(x - 2, y + 5, -k * 0.43, 1, 38 - y, stone, 5);
      oval(x, y + 5, 6, 4, dark);
      oval(x, y + 4, 5, 3, rim);
      oval(x, y, 8, 5, dark);
      oval(x, y, 7, 4, gold);
      rect(x - 8, y - 4, 16, 5, dark);
      rect(x - 7, y - 3, 14, 2, swing ? ice : shadow);
      rect(x - 8, y, 16, 2, cream);
    }
    for (let i = 0; i < 4; i++) rect(20 + i * 3, 34, 2, 6, ice);
    for (const k of [-1, 1]) {
      rect(24 + k * 8, 45, 4, 2, ice);
      rect(22 + k * 8, 50, 8, 1, rim);
      rect(25 + k * 8, 52, 2, 3, dark);
      stitch(26 + k * 5, 11, k * 0.75, -1, 5, shadow, 1);
      stitch(25 + k * 10, 20, k, -0.25, 5, moss, 2);
      rect(25 + k * 14, 21, 2, k === 1 ? 4 : 7, moss);
      rect(25 + k * 15, 28, 4, 1, shadow);
      rect(25 + k * 8, 38, 2, 3, gold);
    }
    return c;
  }
  if (id === 'brine') {
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = 24 + k * (10 + i * 3),
          y = 47 - i * 3 + k * foot;
        stitch(x, y, k, 1.5, 8, dark, 4);
        stitch(x + 1, y, k, 1.5, 7, '#df7147');
      }
      const x = 25 + k * 18,
        y = swing ? 19 : 31 + k * foot;
      stitch(x, y, -k * 0.45, 1, 44 - y, dark, 5);
      stitch(x + 1, y, -k * 0.45, 1, 44 - y, gold, 2);
      oval(x, y, 7, 9, dark);
      oval(x, y, 6, 7, '#278b99');
      rect(x - 5, y - 5, 10, 5, '#7dfff0');
      rect(x - 2, y - 10, 4, 8, dark);
    }
    oval(25, 43, 16, 12, dark);
    oval(25, 43, 14, 10, '#98394b');
    oval(25, 40, 14, 8, '#ed7842');
    oval(25, 36, 9, 3, gold);
    for (const k of [-1, 1]) {
      const x = 25 + k * 7;
      oval(x, 42, 4, 5, dark);
      rect(x - 1, 39, 3, 5, '#96fff9');
      rect(x - 1, 48, 3, 2, cream);
    }
    return c;
  }
  for (const k of [-1, 1]) {
    const x = 26 + (side ? k * (2 + foot * 5) : k * 5) + (swing ? k * 3 : 0);
    const y = 59 - (foot === k ? 3 : 0);
    rect(x - 3, 42, 6, y - 42, dark);
    rect(x - 2, 47, 4, 7, shade);
    rect(x - 3, y - 7, 6, 6, '#683939');
    rect(x - 3, y - 7, 6, 1, gold);
    rect(x - 3 + (side ? 2 : k), y - 3, 7, 4, dark);
    rect(x - 2 + (side ? 2 : k), y - 3, 4, 1, '#b1694c');
  }
  g.save();
  g.translate(swing ? 2 : 0, Math.abs(foot) + (swing ? 2 : 0));
  // Trailing cloak, stitched hem, lapels and belt.
  for (let j = 0; j < 20; j++) {
    const w = 8 + Math.floor(j / 3),
      x = 25 - (side ? Math.floor(j / 3) : 0);
    rect(x - w, 31 + j, 2 * w, 1, j === 18 ? gold : shade);
    rect(x - w + 1, 31 + j, 3, 1, coat);
  }
  oval(26, 39, side ? 7 : 10, 11, coat);
  rect(22, 34, 7, 12, reader ? '#e7cfa0' : edge);
  rect(17, 42, 18, 4, '#542e32');
  rect(18, 42, 16, 1, '#ac633c');
  rect(side ? 29 : 24, 42, 4, 3, gold);
  for (let k = 0; k < 3; k++) rect(25, 33 + 3 * k, 2, 1, cream);
  if (back) {
    oval(26, 39, 9, 10, shade);
    stitch(19, 35, 1, 0.9, 14, gold);
  }
  const arm = (x: number, y: number) => {
    oval(x, y, 4, 6, shade);
    oval(x - 1, y - 2, 3, 4, coat);
    rect(x - 3, y + 2, 6, 2, gold);
    rect(x - 2, y + 4, 4, 3, skin);
    rect(x - 1, y + 4, 2, 2, shine);
  };
  arm(side ? 19 - foot * 4 : 15, 37 - foot * 2);
  const ax = swing ? 41 : side ? 32 + foot * 4 : 37,
    ay = swing ? 29 : 37 + foot * 2;
  if (swing) {
    stitch(30, 35, 1, -0.5, 11, coat, 5);
    stitch(32, 34, 1, -0.5, 9, edge);
  }
  if (!back) {
    if (hunter) {
      stitch(ax - 4, ay - 9, 0.65, 1, 11, '#b6703f');
      stitch(ax + 3, ay + 2, -0.65, 1, 12, gold);
      rect(ax - 4, ay - 9, 1, 23, cream);
    }
    if (porter) {
      rect(ax - 1, ay - 3, 7, 10, gold);
      rect(ax, ay - 2, 5, 8, cream);
      rect(ax + 1, ay, 3, 2, '#91393e');
    }
    if (engineer) {
      rect(ax + 1, ay - 6, 2, 15, gold);
      rect(ax - 2, ay - 6, 8, 2, cream);
      for (const i of [-2, 4]) rect(ax + i, ay - 13, 2, 8, '#91e1ea');
    }
    if (reader) {
      rect(ax - 4, ay - 4, 11, 14, '#462542');
      rect(ax - 3, ay - 4, 8, 12, '#843e5a');
      rect(ax - 3, ay - 4, 8, 2, cream);
      rect(ax, ay, 2, 5, gold);
      rect(ax - 1, ay + 1, 4, 2, gold);
    }
  }
  arm(ax - 1, ay);
  // Neck wrap and loose ends.
  oval(25, 31, 11, 4, shade);
  oval(26, 30, 10, 3, scarf);
  rect(21, 32, 7, 2, scarf);
  rect(19, 30, 5, 2, cream);
  stitch(18, 31, side ? -0.85 : -0.4, 1, 10, scarf, 3);
  oval(29, 33, 2, 2, gold);
  rect(29, 32, 1, 2, cream);
  // Hair and face.
  const cx = side ? 30 : 26;
  if (engineer || reader) {
    const bx = side ? 16 : 25;
    oval(bx, 11, 9, 8, hair);
    oval(bx - 1, 9, 8, 6, locks);
    for (const [x, y] of [
      [-7, 0],
      [0, -3],
      [6, -2],
      [9, 3],
      [-5, 7],
    ]) {
      oval(bx + x, 9 + y, 4, 4, locks);
      rect(bx + x - 2, 7 + y, 3, 1, light);
    }
    rect(bx - 6, 14, 14, 2, gold);
  }
  oval(25, 20, 13, 12, hair);
  oval(25, 18, 12, 10, locks);
  if (!back) {
    oval(cx, 22, side ? 9 : 10, 8, skin);
    oval(cx + 1, 23, side ? 8 : 9, 6, shine);
    if (side) {
      oval(23, 24, 3, 3, skin);
      rect(39, 23, 2, 2, shine);
    }
    for (const x of side ? [35] : [21, 30]) {
      rect(x - 1, 20, 4, 1, hair);
      rect(x, 22, 3, 4, dark);
      rect(x, 24, 2, 2, coat);
      rect(x, 22, 1, 1, '#fffcd5');
      rect(x - 1, 26, 3, 1, skin);
      if (reader) {
        rect(x - 2, 21, 7, 1, '#9e644c');
        rect(x - 2, 26, 7, 1, '#9e644c');
        for (const i of [-2, 4]) rect(x + i, 22, 1, 4, gold);
      }
    }
    rect(cx + (side ? 5 : -1), 28, 3, 1, lip);
    if (porter)
      for (let x = 0; x < 6; x++) rect(cx - 5 + 2 * x, 29 - (x === 0 || x === 5 ? 1 : 0), 1, 1, hair);
  }
  if (!back) {
    for (let j = 0; j < 5; j++) {
      const x = 14 + j * 4;
      stitch(x, 15, -0.5, 1, 8 - j, locks, 3);
      rect(x, 16, 2, 2, light);
    }
    stitch(33, 15, 0.65, 1, 5, locks, 3);
  }
  if (hunter || reader) {
    const x = back ? 24 : 14;
    for (let i = 0; i < 5; i++) {
      const bx = x + (i % 2) * 2 - Math.floor(i / 3) * foot;
      oval(bx, 24 + 4 * i, 3, 3, hair);
      rect(bx - 2, 23 + 4 * i, 4, 3, locks);
      rect(bx - 2, 23 + 4 * i, 2, 1, light);
    }
    rect(x - 2, 42, 6, 2, gold);
  }
  if (hunter) {
    for (let j = 0; j < 14; j++) {
      const w = 2 + j;
      rect(11, 4 + j, w + Math.floor(j * 0.9), 1, shade);
      rect(11 + j, 4 + j, w, 1, coat);
    }
    stitch(12, 17, 1, -0.22, 23, gold);
    stitch(15, 16, 0.75, -1, 13, cream, 3);
    stitch(13, 16, 0.65, -1, 10, '#cc9154');
    rect(13, 17, 5, 3, gold);
    rect(14, 17, 2, 2, cream);
  }
  if (porter) {
    rect(15, 6, 22, 12, shade);
    rect(17, 5, 17, 10, coat);
    rect(19, 6, 10, 2, edge);
    rect(15, 13, 22, 3, gold);
    oval(26, 17, 19, 3, shade);
    rect(8, 16, 37, 2, coat);
    rect(9, 16, 30, 1, edge);
    rect(28, 9, 7, 9, gold);
    rect(29, 10, 5, 7, cream);
    rect(30, 12, 3, 2, shade);
  }
  if (engineer) {
    rect(13, 15, 24, 3, '#753e32');
    for (const x of side ? [28, 37] : [20, 31]) {
      oval(x, 15, 5, 4, gold);
      oval(x, 15, 4, 3, shade);
      rect(x - 2, 13, 4, 2, '#7ac7d8');
      rect(x - 2, 13, 2, 1, cream);
    }
  }
  if (reader) {
    stitch(12, 16, 1, -0.65, 9, gold);
    oval(14, 16, 2, 2, cream);
  }
  g.restore();
  // Single-pixel keyline.
  const img = g.getImageData(0, 0, 52, 64),
    data = img.data,
    copy = data.slice();
  for (let i = 0; i < 52 * 64; i++)
    if (!copy[i * 4 + 3] && [1, -1, 52, -52].some((d) => copy[(i + d) * 4 + 3]))
      data.set([26, 18, 32, 255], i * 4);
  g.putImageData(img, 0, 0);
  return c;
}
