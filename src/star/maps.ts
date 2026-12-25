import { fronts, plans } from './buildings';
import type { Art } from '../prop-art';
import { isFacade, type Facade } from '../scenery';
import { addRoads, bridges, channel, districts } from './roads';
import type { Reach } from './voyages';
export type RegionId = 'village' | 'forest' | 'tide' | 'rail' | 'wind' | 'ink' | 'eclipse';
export type MapId =
  | 'square'
  | 'home'
  | 'inn'
  | 'trail'
  | 'glen'
  | 'arch'
  | 'quay'
  | 'locks'
  | 'station'
  | 'train'
  | 'ridge'
  | 'pipes'
  | 'stacks'
  | 'vault'
  | 'dial'
  | 'spire'
  | `room-${string}`
  | Reach;
export type Cell = { x: number; z: number; layer: number };
export type WorldPosition = Cell & { map: MapId };
export type Site = Cell & {
  id: string;
  name: string;
  art: string;
  to?: MapId;
  detail?: { model: Art; text: string };
};
export type Structure = [
  x: number,
  z: number,
  w: number,
  d: number,
  style:
    | 'house'
    | 'tower'
    | 'tree'
    | 'rock'
    | 'shelf'
    | 'table'
    | 'herbBed'
    | 'bench'
    | 'timber'
    | 'postbox'
    | 'wheat'
    | 'bed'
    | 'desk'
    | 'wardrobe'
    | 'workbench'
    | 'tea'
    | 'plant'
    | 'bar'
    | 'hearth'
    | 'bottles'
    | 'kegs'
    | 'dining'
    | 'luggage'
    | 'booth'
    | 'controls'
    | 'reading'
    | 'drawers'
    | 'counter'
    | 'cart'
    | 'drying'
    | 'mail'
    | 'display'
    | 'tools'
    | 'pew'
    | 'plantRack'
    | 'sacks'
    | 'altar'
    | 'hull'
    | 'loom'
    | 'press'
    | 'bellFrame'
    | 'organ'
    | 'shelter'
    | 'cookfire'
    | 'stump'
    | 'hollow'
    | 'streetLamp'
    | 'starBase'
    | 'pushcart'
    | 'herbRack'
    | 'millstone'
    | 'winch'
    | 'scope'
    | 'beacon',
  ...models: Art[],
];
export interface MapDefinition {
  name: string;
  sub: string;
  region: RegionId;
  w: number;
  d: number;
  inside: boolean;
  lot?: string;
  entry: Cell;
  solids: Structure[];
  sites: Site[];
}
export type LayoutV2 = {
  version: 2;
  facades?: Record<string, Facade>;
  placements: Record<string, WorldPosition>;
};
export const layoutKey = 'starlight-map-layout-v2';
export const cell = (x: number, z: number, layer = 0): Cell => ({ x, z, layer });
const at = (id: string, name: string, x: number, z: number, art: string, layer = 0): Site => ({
  id,
  name,
  art,
  x,
  z,
  layer,
});
const exit = (id: string, name: string, x: number, z: number, to: MapId): Site => ({
  ...at(id, name, x, z, 'gate'),
  to,
});
export const maps: Record<MapId, MapDefinition> = {
  square: {
    name: '霧鐘村',
    sub: '星燈廣場',
    region: 'village',
    w: 14,
    d: 11,
    inside: false,
    entry: cell(0, 5),
    solids: [
      [-6, -3, 5, 4, 'house'],
      [6, -3, 5, 4, 'house'],
      [10, 5, 5, 4, 'house'],
      [-6, 7, 4, 3, 'house'],
      [-5, -9, 4, 4, 'tower'],
      [6, -9, 5, 3, 'house'],
      // The lamp keeper faces the square. Leave both sides of the plinth open to the stairs.
      [0, 0, 3, 1, 'starBase'],
      [-3, -3, 1, 1, 'streetLamp'],
      [3, -3, 1, 1, 'streetLamp'],
      [-2, 6, 1, 1, 'streetLamp'],
      [2, 6, 1, 1, 'streetLamp'],
      [-8, 0, 1, 1, 'postbox'],
      [-4, 0, 1, 1, 'plant'],
      [-5, 3, 3, 1, 'bench'],
      [4, 0, 1, 1, 'kegs'],
      [8, 0, 1, 1, 'kegs'],
      [4, 3, 3, 1, 'pushcart'],
      [11, -2, 3, 3, 'dining'],
      [13, -3, 1, 1, 'plant'],
      [13, 0, 1, 1, 'plant'],
      // The garden lane runs between the beds, from the drying rack to the front steps.
      [4, 10, 3, 1, 'herbRack'],
      [7, 9, 3, 1, 'herbBed'],
      [7, 11, 3, 1, 'herbBed'],
      [12, 9, 1, 3, 'herbBed'],
      [-13, 8, 1, 3, 'tools', 'bucket', 'fish', 'lantern'],
      [-5, 11, 3, 1, 'timber'],
      [-3, 8, 1, 3, 'tools', 'rope', 'pliers', 'brush'],
      [13, -7, 3, 1, 'sacks'],
      [10, -9, 3, 1, 'wheat'],
      [10, -11, 3, 1, 'wheat'],
      [-14, -5, 2, 2, 'tree'],
      [12, -5, 2, 2, 'tree'],
    ],
    sites: [
      at('elder', '守燈婆婆', -2, 2, 'elder'),
      at('well', '廣場星燈', 0, 1, 'lamp'),
      at('mira', '米菈', -7, 3, 'child'),
      at('shop', '行腳商人', 4, 4, 'merchant'),
      exit('door', '守燈人之家', -6, 0, 'home'),
      exit('pub', '風歇酒館', 6, 0, 'inn'),
      at('weir', '河岸水車', -8, 2, 'wheel'),
      at('bank', '河床的匣子', -13, 1, 'box'),
      at('bell', '北門鐘譜', 2, -8, 'gong'),
      exit('north', '螢光森林', 0, -10, 'trail'),
      at('plaque', '守燈人名碑', -3, -6, 'note'),
      at('stone', '西橋的銅鈴', -12, 6, 'gong'),
      at('herbs', '採藥人', 7, 8, 'village-neighbor'),
      at('cat', '一隻黑貓', -3, 4, 'cat'),
    ],
  },
  home: {
    name: '守燈人之家',
    sub: '閣樓',
    region: 'village',
    w: 5,
    d: 4,
    inside: true,
    entry: cell(0, 3),
    solids: [
      [-4, -3.5, 3, 2, 'bed'],
      [-5, -0.5, 1, 2, 'wardrobe'],
      [2, -2, 3, 3, 'desk'],
      [4, -4, 1, 1, 'plant'],
      [3.5, 2, 2, 3, 'tea'],
      [-4, 3, 3, 1, 'workbench'],
      [-2, -4, 1, 1, 'plant'],
    ],
    sites: [
      exit('outside', '星燈廣場', 0, 4, 'square'),
      at('roof', '簷下的風鈴', -3, -2, 'gong'),
      at('letter', '七年前的家書', 2, 0, 'note'),
      at('box1', '舊木箱', -4, 1, 'box'),
    ],
  },
  inn: {
    name: '風歇酒館',
    sub: '爐火旁',
    region: 'village',
    w: 7,
    d: 5,
    inside: true,
    entry: cell(0, 4),
    solids: [
      [-2, -5, 5, 1, 'bottles'],
      [-2, -1, 5, 1, 'bar'],
      [-6, -4, 3, 3, 'hearth'],
      [5, -5, 5, 1, 'kegs'],
      [7, -2, 1, 1, 'plant'],
      [-4, 2, 3, 3, 'dining'],
      [4, 1, 3, 3, 'dining'],
      [5, 5, 3, 1, 'luggage'],
      [-7, 4, 1, 1, 'plant'],
    ],
    sites: [
      exit('street', '星燈廣場', 0, 5, 'square'),
      at('host', '老闆娘', -2, -2, 'resident-b'),
      at('flame', '懸燈之鈴', 4, -2, 'gong'),
      at('bard', '背琴的旅人', 2, 1, 'traveler'),
      at('stove', '壁爐星燈', -5, -1, 'lamp'),
    ],
  },
  trail: {
    name: '螢光森林',
    sub: '林間營地',
    region: 'forest',
    w: 12,
    d: 13,
    inside: false,
    entry: cell(0, 11),
    solids: [
      // The ford separates the village path from the camp. The west loop returns by stepping stones.
      [-4, 12, 1, 1, 'tree'],
      [5, 11, 3, 3, 'tree'],
      [-11, 9, 1, 1, 'rock'],
      [-3, 5, 1, 1, 'rock'],
      [7, 6, 3, 1, 'rock'],
      [10, 10, 1, 1, 'tree'],
      [-4, 0, 3, 3, 'shelter'],
      [-1, 1, 1, 1, 'cookfire'],
      [-5, 2, 1, 1, 'stump'],
      [-3, 3, 1, 1, 'stump'],
      [-1, -1, 3, 1, 'timber'],
      [-10, 3, 1, 1, 'tree'],
      [-7, -2, 3, 3, 'tree'],
      [-11, -3, 1, 1, 'rock'],
      [4, 2, 3, 3, 'tree'],
      [11, 5, 1, 1, 'tree'],
      [3, -3, 1, 1, 'rock'],
      [7, -7, 4, 4, 'house'],
      [5, -4, 1, 1, 'stump'],
      [-7, -9, 3, 3, 'tree'],
      [-3, -12, 1, 1, 'tree'],
      [-10, -9, 1, 1, 'rock'],
      [-5, -11, 1, 1, 'stump'],
      [-10, -11, 3, 1, 'timber'],
      [-4, -8, 3, 1, 'tools', 'rope', 'glove', 'lantern'],
      [2, -8, 1, 1, 'rock'],
      [6, -12, 3, 1, 'rock'],
      [10, -11, 1, 1, 'hollow'],
    ],
    sites: [
      exit('south', '霧鐘村', 0, 12, 'square'),
      at('lesson', '露珠軟泥', 0, 7, 'slime'),
      at('camp', '林間星燈', 1, 3, 'lamp'),
      at('lunch', '兩人份的午餐', -3, 2, 'note'),
      at('herb1', '月露草・溪灘', -8, 5, 'herb'),
      at('herb2', '月露草・泉邊', 9, -1, 'herb'),
      at('nest', '月塵蛾群', -8, 1, 'moth'),
      at('riddle', '獵人的手記', 8, -4, 'note'),
      {
        ...at('lookout', '巡林人的交班圖', -4, -7, 'detail'),
        detail: {
          model: 'map',
          text: '圖上畫著獵舍後方的老樹。「霧羽鴉又叼走我的行囊，這回連帽子也沒了。趁牠飛遠，取出袋裡的繩梯，從東邊岩壁放下去就能回家。」',
        },
      },
      at('box2', '樹洞裡的行囊', 10, -10, 'box'),
      at('raven', '霧羽鴉', 7, -10, 'raven'),
      exit('east', '螢光溪谷', 0, -12, 'glen'),
    ],
  },
  glen: {
    name: '螢光溪谷',
    sub: '三盞林燈',
    region: 'forest',
    w: 13,
    d: 11,
    inside: false,
    entry: cell(0, 9),
    solids: [
      [-6, 8, 3, 3, 'tree'],
      [5, 8, 3, 3, 'tree'],
      [-11, 4, 3, 1, 'tools', 'rope', 'glove', 'lantern'],
      [-11, 6, 3, 1, 'timber'],
      [-12, -4, 1, 1, 'tree'],
      [11, 5, 3, 1, 'herbRack'],
      [12, 2, 3, 1, 'herbBed'],
      [10, 7, 1, 1, 'stump'],
      [12, -5, 3, 3, 'tree'],
      [6, -6, 1, 1, 'rock'],
      [3, -10, 3, 1, 'tree'],
      [-4, -5, 3, 1, 'rock'],
      [-9, -9, 3, 3, 'shelter'],
      [-11, -6, 1, 1, 'stump'],
      [-5, -9, 1, 1, 'rock'],
      [-3, -9, 1, 1, 'rock'],
    ],
    sites: [
      exit('west', '林間營地', 0, 10, 'trail'),
      at('mirror1', '西側反射鏡', -9, 0, 'lens'),
      at('mirror2', '橋上的反射鏡', 0, 0, 'lens', 1),
      at('mirror3', '北側反射鏡', 0, -9, 'lens'),
      at('herb3', '月露草', 10, 2, 'herb'),
      at('echo', '溪谷幽光', 4, -5, 'wisp'),
      at('giant', '無眠的巡林者', -9, -6, 'sentinel'),
      at('box3', '橋底的祕藏', 4, 0, 'box'),
      at('shortcut', '藤蔓繩梯', 2, -4, 'note'),
      {
        ...at('repairLog', '沾了木屑的工單', -7, 4, 'detail'),
        detail: {
          model: 'map',
          text: '「木坡的板子釘好了。下橋底得踩白石頭，沿石灘往東走。藥箱擱在東橋墩下，誰拿了復甦花，記得在工單上劃一筆。」',
        },
      },
      {
        ...at('watchLog', '最後一張輪值表', -7, -7, 'detail'),
        detail: {
          model: 'map',
          text: '從哨棚到界石，來回的腳印已踩成一道溝。輪值表上，接班人的名字被雨水洗掉了。底下有人用炭筆補了一句：「你來以前，我再走一趟。」',
        },
      },
      exit('ruin', '古橋遺跡', -4, -9, 'arch'),
    ],
  },
  arch: {
    name: '古橋遺跡',
    sub: '無人歸來的橋',
    region: 'forest',
    w: 10,
    d: 12,
    inside: false,
    entry: cell(0, 10),
    solids: [
      [-6, 6, 3, 3, 'tree'],
      [6, 6, 3, 3, 'tree'],
      [-6, -4, 3, 2, 'rock'],
      [6, -4, 3, 2, 'rock'],
    ],
    sites: [
      exit('valley', '螢光溪谷', 0, 11, 'glen'),
      at('rest', '守橋星燈', 3, 7, 'lamp'),
      at('mural', '裂開的壁畫', -5, 2, 'note'),
      at('seal', '古橋封印', 0, 1, 'gong'),
      at('root', '迷途樹靈', 6, 2, 'root'),
      at('guardian', '古橋守木', 0, -6, 'guardian'),
      { ...at('memory', '橋下的星空', 0, -10, 'note'), to: 'quay' },
    ],
  },
  quay: {
    name: '沉星水巷',
    sub: '倒懸的城',
    region: 'tide',
    w: 12,
    d: 10,
    inside: false,
    entry: cell(0, 8),
    solids: [
      [-7, 5, 4, 3, 'house'],
      [7, -6, 5, 3, 'house'],
      [-7, -7, 3, 3, 'tower'],
      [7, 4, 2, 2, 'rock'],
    ],
    sites: [
      exit('surface', '回到古橋', 0, 9, 'arch'),
      at('quayLight', '浮橋星燈', 2, 7, 'lamp'),
      at('hunt', '濕透的獵人', -2, 5, 'sefi'),
      at('chalk', '門框上的刻痕', -9, 1, 'note'),
      at('tideMarket', '船上商人', 6, 1, 'merchant'),
      at('shells', '鳴沙甲群', 10, 5, 'sentinel'),
      at('locket', '生鏽的狗牌', -9, -4, 'note'),
      at('ferry', '空渡船', 0, -5, 'wisp'),
      exit('underground', '沉星水閘', 0, -9, 'locks'),
    ],
  },
  locks: {
    name: '沉星水閘',
    sub: '第八號閘門',
    region: 'tide',
    w: 11,
    d: 10,
    inside: false,
    entry: cell(0, 8),
    solids: [
      [6, 5, 3, 2, 'rock'],
      [-7, -6, 3, 3, 'tower'],
      [7, -6, 3, 3, 'tower'],
    ],
    sites: [
      exit('canal', '沉星水巷', 0, 9, 'quay'),
      at('silt', '淤泥之靈', -8, 6, 'root'),
      at('sluice', '分潮水槽', -5, 2, 'wheel'),
      at('kennel', '漂流的狗屋', 8, 2, 'note'),
      at('locksLight', '水閘星燈', 3, 3, 'lamp'),
      at('warden', '沉星守衛', 0, -4, 'warden'),
      at('roster', '閘後的名冊', 3, -7, 'note'),
      exit('toStation', '灰港車站', 0, -9, 'station'),
    ],
  },
  station: {
    name: '灰港車站',
    sub: '第零月臺',
    region: 'rail',
    w: 13,
    d: 9,
    inside: false,
    entry: cell(-9, 6),
    solids: [
      [-7, 1, 5, 3, 'house'],
      [0, -7, 5, 3, 'tower'],
      [9, 4, 4, 2, 'house'],
      [-9, 4, 3, 1, 'bench'],
      [-9, 8, 3, 1, 'bench'],
      [-5, 3, 1, 1, 'plant'],
      [11, 7, 3, 1, 'luggage'],
      [7, 7, 3, 1, 'bench'],
    ],
    sites: [
      exit('toLocks', '沉星水閘', -10, 6, 'locks'),
      at('railLight', '月臺星燈', -5, 6, 'lamp'),
      at('bardReturn', '戴帽子的旅人', -2, 4, 'keel'),
      at('teller', '候車的母親', -9, -4, 'station-mother'),
      at('stamp', '失物招領處', 10, 1, 'note'),
      at('railMarket', '月臺小販', 6, 5, 'merchant'),
      at('smoke', '煤煙之群', 9, -5, 'moth'),
      at('shunt', '調車臺', 0, -3, 'gong'),
      exit('toTrain', '夜行列車', 11, -2, 'train'),
    ],
  },
  train: {
    name: '夜行列車',
    sub: '沒有日期的車票',
    region: 'rail',
    w: 13,
    d: 4,
    inside: true,
    entry: cell(-11, 0),
    solids: [
      [-9, -3, 5, 3, 'booth'],
      [-1, -3, 5, 3, 'booth'],
      [5, -3, 5, 3, 'booth'],
      [-9, 3, 5, 3, 'booth'],
      [-2, 3, 5, 3, 'booth'],
      [4, 3, 5, 3, 'booth'],
      [-12.5, -3, 2, 3, 'luggage'],
      [11, -3.5, 5, 2, 'controls'],
      [11, 3, 3, 1, 'luggage'],
    ],
    sites: [
      exit('platform', '灰港車站', -13, 0, 'station'),
      at('porter', '查票員', -7, 0, 'sentinel'),
      at('post', '車廂郵筒', -5, -2, 'note'),
      at('ticket', '最後一張票', -2, 1, 'station-chief'),
      at('coachLight', '車廂星燈', 1, -1, 'lamp'),
      at('railkeeper', '巡軌人', 5, 0, 'railkeeper'),
      at('whistle', '駕駛室的汽笛', 9, 1, 'gong'),
      exit('toRidge', '鳴風高地', 13, 0, 'ridge'),
    ],
  },
  ridge: {
    name: '鳴風高地',
    sub: '逆風的村落',
    region: 'wind',
    w: 12,
    d: 11,
    inside: false,
    entry: cell(0, 10),
    solids: [
      [6, 6, 4, 3, 'house'],
      [-6, 4, 3, 3, 'tree'],
      [8, -1, 3, 3, 'tree'],
      [-7, -8, 5, 3, 'house'],
      [9, 7, 1, 3, 'timber'],
      [6, -8, 3, 3, 'rock'],
    ],
    sites: [
      exit('expressBack', '夜行列車', 0, 11, 'train'),
      at('snowLight', '雪松星燈', -3, 8, 'lamp'),
      at('tuner', '調律師伊朵', 4, 3, 'ido'),
      at('reed', '折斷的簧片', -10, 3, 'note'),
      at('windPack', '逐風群鴉', -6, -2, 'raven'),
      at('windNote', '山口的巡燈員', -3, -8, 'highland-injured'),
      at('frost', '霜背獸', 9, -8, 'root'),
      exit('toPipes', '風琴岬', 0, -10, 'pipes'),
    ],
  },
  pipes: {
    name: '風琴岬',
    sub: '風之大管風琴',
    region: 'wind',
    w: 10,
    d: 10,
    inside: false,
    entry: cell(0, 8),
    solids: [
      [-7, 4, 2, 3, 'rock'],
      [6, 5, 2, 2, 'tree'],
      [-6, -6, 2, 3, 'rock'],
      [6, -6, 2, 3, 'rock'],
    ],
    sites: [
      exit('toVillage', '鳴風高地', 0, 9, 'ridge'),
      at('organ', '四音風琴', -3, 3, 'gong'),
      at('flute', '無聲風笛', 7, 1, 'note'),
      at('galeLight', '岬角星燈', 3, 3, 'lamp'),
      at('gale', '迴音鳴鷲', 0, -4, 'echo-rook'),
      at('reply', '風中的回信', -3, -7, 'note'),
      exit('toStacks', '不眠書庫', 0, -9, 'stacks'),
    ],
  },
  stacks: {
    name: '不眠書庫',
    sub: '失物寄存所',
    region: 'ink',
    w: 10,
    d: 8,
    inside: true,
    entry: cell(0, 6),
    solids: [
      [-6.5, -8, 8, 1, 'shelf'],
      [6.5, -8, 8, 1, 'shelf'],
      [-5, 2, 1, 7, 'shelf'],
      [5, 2, 1, 7, 'shelf'],
      [0, -2, 5, 1, 'counter'],
      [-8, 1, 3, 3, 'reading'],
      [8, 3, 3, 3, 'reading'],
      [8, -3, 3, 1, 'counter'],
      [-6, -6, 5, 1, 'drawers'],
      [-7, 7, 5, 1, 'drawers'],
      [8, -6, 3, 1, 'luggage'],
      [4, -5, 1, 3, 'cart'],
      [-3, 1, 1, 3, 'cart'],
      [6, 7, 3, 1, 'cart'],
      [10, 7, 1, 1, 'plant'],
      [-10, -5, 1, 1, 'plant'],
    ],
    sites: [
      exit('toCape', '風琴岬', 0, 8, 'pipes'),
      at('inkLight', '閱覽星燈', 3, 6, 'lamp'),
      at('scholar', '保管員芙蕾', 0, 1, 'frey'),
      at('borrower', '忘了名字的讀者', -8, 3, 'archive-reader-3'),
      at('recipe', '沾著麵粉的紙', 8, 5, 'note'),
      at('inkMarket', '書庫商人', 8, -4, 'merchant'),
      at('spill', '洇墨怪', -7, -4, 'wisp'),
      at('catalog', '錯頁索引', 0, -5, 'note'),
      exit('toVault', '白頁密室', 0, -8, 'vault'),
    ],
  },
  vault: {
    name: '白頁密室',
    sub: '未寄出的信',
    region: 'ink',
    w: 8,
    d: 8,
    inside: true,
    entry: cell(0, 6),
    solids: [
      [-5.5, -8, 6, 1, 'mail'],
      [5.5, -8, 6, 1, 'mail'],
      [-6, -3, 1, 5, 'drawers'],
      [6, -3, 1, 5, 'drawers'],
      [0, 2, 3, 3, 'desk'],
      [-5, 2, 5, 1, 'drying'],
      [6, 2, 3, 1, 'counter'],
      [-5, 7, 5, 1, 'mail'],
      [5, 7, 5, 1, 'mail'],
      [-3, -5, 1, 3, 'cart'],
      [8, -3, 1, 3, 'cart'],
    ],
    sites: [
      exit('library', '不眠書庫', 0, 8, 'stacks'),
      at('proof', '無字的證詞', -4, 4, 'note'),
      at('flour', '第七本食譜', 7, 3, 'note'),
      at('vaultLight', '白頁星燈', 3, 2, 'lamp'),
      at('pagekeeper', '白頁典守', 0, -2, 'pagekeeper'),
      at('ledger', '洛恩的借書卡', 3, -5, 'note'),
      exit('toDial', '月蝕迴廊', 0, -8, 'dial'),
    ],
  },
  dial: {
    name: '月蝕迴廊',
    sub: '十三扇門',
    region: 'eclipse',
    w: 11,
    d: 11,
    inside: false,
    entry: cell(0, 9),
    solids: [
      [-7, 6, 3, 3, 'tower'],
      [7, 6, 3, 3, 'tower'],
      [-7, -7, 3, 3, 'tower'],
      [7, -7, 3, 3, 'tower'],
    ],
    sites: [
      exit('backVault', '白頁密室', 0, 10, 'vault'),
      at('oath', '門前的騎士', 0, 5, 'past-loren'),
      at('dialLight', '殘月星燈', 2, 3, 'lamp'),
      at('remnant', '誓約殘影', -6, 0, 'oath-echo'),
      at('skyCache', '觀星者的箱子', 8, 0, 'box'),
      at('orrery', '連星盤', 0, -4, 'gong'),
      exit('toSpire', '月蝕鐘塔', 0, -10, 'spire'),
    ],
  },
  spire: {
    name: '月蝕鐘塔',
    sub: '最後一響',
    region: 'eclipse',
    w: 9,
    d: 11,
    inside: false,
    entry: cell(0, 9),
    solids: [
      [-5, 5, 2, 3, 'rock'],
      [5, 5, 2, 3, 'rock'],
      [-5, -7, 2, 2, 'rock'],
      [5, -7, 2, 2, 'rock'],
    ],
    sites: [
      exit('backDial', '月蝕迴廊', 0, 10, 'dial'),
      at('lastFire', '最後的營火', -2, 6, 'note'),
      at('spireLight', '拂曉星燈', 3, 4, 'lamp'),
      at('eclipse', '無光的守鐘人', 0, -2, 'eclipse'),
      at('sunrise', '第十三盞燈', 0, -8, 'lamp'),
    ],
  },
  ...districts,
};
addRoads(maps);
// A lot keeps the same address in saves, regardless of the order of the maps or the selected facade.
for (const outside of Object.keys(maps) as MapId[]) {
  const street = maps[outside];
  for (const { x, z, d: depth, key: lot } of buildings(outside)) {
    const plan = plans[lot];
    if (!plan) continue;
    const id: MapId = `room-${outside}-${x}-${z}`;
    const [name] = fronts[lot];
    const {
      w,
      d,
      sub,
      solids,
      detail: [u, v, model, label, text],
    } = plan;
    street.sites.push(exit('enter-' + id, name, x, z + Math.floor(depth / 2) + 1, id));
    maps[id] = {
      name,
      sub,
      region: street.region,
      lot,
      w,
      d,
      inside: true,
      entry: cell(0, d - 1),
      solids,
      sites: [
        exit('leave-' + id, '返回' + street.name, 0, d, outside),
        { ...at('inspect-' + id, label, u, v, 'detail'), detail: { model, text } },
      ],
    };
  }
}
export const ids = Object.keys(maps) as MapId[];
export const pos = (map: MapId, p = maps[map].entry): WorldPosition => ({
  map,
  x: p.x,
  z: p.z,
  layer: p.layer,
});
export const distance = (a: Cell, b: Cell) =>
  a.layer === b.layer ? Math.hypot(a.x - b.x, a.z - b.z) : Infinity;
export const key = (p: Cell) => [p.x, p.z, p.layer].join(',');
export const steps = (id: MapId) => id === 'square' || id === 'trail' || id === 'ridge';
export const stairLane = (id: MapId, x: number, flags: string[] = []) =>
  id === 'trail'
    ? Math.abs(x) <= 1 || (x === 10 && flags.includes('box2'))
    : Math.abs(x) <= 2 || (id === 'square' && x === -12);
export const landing = (id: MapId, x: number, z: number) =>
  z === -6 && x <= -3 && ((id === 'square' && x >= -8) || (id === 'ridge' && x >= -7));
export const pier = (id: MapId, x: number, z: number) =>
  (id === 'locks' && Math.abs(x) === 7 && (z === -3 || z === -4)) ||
  (z === -3 && (x === -10 ? id === 'reach3' || id === 'reach27' : x === 10 && id === 'reach9'));
export function height(id: MapId, p: Cell) {
  if (id === 'trail' && p.x >= 5 && p.x <= 9 && p.z <= -2) return p.z <= -4 ? 1.8 : (-1 - p.z) * 0.6;
  if (landing(id, p.x, p.z)) return 1.8;
  if (id === 'glen' && p.layer) return Math.max(0, Math.min(3.2, (8 - Math.abs(p.x)) * 0.82));
  if (steps(id)) return Math.min(1.8, Math.max(0, (-4 - p.z) * 0.6));
  return 0;
}
export const riverbed = (x: number, z: number) => x >= -14 && x <= -12 && z >= -4 && z < 4;
export function water(id: MapId, x: number, z: number, flags: string[] = []) {
  if (id === 'trail') {
    const bank = x < -5 ? 6 : x > 4 ? 8 : 7;
    return (
      (Math.abs(x) >= 2 && x !== -9 && (z === bank || z === bank + 1)) || (x - 11) ** 2 + z * z * 0.5 <= 2.1
    );
  }
  if (id === 'glen') {
    const a = Math.abs(x);
    if (a === 8 || (a === 9 && Math.abs(z) <= 1)) return false;
    if (z === 0) return a > 4;
    if ((x === -4 && z > 0) || (x === 2 && flags.includes('shortcut'))) return false;
    if (x >= 4 && x <= 5 && z < 0) return z >= -4;
    const north = x < -9 || x > 6 ? -1 : x >= -6 && x <= -4 ? -3 : -2;
    const south = x > 9 || x < -5 ? 1 : x === 0 || x === 1 ? 3 : 2;
    return z >= north && z <= south;
  }
  if (pier(id, x, z)) return false;
  if (id.startsWith('reach')) {
    const n = Number(id.slice(5));
    return channel(n, x, z, flags.includes(bridges[n]));
  }
  return (
    (id === 'square' && riverbed(x, z) && !flags.includes('weir')) ||
    (id === 'square' && Math.abs(x + 10) <= 1 && Math.abs(z - 5) > 1) ||
    (id === 'arch' && z <= -2 && z >= -8 && Math.abs(x) > 2) ||
    (id === 'quay' && (Math.abs(x) > 11 || (Math.abs(x) >= 3 && Math.abs(x) <= 4 && z !== 1 && z !== -5))) ||
    (id === 'locks' && (Math.abs(z) <= 1 || z < -2) && Math.abs(x) > 1 && z !== -7) ||
    (id === 'pipes' && z < 0 && Math.abs(x) >= 4 && z > -7) ||
    (id === 'dial' && Math.abs(x) >= 3 && Math.abs(z) >= 2 && Math.abs(z) < 5) ||
    (id === 'spire' && Math.abs(x) >= 3 && Math.abs(z) < 4)
  );
}
export const yardTypes = new Set<Structure[4]>([
  'shelter',
  'cookfire',
  'stump',
  'hollow',
  'streetLamp',
  'starBase',
  'pushcart',
  'herbRack',
  'dining',
  'tools',
  'sacks',
  'postbox',
  'plant',
  'kegs',
  'herbBed',
  'wheat',
  'bench',
  'timber',
  'luggage',
]);
const occupies = ([a, b, w, d]: Structure, x: number, z: number) =>
  Math.abs(x - a) < w / 2 + 0.15 && Math.abs(z - b) < d / 2 + 0.15;

export function open(id: MapId, p: Cell, flags: string[] = []) {
  const { x, z, layer } = p,
    m = maps[id];
  if (!Number.isInteger(x) || !Number.isInteger(z) || Math.abs(x) > m.w || Math.abs(z) > m.d) return false;
  if (layer) return layer === 1 && id === 'glen' && z === 0 && Math.abs(x) <= 7;
  if (water(id, x, z, flags) || (!m.inside && Math.abs(x) + Math.abs(z) > m.w + m.d - 3)) return false;
  if (steps(id) && z < -4 && z > -7 && !stairLane(id, x, flags) && !landing(id, x, z)) return false;
  if (id === 'square' && x < -11 && z < 4 && !flags.includes('weir')) return false;
  if (id === 'locks' && z <= 0 && !flags.includes('sluice')) return false;
  if (id === 'arch' && z < 0 && !flags.includes('seal')) return false;
  if (id === 'arch' && z < -6 && !flags.includes('guardian')) return false;
  return !m.solids.some((s) => occupies(s, x, z));
}
export const interactionRange = (p: Site) => (p.id === 'host' || p.id === 'inkMarket' ? 2 : 1.45);

export function neighbor(id: MapId, p: Cell, dx: number, dz: number, flags: string[]) {
  const x = p.x + dx,
    z = p.z + dz;
  const ramp = id === 'glen' && p.z === 0 && z === 0 && Math.abs(p.x) === 8 && Math.abs(x) === 7;
  const layer = ramp ? 1 : p.layer && Math.abs(x) < 8 ? 1 : 0;
  const n = cell(x, z, layer);
  if (!open(id, n, flags)) return;
  if ((p.layer !== layer && dz) || Math.abs(height(id, n) - height(id, p)) > 0.9) return;
  return n;
}
export function route(id: MapId, start: Cell, to: Cell, flags: string[], range = 0) {
  const q = [{ ...start, via: -1 }],
    seen = new Set([key(start)]);
  for (let i = 0; i < q.length; i++) {
    const p = q[i];
    if (distance(p, to) <= range) {
      const path: Cell[] = [];
      for (let j = i; j > 0; j = q[j].via) path.push(cell(q[j].x, q[j].z, q[j].layer));
      return path.reverse();
    }
    for (const [x, z] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const n = neighbor(id, p, x, z, flags);
      if (!n || seen.has(key(n))) continue;
      seen.add(key(n));
      q.push({ ...n, via: i });
    }
  }
}
export function sites(layout: LayoutV2, map: MapId) {
  const list = maps[map].sites.map((s) => ({ ...s, ...layout.placements[s.id] }));
  // Existing custom layouts may already use the square where a new entrance would be.
  const gate = list.find((t) => t.id.startsWith('embark'));
  if (gate && !layout.placements[gate.id] && list.some((t) => t !== gate && distance(t, gate) === 0)) {
    const m = maps[map];
    for (let z = 0; z <= m.d; z++)
      for (let x = -m.w; x <= m.w; x++) {
        const p = cell(x, z);
        if (open(map, p) && !list.some((t) => distance(t, p) === 0) && route(map, m.entry, p, [])) {
          Object.assign(gate, p);
          return list;
        }
      }
  }
  return list;
}
export function houses(map: MapId) {
  return buildings(map).filter((b) => b.kind === 'house');
}
export function buildings(map: MapId) {
  return maps[map].solids
    .filter(([, , w, , kind]) => (kind === 'house' || kind === 'tower') && w > 2)
    .map(([x, z, w, d, kind]) => ({ key: map + ':' + x + ':' + z, x, z, w, d, kind }));
}
// Recover placements displaced by new doors, furniture or reshaped terrain.
export function relocateFurnishedPosition(
  p: WorldPosition,
  occupied: Cell[],
  displaced = false,
  flags: string[] = [],
) {
  const m = maps[p.map];
  if (
    !m ||
    p.layer !== 0 ||
    !Number.isInteger(p.x) ||
    !Number.isInteger(p.z) ||
    Math.abs(p.x) > m.w ||
    Math.abs(p.z) > m.d ||
    (!displaced && open(p.map, p, flags))
  )
    return;
  // Earlier forest saves can now be on the stream, new trees or the narrowed upper pass.
  const trail =
    p.map === 'trail' &&
    Math.abs(p.x) + Math.abs(p.z) <= m.w + m.d - 3 &&
    !(Math.abs(p.x - 7) <= 2 && Math.abs(p.z + 7) <= 2) &&
    !(p.z < -4 && p.z > -7 && Math.abs(p.x) > 2);
  const glen =
    p.map === 'glen' &&
    Math.abs(p.x) + Math.abs(p.z) <= m.w + m.d - 3 &&
    (Math.abs(p.z) !== 1 || p.x === -4 || (p.x === -2 && flags.includes('shortcut')) || Math.abs(p.x) === 8);
  if (
    !glen &&
    !trail &&
    !displaced &&
    !m.inside &&
    !m.solids.some((s) => yardTypes.has(s[4]) && occupies(s, p.x, p.z))
  )
    return;
  let best = Infinity,
    nearest: Cell | undefined;
  for (let z = -m.d; z <= m.d; z++)
    for (let x = -m.w; x <= m.w; x++) {
      const q = cell(x, z),
        dist = distance(p, q);
      if (
        dist < best &&
        open(p.map, q, flags) &&
        (trail || height(p.map, q) === height(p.map, p)) &&
        !occupied.some((s) => distance(q, s) === 0)
      ) {
        nearest = q;
        best = dist;
      }
    }
  if (nearest) Object.assign(p, nearest);
}

export function readLayout(raw: string, recover = false): LayoutV2 {
  const l = JSON.parse(raw);
  if (l?.version !== 2 || !l.placements || typeof l.placements !== 'object' || Array.isArray(l.placements))
    throw Error('地圖版本錯誤');
  const placements: LayoutV2['placements'] = {};
  const unlocked = ['seal', 'weir', 'guardian', 'shortcut', 'sluice'];
  for (const [id, p] of Object.entries(l.placements) as [string, WorldPosition][]) {
    if (
      !p ||
      !ids.includes(p.map) ||
      !maps[p.map].sites.some((s) => s.id === id) ||
      ![0, 1].includes(p.layer)
    )
      throw Error('位置無效 ' + id);
    if (recover) {
      const points = maps[p.map].sites;
      const occupied = points.map((s) => l.placements[s.id] ?? s);
      const displaced = points.some(
        (s) =>
          (s.id.startsWith('enter-') || p.map === 'glen' || p.map === 'trail' || p.map === 'square') &&
          !l.placements[s.id] &&
          distance(s, p) === 0,
      );
      if (!open(p.map, p, unlocked) || displaced)
        relocateFurnishedPosition(p, occupied, displaced, p.map === 'glen' ? ['shortcut'] : []);
    }
    if (!open(p.map, p, unlocked)) throw Error('位置無效 ' + id);
    placements[id] = pos(p.map, p);
  }
  const layout: LayoutV2 = { version: 2, placements };
  if (l.facades !== undefined) {
    if (!l.facades || typeof l.facades !== 'object' || Array.isArray(l.facades))
      throw Error('建築配置格式錯誤');
    const valid = new Set(ids.flatMap(houses).map((h) => h.key));
    for (const [key, value] of Object.entries(l.facades)) {
      if (!valid.has(key) || !isFacade(value)) throw Error('未知的建築或樣式');
      (layout.facades ??= {})[key] = value;
    }
  }
  for (const id of ids) {
    const seen = new Set<string>();
    for (const s of sites(layout, id)) {
      const flags =
        id === 'locks' && (['warden', 'roster', 'toStation'].includes(s.id) || s.id.startsWith('enter-'))
          ? unlocked
          : id === 'arch' && s.id !== 'memory'
            ? s.id === 'guardian'
              ? ['seal']
              : []
            : ['bank', 'memory'].includes(s.id)
              ? unlocked
              : [];
      if (
        !open(id, s, flags) ||
        seen.has(key(s)) ||
        !route(id, maps[id].entry, s, flags, s.to && maps[s.to].lot ? 0 : interactionRange(s))
      )
        throw Error(s.name + ' 重疊或無法抵達');
      seen.add(key(s));
    }
  }
  return layout;
}
