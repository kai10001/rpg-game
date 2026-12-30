// Small silhouettes are drawn on the same 52 x 64 grid on the board and in combat.
type Rect = (x: number, y: number, w: number, h: number, c: string) => void;
export function drawVigil(id: string, foot: number, swing: boolean, r: Rect, oval: Rect) {
  const night = '#19172b',
    plum = '#482450',
    iron = '#536184',
    brass = '#b75c36',
    gold = '#ffc564',
    milk = '#ffedba',
    red = '#db314a',
    teal = '#348688',
    mint = '#8effe2',
    orchid = '#bc79de',
    fire = '#ff6a28';
  const d = foot + (swing ? 3 : 0),
    sides = [-1, 1];
  const line = (u: number, v: number, x: number, y: number, w: number, c: string) => {
    const len = Math.max(Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= len; i++)
      r(Math.round(u + ((x - u) * i) / len), Math.round(v + ((y - v) * i) / len), w, w, c);
  };
  const mask = (x: number, y: number, c: string) => {
    oval(x, y, 9, 6, night);
    for (const s of sides) line(x + s * 2, y, x + s * 6, y - 2, 2, c);
  };
  const gear = (x: number, y: number, a: number, c: string) => {
    for (let i = 0; i < 8; i++)
      r(
        x + Math.round(a * Math.sin((i * Math.PI) / 4)) - 2,
        y + Math.round(a * Math.cos((i * Math.PI) / 4)) - 2,
        5,
        5,
        brass,
      );
    oval(x, y, a, a, c);
    oval(x, y, a - 2, a - 2, plum);
    line(x, y, x + 3, y - a + 3, 2, milk);
    line(x, y, x - 4, y, 2, gold);
  };
  if (id === 'tickcrow' || id === 'waxmoth') {
    const bird = id === 'tickcrow';
    for (const s of sides) {
      for (let i = 0; i < 5; i++) {
        const x = 26 + s * (8 + 3 * i),
          y = 19 - i * 2 + d;
        if (bird) {
          r(x - 2, y, 5, 24 - i * 2, night);
          r(x - 1, y + 2, 3, 17 - i * 2, iron);
          r(x - 1, y, 3, 3, gold);
        } else {
          oval(x, 25 - i * 2 + d, 4, 13, plum);
          oval(x, 25 - i * 2 + d, 3, 11, i % 2 ? brass : gold);
          oval(x, 39 + Math.round(i * 0.7) - d, 4, 7, red);
          oval(x, 39 - d, 3, 5, milk);
        }
      }
      if (!bird) {
        oval(26 + s * 16, 19 + d, 4, 5, plum);
        oval(26 + s * 16, 19 + d, 2, 3, mint);
      }
      line(25 + 4 * s, 19 - d, 26 + 10 * s, 6 - d, 2, brass);
    }
    oval(26, 34 - d, 9, 17, night);
    mask(26, 22 - d, bird ? gold : mint);
    if (bird) {
      gear(26, 39 - d, 8, gold);
      line(31, 24 - d, 41, 27 - d, 3, brass);
      line(31, 23 - d, 41, 26 - d, 2, gold);
    } else for (let i = 0; i < 4; i++) r(21 + i, 31 + i * 5 - d, 11 - i * 2, 3, i % 2 ? gold : milk);
  } else if (id === 'crumbghost') {
    for (let i = 0; i < 12; i++)
      oval(26 + Math.round(Math.sin(i * 1.5) * i * 0.87), 33 + i * 2 - d, 12 - i, 4, i % 3 ? brass : gold);
    oval(26, 27 - d, 16, 15, brass);
    oval(26, 25 - d, 15, 14, gold);
    for (const s of sides) {
      line(25 + s * 5, 13 - d, 21 + s * 5, 19 - d, 3, milk);
      oval(26 + s * 14, 40 + d, 5, 6, gold);
    }
    mask(26, 27 - d, fire);
    for (let i = 0; i < 7; i++) r(4 + 7 * i, 46 + (i % 3) * 5, 3, 3, gold);
  } else if (id === 'mooringcrab' || id === 'spoolroot' || id === 'stringwolf') {
    const crab = id === 'mooringcrab',
      wolf = id === 'stringwolf';
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const x = 26 + s * (11 + 3 * i),
          y = 51 - i * 3 + s * foot;
        line(25 + s * 5, 36, x, y - 8, 4, plum);
        line(x, y - 8, x + s * 3, y + 2, 3, crab ? teal : brass);
        line(x, y + 1, x + s * 3, y + 3, 2, milk);
      }
      if (crab) {
        oval(26 + 18 * s, 24 + d, 7, 10, red);
        oval(26 + 19 * s, 16 + d, 3, 6, night);
        line(26 + 18 * s, 28 + d, 26 + s * 11, 36, 3, brass);
      } else if (wolf) {
        line(26 + s * 5, 18, 26 + s * 14, 4 + d, 5, night);
        for (let i = 0; i < 3; i++)
          line(25 + s * 13, 33, 25 + s * 21, 7 + i * 7 + d, 2, i === 1 ? gold : orchid);
      } else {
        line(25 + 9 * s, 37, 25 + 18 * s, 15 + d, 4, brass);
        r(26 + 18 * s - 4, 11 + d, 9, 18, milk);
        for (let i = 0; i < 3; i++) r(26 + 18 * s - 5, 11 + 8 * i + d, 11, 3, red);
      }
    }
    oval(26, 32 - d, 14, 13, wolf ? night : crab ? teal : brass);
    if (wolf) {
      oval(26, 23 - d, 12, 14, plum);
      r(21, 25 - d, 11, 16, iron);
      r(23, 33 - d, 7, 5, night);
      for (const s of sides) r(25 + s * 4, 38 - d, 2, 5, milk);
    } else for (let i = 0; i < 4; i++) line(15, 24 + 4 * i - d, 35, 19 + 4 * i - d, 3, crab ? gold : milk);
    mask(26, (wolf ? 21 : 32) - d, wolf ? gold : mint);
  } else {
    const hour = id === 'hourgate',
      kiln = id === 'kilnshade',
      guard = id === 'sealguard',
      shade = id === 'shiftshade',
      pilot = id === 'wakepilot';
    const base = hour ? brass : kiln ? red : guard ? iron : shade ? orchid : pilot ? teal : milk;
    for (const s of sides) {
      const x = 26 + s * 15;
      r(21 + s * 7, 39 + s * foot, 11, 20, night);
      r(20 + s * 7, 52 + s * foot, 13, 6, base);
      oval(x, 34 + d, 8, 13, night);
      oval(x, 32 + d, 7, 11, base);
      r(x - 5, 39 + d, 11, 10, brass);
      r(x - 6, 41 + d, 13, 4, gold);
    }
    r(15, 21 - d, 23, 27, night);
    r(17, 23 - d, 19, 23, base);
    if (hour || shade) {
      gear(26, 32 - d, 10, hour ? gold : mint);
      for (const s of sides) line(24 + 12 * s, 17 - d, 24 + 20 * s, 5, 3, base);
    } else if (kiln) {
      oval(26, 34 - d, 8, 10, night);
      for (let j = -2; j <= 2; j++)
        r(25 + j * 3, 32 - d + (j % 2) * 4, 3, 10 - (j % 2) * 4, j % 2 ? fire : gold);
      for (const s of sides) r(21 + 10 * s, 6, 8, 16, brass);
    } else if (guard) {
      r(20, 23 - d, 12, 20, milk);
      for (let i = 0; i < 4; i++) r(22, 25 + i * 3 - d, 6, 1, night);
      r(25, 36 - d, 5, 5, red);
    } else if (pilot) {
      line(13, 44, 38, 21, 3, gold);
      r(7, 6, 3, 51, brass);
      r(4, 7, 9, 11, mint);
      r(2, 4, 13, 4, night);
    } else for (let j = 0; j < 5; j++) line(17, 25 + j * 4 - d, 33, 20 + j * 4 - d, 2, brass);
    oval(26, 16 - d, 12, 11, base);
    mask(26, 17 - d, kiln ? fire : mint);
    if (guard || pilot) {
      r(10, 8 - d, 32, 6, night);
      r(13, 5 - d, 26, 5, base);
      r(24, 6 - d, 5, 6, gold);
    }
    if (shade) for (let i = 0; i < 5; i++) r(6 + i * 9, 55 - (i % 3) * 3, 4, 4, mint);
    if (id === 'gauzegiant') line(15, 16 - d, 34, 11 - d, 4, milk);
  }
}

export function vigilArena(id: string) {
  const n = +id.slice(-2),
    guard = id.startsWith('stand'),
    phase = guard ? '#ffceb0' : '#92ffe9';
  const repeat = (count: number, fn: (i: number) => string) =>
    Array.from({ length: count }, (_, i) => fn(i)).join('');
  const [wall, floor] = [
    ['#602d53', '#8a5664'],
    ['#732935', '#a75432'],
    ['#263461', '#535477'],
    ['#165568', '#3b7272'],
    ['#252851', '#82476a'],
    ['#40224f', '#7d3961'],
  ][n - 24];
  const location = () => {
    switch (n) {
      case 24:
        return `<g transform="translate(320 110)">
       <circle r="119" fill="#32203d" stroke="#ad693b" stroke-width="8"/>
       <circle r="100" fill="none" stroke="${phase}" stroke-width="5" stroke-dasharray="2 8.47"/>
       ${repeat(13, (i) => `<path transform="rotate(${(i * 360) / 13})" d="M0 -89L5 -77 0 -68 -5 -77Z" fill="#ffbe5b"/>`)}
       <path transform="rotate(${guard ? 48 : -92})" d="M-4 22V-70l4 -8 4 8V22Z" fill="${phase}"/>
       <circle r="10" fill="#e88036"/></g>
       ${repeat(32, (i) => `<path transform="translate(${i * 21} ${79 + Math.sin(i * 2.1) * 61}) rotate(${i * 45})" d="M-8 0L0 -5 9 0 0 4Z" fill="${i % 2 ? '#fd8532' : '#e04a36'}"/>`)}`;
      case 25:
        return repeat(
          5,
          (i) => `<g transform="translate(${i * 141 - 22},14)">
       <path d="M0 137V60a60 60 0 0 1 120 0V137" fill="#3d1831" stroke="#b04e34" stroke-width="10"/>
       <path fill="url(#embers)" d="M10 134L18 71 37 110 55 ${guard ? 33 : 62} 65 87 81 59 90 98 107 80 111 134Z"/>
       <path d="M0 124H120M14 99V130M39 99V130M67 99V130M95 99V130" stroke="#321d31" stroke-width="8"/></g>`,
        );
      case 26:
        return repeat(
          11,
          (i) => `<g transform="translate(${i * 61 - 10} ${(i % 2) * 15})">
       <path d="M0 0H55V150H0Z" fill="#452b46"/><path d="M5 30H50V113L27 125 5 113Z" fill="${i === 5 ? phase : '#d39972'}"/>
       <path d="M14 54H41M14 65H41M14 76H31" stroke="#55354a" stroke-width="4"/><rect x="24" y="89" width="18" height="18" fill="#ac3444"/></g>`,
        );
      case 27:
        return (
          `<path stroke="#93664c" stroke-width="8" d="M0 44 Q320 87 640 44"/>` +
          repeat(
            12,
            (
              i,
            ) => `<g transform="translate(${i * 58 - 17} ${42 + 22 * Math.sin(i * 0.29)}) rotate(${i % 2 ? 5 : -5})">
       <path d="M0 0H48V${69 + (i % 3) * 11}L0 78Z" fill="${i % 3 ? '#b2dfcc' : '#478e87'}"/>
       <path d="M0 58H48M24 16V45M11 30H37" stroke="#bd3c4d" stroke-width="6"/>
       <path d="M8 -8V12M40 -8V12" stroke="#eac06b" stroke-width="6"/></g>`,
          )
        );
      case 28:
        return `<circle cx="321" cy="49" r="69" fill="#f5e9bb"/><circle cx="342" cy="39" r="62" fill="#322652"/>
       <path d="M0 86H640V159H0Z" fill="#373781"/>
       ${repeat(40, (i) => `<path d="M${(i * 53) % 640} ${93 + ((43 * i) % 50)}h${24 + (i % 5) * 9}" stroke="${i % 3 ? '#886ea9' : '#ffc776'}" stroke-width="3"/>`)}
       ${repeat(4, (i) => `<path d="M${i * 165 + 65} 159V45" stroke="#392238" stroke-width="14"/>`)}
       <path d="M60 60q80 68 165 0t165 0t170 0" fill="none" stroke="#df9560" stroke-width="4"/>`;
      default:
        return repeat(
          13,
          (i) => `<g transform="translate(${24 + i * 49} ${i === 6 ? 61 : 26 + Math.sin(i * 0.52) * 10})">
       <path d="M-21 140V13L0 0 21 13V140Z" stroke="#b47753" stroke-width="3" fill="#261935"/>
       <path d="M-6 85V55H6V85Z" fill="#ffd797"/><path d="M-4 53Q-10 46 2 32Q11 51 -4 53" fill="${phase}"/>
       <path d="M-18 90H18" stroke="#f3ae55" stroke-width="4"/></g>`,
        );
    }
  };
  return `<svg class="ink-floor" data-vigil="${id}" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
  <defs><linearGradient id="embers" x2="0" y2="1"><stop stop-color="#fd4126"/><stop offset="1" stop-color="#ffdb71"/></linearGradient>
  <linearGradient id="watchFloor" x2="0" y2="1"><stop stop-color="${floor}"/><stop offset="1" stop-color="#201933"/></linearGradient></defs>
  <rect width="640" height="170" fill="${wall}"/>${location()}
  <path d="M0 150H640V360H0Z" fill="url(#watchFloor)" stroke="#d69763" stroke-width="4"/>
  <g fill="none" opacity=".37" stroke="#241633" stroke-width="3">
  ${repeat(17, (i) => `<path d="M${i * 40} 151L${320 + (i - 8) * 117} 360"/>`)}<path d="M0 173H640M0 204H640M0 246H640M0 310H640"/></g>
  <ellipse cx="318" cy="256" rx="225" ry="62" fill="none" stroke="${phase}" stroke-dasharray="7 6" opacity=".48"/>
  </svg>`;
}

// Preserve Loren's face and cuirass. Leave the sword off his lap on his first night off.
export function seatedLoren(standing: HTMLCanvasElement) {
  const seat = document.createElement('canvas');
  seat.width = 52;
  seat.height = 64;
  const c = seat.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const edge = '#1b1623',
    cloak = '#393549',
    iron = '#827068',
    gold = '#dda566',
    strap = '#654334';
  rect(12, 39, 29, 10, edge);
  rect(11, 43, 31, 5, cloak);
  rect(14, 47, 25, 3, strap);
  c.drawImage(standing, 14, 4, 26, 34, 14, 11, 26, 34);
  for (const side of [-1, 1]) {
    const leg = 26 + side * 8;
    // Bent greaves and outward-facing boots below the front of the cushion.
    rect(leg - 4, 44, 9, 15, edge);
    rect(leg - 3, 47, 7, 10, strap);
    rect(leg - 2, 48, 5, 6, iron);
    rect(leg - 2, 51, 5, 1, edge);
    rect(leg - 4 + (side < 0 ? -2 : 0), 56, 11, 5, edge);
    rect(leg - 3 + (side < 0 ? -2 : 0), 57, 9, 2, strap);
    rect(leg - 4, 42, 9, 7, edge);
    rect(leg - 3, 43, 7, 5, cloak);
    rect(leg - 2, 43, 5, 3, iron);
    rect(leg - 1, 43, 3, 1, gold);
    const hand = 26 + side * 6;
    rect(hand - 3, 38, 7, 5, edge);
    rect(hand - 2, 39, 5, 3, strap);
    rect(hand - 1, 39, 3, 1, gold);
    rect(26 + side * 11 - 2, 35, 5, 6, iron);
    rect(26 + side * 11 - 2, 36, 5, 1, gold);
  }
  return seat;
}
