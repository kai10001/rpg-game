// Pixel clusters on the same 52 × 64 grid as the original two leads.
// The torso, feet, hair and held prop move independently. Right is mirrored for left.
const palettes = {
  sefi: ['#194142', '#276457', '#67a577', '#512b28', '#9e492a', '#eb9144', '#f0d394'],
  keel: ['#48213d', '#872d44', '#c4574c', '#30202b', '#543635', '#945234', '#f6af38'],
  ido: ['#1b2c52', '#275487', '#478abe', '#241c31', '#432a3f', '#81434a', '#ff6345'],
  frey: ['#462759', '#6a4682', '#b080be', '#72518a', '#b191c1', '#ffe4f8', '#ffe9bb'],
};
export function castFrame(id: string, frame: number, dir: number) {
  if (id !== 'brine' && id !== 'mud' && id !== 'warden' && id !== 'signal' && id !== 'railkeeper' && id !== 'inkblot' && id !== 'frostback' && id !== 'wirebeast' && !Object.hasOwn(palettes, id)) return;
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
