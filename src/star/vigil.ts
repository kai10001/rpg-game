import type { MapDefinition, Site, Structure } from './maps';
import { cases, clues } from './inquiry';
import { runeName } from './runes';
import { reachId, section, stops } from './voyages';

type Point = [x: number, z: number];
type Post = [name: string, x: number, z: number];
type Worker = [id: string, name: string, x: number, z: number, art: string];
type Trace = [
  id: string,
  name: string,
  x: number,
  z: number,
  model: NonNullable<Site['detail']>['model'],
  text: string,
];
type Shift = {
  // From the north gate to the south gate. The ground, chart and route finder share this outline.
  widths: number[];
  stair: number;
  cuts: (x: number, z: number, extended: boolean) => boolean;
  walk: (x: number, z: number) => boolean;
  across?: boolean;
  hearth: Post;
  find: Point;
  end: Post;
  seals: [Post, Post, Post];
  stash: Post;
  scout: Worker;
  guard: Worker;
  locals: Worker[];
  traces: Trace[];
  inquiry?: [Point, Point, Point, Point];
  solids: Structure[];
};
function lanes(...lines: Point[][]) {
  const points = new Set<number>();
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [x, z] = line[i];
      for (let u = Math.min(a, x); u <= Math.max(a, x); u++)
        for (let v = Math.min(b, z); v <= Math.max(b, z); v++) points.add(32 * u + v);
    }
  return (x: number, z: number) => points.has(32 * x + z);
}
export const shifts: Record<number, Shift> = {
  24: {
    widths: [1, 4, 7, 8, 9, 9, 9, 10, 11, 11, 11, 11, 11, 10, 10, 10, 9, 9, 8, 6, 4, 2, 1],
    stair: -5,
    cuts(x, z, on) {
      const r = Math.max(Math.abs(x), Math.abs(z + 1));
      if (r === 2 || r === 3) return !((x < 0 && z === -1) || (on && z > 0 && x === 0));
      return z === -5 && Math.abs(x) !== 6;
    },
    walk: lanes(
      [
        [0, 11],
        [0, -1],
        [-6, -1],
      ],
      [
        [-7, 7],
        [6, 7],
        [6, -6],
        [-6, -6],
        [-6, 7],
      ],
      [
        [-7, 4],
        [7, 4],
      ],
      [
        [0, -6],
        [0, -11],
      ],
      [
        [6, -1],
        [9, -1],
      ],
    ),
    hearth: ['報時亭的星燈', 2, 9],
    find: [0, 7],
    end: ['鐘心的第十四次落葉', 0, -1],
    seals: [
      ['日影釘', -6, 4],
      ['停擺的南針', 1, 4],
      ['北階的報時燈', 6, -6],
    ],
    stash: ['鴉巢下的修燈箱', -9, -2],
    scout: ['raid24', '啄秒哨鴉', -7, 0, 'tickcrow'],
    guard: ['stand24', '第十三響的守門者', 0, -7, 'hourgate'],
    locals: [
      ['sweepHand', '掃街人阿禾', -4, 7, 'resident-a'],
      ['lampWidow', '補燈的蘇婆婆', 5, 6, 'resident-b'],
      ['kiteChild', '追葉子的小初', 8, -1, 'apprentice'],
    ],
    traces: [
      [
        'tinWing',
        '卡在欄杆的錫翅',
        -5,
        -6,
        'glove',
        '有一道淺淺的摺痕。鉛筆寫的「初」字只剩一半，下面畫著東邊報時亭。',
      ],
      [
        'oldNoon',
        '改過十三次的午市牌',
        7,
        7,
        'board',
        '「落葉時收攤。」底下刻了十三道短痕。最後一道旁邊，有人用粉筆寫了「那我們就多賣一碗」。',
      ],
    ],
    solids: [
      [-5, 5, 3, 1, 'bench'],
      [5, 5, 3, 1, 'cart'],
      [-4, 8, 1, 1, 'streetLamp'],
      [3, 7, 1, 1, 'plant'],
      [-8, -4, 3, 1, 'tree'],
      [8, -3, 3, 1, 'bellFrame'],
      [-4, -8, 3, 1, 'bench'],
      [4, -8, 3, 1, 'tree'],
      [-9, 3, 1, 1, 'plant'],
      [9, 4, 1, 1, 'streetLamp'],
      [-8, 6, 1, 1, 'plant'],
    ],
  },
  25: {
    widths: [1, 3, 5, 9, 10, 10, 10, 10, 10, 10, 9, 9, 9, 10, 10, 10, 10, 10, 9, 8, 4, 2, 1],
    stair: -5,
    across: true,
    cuts(x, z, on) {
      if (z === -5) return x !== -6 && x !== 6;
      if (z >= -4 && z <= 4 && (x === 1 || x === 2)) return !(on && z === -2);
      return x === -3 && z >= -4 && z <= 1 && z !== 0;
    },
    walk: lanes(
      [
        [0, 11],
        [0, 5],
        [-6, 5],
        [-6, -6],
        [6, -6],
        [6, 5],
        [0, 5],
      ],
      [
        [0, 5],
        [0, -2],
        [7, -2],
      ],
      [
        [-8, 0],
        [0, 0],
      ],
      [
        [0, -6],
        [0, -11],
      ],
      [
        [-8, 7],
        [7, 7],
      ],
    ),
    hearth: ['取餐窗的星燈', -2, 9],
    find: [0, 7],
    end: ['留給哥哥的軟麵包', 5, -2],
    seals: [
      ['揉麵槽', -6, 2],
      ['送盤軌', -1, -2],
      ['出爐單', 4, -6],
    ],
    stash: ['爐後的隔熱箱', 8, -7],
    scout: ['raid25', '偷屑追憶靈', -6, -2, 'crumbghost'],
    guard: ['stand25', '爐灰引路人', 6, -4, 'kilnshade'],
    inquiry: [
      [7, 0],
      [-6, 7],
      [-8, 0],
      [-1, 4],
    ],
    locals: [],
    traces: [
      [
        'sourJar',
        '儲糧架旁的老麵罐',
        -7,
        -6,
        'jar',
        '最舊的日期寫在罐底，後來每隔一天都畫一道線。斷了七年的那一段，有人把罐身抱得發亮。',
      ],
      [
        'warmShelf',
        '東南醒麵格',
        6,
        4,
        'loaf',
        '立牌上畫著從西北角取來的老麵罐。格子底下還有餘溫，像剛有人把手抽走。',
      ],
      [
        'seventhBib',
        '掛在矮鉤上的圍裙',
        -4,
        5,
        'cloth',
        '口袋縫了又縫，針腳卻一天比一天歪。裡頭有一張寫給米菈的字條。「今天我洗碗。左手也要休息。」',
      ],
    ],
    solids: [
      [-4, 6, 3, 1, 'counter'],
      [5, 6, 5, 1, 'shelf'],
      [-6, -8, 5, 1, 'sacks'],
      [6, -8, 5, 1, 'hearth'],
      [-2, -8, 3, 1, 'table'],
      [-8, -3, 1, 1, 'kegs'],
      [-5, 1, 3, 1, 'workbench'],
      [7, -1, 3, 1, 'hearth'],
      [4, 3, 3, 1, 'shelf'],
      [-2, 3, 1, 1, 'sacks'],
      [8, 3, 1, 1, 'kegs'],
    ],
  },
  26: {
    widths: [1, 4, 7, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 9, 5, 2, 1],
    stair: -2,
    cuts(x, z, on) {
      if (z === -2 || z === -3) return x !== -6 && !(on && x === 4);
      if (z >= 0 && z <= 4 && x === -3) return z !== 2;
      return z === -6 && Math.abs(x) < 4 && x !== 0;
    },
    walk: lanes(
      [
        [0, 11],
        [0, 2],
        [-6, 2],
        [-6, -5],
        [6, -5],
      ],
      [
        [-7, 6],
        [10, 6],
      ],
      [
        [0, 2],
        [4, 2],
        [4, -8],
        [-4, -8],
        [-4, -5],
      ],
      [
        [0, -5],
        [0, -11],
      ],
      [
        [4, 2],
        [8, 2],
        [8, 6],
      ],
    ),
    hearth: ['補眠處的星燈', 2, 9],
    find: [1, 6],
    end: ['值班表的後半張', 4, -5],
    seals: [
      ['叫醒鈴', -6, 3],
      ['交班簿', 4, 0],
      ['輪值銅牌', -4, -8],
    ],
    stash: ['封存的代班費', -9, -6],
    scout: ['raid26', '查姓無面衛', -6, -5, 'sealguard'],
    guard: ['stand26', '百年值夜殘像', 4, -7, 'shiftshade'],
    locals: [
      ['teaHand', '送夜茶的小祈', -4, 6, 'apprentice'],
      ['restGuard', '揉眼睛的守夜人', 7, 6, 'resident-c'],
      ['retiredClerk', '退休的謄錄員', -8, 1, 'resident-b'],
    ],
    traces: [
      [
        'breakBell',
        '只准響半刻的鈴',
        -5,
        1,
        'bell',
        '鈴舌上纏了厚厚一圈布。拉繩從這裡通到東邊值房，剛好夠叫醒一個人。',
      ],
      [
        'splitPay',
        '被劃掉的代班欄',
        8,
        -5,
        'paper',
        '第一年的工錢分成兩袋。第二年起只剩一袋，領錢的格子也從「名字」縮成了「姓」。',
      ],
    ],
    solids: [
      [10, 4, 3, 3, 'tower'],
      [-6, 5, 5, 1, 'tea'],
      [4, 5, 3, 1, 'bed'],
      [6, 3, 3, 1, 'bench'],
      [-8, 0, 3, 1, 'bellFrame'],
      [1, 0, 3, 1, 'desk'],
      [-6, -7, 3, 1, 'drawers'],
      [-2, -9, 3, 1, 'controls'],
      [7, -6, 3, 1, 'drawers'],
      [-5, 8, 3, 1, 'bench'],
      [7, 8, 1, 1, 'plant'],
      [-9, 4, 1, 1, 'kegs'],
    ],
  },
  27: {
    widths: [1, 3, 7, 9, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 8, 6, 4, 2, 1],
    stair: -2,
    across: true,
    cuts(x, z, on) {
      const a = Math.abs(x);
      return (a === 3 || a === 4) && z >= -7 && z <= 5 && z !== -5 && z !== 5 && !(on && z === 0);
    },
    walk: lanes(
      [
        [0, 11],
        [0, -11],
      ],
      [
        [-7, 5],
        [7, 5],
        [7, -5],
        [-7, -5],
        [-7, 5],
      ],
      [
        [-9, 0],
        [9, 0],
      ],
      [
        [-10, -3],
        [-7, -3],
      ],
      [
        [-6, -8],
        [6, -8],
      ],
    ),
    hearth: ['領布棚的星燈', 3, 9],
    find: [0, 7],
    end: ['兩人才能拆的結', 0, 0],
    seals: [
      ['裁樣板', 7, 4],
      ['洗布水槽', -6, 0],
      ['冷敷匣', 7, -5],
    ],
    stash: ['曬架後的醫藥箱', 9, -7],
    scout: ['raid27', '纏腕落木', -8, 2, 'spoolroot'],
    guard: ['stand27', '繃帶巨像', 6, -7, 'gauzegiant'],
    locals: [
      ['linenMedic', '包紮師芮姨', -8, -3, 'resident-b'],
      ['wrapHand', '送布的冬青', 4, 6, 'apprentice'],
      ['oneHand', '吊著手的鐘匠', -4, 6, 'resident-a'],
    ],
    traces: [
      [
        'practicePalm',
        '鐘匠的木手模',
        -6,
        5,
        'glove',
        '木手的掌心刻著一個彎箭頭，腕上還留著淺淺的勒痕。鐘匠說，西北工坊裡有另一半的圖樣。',
      ],
      [
        'oldMeasure',
        '從小到大的掌印',
        1,
        -6,
        'paper',
        '同一隻右手，隔年就往上印一回。排到最上面還是那麼小。旁邊另加了一隻大手的左半邊。',
      ],
    ],
    solids: [
      [-10, -5, 3, 3, 'tower'],
      [-7, -7, 3, 1, 'drying'],
      [-1, -8, 1, 1, 'bottles'],
      [1, -8, 1, 1, 'bottles'],
      [7, -4, 5, 1, 'drying'],
      [-8, -1, 3, 1, 'loom'],
      [8, 1, 3, 1, 'bed'],
      [-5, 7, 3, 1, 'bench'],
      [-9, 5, 1, 1, 'bottles'],
      [9, -1, 1, 1, 'kegs'],
      [-7, 6, 1, 1, 'plant'],
      [1, 4, 1, 1, 'shelf'],
      [5, 4, 1, 1, 'cart'],
      [9, 4, 1, 1, 'bottles'],
    ],
  },
  28: {
    widths: [1, 3, 6, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 9, 6, 3, 2, 1],
    stair: -4,
    cuts(x, z, on) {
      if (z >= -4 && z < 4) {
        if (x === 7 || (z >= -2 && z <= 1 && x >= 5 && x <= 9)) return false;
        if (z >= -1 && Math.abs(x) <= 2 && (z !== -1 || x <= 0)) return false;
        if (x <= -6 && z >= 1) return false;
        return !(on && x === -2 && z <= -2);
      }
      return z === -7 && x > 1 && x < 6;
    },
    walk: lanes(
      [
        [0, 11],
        [0, 0],
        [-2, 0],
        [-2, -6],
        [7, -6],
        [7, 5],
        [-8, 5],
        [-8, 1],
      ],
      [
        [-7, -6],
        [0, -6],
        [0, -11],
      ],
      [
        [-5, 7],
        [6, 7],
      ],
    ),
    hearth: ['候船廊的星燈', -2, 9],
    find: [0, 7],
    end: ['座位底下的扳手', -2, -5],
    seals: [
      ['繫纜閘', -7, 2],
      ['翻板座', -1, 0],
      ['對岸的引航燈', 5, -5],
    ],
    stash: ['纜樁下的打撈匣', 9, -1],
    scout: ['raid28', '噬纜泥甲', 7, 0, 'mooringcrab'],
    guard: ['stand28', '逆潮司夜人', -5, -6, 'wakepilot'],
    inquiry: [
      [-5, 5],
      [7, -2],
      [0, 3],
      [1, 1],
    ],
    locals: [
      ['pierAunt', '賣單程票的梁姨', -5, 7, 'resident-b'],
      ['ropeHand', '收纜水手小舵', 5, 6, 'resident-c'],
      ['boatBoy', '舉空鍋的小水手', -8, 3, 'apprentice'],
    ],
    traces: [
      [
        'potLadle',
        '遺落的長柄湯杓',
        -8,
        -5,
        'soup',
        '湯杓柄上烙了一艘小船。勺底敲出一圈圓坑，正好跟西南候船處那口鍋的邊緣一樣寬。',
      ],
      [
        'tideLedger',
        '只往回數的吃水線',
        8,
        4,
        'gauge',
        '水位越低，刻的年份越晚。再往下摸，最新一道刻痕旁有一個剛從霧鐘村學來的字。「家」。',
      ],
    ],
    solids: [
      [-6, 6, 3, 1, 'booth'],
      [5, 5, 3, 1, 'bench'],
      [-2, 5, 1, 1, 'kegs'],
      [9, 6, 3, 1, 'winch'],
      [-9, 2, 1, 1, 'kegs'],
      [-5, -8, 5, 1, 'booth'],
      [6, -8, 3, 1, 'beacon'],
      [2, -8, 1, 1, 'bellFrame'],
      [9, -6, 1, 1, 'kegs'],
    ],
  },
  29: {
    widths: [-1, 4, 6, 8, 10, 10, 11, 11, 11, 11, 10, 10, 10, 10, 10, 11, 11, 11, 11, 8, 6, 3, 1],
    stair: 2,
    cuts(x, z, on) {
      const a = Math.abs(x);
      if (z === 1 || z === 2) return a !== 6 && !(on && !x);
      if (z <= -2 && z >= -6 && a === 4) return z !== -4;
      return z === -8 && a >= 2;
    },
    walk: lanes(
      [
        [0, 11],
        [0, -11],
      ],
      [
        [-6, 6],
        [10, 6],
      ],
      [
        [-6, 6],
        [-6, -7],
        [6, -7],
        [6, 6],
      ],
      [
        [-10, -4],
        [9, -4],
      ],
      [
        [-3, 0],
        [3, 0],
      ],
      [
        [-3, -7],
        [-3, 0],
      ],
      [
        [3, -7],
        [3, 0],
      ],
    ),
    hearth: ['禮堂外的星燈', 2, 9],
    find: [0, 7],
    end: ['第十三把矮椅', 0, -2],
    seals: [
      ['席次簿', -6, 4],
      ['接班星盤', 0, 3],
      ['分燈油槽', 7, -5],
    ],
    stash: ['北鐘下的封蠟匣', -3, -9],
    scout: ['raid29', '吸燭燐蛾', -7, -3, 'waxmoth'],
    guard: ['stand29', '椅下斷弦獸', 0, -1, 'stringwolf'],
    locals: [
      ['candleHand', '換蠟的明叔', -4, 6, 'resident-c'],
      ['doorSinger', '守門的合唱員', 7, 6, 'resident-b'],
      ['chairMaker', '修椅腳的小木匠', -5, 3, 'apprentice'],
    ],
    traces: [
      [
        'lowWick',
        '矮椅旁的小燭杯',
        -2,
        -2,
        'candles',
        '杯底一圈黑，只有外沿還乾淨。東南禮堂裡那支最矮的蠟燭，尺寸應該正合適。',
      ],
      [
        'vigilStone',
        '西門下的奠基石',
        -9,
        -3,
        'stone',
        '「今夜我守，天亮便還。」後來補刻的「世代」二字深得多。銅鑿還卡在第二個字的最後一筆。',
      ],
    ],
    solids: [
      [10, 4, 3, 3, 'tower'],
      [-4, 5, 3, 1, 'workbench'],
      [4, 5, 3, 1, 'bench'],
      [-8, 3, 3, 1, 'tree'],
      [0, -4, 5, 3, 'dining'],
      [-7, -6, 3, 1, 'tree'],
      [7, -6, 3, 1, 'tree'],
      [8, -2, 3, 1, 'altar'],
      [0, -10, 3, 1, 'bellFrame'],
      [5, 3, 1, 1, 'plant'],
    ],
  },
};

export function vigilHeight(n: number, z: number) {
  const dz = shifts[n].stair - z;
  return dz < 0 ? 0 : dz === 0 ? 0.6 : 1.2;
}
export function vigilGap(n: number, x: number, z: number, extended: boolean) {
  const p = shifts[n];
  return Math.abs(z) > 11 || Math.abs(x) > p.widths[z + 11] || p.cuts(x, z, extended);
}
export const vigilGaps = Object.keys(shifts)
  .map(Number)
  .map((n) => (x: number, z: number, flags: string[]) => vigilGap(n, x, z, flags.includes('middle' + n)));
const roster = Object.values(shifts);
export const vigilFoes = roster.flatMap((p) => [p.scout[0], p.guard[0]]);
export const vigilArt = roster.flatMap((p) => [p.scout[4], p.guard[4]]);
export const vigilHands = ['sweepHand', 'teaHand', 'wrapHand', 'ropeHand', 'candleHand'];
export function vigilMap(n: number): MapDefinition {
  const p = shifts[n],
    v = section(n);
  const at = (id: string, name: string, x: number, z: number, art: string, to?: Site['to']): Site => ({
    id,
    name,
    x,
    z,
    art,
    layer: 0,
    ...(to ? { to } : {}),
  });
  const post = (id: string, [name, x, z]: Post, art: string) => at(id + n, name, x, z, art);
  const sites = [
    at('backWay' + n, n === 24 ? '月蝕迴廊' : stops[n - 1][0], 0, 11, 'gate', n === 24 ? v.hub : reachId(n - 1)),
    post('hearth', p.hearth, 'lamp'),
    at('see' + n, stops[n][1], ...p.find, 'note'),
    ...p.seals.map(([name, x, z], k) =>
      at(['first', 'middle', 'last'][k] + n, name + '的' + runeName(n, k), x, z, k === 1 ? 'wheel' : 'gong'),
    ),
    at(...p.scout),
    at(...p.guard),
    post('tell', p.end, 'note'),
    post('stash', p.stash, 'box'),
    n === 29
      ? at('depart29', '西門返航燈', -10, -4, 'gate')
      : at('ahead' + n, stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
    ...p.locals.map((person) => at(...person)),
    ...p.traces.map(([id, name, x, z, model, text]) => ({
      ...at(id, name, x, z, 'detail'),
      detail: { model, text },
    })),
  ];
  if (p.inquiry) {
    const q = cases[n];
    clues.forEach((key, i) => sites.push(at(key + n, q.clues[i][0], ...p.inquiry![i], 'note')));
    sites.push(at('deduce' + n, q.name, ...p.inquiry[3], 'gong'));
  }
  return {
    name: stops[n][0],
    sub: v.name + ' · ' + ((n % 6) + 1) + ' / 6',
    region: v.region,
    w: 12,
    d: 11,
    inside: false,
    entry: { x: 0, z: 10, layer: 0 },
    solids: p.solids,
    sites,
  };
}

// The workers pause at the ends of a delivery. The shadows stay in the abandoned work areas.
const routes: Record<string, [speed: number, dx: number, dz: number, shape?: 'loop' | 'sweep']> = {
  sweepHand: [0.73, 1.72, 0],
  teaHand: [0.59, 1.86, 0],
  wrapHand: [0.82, 1.79, 0],
  ropeHand: [0.62, 1.84, 0],
  candleHand: [0.51, 1.76, 0],
  raid24: [1.2, 1.53, 1.02, 'sweep'],
  stand24: [0.64, 2.29, 0.84, 'loop'],
  raid25: [0.96, 1.42, 1.1, 'sweep'],
  stand25: [0.83, 1.93, 0.45, 'loop'],
  raid26: [0.7, 1.8, 0.59, 'loop'],
  stand26: [0.87, 1.81, 0.43, 'sweep'],
  raid27: [1.2, 1.6, 0.86, 'loop'],
  stand27: [0.72, 1.38, 0.84, 'sweep'],
  raid28: [1.05, 1.43, 0.98, 'sweep'],
  stand28: [0.77, 1.9, 0.87, 'loop'],
  raid29: [1.26, 1.44, 1.36, 'sweep'],
  stand29: [0.72, 1.64, 0.46, 'loop'],
};
export function vigilPatrol(id: string, x: number, z: number, t: number) {
  if (!Object.hasOwn(routes, id)) return;
  const [speed, dx, dz, shape] = routes[id],
    a = speed * t;
  const u = shape ? Math.sin(a) : Math.max(-1, Math.min(1, Math.sin(a) * 1.36));
  return { x: x + dx * u, z: z + dz * (shape === 'loop' ? Math.cos(a) : Math.sin(2 * a)) };
}

export const vigilHints: Record<string, string> = {
  first24: '每行、列和字母區各安一枚日影釘。釘子連斜角都不能挨著，才能分清每一刻。',
  middle24: '收齊星光，讓冰塊滑到金色出口，停在半空的南針就能落回鐘面。',
  last24: '點亮所有報時燈。每按一盞，連它上下左右的燈也會跟著翻轉。',
  first25: '從左上接通水管，把溫水引到每個揉麵槽。管口不可漏水。',
  middle25: '依行列數字補齊托盤的缺齒，接通橫越爐溝的送盤軌。兩段亮格間至少空一格。',
  last25: '六批麵包依序出爐。每行、列和粗框都要有一到六，不能重複。',
  first26: '點亮所有叫醒鈴。按一下，同一盞和上下左右的燈都會翻轉。',
  middle26: '交班簿每行、每列和粗框都填齊一到六。排妥六班，東面的換班梯就會放下。',
  last26: '每行、列和字母區只掛一枚銅牌，斜角也不能相鄰，免得同時叫醒兩家人。',
  first27: '按行列數字裁出手套輪廓，兩段亮格間至少空一格。',
  middle27: '水從左上進，轉動銅管接通每一格，兩邊水槽退水後就能踏過洗布板。',
  last27: '滑過每顆星，最後把冰塊送到金色出口，給敷布降溫。',
  first28: '讓凍住的纜扣滑過所有星光，停在金色出口鬆開纜繩。',
  middle28: '依行列數字排好船板，讓左舷接上北岸。數段亮格間至少隔一格。',
  last28: '點亮每盞引航燈。按一盞，連它上下左右的燈都會翻轉。',
  first29: '讓六班值夜人在席次簿各行、列和粗框都只出現一次。',
  middle29: '每行、列和字母區各放一顆星，斜角也不可相連。星光會接通直達矮椅的路。',
  last29: '從左上角接通所有銅管，讓每席都分到燈油，管口不能漏油。',
};
export const vigilReports: Record<string, string> = {
  see24: '燈柱彎向廣場正中。連落在燈罩上的雨點都懸在原處。',
  first24: '銅釘投下十三道影子。唯獨中央有片葉子，影子落在明天。',
  middle24: '南針終於指向六點。順著金邊往北，就能走到鐘心。',
  last24: '北階的燈依次亮起。第十三響被一聲展翅蓋過去了。',
  see25: '六塊麵包，七道刀痕。桌腳下那串麵包屑，一路延伸到爐前。',
  first25: '一滴溫水落進麵粉裡。凹下去的地方，又慢慢鼓起來。',
  middle25: '送盤軌咬合，西邊的揉麵臺和東邊的爐口接通了。',
  last25: '第六批烤好了。出爐單後面還有一筆，字小得幾乎看不見。「給哥哥。」',
  see26: '表格的右邊有被裁過的毛邊。從背後照，還能看出幾個倒過來的名字。',
  first26: '只有被點名的那張枕頭輕輕顫了一下。隔床仍在打呼。',
  middle26: '木梯從東邊放下來。頭一個走下來的腳印朝著床鋪。',
  last26: '每塊銅牌都翻到背面。替班人的名字，個個比正面的姓氏深。',
  see27: '小手套的指尖縫了兩層。左邊一圈米粒大的針腳，右邊卻是一道歪斜的長線。',
  first27: '兩隻手套大小相同，拇指卻朝不同方向。布邊留了兩條可以一起拉的線。',
  middle27: '水退到木板底下。洗布槽兩側都能直接走到中央的拆結臺了。',
  last27: '冰水滲進繃帶。原本勒緊的指節慢慢鬆開，掌紋裡藏著一圈紙。',
  see28: '背面印著「返程」。下面留白，還有一條對摺的虛線。',
  first28: '纜繩鬆了。它的另一端竟繫著一扇小小的窗。',
  middle28: '左舷的踏板已靠穩北岸。順著船舷走，能到那張漏光的船椅。',
  last28: '兩短，一長。水底的閣樓也朝這裡眨了眨眼。',
  see29: '指環內側有一行小字。「若不合手，就攤平，在背面重寫。」',
  first29: '名冊上添了第十三欄。第一行的墨跡還沒乾。',
  middle29: '星光鋪成一條窄路，盡頭有一把比別人矮的椅子。',
  last29: '燈油沿桌緣分成十三股。最後一股，停在一雙空著的鞋前。',
};
for (const n of [25, 28]) {
  clues.forEach((k, i) => (vigilReports[k + n] = cases[n].clues[i][1]));
  vigilReports['deduce' + n] = cases[n].explain;
}

type Visit = { line: string; flag?: string; item?: number };
// The previous stop changes the memory, never the conditions for the next errand.
export const errands = [
  {
    source: 'tinWing',
    target: 'kiteChild',
    found: 'wingFound',
    carrying: '錫翅還在你手裡。把它帶給東亭旁的小初吧。',
    returned: '欄杆上多了一隻小小的錫甲蟲，兩片翅膀一齊迎著風。',
    done: 'wingHome',
    item: 0,
    pickup: '你取下錫翅。東亭旁的小初還在追著另一片翅膀跑。',
    wait: '甲蟲飛走以後，我也想做一隻。可惜昨天風太大，半邊翅膀飛到西北階上了。',
    give: '小初把兩片錫翅別上去。「我放手囉！」錫甲蟲飛過了昨天停住的地方。孩子把藏在發條盒裡的月露藥塞給你。',
    after: '它飛過那棵樹了。明天要是還飛，我就得去麵包房找它啦。',
  },
  {
    source: 'sourJar',
    target: 'warmShelf',
    found: 'starterHeld',
    carrying: '罐蓋上貼著東南醒麵格的號碼。摸一摸，還有一點暖。',
    returned: '罐底留下的圓印裡，有人用麵粉寫了一個「明」字。',
    done: 'starterRisen',
    item: 1,
    pickup: '你捧起罐子。蓋上貼著東南醒麵格的號碼。',
    wait: '醒麵格還是空的。木板上有個圓印，旁邊畫著西北儲糧架下的罐子。',
    give: '老麵輕輕鼓起，頂開木蓋。一小瓶星泉水從暗格滾了出來。木板背面刻著「記得留一口，給明天的麵包」。',
    after: '罐裡隔一會兒就冒一個泡。旁邊多了一小塊蓋好濕布的麵糰。',
  },
  {
    source: 'inspect-room-reach26-10-4',
    target: 'breakBell',
    found: 'reliefNote',
    carrying: '請假條背面畫著西邊那口包了布的鈴。',
    returned: '值班表上多了一行：「阿祈替我多守了半刻，下回換我。」',
    done: 'restedHand',
    item: 2,
    pickup: '你揭下那張紙條。背面畫著西邊那口包了布的鈴。',
    wait: '鈴舌纏了布，只叫得醒一個人。要替人值班，得先去東邊值房取請假條。',
    give: '你把名字簽在第六格。鈴響了半聲，東邊那雙一直撐著的眼睛終於閉上。茶杯底下壓了一朵復甦花，還很新鮮。',
    after: '半刻過去，鈴繩還垂著。新紙條上有六個勾，第七格畫了一張床。',
  },
  {
    source: 'inspect-room-reach27--10--5',
    target: 'practicePalm',
    found: 'wrapPattern',
    carrying: '掌心的箭頭正指著西南邊的長凳。鐘匠的木手模還在那裡。',
    returned: '布帶末端多了一行歪斜的小字。「這次，我只用一隻手就包好了。」',
    done: 'looseKnot',
    item: 0,
    pickup: '你把箭頭拓在掌心。到南邊長凳前，試著用鐘匠的木手模繞一回。',
    wait: '木手腕上勒出一道溝。西北工坊的布帶上繡著鬆開它的方向。',
    give: '沿著箭頭反繞一圈，單手一拉就鬆了。鐘匠用空出的手寫下尺寸，把月露藥放進木掌心。',
    after: '手腕多了一道活結，繩頭留得很長。再不用咬住另一頭了。',
  },
  {
    source: 'potLadle',
    target: 'boatBoy',
    found: 'ladleHeld',
    carrying: '杓柄上的小船朝著西南棧橋。那孩子還舉著一口空鍋。',
    returned: '繩結中間多了幾粒白米。有人趁天沒亮，把早飯送上船了。',
    done: 'potRung',
    item: 1,
    pickup: '你把湯杓從纜繩裡抽了出來。西南棧橋上，有人正拿著空鍋朝你揮手。',
    wait: '我拿鍋蓋敲了一下，船就開了。湯杓還擱在西北岸呢，這可怎麼回信？',
    give: '小水手用湯杓敲了兩短一長。水面下，家家戶戶都開了窗。「這下娘知道我到啦！」他遞過來一瓶星泉水。',
    after: '娘敲了三下。是叫我記得把鍋帶回家。',
  },
  {
    source: 'inspect-room-reach29-10-4',
    target: 'lowWick',
    found: 'spareWick',
    carrying: '燈芯還在紙封裡。矮椅旁有一只空著的燭杯。',
    returned: '燭臺上多了一滴新蠟，正好接住了門縫裡吹進來的光。',
    done: 'lastCandle',
    item: 2,
    pickup: '燭臺背後夾著一截新燈芯，紙封上畫著庭中央那把矮椅。',
    wait: '燭杯裡只剩半指深的油。東南禮堂的矮燭旁，或許還有備用的燈芯。',
    give: '燭光剛好照到矮椅底下。一張紙包著復甦花，字跡歪歪斜斜。「哥哥，你睡吧。輪到我坐一會兒了。」',
    after: '火苗比別人矮一截。現在坐到那把小椅子上，光也不會刺到眼睛。',
  },
];
export const vigilFlags = [...Object.keys(vigilReports), ...errands.flatMap((e) => [e.found, e.done])];
export function vigilVisit(p: Site, flags: string[]): Visit | undefined {
  const has = (k: string) => flags.includes(k);
  const line = (line: string) => ({ line });
  for (const e of errands) {
    if (p.id === e.source) {
      if (has(e.done)) return line(e.returned);
      if (has(e.found)) return line(e.carrying);
      return { line: p.detail!.text + '　' + e.pickup, flag: e.found };
    }
    if (p.id === e.target) {
      if (has(e.done)) return line(e.after);
      if (!has(e.found)) return line(e.wait);
      const echo =
        e.target === 'warmShelf' && has('wingHome')
          ? '錫甲蟲停在罐蓋上，像在等它呼吸。'
          : e.target === 'breakBell' && has('starterRisen')
            ? '枕邊多了一份剛出爐的麵包。'
            : e.target === 'lowWick' && has('potRung')
              ? '遠處有人用湯杓輕輕敲了三下。'
              : '';
      return { line: e.give + echo, flag: e.done, item: e.item };
    }
  }
  switch (p.id) {
    case 'sweepHand':
      return line(
        has('tell24')
          ? '今天掃到了第二片葉子。這片，先留給我吧。'
          : '這塊地我掃了十三回。你看，掃帚早就禿了，葉子卻一點兒也沒磨破。',
      );
    case 'lampWidow':
      return line(
        has('middle24')
          ? '南針靠穩了。你能走到鐘心替我看一眼嗎？'
          : '歪了就歪了吧。那孩子只有這麼高，扶正了她就點不到燈了。',
      );
    case 'restGuard':
      return line(
        has('restedHand')
          ? '……呼。茶涼以前，麻煩替我……'
          : '別扶我，靠著這裡就能睡。屋裡那張「替我半刻鐘」，還差一個勾。',
      );
    case 'retiredClerk':
      return line(
        has('tell26')
          ? '我寫了一輩子別人的姓。今天這張，總算能簽自己的名。'
          : '舊表後半張的紙比前面薄。抄到後來，大家都忘了翻過去看。',
      );
    case 'teaHand':
      return line(
        has('starterRisen')
          ? '麵包房又送早餐來了。噓，我先用杯子扣著，等他醒。'
          : '夜茶一人兩杯。一杯喝，一杯捂手。接班的人到了，就把暖的那杯遞給他。',
      );
    case 'oneHand':
      return line(
        has('looseKnot')
          ? '你聽，一個人也能把結解開了。明天，我去替洗布的孩子敲早鐘。'
          : '嘴巴咬著布頭，還怎麼喊疼呢？要是能用木手試一遍就好了。',
      );
    case 'wrapHand':
      return line(
        has('restedHand')
          ? '值房那位睡著啦。我多送條乾布去，讓他墊著脖子。'
          : '西邊收舊布，東邊曬乾。兩邊木板一落，我就不用繞過病床了。',
      );
    case 'linenMedic':
      return line(
        has('vow4-1')
          ? '每家敲一下，連送布的孩子都分到一副護腕。'
          : '給領鐘人縫的護腕，裡面多墊一層。錘柄震起來，會一路麻到手肘。',
      );
    case 'pierAunt':
      return line(
        has('looseKnot')
          ? '鐘匠改了票夾。現在用一隻手，就能取走一家人的船票。'
          : '一個人只賣半張。等對岸的人走過來，兩半疊在一起，恰好是座橋。',
      );
    case 'ropeHand':
      return line(
        has('middle28')
          ? '左舷靠上北岸了。有人在船椅底下留了一個把手。'
          : '走東棧橋看窗影時，記得看水裡。真正的閣樓，在它的另一邊。',
      );
    case 'candleHand':
      return line(
        has('lastCandle')
          ? '這麼矮的椅子也有自己的燈了。那我可要把熄燈剪收起來了。'
          : '從前這裡只備十二截燈芯。後來，有個小姑娘每次都多剪一截，藏在禮堂裡。',
      );
    case 'chairMaker':
      return line(
        has('looseKnot')
          ? '鐘匠借我一個單手也能解的結。我把它打在最矮那把椅子的坐墊底下了。'
          : '前十二把都鋸得一樣高。最後一把，客人說腳要踩得到地才敢睡。',
      );
    case 'doorSinger':
      return line(
        has('vow4-1')
          ? '今晚不用指揮。哪家窗亮了，下一家就接著唱。'
          : '莉恩一舉起錘子，我們就接第二聲。她總得有空換口氣。',
      );
  }
}
