import { houseSites } from './housework';
import { vigilGaps, vigilHeight } from './vigil';
import { bindingGap, plotGap, diningGap, bindingHeight, plotHeight, diningHeight } from './recipe';
import { flourGap, flourHeight } from './flour';
import { alleyGap, alleyHeight } from './alley';
import { courtGap, courtHeight } from './court';
import { passGap, passHeight } from './pass';
import { cedarGap, cedarHeight } from './cedar';
import { laundryGap, laundryHeight } from './laundry';
import { belfryGap, belfryHeight } from './belfry';
import { terraceGap, terraceHeight } from './terrace';
import { lakeGap } from './lake';
import { freightGap } from './freight';
import { waitingGap } from './waiting';
import { switchGap } from './switchyard';
import { mintWater } from './mint';
import { baggageWater } from './baggage';
import { coalWater } from './coal';
import { dykeWater } from './dyke';
import { whaleWater } from './whale';
import { rainWater } from './rain';
import { nurseryWater } from './nursery';
import { hornWater } from './horn';
import { marketWater } from './market';
import { spireGap, spireHeight } from './spire';
import { dialGap, dialHeight, westOpen } from './dial';
import { capeGap, capeHeight } from './cape';
import { ridgeWater } from './ridge';
import { gangways, trainGate, trainFlags } from './train';
import { crossing, stationWater } from './station';
import { lockWater } from './locks';
import { quayWater } from './quay';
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
    | 'well'
    | 'partition'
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
    | 'goat'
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
  occlusion?: Record<string, import('./hd2d/occlusion-data').OcclusionTag>;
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
    occlusion: {
      '-14:-5': { occluder: { kind: 'tree', holeRadius: .85 } },
      '-6:-3:roof': { occluder: { kind: 'roof' }, zone: { x0: -8, x1: -4, z0: -5.45, z1: .65 } },
    },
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
      [-7, 7, 3, 3, 'shelter'],
      [-5, 8, 1, 1, 'stump'],
      [-6, 9, 3, 1, 'bench'],
      [-5, 1, 3, 1, 'rock'],
      [-9, 4, 1, 1, 'tree'],
      [-8, 10, 1, 1, 'tree'],
      [-2, 4, 1, 1, 'rock'],
      [4, 4, 1, 3, 'rock'],
      [7, 1, 3, 1, 'hollow'],
      [10, 6, 1, 1, 'tree'],
      [4, 9, 1, 1, 'tree'],
      [8, 8, 1, 1, 'rock'],
    ],
    sites: [
      exit('valley', '螢光溪谷', 0, 11, 'glen'),
      at('rest', '守橋星燈', -3, 6, 'lamp'),
      {
        ...at('bridgeLog', '守橋人的交班簿', -6, 5, 'detail'),
        detail: {
          model: 'book',
          text: '簿子裡夾著一條褪色的藍布。最後一頁只有兩行字。「晚班，替那孩子留半條麵包。她還搬不動門石，先帶她去看西牆上那兩個人。」',
        },
      },
      at('mural', '裂開的壁畫', -5, 2, 'note'),
      at('seal', '古橋封印', 0, 1, 'gong'),
      at('root', '迷途樹靈', 6, 3, 'root'),
      at('bridgeKit', '巡橋人的藥箱', 8, 3, 'box'),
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
      [-10, 5, 1, 1, 'kegs'],
      [-7, 9, 3, 1, 'bench'],
      [-10, -5, 1, 1, 'streetLamp'],
      [-7, -2, 3, 1, 'bench'],
      [9, 1, 3, 1, 'tools', 'fish', 'rope', 'bucket'],
      [10, -3, 1, 1, 'kegs'],
      [6, 6, 1, 1, 'rock'],
      [8, 3, 3, 1, 'sacks'],
    ],
    sites: [
      exit('surface', '回到古橋', 0, 9, 'arch'),
      at('quayLight', '浮橋星燈', 2, 7, 'lamp'),
      at('hunt', '濕透的獵人', -2, 5, 'sefi'),
      at('breadEcho', '等出爐的孩子', -5, 8, 'child'),
      at('chalk', '門框上的刻痕', -8, 0, 'note'),
      at('locket', '生鏽的狗牌', -6, -4, 'note'),
      at('tideMarket', '船上商人', 5, 3, 'merchant'),
      at('netEcho', '補網人的回音', 8, -1, 'resident-a'),
      at('quayBridge', '收放便橋的絞盤', 5, -3, 'wheel'),
      at('shells', '鳴沙甲群', 8, 6, 'brine'),
      at('saltCache', '採貝人的防水箱', 10, 7, 'box'),
      at('ferry', '空渡船', -1, -3, 'wisp'),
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
      [-8, 3, 3, 1, 'tools', 'pliers', 'rope', 'lever'],
      [-4, 6, 2, 1, 'kegs'],
      [7, 5, 3, 1, 'bench'],
      [3, 6, 3, 1, 'luggage'],
      [-7, -6, 3, 3, 'tower'],
      [7, -6, 3, 3, 'tower'],
    ],
    sites: [
      exit('canal', '沉星水巷', 0, 9, 'quay'),
      at('silt', '淤泥之靈', -8, 6, 'mud'),
      at('dredgeKit', '清淤班的急救箱', -9, 7, 'box'),
      {
        ...at('gaugeLog', '交班用的銅牌', -3, 4, 'detail'),
        detail: {
          model: 'board',
          text: '「第八號閘，夜班交接。先裝滿五升槽，再從裡頭舀走三升。兩隻碗各四升才准開閘。」背面刻著一行新字。「最後一班車開走了，別把東邊的燈吹熄。狗還在等。」',
        },
      },
      at('sluice', '分潮水槽', -5, 2, 'wheel'),
      at('kennel', '搬上高臺的狗屋', 8, 3, 'note'),
      at('locksLight', '水閘星燈', 3, 3, 'lamp'),
      at('warden', '沉星守衛', 0, -4, 'warden'),
      at('roster', '閘後的乘客名冊', 2, -9, 'note'),
      exit('toStation', '灰港車站', 0, -10, 'station'),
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
      [-7, -5, 3, 1, 'bench'],
      [-11, -4, 1, 1, 'streetLamp'],
      [-5, -7, 2, 1, 'luggage'],
      [1, 6, 3, 1, 'pushcart'],
      [8, 7, 3, 1, 'luggage'],
      [5, 0, 3, 1, 'tools', 'ticket', 'bag', 'rope'],
      [9, 0, 3, 1, 'luggage'],
      [7, -7, 3, 1, 'timber'],
      [10, -8, 3, 1, 'cart'],
      [4, -6, 1, 1, 'streetLamp'],
    ],
    sites: [
      exit('toLocks', '沉星水閘', -10, 6, 'locks'),
      at('railLight', '月臺星燈', -4, 6, 'lamp'),
      at('bardReturn', '戴帽子的旅人', -2, 4, 'keel'),
      at('ticketChild', '提菜籃的孩子', -6, 4, 'child'),
      at('teller', '候車的母親', -9, -6, 'station-mother'),
      at('stamp', '失物招領處', 11, 1, 'note'),
      at('baggageClerk', '分揀行李的站員', 8, 1, 'resident-a'),
      at('railMarket', '熱茶攤販', 1, 7, 'merchant'),
      at('smoke', '煤煙之群', 9, -6, 'moth'),
      at('coalKit', '司爐班的補給匣', 11, -7, 'box'),
      {
        ...at('mailRule', '褪色的編組單', 4, -4, 'detail'),
        detail: {
          model: 'board',
          text: '「開往高地的末班車，先卸信袋，再卸行李。」底下有行鉛筆字。「郵車排在行李車前面，別再把那七封退信壓在皮箱底下。」',
        },
      },
      at('shunt', '調車臺', 0, -3, 'gong'),
      exit('toTrain', '夜行列車', -10, -8, 'train'),
    ],
  },
  train: {
    name: '夜行列車',
    sub: '沒有日期的車票',
    region: 'rail',
    w: 24,
    d: 4,
    inside: true,
    entry: cell(-9, 2),
    solids: [
      [-22, -3.5, 5, 2, 'controls'],
      [-22, 3, 3, 1, 'tools', 'glove', 'map', 'lever'],
      [-17, -4, 3, 1, 'tools', 'lever', 'glove', 'lever'],
      [-17, 4, 3, 1, 'timber'],
      [-11, -3, 5, 3, 'booth'],
      [-6, -3, 5, 3, 'booth'],
      [-6, 3, 5, 3, 'booth'],
      [-12, 4, 3, 1, 'luggage'],
      [0, -3, 3, 3, 'dining'],
      [3, -3, 3, 1, 'tools', 'ticket', 'book', 'abacus'],
      [0, 3, 3, 3, 'dining'],
      [4, 3, 3, 1, 'bar'],
      [9, -4, 5, 1, 'mail'],
      [10, -2, 3, 1, 'tools', 'letter', 'ticket', 'book'],
      [13, -4, 3, 1, 'mail'],
      [8, 3, 3, 1, 'sacks'],
      [12, 3, 3, 1, 'cart'],
      [18, -3, 3, 1, 'luggage'],
      [18, 3, 3, 1, 'sacks'],
      [22, -3, 3, 1, 'timber'],
      [22, 3, 3, 1, 'luggage'],
      [20, 0, 3, 1, 'luggage'],
    ],
    sites: [
      exit('platform', '灰港車站', -9, 4, 'station'),
      at('windowSon', '第一排的旅客', -11, -1, 'traveler'),
      at('knitting', '織毛衣的母親', -13, -1, 'station-mother'),
      at('coachLight', '車頭前室星燈', -13, 2, 'lamp'),
      at('porter', '查票員', -4, 0, 'sentinel'),
      at('supper', '送宵夜的餐務員', 2, 1, 'resident-c'),
      at('diner', '抱著飯碗的旅客', -1, -1, 'archive-reader-3'),
      at('ticket', '桑榆與最後一張票', 4, -1, 'station-chief'),
      at('post', '郵務車的老郵筒', 8, -2, 'note'),
      at('mailGuard', '守夜的郵差', 11, 1, 'station-clerk'),
      at('cargoBrake', '行李車安全閂', 14, -1, 'gong'),
      at('stowaway', '箱縫裡的煤煙蛾', 22, 0, 'moth'),
      at('railKit', '押運員的藥箱', 24, 0, 'box'),
      {
        ...at('dispatch', '七年前的發車單', -16, 2, 'detail'),
        detail: {
          model: 'board',
          text: '「水淹過第三級踏板。疏散途中，嚴禁下車。」末尾是凱爾的簽名。背面用煤灰寫著「左右兩燈，留一盞就斷不了電」。',
        },
      },
      at('railkeeper', '巡軌人', -18, 0, 'railkeeper'),
      at('whistle', '駕駛室的汽笛', -22, -2, 'gong'),
      exit('toRidge', '鳴風高地', -24, 0, 'ridge'),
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
      [-7, -8, 5, 3, 'house'],
      // Arrivals, the rescue kitchen and the tuner’s outdoor bench.
      [-5, 10, 3, 1, 'bench'],
      [4, 10, 3, 1, 'luggage'],
      [-8, 5, 3, 3, 'shelter'],
      [-6, 7, 1, 1, 'cookfire'],
      [-9, 8, 3, 1, 'timber'],
      [9, 9, 3, 1, 'tools', 'fork', 'glove', 'pliers'],
      [10, 6, 3, 1, 'timber'],
      [9, 2, 1, 1, 'stump'],
      [7, 3, 3, 1, 'tools', 'reed', 'flute', 'rope'],
      // Old reed beds and the abandoned grain sledge.
      [-10, 3, 3, 1, 'bench'],
      [-10, -3, 3, 1, 'sacks'],
      [-11, -1, 1, 1, 'tree'],
      [-11, 5, 1, 1, 'tree'],
      [11, -2, 1, 1, 'tree'],
      [6, -3, 1, 1, 'tree'],
      [-11, -8, 1, 1, 'tree'],
      [3, -10, 1, 1, 'tree'],
      [5, -7, 3, 1, 'rock'],
      [10, -8, 1, 1, 'rock'],
    ],
    sites: [
      exit('expressBack', '夜行列車', 0, 11, 'train'),
      at('snowLight', '雪松星燈', -2, 8, 'lamp'),
      at('soupRunner', '分送熱湯的村民', -5, 8, 'resident-c'),
      at('tuner', '調律師伊朵', 7, 9, 'ido'),
      at('windApprentice', '看風的學徒', 7, 2, 'apprentice'),
      at('lakeWinch', '救援渡板絞盤', -2, 4, 'wheel'),
      at('reed', '折斷的簧片', -10, 1, 'note'),
      at('windPack', '逐風群鴉', -9, -1, 'raven'),
      at('windNote', '巡燈員亞岑', -4, -7, 'highland-injured'),
      {
        ...at('ridgeLog', '七年前的雪深尺', -3, -10, 'detail'),
        detail: {
          model: 'gauge',
          text: '紅線比屋簷還高。七年前那一欄寫著「救回一人，借出圍巾一條」。領物人沒簽名，只在木頭上刻了兩道短痕，和一道很長的痕。',
        },
      },
      at('frost', '霜背獸', 6, -9, 'frostback'),
      at('snowKit', '巡山隊的防雪藥箱', 8, -10, 'box'),
      exit('toPipes', '風琴岬', 0, -11, 'pipes'),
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
      [-6, 3, 3, 1, 'rock'],
      [-8, 6, 1, 1, 'tree'],
      [-5, 7, 3, 1, 'bench'],
      [-2, 8, 1, 1, 'tree'],
      [6, 3, 3, 1, 'tools', 'reed', 'pliers', 'rope'],
      [9, 5, 1, 1, 'kegs'],
      [6, 7, 3, 1, 'timber'],
      [6, 8, 1, 1, 'tree'],
      [2, 5, 1, 1, 'rock'],
      [-2, 3, 1, 1, 'rock'],
    ],
    sites: [
      exit('toVillage', '鳴風高地', 0, 9, 'ridge'),
      at('organ', '四音風琴', -6, 4, 'gong'),
      at('flute', '無聲風笛', 6, 4, 'note'),
      at('windValve', '檢修道洩壓閥', 8, 4, 'wheel'),
      {
        ...at('capeLog', '末班巡燈簿', 6, 1, 'detail'),
        detail: {
          model: 'book',
          text: '七年前，暴雪。兩人一班，一人踏風箱，一人按鍵。末頁只有一行小字：「叔叔下山了。我拿兩塊磚頭壓住踏板，也能替大家引路。」',
        },
      },
      at('cliffFlock', '啄繩的逐風鴉', -8, 2, 'raven'),
      at('capeKit', '吊索班的藥箱', -9, 1, 'box'),
      at('galeLight', '岬角星燈', 2, 2, 'lamp'),
      at('gale', '迴音鳴鷲', 0, -5, 'echo-rook'),
      at('reply', '風中的回信', 1, -7, 'note'),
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
      // Return counter and left-luggage area, with room to queue from either side.
      [0, 5, 3, 1, 'counter'],
      [-6, 7, 5, 1, 'drawers'],
      [-10, 7, 1, 1, 'plant'],
      [8, 6, 3, 1, 'counter'],
      [10, 4, 1, 3, 'bottles'],
      [4, 7, 3, 1, 'luggage'],
      // Reading room and the row of sleeping nightmares.
      [-8, 2, 3, 3, 'reading'],
      [-5, 0, 1, 5, 'shelf'],
      [-8, -1, 3, 1, 'bench'],
      [-3, 0, 1, 3, 'cart'],
      // Bindery. The two east shelves share a sliding service hatch.
      [5, -1, 1, 5, 'shelf'],
      [5, 4, 1, 3, 'shelf'],
      [8, 1, 3, 1, 'tools', 'brush', 'fabric', 'type'],
      [8, -4, 3, 3, 'press'],
      [8, -7, 5, 1, 'drying'],
      [3, -1, 1, 3, 'cart'],
      // Sealed records, flood damage and the catalogue gallery.
      [-6, -8, 9, 1, 'shelf'],
      [6, -8, 9, 1, 'shelf'],
      [-5, -5, 1, 3, 'shelf'],
      [-8, -7, 3, 1, 'mail'],
      [-3, -5, 1, 3, 'mail'],
      [3, -5, 1, 3, 'mail'],
      [-10, 0, 1, 1, 'plant'],
    ],
    sites: [
      exit('toCape', '風琴岬', 0, 8, 'pipes'),
      at('inkLight', '閱覽星燈', 2, 6, 'lamp'),
      at('scholar', '保管員芙蕾', 0, 4, 'frey'),
      at('coatReader', '等人來領傘的寄存者', -9, 5, 'archive-reader-1'),
      at('borrower', '忘了名字的讀者', -8, 4, 'archive-reader-3'),
      at('binder', '晾書的學徒', 8, -1, 'apprentice'),
      at('recipe', '沾著麵粉的紙', 8, 2, 'note'),
      at('inkMarket', '書庫商人', 8, 5, 'archive-reader-2'),
      at('shelfLatch', '送書架手輪', 6, 2, 'wheel'),
      at('spill', '洇墨怪', -8, -4, 'inkblot'),
      at('inkCase', '防潮鐵匣', -9, -6, 'box'),
      {
        ...at('nightCard', '第十三號寄存牌', -5, 3, 'detail'),
        detail: {
          model: 'board',
          text: '「噩夢，寄存七夜。」每過一夜就要換一張牌。最底下那張已經泛黃，昨夜換上的新牌，筆跡還是一模一樣。',
        },
      },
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
      [5.5, -8, 6, 1, 'drawers'],
      [-4, -3.5, 1, 6, 'shelf'],
      [4, -3.5, 1, 6, 'shelf'],
      [-3, 0, 3, 1, 'mail'],
      [3, 0, 3, 1, 'mail'],
      [-8, -3, 1, 5, 'drawers'],
      [-7, -6, 3, 1, 'cart'],
      [8, -2, 1, 3, 'mail'],
      [7, -7, 3, 1, 'mail'],
      [-5, 2, 5, 1, 'drying'],
      [-7, 5, 3, 3, 'desk'],
      [-4, 7, 3, 1, 'cart'],
      [6, 2, 3, 1, 'counter'],
      [8, 5, 1, 3, 'drawers'],
      [4, 7, 3, 1, 'bench'],
      [7, 7, 1, 1, 'plant'],
    ],
    sites: [
      exit('library', '不眠書庫', 0, 8, 'stacks'),
      {
        ...at('nightLog', '驗紙房交班簿', -3, 5, 'detail'),
        detail: {
          model: 'book',
          text: '「夜班，換燈油。無字的那張留在透光臺，別收。」底下七年都蓋著同一枚日期章。最後一行是用筆尾壓的，紙背摸得到一個「翻」字。',
        },
      },
      at('proof', '無字的證詞', -4, 4, 'note'),
      at('flour', '第七本食譜', 5, 4, 'note'),
      at('vaultLight', '白頁星燈', 2, 2, 'lamp'),
      at('bookMoths', '蠹紙蛾群', -6, -3, 'moth'),
      at('waxKit', '封蠟急救匣', -6, -5, 'box'),
      at('blind', '暗房捲簾手輪', 5, -3, 'wheel'),
      {
        ...at('nightLetter', '未寄出的第七封信', 6, -5, 'detail'),
        detail: {
          model: 'paper',
          text: '七個信封都寫著「明早交給洛恩」。透過燈看，前六封的字一筆不差。第七封只多了一句小字。「今天我學會在鐘響以前，把信塞進門縫。」門縫裡還夾著半截藍線。',
        },
      },
      at('pagekeeper', '白頁典守', 0, -3, 'pagekeeper'),
      at('ledger', '洛恩的借書卡', 2, -7, 'note'),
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
      [-4, 8, 3, 1, 'tools', 'glove', 'fabric', 'jar'],
      [4, 8, 3, 1, 'bench'],
      [9, 6, 1, 3, 'tools', 'loaf', 'cup', 'cup'],
      [-9, 6, 1, 3, 'luggage'],
      [-10, 0, 1, 3, 'bench'],
      [10, 0, 1, 3, 'tools', 'map', 'brush', 'bag'],
      [-4, -6, 3, 1, 'tools', 'map', 'book', 'jar'],
      [4, -6, 3, 1, 'tools', 'brush', 'map', 'book'],
    ],
    sites: [
      exit('backVault', '白頁密室', 0, 10, 'vault'),
      at('oath', '門前的騎士', 0, 6, 'past-loren'),
      at('watchRoll', '東塔交班表', 4, 6, 'note'),
      at('dialLight', '殘月星燈', 2, 3, 'lamp'),
      at('remnant', '誓約殘影', -7, 0, 'oath-echo'),
      {
        ...at('oldGrip', '纏布的舊鐘索', -9, -1, 'detail'),
        detail: {
          model: 'glove',
          text: '鐘索上纏了七層布。最裡面一層繡著兩個人的名字，往外每一層，都只有右手握過的地方磨出了洞。金砂還在從洞裡漏下來。',
        },
      },
      at('starCrows', '銜星鴉群', 7, 0, 'raven'),
      at('skyCache', '觀星者的箱子', 9, 1, 'box'),
      {
        ...at('northSight', '西臺校準尺', -4, -5, 'detail'),
        detail: {
          model: 'compass',
          text: '「以鐘塔為北，順時針數星。」尺背留著師傅的批註。「你撥第一顆，第五顆也會暗。別再跑去東臺換燈芯了。」',
        },
      },
      {
        ...at('pinChart', '東臺透光星圖', 4, -5, 'detail'),
        detail: {
          model: 'map',
          text: '學徒把星圖折成五角，第三顆剛好壓在折痕下。「若只有第三顆不亮，先碰夾著北線的第一和第五顆，再把折痕撫平。」旁邊畫著一隻偷走銅扣的烏鴉。',
        },
      },
      at('orrery', '連星盤', 0, -6, 'gong'),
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
      [-3, 5, 3, 1, 'bench'],
      [-5, 6, 1, 3, 'bench'],
      [-4, 9, 3, 1, 'tools', 'loaf', 'cup', 'cup'],
      [-8, 7, 1, 3, 'timber'],
      [5, 5, 3, 1, 'tools', 'glove', 'jar', 'brush'],
      [7, 8, 3, 1, 'luggage'],
      [3, 9, 3, 1, 'bench'],
      [-3, -9, 1, 3, 'bench'],
      [3, -9, 1, 3, 'bench'],
    ],
    sites: [
      exit('backDial', '月蝕迴廊', 0, 10, 'dial'),
      at('lastFire', '最後的營火', -3, 7, 'note'),
      at('spireLight', '拂曉星燈', 3, 6, 'lamp'),
      {
        ...at('towerLog', '守鐘人交班簿', 5, 7, 'detail'),
        detail: {
          model: 'book',
          text: '「西廊守十一，東廊守十二。兩邊的止爪都鬆開，吊籃就會把備藥送到中階右側。」七年前起，交班簿上的兩欄都換成了同一個人的筆跡。',
        },
      },
      {
        ...at('strikeGuide', '磨損的練習鐘', -7, 2, 'detail'),
        detail: {
          model: 'bell',
          text: '學徒把三句口訣刻在鐘架內側。「看鐘縫認弱點，見紅光就破盾，來不及便護住自己。」最後一行刻得特別深。「鐘面裂開後，別照舊譜敲。」',
        },
      },
      at('westPawl', '十一響止爪', -7, -1, 'wheel'),
      at('oilSlimes', '噬油泥群', 7, 1, 'mud'),
      at('eastPawl', '十二響止爪', 7, -1, 'wheel'),
      at('relayKit', '輪班備藥吊籃', 2, 4, 'box'),
      at('eclipse', '無光的守鐘人', 0, -1, 'eclipse'),
      {
        ...at('firstSign', '鐘座上的第一個名字', -2, -8, 'detail'),
        detail: {
          model: 'paper',
          text: '銅座底下壓著建塔那年的簽收單。第一行只畫了一扇窗，第二行是掌印。紙邊有兩個人的字，一人寫「我來」，另一人接著寫「換我」。',
        },
      },
      at('sunrise', '第十三盞燈', 0, -9, 'lamp'),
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
        ...houseSites(lot,id),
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
    : id === 'ridge'
      ? Math.abs(x) <= 1 || x === 8 || x === 9
      : Math.abs(x) <= 2 || (id === 'square' && x === -12);
export const landing = (id: MapId, x: number, z: number) =>
  z === -6 && x <= -3 && ((id === 'square' && x >= -8) || (id === 'ridge' && x >= -7));
export const pier = (id: MapId, x: number, z: number) =>
  z === -3 && x === -10 && (id === 'reach3' || id === 'reach27');
export function height(id: MapId, p: Cell) {
  const district = streetIndex(id);
  if (district >= 24) return vigilHeight(district, p.z);
  if (id === 'reach21') return bindingHeight(p.z);
  if (id === 'reach22') return plotHeight(p.z);
  if (id === 'reach23') return diningHeight(p.z);
  if (id === 'reach20') return flourHeight(p.z);
  if (id === 'reach19') return alleyHeight(p.z);
  if (id === 'reach18') return courtHeight(p.z);
  if (id === 'reach17') return passHeight(p.x,p.z);
  if (id === 'reach16') return cedarHeight(p.z);
  if (id === 'reach15') return laundryHeight(p.z);
  if (id === 'reach14') return belfryHeight(p.x, p.z);
  if (id === 'reach13') return terraceHeight(p.z);
  if (id === 'spire') return spireHeight(p.z);
  if (id === 'dial') return dialHeight(p.z);
  if (id === 'vault') return p.z < 0 ? 0.8 : p.z === 0 ? 0.4 : 0;
  if (id === 'pipes') return capeHeight(p.z);
  if (id === 'trail' && p.x >= 5 && p.x <= 9 && p.z <= -2) return p.z <= -4 ? 1.8 : (-1 - p.z) * 0.6;
  if (landing(id, p.x, p.z)) return 1.8;
  if (id === 'glen' && p.layer) return Math.max(0, Math.min(3.2, (8 - Math.abs(p.x)) * 0.82));
  if (steps(id)) return Math.min(1.8, Math.max(0, (-4 - p.z) * 0.6));
  return 0;
}
export const riverbed = (x: number, z: number) => x >= -14 && x <= -12 && z >= -4 && z < 4;
// Half-width of the causeway, octagonal guard platform and north lookout.
export function archWidth(z: number) {
  if (z < -10) return -1;
  const ring = Math.abs(z + 6);
  return ring <= 1 ? 3 : ring === 2 ? 2 : 1;
}
const streetWater = [marketWater,hornWater,nurseryWater,rainWater,whaleWater,dykeWater,coalWater,baggageWater,mintWater,switchGap,waitingGap,freightGap,lakeGap,terraceGap,belfryGap,laundryGap,cedarGap,passGap,courtGap,alleyGap,flourGap,bindingGap,plotGap,diningGap,...vigilGaps];
export function streetIndex(id: MapId) {
  const n = id.startsWith('reach') ? Number(id.slice(5)) : -1;
  return n >= 0 && n < streetWater.length ? n : -1;
}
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
  if (id === 'arch') {
    if (z <= 0) return Math.abs(x) > archWidth(z);
    return (z === 1 && (x < -7 || x > 8 || x === 3 || x === 4)) || (z === 2 && (x < -8 || x > 9));
  }
  if (id === 'spire') return spireGap(x, z, flags);
  if (id === 'dial') return dialGap(x, z, flags);
  if (id === 'pipes') return capeGap(x, z, flags);
  if (id === 'ridge') return ridgeWater(x, z, flags);
  if (id === 'station') return stationWater(x, z);
  if (id === 'locks') return lockWater(x, z, flags);
  if (id === 'quay') return quayWater(x, z, flags);
  const street = streetIndex(id);
  if (street >= 0) return streetWater[street](x,z,flags);
  if (pier(id, x, z)) return false;
  if (id.startsWith('reach')) {
    const n = Number(id.slice(5));
    return channel(n, x, z, flags.includes(bridges[n]));
  }
  return (
    (id === 'square' && riverbed(x, z) && !flags.includes('weir')) ||
    (id === 'square' && Math.abs(x + 10) <= 1 && Math.abs(z - 5) > 1)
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
  if (id === 'spire') {
    if (Math.abs(x) <= 4 && z <= 2 && !flags.includes('lastFire')) return false;
    if (z <= -7 && !flags.includes('eclipse')) return false;
  }
  if (id === 'dial' && x <= -5 && Math.abs(z) <= 2 && !westOpen(flags)) return false;
  if (id === 'vault') {
    if (x >= 4 && z <= -4 && !flags.includes('blind')) return false;
    if (Math.abs(x) <= 3 && z <= 0 && !flags.includes('proof')) return false;
    if (Math.abs(x) <= 3 && z <= -6 && !flags.includes('pagekeeper')) return false;
    if (x === 0 && z === -8 && !flags.includes('ledger')) return false;
  }
  if (id === 'stacks') {
    if (z === -8 && !flags.includes('catalog')) return false;
    if (x === 5 && z === 2 && !flags.includes('shelfLatch')) return false;
  }
  if (id === 'train') {
    if (x === -18 && Math.abs(z) === 3) return false;
    const gate = trainGate(x);
    if ((gate && !flags.includes(gate)) || (gangways.includes(x) && Math.abs(z) > 1)) return false;
  }
  if (id === 'station' && z === -2 && !crossing(x, flags.includes('shunt'))) return false;
  if (id === 'pipes' && z <= 0 && (!flags.includes('organ') || (z <= -7 && !flags.includes('gale'))))
    return false;
  if (id === 'locks' && z <= 0 && (!flags.includes('sluice') || (z <= -7 && !flags.includes('warden'))))
    return false;
  if (id === 'arch' && z === 0 && !flags.includes('lift') && !flags.includes('seal')) return false;
  if (id === 'arch' && z < 0 && !flags.includes('seal')) return false;
  if (id === 'arch' && z < -6 && !flags.includes('guardian')) return false;
  return !m.solids.some((s) => occupies(s, x, z));
}
export const interactionRange = (p: Site) =>
  p.id === 'host' || p.id === 'inkMarket' || p.id === 'scholar' ? 2 : 1.45;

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
  // Only migrate positions the old bridge allowed at the same story progress.
  const arch =
    p.map === 'arch' &&
    Math.abs(p.x) + Math.abs(p.z) <= m.w + m.d - 3 &&
    (p.z >= 0 || flags.includes('seal')) &&
    (p.z >= -6 || flags.includes('guardian')) &&
    (p.z > -2 || p.z < -8 || Math.abs(p.x) <= 2);
  // Two narrow channels with crossings at 1 and -5 in the original water district.
  const quay =
    p.map === 'quay' &&
    Math.abs(p.x) <= 11 &&
    Math.abs(p.x) + Math.abs(p.z) <= m.w + m.d - 3 &&
    (Math.abs(p.x) < 3 || Math.abs(p.x) > 4 || p.z === 1 || p.z === -5);
  // The former north catwalk and two tower landings could be reached before the battle.
  const locks =
    p.map === 'locks' &&
    Math.abs(p.x) + Math.abs(p.z) <= 18 &&
    (p.z > 0 || flags.includes('sluice')) &&
    (Math.abs(p.x) <= 1 ||
      p.z === -7 ||
      p.z === -2 ||
      p.z >= 2 ||
      (Math.abs(p.x) === 7 && (p.z === -3 || p.z === -4)));
  // The former cape had no gates. Old positions beyond a closed gate need a safe landing below it.
  const cape =
    p.map === 'pipes' && Math.abs(p.x) + Math.abs(p.z) <= 17 && (p.z >= 0 || p.z <= -7 || Math.abs(p.x) <= 3);
  // Old saves can be standing on the former flat causeways, but never in a tower or canal.
  const spire =
    p.map === 'spire' &&
    Math.abs(p.x) + Math.abs(p.z) <= 17 &&
    (Math.abs(p.x) < 3 || Math.abs(p.z) >= 4) &&
    !(Math.abs(Math.abs(p.x) - 5) <= 1 && (Math.abs(p.z - 5) <= 1 || Math.abs(p.z + 7) <= 1));
  const dial =
    p.map === 'dial' &&
    Math.abs(p.x) + Math.abs(p.z) <= 19 &&
    !(Math.abs(p.x) >= 3 && Math.abs(p.z) >= 2 && Math.abs(p.z) < 5) &&
    !m.solids.some((s) => s[4] === 'tower' && occupies(s, p.x, p.z));
  // The refitted streets originally used standard canals.
  const district = streetIndex(p.map);
  const oldDock = district >= 0 && Math.abs(p.x) + Math.abs(p.z) <= 20 &&
    !channel(district, p.x, p.z, flags.includes(bridges[district])) &&
    // The new lighthouse replaces open ground. The old headland rock was farther east.
    (district === 4 ? Math.abs(p.x - 10) > 1 || Math.abs(p.z - 4) > 1
      : !m.solids.some(s => (s[4] === 'tower' || s[4] === 'house') && occupies(s, p.x, p.z)));
  const refitted =
    (p.map === 'station' ||
      (p.map === 'ridge' &&
        ((p.z !== -5 && p.z !== -6) || Math.abs(p.x) <= 2 || landing(p.map, p.x, p.z)))) &&
    Math.abs(p.x) + Math.abs(p.z) <= m.w + m.d - 3 &&
    !m.solids.some((s) => (s[4] === 'house' || s[4] === 'tower') && occupies(s, p.x, p.z));
  if (
    !oldDock &&
    !spire &&
    !dial &&
    !cape &&
    !refitted &&
    !locks &&
    !quay &&
    !arch &&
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
      const q = cell(x, z);
      // Keep old lookout saves at the water's edge instead of moving them back into the arena.
      const dist = arch && p.z < 0 ? Math.abs(p.z - z) * (2 * m.w + 1) + Math.abs(p.x - x) : distance(p, q);
      if (
        dist < best &&
        (!spire || flags.includes('eclipse') || (z >= 3 && Math.abs(x) <= 2)) &&
        open(p.map, q, flags) &&
        (trail || cape || spire || dial || p.map === 'vault' || height(p.map, q) === height(p.map, p)) &&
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
  const unlocked = [
    'seal',
    'weir',
    'guardian',
    'shortcut',
    'sluice',
    'warden',
    'tell5',
    'shunt',
    'organ',
    'gale',
    'catalog',
    'proof',
    'pagekeeper',
    'ledger',
    'blind',
    'tell29',
    'remnant',
    'skyCache',
    'orrery',
    'lastFire',
    'eclipse',
    'westPawl',
    'eastPawl',
    ...trainFlags,
  ];
  const coachFlags = (id: string) => {
    const gate = trainGate(maps.train.sites.find((s) => s.id === id)!.x);
    return gate ? trainFlags.slice(0, trainFlags.indexOf(gate) + 1) : [];
  };
  const archFlags = (id: string) => (id === 'memory' ? unlocked : id === 'guardian' ? ['seal'] : []);
  const spireFlags = (id: string) => {
    if (id === 'sunrise' || id === 'firstSign') return ['lastFire', 'eclipse'];
    return id === 'eclipse' ? ['lastFire'] : [];
  };
  const dialFlags = (id: string) => {
    if (id === 'remnant' || id === 'oldGrip') return ['tell29'];
    if (id === 'orrery') return ['remnant'];
    return id === 'toSpire' ? ['remnant', 'orrery'] : [];
  };
  const vaultFlags = (id: string) => {
    if (id === 'nightLetter') return ['blind'];
    if (id === 'pagekeeper') return ['proof'];
    if (id === 'ledger') return ['proof', 'pagekeeper'];
    return id === 'toDial' ? ['proof', 'pagekeeper', 'ledger'] : [];
  };
  const capeFlags = (id: string) =>
    id === 'reply' || id === 'toStacks' ? unlocked : id === 'gale' ? ['organ'] : [];
  const lockFlags = (id: string) =>
    id === 'roster' || id === 'toStation'
      ? unlocked
      : id === 'warden' || id.startsWith('enter-')
        ? ['sluice']
        : [];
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
          (s.id.startsWith('enter-') ||
            s.id.startsWith('work-room-') || s.id.startsWith('local-room-') ||
            (p.map === 'quay' && s.id !== 'embark0') ||
            (p.map === 'station' && s.id !== 'embark1') ||
            (p.map === 'ridge' && s.id !== 'embark2') ||
            streetIndex(p.map) >= 0 ||
            p.map === 'vault' ||
            p.map === 'spire' ||
            (p.map === 'dial' && s.id !== 'embark4') ||
            (p.map === 'stacks' && s.id !== 'embark3') ||
            p.map === 'pipes' ||
            p.map === 'train' ||
            p.map === 'locks' ||
            p.map === 'arch' ||
            p.map === 'glen' ||
            p.map === 'trail' ||
            p.map === 'square') &&
          !l.placements[s.id] &&
          distance(s, p) === 0,
      );
      const flags =
        p.map === 'spire'
          ? spireFlags(id)
          : p.map === 'dial'
            ? dialFlags(id)
            : p.map === 'vault'
              ? vaultFlags(id)
              : p.map === 'stacks'
                ? id === 'toVault'
                  ? unlocked
                  : []
                : p.map === 'pipes'
                  ? capeFlags(id)
                  : p.map === 'train'
                    ? coachFlags(id)
                    : p.map === 'locks'
                      ? lockFlags(id)
                      : p.map === 'arch'
                        ? archFlags(id)
                        : p.map === 'reach5' || p.map === 'station' || (p.map === 'quay' && id !== 'chalk')
                          ? []
                          : unlocked;
      if (!open(p.map, p, flags) || displaced)
        relocateFurnishedPosition(
          p,
          occupied,
          displaced,
          p.map === 'spire' ||
            p.map === 'dial' ||
            p.map === 'vault' ||
            p.map === 'stacks' ||
            p.map === 'pipes' ||
            p.map === 'train' ||
            p.map === 'arch' ||
            p.map === 'glen' ||
            p.map === 'quay' ||
            p.map === 'locks'
            ? flags
            : [],
        );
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
        id === 'spire'
          ? spireFlags(s.id)
          : id === 'dial'
            ? dialFlags(s.id)
            : id === 'vault'
              ? vaultFlags(s.id)
              : id === 'pipes'
                ? capeFlags(s.id)
                : id === 'train'
                  ? coachFlags(s.id)
                  : id === 'locks'
                    ? lockFlags(s.id)
                    : id === 'arch'
                      ? archFlags(s.id)
                      : s.id === 'toVault' || s.id === 'bank' || s.id === 'chalk'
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
