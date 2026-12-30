import { shifts, vigilMap } from './vigil';
import { cases, clues } from './inquiry';
import { arcOf, reachId, section, stops, voyages, type Reach } from './voyages';
import type { MapDefinition, MapId, Site, Structure } from './maps';
import { runeName } from './runes';

export const districts: Record<Reach, MapDefinition> = {};
export const fronts = ['碎潮', '灰燼', '冰鳴', '烏墨', '暮月'];
export const patrol = ['泥甲', '燐蛾', '哨鴉', '追憶靈', '無面衛', '落木'];
export const sentries = ['引路人', '扭曲殘像', '未眠巨像', '司夜人', '斷弦獸', '守門者'];
export const shapes = ['sentinel', 'moth', 'raven', 'wisp', 'oath-echo', 'root'];
export function formation(n: number, hard: boolean) {
  const a = arcOf(n),
    i = (n + a * 2 + (hard ? 3 : 0)) % 6;
  if (shifts[n]) {
    const [, name, , , art] = hard ? shifts[n].guard : shifts[n].scout;
    return {name, art, i};
  }
  return {
    name: fronts[a] + (hard ? sentries : patrol)[i],
    art: n === 21 ? (hard ? 'foldguide' : 'unpicker')
      : n === 22 ? (hard ? 'rootshade' : 'inkscare')
      : n === 23 ? (hard ? 'ovenwatch' : 'chairwood')
      : n === 20 ? (hard ? 'pagekiln' : 'cindercrow') : n === 19 ? (hard ? 'cordfang' : 'pastemoth') : n === 18 ? (hard ? 'inkwatch' : 'inkcrab') : n === 17 ? (hard ? 'passguide' : 'snowecho') : n === 16 ? (hard ? 'cedarguard' : 'forkcrow') : n === 15 ? (hard ? 'threadbeast' : 'frostmoth') : n === 14 ? (hard ? 'nightbell' : 'slag') : n === 13 ? (hard ? 'ramguard' : 'snag') : n === 12 ? (hard ? 'iceecho' : 'icewatch') : (n === 5 || n === 9) && hard ? 'sentinel' : n === 11 && hard ? 'wirebeast' : shapes[i],
    i,
  };
}
const point = (id: string, name: string, x: number, z: number, art: string, to?: MapId): Site => ({
  id,
  name,
  x,
  z,
  art,
  layer: 0,
  ...(to ? { to } : {}),
});
const walkways = [
  [-6, 6, 0, 0],
  [6, -6, -6, 6],
  [0, -6, 6, -6],
  [-6, 0, 6, 6],
  [6, 6, -6, 0],
  [0, 0, -6, -6],
];
export function channel(n: number, x: number, z: number, extended = false) {
  const [south, north, west, east] = walkways[n % 6],
    offset = arcOf(n);
  const plank = (p: number, gap: number) => Math.abs(p - gap) <= 1 || (extended && Math.abs(p) <= 1);
  // A central street stays open perpendicular to the canals. The outer crossings change by district.
  if (n % 3 !== 1 && Math.abs(z) === 3)
    return !plank(x, z > 0 ? south : north) && !(n % 3 === 2 && Math.abs(x) > 8);
  if (n % 3 !== 0 && Math.abs(x) === 3)
    return !plank(z, x > 0 ? east : west) && !(n % 3 === 2 && Math.abs(z) > 8);
  return (
    offset > 0 &&
    Math.abs(z) === 9 &&
    Math.abs(x) > 0 &&
    Math.abs(x) < 9 &&
    Math.abs(x + 6 - offset * 2) > 1 &&
    !extended
  );
}
export const bridges = stops.map((_, n) => 'middle' + n);
for (const [n, [name, artifact]] of stops.entries()) {
  const v = section(n),
    i = n % 6,
    a = arcOf(n),
    id = reachId(n);
  const back = i ? reachId(n - 1) : v.hub;
  if (n === 0) {
    const mud = formation(n, false),
      shadow = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 1 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, 4, 3, 3, 'tower'],
        [-3, 6, 3, 1, 'table'],
        [3, 6, 3, 1, 'table'],
        [6, 5, 3, 1, 'tools', 'abacus', 'fish', 'bucket'],
        [6, 9, 3, 1, 'sacks'],
        [-4, 9, 3, 1, 'bench'],
        [-8, 7, 3, 1, 'kegs'],
        [-8, 2, 3, 1, 'tools', 'rope', 'shell', 'bucket'],
        [-4, 1, 1, 1, 'kegs'],
        [-6, -4, 3, 1, 'timber'],
        [3, 1, 3, 1, 'tools', 'book', 'abacus', 'brush'],
        [7, -1, 1, 1, 'kegs'],
        [-3, -9, 3, 1, 'bench'],
      ],
      sites: [
        point('backWay0', '沉星水巷', 0, 11, 'gate', back),
        point('hearth0', '秤棚前的星燈', 2, 9, 'lamp'),
        point('see0', artifact, -2, 7, 'note'),
        point('first0', '卸魚埠的' + runeName(n, 0), -7, 5, 'gong'),
        point('raid0', mud.name, -7, 0, mud.art),
        point('middle0', '洗魚槽的' + runeName(n, 1) + ' · 架橋', -4, -2, 'wheel'),
        point('last0', '分魚所的' + runeName(n, 2), 4, -2, 'gong'),
        point('stand0', shadow.name, 5, -6, shadow.art),
        point('tell0', v.speaker + '的回音', 1, -8, 'note'),
        point('ahead0', stops[1][0], 0, -11, 'gate', reachId(1)),
        point('stash0', '舊渡頭的救急箱', -10, -5, 'box'),
        point('scaleHand', '過秤員阿滿', 5, 7, 'resident-a'),
        point('fishCat', '碼頭的瘦貓', 8, 6, 'cat'),
        point('fishWife', '守攤的海嬸', -5, 7, 'resident-b'),
        point('bowlChild', '捧著空碗的孩子', -3, -7, 'child'),
        {
          ...point('tidePost', '疊了三層的水痕', -8, -5, 'detail'),
          detail: {
            model: 'stone',
            text: '最下頭刻著「初建渡口」。再上去是「改挑擔為行船」。最高的刻痕只到孩子的肩頭，旁邊多了一排小字：「從這年起，不掛價牌，只掛門牌。」',
          },
        },
      ],
    };
    continue;
  }
  if (n === 1) {
    const moth = formation(n, false),
      beast = formation(n, true),
      q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 2 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, -5, 3, 3, 'tower'],
        [-4, 2, 3, 1, 'partition'],
        [4, 2, 3, 1, 'partition'],
        [0, 2, 1, 1, 'well'],
        [-5, 8, 3, 1, 'bench'],
        [-4, 6, 3, 1, 'tools', 'shell', 'brush', 'horn'],
        [4, 6, 3, 1, 'tools', 'rope', 'glove', 'bucket'],
        [5, 9, 3, 1, 'sacks'],
        [-7, 5, 1, 1, 'kegs'],
        [7, 5, 1, 1, 'kegs'],
        [-7, -6, 3, 1, 'tools', 'jar', 'shell', 'brush'],
        [-5, -2, 1, 1, 'streetLamp'],
        [8, -2, 3, 1, 'tools', 'rope', 'chime', 'horn'],
        [1, -6, 1, 1, 'kegs'],
        [7, -8, 3, 1, 'timber'],
      ],
      sites: [
        point('backWay1', stops[0][0], 0, 11, 'gate', back),
        point('hearth1', '繫纜處的星燈', 2, 8, 'lamp'),
        point('see1', artifact, -2, 7, 'note'),
        point('traceA1', q.clues[0][0], -4, 3, 'note'),
        point('traceB1', q.clues[1][0], 4, 3, 'note'),
        point('traceC1', q.clues[2][0], 0, 3, 'note'),
        point('deduce1', q.name, 0, 5, 'gong'),
        point('raid1', moth.name, -7, 0, moth.art),
        point('first1', '西棚的' + runeName(n, 0), -7, -3, 'gong'),
        point('middle1', '引航臺的' + runeName(n, 1) + ' · 放橋', -5, -5, 'wheel'),
        point('stand1', beast.name, 8, -5, beast.art),
        point('last1', '冷凝槽的' + runeName(n, 2), 4, -7, 'gong'),
        point('tell1', v.speaker + '的回音', 2, -9, 'note'),
        point('ahead1', stops[2][0], 0, -11, 'gate', reachId(2)),
        point('stash1', '繃弦架後的防潮箱', 10, -6, 'box'),
        point('shellChild', '聽螺的小滿', -3, 8, 'child'),
        point('cordHand', '搓繩學徒阿梭', 5, 7, 'apprentice'),
        point('hornMaker', '號師婆婆', -9, 2, 'resident-b'),
        {
          ...point('bellCast', '三代號師的銅模', -8, 4, 'detail'),
          detail: {
            model: 'horn',
            text: '最老的模子刻著「喚船」。第二副補過一道裂縫，刻著「報潮」。最小的那副開了五個淺淺的指窩，邊上有人用歪字刻了「叫大人來」。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 2) {
    const crow = formation(n, false),
      beast = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 3 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, 4, 3, 3, 'house'],
        [4, 4, 3, 1, 'herbBed'],
        [4, 8, 3, 1, 'herbBed'],
        [-4, 3, 3, 1, 'herbBed'],
        [4, 2, 3, 1, 'tools', 'jar', 'bucket', 'flower'],
        [9, 7, 1, 1, 'kegs'],
        [8, 2, 1, 1, 'kegs'],
        [-8, 6, 3, 1, 'tools', 'rope', 'glove', 'shell'],
        [-9, 2, 1, 1, 'kegs'],
        [-7, 8, 3, 1, 'bench'],
        [-9, -3, 3, 1, 'timber'],
        [-5, -7, 3, 1, 'tools', 'rope', 'bucket', 'horn'],
        [-3, -3, 3, 1, 'sacks'],
        [4, -5, 3, 1, 'herbBed'],
        [8, -5, 3, 1, 'herbBed'],
        [6, -8, 3, 1, 'herbBed'],
        [9, -6, 1, 1, 'kegs'],
      ],
      sites: [
        point('backWay2', stops[1][0], 0, 11, 'gate', back),
        point('hearth2', '汲水埠的星燈', 2, 9, 'lamp'),
        point('see2', artifact, -1, 7, 'note'),
        point('first2', '分種臺的' + runeName(n, 0), -6, 4, 'gong'),
        point('middle2', '淡水閘的' + runeName(n, 1) + ' · 架橋', -1, 2, 'wheel'),
        point('raid2', crow.name, 3, -3, crow.art),
        point('stand2', beast.name, -8, -5, beast.art),
        point('last2', '母株床的' + runeName(n, 2), 6, -6, 'gong'),
        point('tell2', v.speaker + '的回音', 0, -8, 'note'),
        point('ahead2', stops[3][0], 0, -11, 'gate', reachId(3)),
        point('stash2', '救生船旁的藥箱', -10, -6, 'box'),
        point('seedKeeper', '留種婆婆', 8, 7, 'resident-c'),
        point('waterHand', '挑水的阿禾', 4, 6, 'resident-a'),
        point('netMender', '補網師傅', -7, 7, 'resident-b'),
        {
          ...point('floodMark', '三代人的潮尺', -9, 4, 'detail'),
          detail: {
            model: 'gauge',
            text: '最早的刻痕旁有個魚鉤，往上兩指是穀粒。最高那道刻著一排小手印。你把手覆上去，木頭裡竟傳來孩子報數的聲音。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 3) {
    const wisp = formation(n, false),
      guide = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 4 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, -5, 3, 3, 'house'],
        [-3, 6, 3, 1, 'drying'],
        [3, 6, 3, 1, 'drying'],
        [-6, 1, 3, 1, 'drying'],
        [6, 1, 3, 1, 'drying'],
        [-6, 8, 3, 1, 'bench'],
        [-9, 5, 1, 1, 'kegs'],
        [7, 6, 3, 1, 'tools', 'cup', 'meal', 'jar'],
        [6, 9, 3, 1, 'bench'],
        [-7, -3, 3, 1, 'tools', 'fabric', 'yarn', 'glove'],
        [-10, -1, 3, 1, 'bench'],
        [-4, -1, 1, 1, 'postbox'],
        [-7, -7, 3, 1, 'tools', 'map', 'book', 'lantern'],
        [8, -2, 3, 1, 'tools', 'bucket', 'brush', 'rope'],
        [9, -4, 1, 1, 'kegs'],
        [4, -4, 3, 1, 'timber'],
        [7, -8, 3, 1, 'bench'],
        [-3, -9, 1, 1, 'streetLamp'],
      ],
      sites: [
        point('backWay3', stops[2][0], 0, 11, 'gate', back),
        point('hearth3', '施粥棚的星燈', 3, 8, 'lamp'),
        point('see3', artifact, -1, 7, 'note'),
        point('raid3', wisp.name, -6, 3, wisp.art),
        point('first3', '西巷報更臺的' + runeName(n, 0), -6, -5, 'gong'),
        point('middle3', '橋頭的' + runeName(n, 1) + ' · 放橋', -2, -1, 'wheel'),
        point('last3', '東巷排水口的' + runeName(n, 2), 5, -2, 'gong'),
        point('stand3', guide.name, 6, -6, guide.art),
        point('tell3', v.speaker + '的回音', 1, -8, 'note'),
        point('ahead3', stops[4][0], 0, -11, 'gate', reachId(4)),
        point('stash3', '北埠送藥箱', 10, -6, 'box'),
        point('rainChild', '等領蓑衣的小絮', -3, 8, 'child'),
        point('rainTailor', '縫補師傅阿繡', -7, -2, 'resident-c'),
        point('porridge', '施粥的梁叔', 6, 7, 'resident-a'),
        {
          ...point('oldDoors', '重釘的門牌', -8, 0, 'detail'),
          detail: {
            model: 'mail',
            text: '門牌翻過來，背面還是船號。第一批上岸的人，把船板拆下來做了門。最底下一片留著兩排釘孔，摸上去，門後有人輕輕敲了兩下。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 4) {
    const guard = formation(n, false),
      echo = formation(n, true),
      q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 5 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [6, 3, 3, 3, 'tower'],
        [-6, 8, 3, 1, 'tools', 'rope', 'fish', 'bucket'],
        [-8, 5, 1, 1, 'kegs'],
        [-5, 4, 3, 1, 'bench'],
        [-7, 2, 3, 1, 'tools', 'horn', 'map', 'shell'],
        [2, 4, 3, 1, 'tools', 'cup', 'soup', 'cloth'],
        [5, 8, 3, 1, 'bench'],
        [8, 7, 1, 1, 'kegs'],
        [10, 4, 1, 1, 'kegs'],
        [10, -2, 3, 1, 'tools', 'pliers', 'gauge', 'brush'],
        [-6, -8, 3, 1, 'tools', 'rope', 'jar', 'lantern'],
        [-9, -4, 1, 1, 'kegs'],
        [2, -6, 3, 1, 'timber'],
        [1, -9, 1, 1, 'streetLamp'],
      ],
      sites: [
        point('backWay4', stops[3][0], 0, 11, 'gate', back),
        point('hearth4', '候船處的星燈', 2, 8, 'lamp'),
        point('see4', artifact, -1, 7, 'note'),
        point('traceA4', '引航樁的' + q.clues[0][0], -7, 6, 'note'),
        point('traceB4', '避風灶的' + q.clues[1][0], 2, 5, 'note'),
        point('traceC4', '塔簷下的' + q.clues[2][0], 7, 5, 'note'),
        point('deduce4', q.name, -2, 4, 'gong'),
        point('first4', '東礁魚道的' + runeName(n, 0), 9, 3, 'gong'),
        point('raid4', guard.name, 9, -1, guard.art),
        point('middle4', '鯨背橋的' + runeName(n, 1) + ' · 架橋', -2, 1, 'wheel'),
        point('last4', '北岸潮尺的' + runeName(n, 2), -4, -4, 'gong'),
        point('stand4', echo.name, -7, -6, echo.art),
        point('stash4', '救生艇的防水匣', -10, -6, 'box'),
        point('tell4', v.speaker + '的回音', -1, -8, 'note'),
        point('ahead4', stops[5][0], 0, -11, 'gate', reachId(5)),
        point('wickKeeper', '守塔人秋姨', 5, 6, 'resident-c'),
        point('pilotHand', '引水員阿湧', -5, 7, 'resident-a'),
        point('fishCounter', '數鮭魚的小澄', -5, 1, 'child'),
        {
          ...point('ribMarks', '鯨肋上的舊鑿痕', -8, 3, 'detail'),
          detail: {
            model: 'shell',
            text: '肋骨上一年一道鑿痕。第七道旁刻著一尾小魚，魚腹下是幾個孩子的名字。貼近骨縫，竟聽得見小勺碰到碗沿的聲音。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 5) {
    const drift = formation(n, false),
      giant = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 6 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, 4, 3, 3, 'house'],
        [7, 4, 3, 1, 'tools', 'glove', 'rope', 'pliers'],
        [7, 8, 3, 1, 'bench'],
        [10, 7, 1, 1, 'kegs'],
        [3, 8, 3, 1, 'tools', 'cup', 'soup', 'meal'],
        [-4, 8, 3, 1, 'bench'],
        [-7, 8, 3, 1, 'tools', 'bucket', 'rope', 'lantern'],
        [-9, 4, 1, 1, 'kegs'],
        [-9, 2, 3, 1, 'timber'],
        [-7, -3, 3, 1, 'timber'],
        [-3, -5, 1, 1, 'streetLamp'],
        [7, 1, 3, 1, 'tools', 'brush', 'gauge', 'jar'],
        [8, -4, 3, 1, 'timber'],
        [5, -8, 3, 1, 'tools', 'book', 'lantern', 'map'],
      ],
      sites: [
        point('backWay5', stops[4][0], 0, 11, 'gate', back),
        point('hearth5', '換班桌旁的星燈', 2, 7, 'lamp'),
        point('see5', artifact, 0, 5, 'note'),
        point('raid5', drift.name, -6, 2, drift.art),
        point('first5', '西堤排冰槽的' + runeName(n, 0), -9, 0, 'gong'),
        point('middle5', '纜橋的' + runeName(n, 1) + ' · 架橋', -3, 0, 'wheel'),
        point('stand5', giant.name, 5, -5, giant.art),
        point('last5', '北堤點名臺的' + runeName(n, 2), 3, -8, 'gong'),
        point('tell5', v.speaker + '的回音', 0, -8, 'note'),
        point('depart5', '返航燈', 0, -11, 'gate'),
        point('stash5', '擱淺艇旁的急救匣', 9, -6, 'box'),
        point('lineHand', '巡纜員阿汐', -5, 6, 'resident-c'),
        point('knotBoy', '纜工學徒小繞', 7, 5, 'apprentice'),
        point('rollKeeper', '記名員洪伯', 3, 2, 'resident-a'),
        {
          ...point('tideNotches', '舊堤的七道水痕', -5, -6, 'detail'),
          detail: {
            model: 'shell',
            text: '最上面那道刻痕高過頭頂。石縫裡塞著一枚小小的貝釦，背面刻著「瑟」。你把耳朵貼上去，有人在水底喊著乳名。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 6) {
    const crow = formation(n, false),
      guard = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 1 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, 4, 3, 3, 'house'],
        [-6, 4, 3, 1, 'tools', 'ticket', 'glove', 'book'],
        [-6, 8, 3, 1, 'bench'],
        [-9, 7, 1, 1, 'postbox'],
        [-3, 3, 3, 1, 'luggage'],
        [-4, 1, 3, 1, 'pushcart'],
        [-9, 1, 1, 1, 'streetLamp'],
        [3, 8, 3, 1, 'bench'],
        [2, 4, 3, 1, 'tools', 'soup', 'cup', 'jar'],
        [8, 7, 3, 1, 'tools', 'bucket', 'glove', 'brush'],
        [10, 4, 1, 1, 'kegs'],
        [9, 1, 3, 1, 'tools', 'gauge', 'pliers', 'jar'],
        [-9, -4, 3, 1, 'sacks'],
        [-7, -8, 3, 1, 'timber'],
        [6, -4, 3, 1, 'luggage'],
        [8, -7, 3, 1, 'bench'],
        [4, -8, 1, 1, 'streetLamp'],
      ],
      sites: [
        point('backWay6', '灰港車站', 0, 11, 'gate', back),
        point('hearth6', '熱湯攤的星燈', 2, 7, 'lamp'),
        point('see6', artifact, -2, 6, 'note'),
        point('first6', '洗煤溝的' + runeName(n, 0), 8, 3, 'gong'),
        point('middle6', '貨軌橋的' + runeName(n, 1) + ' · 架橋', 3, 0, 'wheel'),
        point('raid6', crow.name, 2, -5, crow.art),
        point('stand6', guard.name, -5, -6, guard.art),
        point('last6', '北口交班臺的' + runeName(n, 2), -2, -8, 'gong'),
        point('tell6', v.speaker + '的回音', 1, -9, 'note'),
        point('ahead6', stops[7][0], 0, -11, 'gate', reachId(7)),
        point('stash6', '西煤棚的工傷藥箱', -9, -6, 'box'),
        point('punchAunt', '退休剪票員梅姨', -8, 5, 'station-clerk'),
        point('coalHand', '洗煤工石仔', 8, 5, 'resident-a'),
        point('paperKid', '等夜班的小星', -5, 7, 'child'),
        point('wetStar', '濾網裡的星形票根', 6, 1, 'note'),
        {
          ...point('shiftClock', '停在兩點的打卡鐘', 8, -5, 'detail'),
          detail: {
            model: 'board',
            text: '鐘面被煤煙燻得發黑。礦場封井那晚，末班車多等了整整一個鐘頭。最底下那張工卡，進班和下班之間隔了七年。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 7) {
    const echo = formation(n, false),
      guard = formation(n, true),
      q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 2 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, -5, 3, 3, 'house'],
        [0, 3, 5, 3, 'luggage'],
        [-5, 8, 3, 1, 'tools', 'loaf', 'cup', 'soup'],
        [-8, 4, 3, 1, 'tools', 'abacus', 'tag', 'rope'],
        [-10, 3, 1, 1, 'kegs'],
        [5, 8, 3, 1, 'bench'],
        [8, 4, 3, 1, 'tools', 'pliers', 'ticket', 'brush'],
        [7, 1, 3, 1, 'bench'],
        [10, 1, 1, 1, 'postbox'],
        [6, -1, 3, 1, 'tools', 'yarn', 'fabric', 'glove'],
        [3, 1, 1, 1, 'streetLamp'],
        [-9, 1, 3, 1, 'luggage'],
        [-4, -1, 3, 1, 'luggage'],
        [-10, -5, 3, 1, 'tools', 'map', 'lantern', 'book'],
        [-6, -6, 3, 1, 'timber'],
        [-4, -8, 1, 1, 'streetLamp'],
        [6, -5, 3, 1, 'luggage'],
      ],
      sites: [
        point('backWay7', stops[6][0], 0, 11, 'gate', back),
        point('hearth7', '卸貨班的星燈', -2, 8, 'lamp'),
        point('see7', artifact, 0, 5, 'note'),
        point('traceA7', '過磅臺的' + q.clues[0][0], -7, 5, 'note'),
        point('traceB7', '修票桌的' + q.clues[1][0], 7, 5, 'note'),
        point('traceC7', '託運所的' + q.clues[2][0], 8, -3, 'note'),
        point('deduce7', q.name, 3, 5, 'gong'),
        point('raid7', echo.name, -6, 1, echo.art),
        point('first7', '西庫分線架的' + runeName(n, 0), -9, -3, 'gong'),
        point('middle7', '冷藏滑槽的' + runeName(n, 1) + ' · 架橋', -3, -3, 'wheel'),
        point('last7', '東庫引路燈的' + runeName(n, 2), 3, -5, 'gong'),
        point('stand7', guard.name, 4, -7, guard.art),
        point('stash7', '押車員的備用水箱', 7, -8, 'box'),
        point('tell7', v.speaker + '的回音', -1, -9, 'note'),
        point('ahead7', stops[8][0], 0, -11, 'gate', reachId(8)),
        point('trunkHand', '卸貨工阿力', -5, 7, 'resident-a'),
        point('tagMender', '補票員小棠', 5, 5, 'resident-c'),
        point('bellGran', '等行李的蘇婆婆', 9, 0, 'station-mother'),
        {
          ...point('bellCart', '繫著銅鈴的手推車', -9, 6, 'detail'),
          detail: {
            model: 'bell',
            text: '車把上纏著兩層舊布，底下掛了一對大小不同的鈴。推一下，先低後高。車底刻著「夜班熄燈，聽鈴認車」。',
          },
        },
        {
          ...point('childScale', '磨低的量尺', -8, -6, 'detail'),
          detail: {
            model: 'board',
            text: '七年前的舊規定還釘在柱上。小孩要站直了量身高，行李才上秤。最矮那道刻痕旁，留著兩隻踮起來的煤黑腳印。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 8) {
    const debt = formation(n, false),
      shadow = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 3 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, 4, 3, 3, 'tower'],
        [0, 3, 5, 3, 'press'],
        [-5, 8, 3, 1, 'tools', 'soup', 'cup'],
        [-8, 7, 1, 1, 'kegs'],
        [-5, 4, 3, 1, 'tools', 'glove', 'pliers', 'bucket'],
        [-10, 1, 3, 1, 'timber'],
        [5, 8, 3, 1, 'bench'],
        [9, 6, 1, 1, 'postbox'],
        [6, 4, 3, 1, 'tools', 'ticket', 'brush', 'tag'],
        [10, 2, 1, 1, 'kegs'],
        [-8, -5, 3, 1, 'tools', 'gauge', 'pliers', 'glove'],
        [-4, -4, 1, 1, 'streetLamp'],
        [-5, -8, 3, 1, 'sacks'],
        [4, -8, 5, 1, 'press'],
        [9, -4, 3, 1, 'tools', 'book', 'lantern', 'brush'],
        [2, -4, 1, 1, 'streetLamp'],
      ],
      sites: [
        point('backWay8', stops[7][0], 0, 11, 'gate', back),
        point('hearth8', '交班桌的星燈', -2, 8, 'lamp'),
        point('see8', artifact, 0, 5, 'note'),
        point('first8', '爐班的' + runeName(n, 0), -7, 3, 'gong'),
        point('raid8', debt.name, -7, 0, debt.art),
        point('middle8', '運錢橋的' + runeName(n, 1) + ' · 架橋', -2, -3, 'wheel'),
        point('last8', '淬水槽的' + runeName(n, 2), 5, 1, 'gong'),
        point('stand8', shadow.name, 4, -6, shadow.art),
        point('stash8', '押運班的急救匣', 9, -7, 'box'),
        point('tell8', v.speaker + '的回音', -1, 5, 'note'),
        point('ahead8', stops[9][0], 0, -11, 'gate', reachId(9)),
        point('mintHand', '送模工阿炭', -5, 6, 'resident-a'),
        point('mintClerk', '核帳員秋姐', 4, 5, 'resident-c'),
        point('mintBaker', '趕早車的麵包師', 7, 7, 'resident-b'),
        {
          ...point('mintWeight', '缺角的標準砝碼', -8, -7, 'detail'),
          detail: {
            model: 'gauge',
            text: '「灰港行李秤，七年前停用」。砝碼底下鑿空了一截，塞滿了揉成團的加收單。最外頭那張還沾著麵粉。',
          },
        },
        {
          ...point('mintCopy', '複寫紙上的空座', 7, -6, 'detail'),
          detail: {
            model: 'book',
            text: '把兩層複寫紙疊起來，左冊的每個人名，都落在右冊的「超重」欄。指尖移開時，紙上又慢慢多出一個座號。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 9) {
    const roots = formation(n, false),
      giant = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 4 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, -5, 3, 3, 'tower'],
        [0, 4, 5, 1, 'controls'],
        [1.5, 5, 2, 1, 'controls'],
        [-5, 8, 3, 1, 'tools', 'soup', 'cup', 'lantern'],
        [-8, 5, 3, 1, 'tools', 'pliers', 'glove', 'rope'],
        [-9, 2, 3, 1, 'timber'],
        [-10, 0, 1, 1, 'kegs'],
        [-4, -1, 3, 1, 'timber'],
        [-9, -5, 3, 1, 'tools', 'gauge', 'map', 'brush'],
        [-4, -6, 1, 1, 'streetLamp'],
        [5, 8, 3, 1, 'bench'],
        [8, 5, 3, 1, 'luggage'],
        [10, 3, 1, 1, 'postbox'],
        [8, -1, 3, 1, 'tools', 'yarn', 'cloth', 'glove'],
        [7, -6, 1, 1, 'streetLamp'],
        [4, -8, 3, 1, 'tools', 'map', 'ticket', 'lantern'],
      ],
      sites: [
        point('backWay9', stops[8][0], 0, 11, 'gate', back),
        point('hearth9', '交接班的星燈', -2, 8, 'lamp'),
        point('see9', artifact, -1, 5, 'note'),
        point('raid9', roots.name, -6, 1, roots.art),
        point('first9', '西岔凍槽的' + runeName(n, 0), -9, -2, 'gong'),
        point('middle9', '跨線橋的' + runeName(n, 1) + ' · 架橋', -3, -3, 'wheel'),
        point('stand9', giant.name, 5, -4, giant.art),
        point('last9', '北口閉塞器的' + runeName(n, 2), 5, -7, 'gong'),
        point('stash9', '舊巡道棚的救護箱', -8, -7, 'box'),
        point('tell9', v.speaker + '的回音', 1, 6, 'note'),
        point('ahead9', stops[10][0], 0, -11, 'gate', reachId(10)),
        point('switchHand', '巡道工石伯', -5, 6, 'resident-a'),
        point('signalPupil', '信號學徒小柳', 8, 2, 'apprentice'),
        point('lateMother', '抱著孩子的旅客', 3, 6, 'station-mother'),
        {
          ...point('signalOne', '一顆扣的備用柄', 6, 0, 'detail'),
          detail: { model: 'lever', text: '油布褪成灰色。手指順著縫線摸到一顆鈕扣。' },
        },
        {
          ...point('signalTwo', '兩顆扣的備用柄', 10, 0, 'detail'),
          detail: { model: 'lever', text: '油布沾滿煤灰。摸到第一顆鈕扣，再往下還有一顆。' },
        },
        {
          ...point('sleeperMark', '刻著班號的枕木', -6, -6, 'detail'),
          detail: {
            model: 'board',
            text: '「七年前，末班加掛一席」。舊枕木上釘著一小截椅背的鉸鏈，旁邊有一行歪字。「別再用靴跟踹了，明早我替你上油。」',
          },
        },
      ],
    };
    continue;
  }
  if (n === 10) {
    const soot = formation(n, false),
      watch = formation(n, true),
      q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 5 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: true,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [0, 2, 11, 1, 'controls'],
        [-4, 3, 3, 1, 'bench'],
        [0, 3, 3, 1, 'bench'],
        [4, 3, 3, 1, 'bench'],
        [-10, 2, 3, 3, 'hearth'],
        [-8, 8, 3, 1, 'tools', 'soup', 'cup', 'loaf'],
        [-4, 8, 3, 1, 'tools', 'brush', 'jar', 'cloth'],
        [5, 8, 3, 1, 'luggage'],
        [10, 2, 3, 1, 'tools', 'bucket', 'cloth', 'brush'],
        [9, 7, 3, 1, 'tools', 'fabric', 'yarn', 'lantern'],
        [-10, -6, 3, 1, 'tools', 'bucket', 'glove', 'pliers'],
        [-5, -7, 3, 1, 'bench'],
        [-4, -9, 3, 1, 'sacks'],
        [4, -9, 3, 1, 'tools', 'map', 'book', 'lantern'],
        [8, -9, 3, 1, 'drying'],
        [10, -6, 1, 1, 'kegs'],
        [-4, 1, 3, 1, 'luggage'],
        [4, 1, 3, 1, 'tools', 'fabric', 'tag', 'glove'],
      ],
      sites: [
        point('backWay10', stops[9][0], 0, 11, 'gate', back),
        point('hearth10', '擦鞋攤的星燈', -2, 8, 'lamp'),
        point('see10', artifact, 0, 6, 'note'),
        point('traceA10', '西側打卡架的' + q.clues[0][0], -7, 4, 'note'),
        point('traceB10', '扶手旁的' + q.clues[1][0], 2, 4, 'note'),
        point('traceC10', '水桶邊的' + q.clues[2][0], 8, 3, 'note'),
        point('deduce10', q.name, -2, 5, 'gong'),
        point('first10', '寄衣牌的' + runeName(n, 0), -7, 0, 'gong'),
        point('middle10', '送炭槽的' + runeName(n, 1) + ' · 架橋', -1, -1, 'wheel'),
        point('raid10', soot.name, -5, -5, soot.art),
        point('stand10', watch.name, 5, -6, watch.art),
        point('last10', '叫醒臺的' + runeName(n, 2), 8, -8, 'gong'),
        point('stash10', '添炭工的備用水箱', -9, -8, 'box'),
        point('tell10', v.speaker + '的回音', 4, 4, 'note'),
        point('ahead10', stops[11][0], 0, -11, 'gate', reachId(11)),
        point('nightSweeper', '清掃員蘭姨', 7, 5, 'resident-c'),
        point('nightCook', '守爐的邱叔', -7, 6, 'resident-b'),
        point('slipperKid', '裹著毯子的小禾', 6, 7, 'child'),
        {
          ...point('warmShoes', '火爐邊的小布鞋', -10, 4, 'detail'),
          detail: {
            model: 'cloth',
            text: '兩隻小鞋的鞋尖各繡了半顆星。鞋底的泥還沒乾，鞋裡塞著吸水的舊時刻表。',
          },
        },
        {
          ...point('wakeList', '留給早班的叫醒牌', -3, -8, 'detail'),
          detail: {
            model: 'board',
            text: '「三點一刻，貨臺工。四點整，帶孩子的客人。」最下頭一行被擦掉了七回，斜著看還讀得到。「擦鞋的，等兒子來了再叫。」',
          },
        },
      ],
    };
    continue;
  }
  if (n === 11) {
    const moth = formation(n, false),
      beast = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 6 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, 4, 3, 3, 'tower'],
        [-5, 8, 3, 1, 'tools', 'soup', 'cup', 'loaf'],
        [-6, 3, 3, 1, 'tools', 'map', 'lantern', 'ticket'],
        [4, 8, 3, 1, 'tools', 'tag', 'brush', 'glove'],
        [8, 8, 3, 1, 'sacks'],
        [9, 4, 3, 1, 'tools', 'rope', 'fabric', 'pliers'],
        [10, 1, 1, 1, 'kegs'],
        [10, -3, 1, 1, 'streetLamp'],
        [6, -5, 3, 1, 'tools', 'gauge', 'pliers', 'lantern'],
        [4, -8, 3, 1, 'timber'],
        [-9, -4, 3, 1, 'tools', 'rope', 'glove', 'cup'],
        [-4, -8, 5, 1, 'controls'],
        [-10, -1, 1, 1, 'kegs'],
      ],
      sites: [
        point('backWay11', stops[10][0], 0, 11, 'gate', back),
        point('hearth11', '裝卸班的星燈', -2, 8, 'lamp'),
        point('see11', artifact, 0, 5, 'note'),
        point('raid11', moth.name, 7, 0, moth.art),
        point('first11', '東側煞車燈的' + runeName(n, 0), 8, -3, 'gong'),
        point('middle11', '液壓接板的' + runeName(n, 1) + ' · 架橋', 2, -1, 'wheel'),
        point('last11', '回送車次的' + runeName(n, 2), -4, 4, 'gong'),
        point('stand11', beast.name, -3, -5, beast.art),
        point('stash11', '吊車班的急救箱', -9, -7, 'box'),
        point('tell11', v.speaker + '的回音', -1, 3, 'note'),
        point('depart11', '第零月臺的返航燈', 0, -11, 'gate'),
        point('freightHand', '搬運工大川', -5, 6, 'resident-a'),
        point('peachGrower', '送桃的春姨', 6, 6, 'resident-c'),
        point('brakeKeeper', '守車員孟伯', -8, -2, 'resident-b'),
        {
          ...point('peachBay', '車鉤旁的稻草貨格', 3, 4, 'detail'),
          detail: {
            model: 'tag',
            text: '兩個煤袋的黑印上蓋著一層稻草。木框剛刷過白漆，正好放得下兩筐東西。',
          },
        },
        {
          ...point('zeroStub', '反向打孔的車票', 7, -7, 'detail'),
          detail: {
            model: 'ticket',
            text: '正面印著「第零月臺」。沿著背面的孔撕開，夾層掉出一截紅毛線。空座車每倒退一尺，線頭就自己織回去一針。',
          },
        },
      ],
    };
    continue;
  }
  if (n === 12) {
    const guard = formation(n, false),
      echo = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 1 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-8, 6, 3, 3, 'shelter'],
        [-6, 8, 1, 1, 'cookfire'],
        [-4, 8, 3, 1, 'tools', 'soup', 'cup', 'loaf'],
        [-4, 5, 3, 1, 'tools', 'gauge', 'rope', 'glove'],
        [-9, 2, 3, 1, 'tools', 'fish', 'fish', 'rope'],
        [5, 8, 3, 1, 'bench'],
        [7, 6, 3, 1, 'tools', 'drum', 'fabric', 'pliers'],
        [9, 3, 1, 1, 'tree'],
        [9, -2, 3, 1, 'tools', 'lantern', 'map', 'gauge'],
        [-10, -2, 1, 1, 'tree'],
        [-6, -7, 1, 1, 'tree'],
        [6, -7, 1, 1, 'tree'],
        [-3, -8, 3, 1, 'organ'],
        [3, -8, 3, 1, 'organ'],
      ],
      sites: [
        point('backWay12', '鳴風高地', 0, 11, 'gate', back),
        point('hearth12', '巡冰班的星燈', 2, 8, 'lamp'),
        point('see12', artifact, 0, 4, 'note'),
        point('first12', '東岸試冰的' + runeName(n, 0), 7, 3, 'gong'),
        point('raid12', guard.name, 6, 0, guard.art),
        point('middle12', '橋頭的' + runeName(n, 1) + ' · 架橋', 3, 0, 'wheel'),
        point('last12', '西岸定拍的' + runeName(n, 2), -7, -2, 'gong'),
        point('stand12', echo.name, 0, -6, echo.art),
        point('stash12', '東哨的救援箱', 8, -6, 'box'),
        point('tell12', v.speaker + '的回音', 0, -4, 'note'),
        point('ahead12', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('iceHand', '巡冰員阿朔', -3, 7, 'resident-a'),
        point('iceFisher', '冰釣人冬姨', -7, 3, 'resident-b'),
        point('drumPupil', '學鼓的阿穗', 4, 6, 'child'),
        {
          ...point('iceLine', '西岸的報安繩', -6, 4, 'detail'),
          detail: { model: 'rope', text: '一條紅繩凍在滑輪上，繩尾繞著兩個小結。西邊釣魚的人正朝這裡招手。' },
        },
        {
          ...point('iceScore', '刻著掌印的舊鼓譜', -8, -6, 'detail'),
          detail: { model: 'board', text: '「封湖那年，風把號聲吹散了。鼓手伏下身，用兩手輪流拍冰，對岸回了兩下。那晚，三十七個人踩著拍子回了家。」石背多了一雙小手印，掌心還是暖的。' },
        },
      ],
    };
    continue;
  }
  if (n === 13) {
    const timber = formation(n, false),
      colossus = formation(n, true),
      q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 2 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, 4, 3, 3, 'house'],
        [7, 8, 3, 1, 'tools', 'fabric', 'brush', 'glove'],
        [3, 8, 3, 1, 'sacks'],
        [-6, 8, 3, 1, 'tools', 'pliers', 'glove', 'rope'],
        [-10, 6, 1, 1, 'tree'],
        [-9, 4, 1, 1, 'stump'],
        [4, 4, 1, 1, 'goat'],
        [-9, 1, 3, 1, 'timber'],
        [4, -1, 5, 1, 'drying'],
        [9, 0, 3, 1, 'tools', 'bucket', 'brush', 'jar'],
        [-2, 1, 1, 1, 'stump'],
        [-9, -6, 1, 1, 'tree'],
        [-5, -8, 3, 1, 'timber'],
        [-3, -6, 1, 1, 'tree'],
        [3, -8, 5, 1, 'controls'],
        [9, -6, 1, 1, 'tree'],
      ],
      sites: [
        point('backWay13', stops[n - 1][0], 0, 11, 'gate', back),
        point('hearth13', '牧場的星燈', 1, 9, 'lamp'),
        point('see13', artifact, -3, 7, 'note'),
        point('traceA13', q.clues[0][0], -7, 4, 'note'),
        point('traceB13', '織坊前的' + q.clues[1][0], 7, 5, 'note'),
        point('traceC13', '分線架上的' + q.clues[2][0], -3, 4, 'note'),
        point('deduce13', q.name, 0, 4, 'gong'),
        point('raid13', timber.name, -5, 0, timber.art),
        point('first13', '攔木閘的' + runeName(n, 0), -8, -1, 'gong'),
        point('middle13', '吊橋的' + runeName(n, 1) + ' · 架橋', 0, -2, 'wheel'),
        point('stand13', colossus.name, 3, -6, colossus.art),
        point('last13', '洗毛渠的' + runeName(n, 2), 7, -7, 'gong'),
        point('stash13', '西山道巡燈箱', -8, -7, 'box'),
        point('tell13', v.speaker + '的回音', 1, 5, 'note'),
        point('ahead13', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('woolHand', '送毛的阿桑', 5, 7, 'resident-a'),
        point('woolKid', '牧羊童莓子', -8, 6, 'child'),
        point('cradleKeeper', '看床的蕎婆婆', 3, 5, 'station-mother'),
        {
          ...point('bellTongues', '嵌滿鈴舌的石碑', -5, -6, 'detail'),
          detail: { model: 'bell', text: '「雪崩後第七天，卸下全坡的鈴舌，改用毛線傳警。」銅舌背面刻著孩子的乳名。最矮的一枚磨得發亮，伊朵的手指剛好能摸到。' },
        },
      ],
    };
    continue;
  }
  if (n === 14) {
    const shell = formation(n, false), keeper = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 3 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, -5, 3, 3, 'house'],
        [-10, -1, 3, 1, 'tools', 'glove', 'chime', 'rope'],
        [-5, -2, 1, 1, 'stump'],
        [-7, -5, 1, 1, 'tree'],
        [-10, 1, 3, 3, 'shelter'],
        [-8, 3, 1, 1, 'cookfire'],
        [-9, 5, 1, 1, 'tree'],
        [-6, 3, 3, 1, 'scope'],
        [-7, 6, 1, 1, 'stump'],
        [-5, 8, 3, 1, 'bench'],
        [4, -1, 3, 1, 'tools', 'pliers', 'rope', 'glove'],
        [10, 2, 3, 1, 'sacks'],
        [11, -1, 1, 1, 'tree'],
        [4, -8, 3, 1, 'bellFrame'],
        [8, -7, 3, 1, 'controls'],
        [11, -5, 1, 1, 'tree'],
        [6, -9, 1, 1, 'tree'],
      ],
      sites: [
        point('backWay14', stops[n - 1][0], 0, 11, 'gate', back),
        point('hearth14', '交班路口的星燈', 1, 9, 'lamp'),
        point('see14', artifact, -2, 6, 'note'),
        point('first14', '南坡鏡陣的' + runeName(n, 0), -6, 4, 'gong'),
        point('middle14', '配重槽的' + runeName(n, 1) + ' · 架橋', -3, 1, 'wheel'),
        point('raid14', shell.name, 5, 1, shell.art),
        point('stand14', keeper.name, 6, -5, keeper.art),
        point('last14', '北坡觸板的' + runeName(n, 2), 4, -7, 'gong'),
        point('tell14', v.speaker + '的回音', 1, -8, 'note'),
        point('stash14', '東崖吊運隊的急救箱', 10, 3, 'box'),
        point('ahead14', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('bellRunner', '巡線學徒阿植', -6, -1, 'apprentice'),
        point('bellKeeper', '敲鐘人冬叔', -8, -3, 'resident-b'),
        point('flagChild', '等旗的小禾', -5, 6, 'child'),
        {
          ...point('lunchCable', '通往谷底的送飯索', -3, 3, 'detail'),
          detail: { model: 'rope', text: '鋼索垂進雲裡。一隻繫著紅布條的飯筒，底下用針刻了個「禾」字。' },
        },
        {
          ...point('frostNames', '舊橋旁的雪線碑', -5, -5, 'detail'),
          detail: { model: 'gauge', text: '最上頭一橫刻著「七年前，鐘響時雪已到窗。」往下是一排手掌印。最小的那隻手，在結霜的石面上仍是暖的。' },
        },
      ],
    };
    continue;
  }
  if (n === 15) {
    const moth = formation(n, false), beast = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 4 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        // Drop-off and mending stay on the sheltered side of the warm channel.
        [-4, 8, 3, 1, 'bench'],
        [5, 8, 3, 1, 'tools', 'fabric', 'yarn', 'glove'],
        [9, 6, 3, 1, 'pushcart', 'fabric'],
        [9, 3, 3, 1, 'hull'],
        [4, 3, 3, 1, 'hull'],
        [10, 5, 1, 1, 'stump'],
        [8, 8, 1, 1, 'tree'],
        [-8, 3, 3, 1, 'drying'],
        [-10, 5, 1, 1, 'cookfire'],
        [-8, 7, 3, 1, 'timber'],
        [-10, 3, 1, 1, 'stump'],
        // Day lines face the sun. Frayed lines above them are closed to the workers.
        [-8, -4, 3, 1, 'drying'],
        [9, -4, 3, 1, 'drying'],
        [-6, -7, 3, 1, 'tools', 'book', 'wick', 'rope'],
        [-9, -6, 1, 1, 'tree'],
        [-2, -7, 3, 1, 'drying'],
        [3, -7, 3, 1, 'drying'],
        [7, -8, 1, 1, 'tree'],
        [6, -7, 1, 1, 'stump'],
        [-5, -9, 1, 1, 'tree'],
        [4, -9, 1, 1, 'tree'],
      ],
      sites: [
        point('backWay15', stops[n - 1][0], 0, 11, 'gate', back),
        point('hearth15', '收衣口的星燈', 1, 9, 'lamp'),
        point('see15', artifact, 0, 3, 'note'),
        point('raid15', moth.name, -7, 5, moth.art),
        point('first15', '烘衣架的' + runeName(n, 0), -9, 4, 'gong'),
        point('middle15', '運衣橋的' + runeName(n, 1) + ' · 架橋', -5, 3, 'wheel'),
        point('last15', '收夾臺的' + runeName(n, 2), -5, -4, 'gong'),
        point('stand15', beast.name, 1, -5, beast.art),
        point('tell15', v.speaker + '的回音', 0, -1, 'note'),
        point('stash15', '東側避風角的換班箱', 6, -6, 'box'),
        point('ahead15', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('washKeeper', '掌湯的棉姨', 6, 4, 'resident-b'),
        point('linenRunner', '送衣的阿湧', 4, 6, 'resident-c'),
        point('seamChild', '學補衣的小緋', -2, 7, 'child'),
        {
          ...point('clothTags', '縫紉籃的布籤', 3, 7, 'detail'),
          detail: { model: 'yarn', text: '舊衣的邊角剪成了一把小布籤。有的縫圓扣，有的打繩結，天黑了也能摸出是哪一家的。' },
        },
        {
          ...point('westQuilt', '西架的花被', -8, -3, 'detail'),
          detail: { model: 'cloth', text: '被角縫著三顆圓扣。這是山腳旅店的被子，扣眼裡還留著一小片松針。' },
        },
        {
          ...point('eastQuilt', '東架的花被', 9, -3, 'detail'),
          detail: { model: 'cloth', text: '被角有兩個並排的小結。藍線裡夾著幾根灰白的羊毛。' },
        },
        {
          ...point('winterPost', '七年前的量布柱', -4, -6, 'detail'),
          detail: { model: 'gauge', text: '「雪崩那晚，拆下四十七條床單紮擔架。」最矮的刻痕旁畫著兩隻小手。風停了，柱子裡卻還響著剪線聲。' },
        },
      ],
    };
    continue;
  }
  if (n === 16) {
    const crow = formation(n, false), guard = formation(n, true), q = cases[n];
    districts[id] = {
      name,
      sub: v.name + ' · 5 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        // Customers can reach the counter, tool room and sled bench without crossing the test ranges.
        [10, 4, 3, 3, 'house'],
        [7, 8, 3, 1, 'tools', 'glove', 'reed', 'tag'],
        [3, 8, 3, 1, 'bench'],
        [-4, 8, 3, 1, 'bench'],
        [-8, 7, 3, 1, 'timber'],
        [-10, 5, 1, 1, 'stump'],
        [-9, 2, 3, 1, 'tools', 'brush', 'rope', 'pliers'],
        [-11, 3, 1, 1, 'tree'],
        [-2, 2, 1, 1, 'stump'],
        [7, 2, 3, 1, 'tools', 'wick', 'pliers', 'reed'],
        // Salvage and the quiet listening gallery occupy opposing spurs.
        [-10, -2, 1, 1, 'tree'],
        [-9, -6, 3, 1, 'hollow'],
        [-5, -8, 1, 1, 'tree'],
        [-4, -7, 1, 1, 'stump'],
        [10, -2, 1, 1, 'tree'],
        [7, -7, 5, 1, 'organ'],
        [8, -8, 1, 1, 'tree'],
        [5, -9, 1, 1, 'tree'],
      ],
      sites: [
        point('backWay16', stops[n - 1][0], 0, 11, 'gate', back),
        point('hearth16', '候修席的星燈', 1, 9, 'lamp'),
        point('see16', '掛號臺的' + artifact, -1, 6, 'note'),
        point('traceA16', '鹽沙盤 · ' + q.clues[0][0], -4, 4, 'note'),
        point('traceB16', '校音架 · ' + q.clues[1][0], 0, 2, 'note'),
        point('traceC16', '備料桌 · ' + q.clues[2][0], 4, 4, 'note'),
        point('deduce16', '屋簷下試敲 · ' + q.name, 7, 4, 'gong'),
        point('first16', '舊件櫃的' + runeName(n, 0), -6, -1, 'gong'),
        point('raid16', crow.name, -7, -4, crow.art),
        point('middle16', '運料橋的' + runeName(n, 1) + ' · 架橋', -3, -4, 'wheel'),
        point('last16', '試音管的' + runeName(n, 2), 4, -4, 'gong'),
        point('stand16', guard.name, 7, -5, guard.art),
        point('stash16', '鴉巢後的巡修箱', -7, -7, 'box'),
        point('tell16', '靜雪坪上伊朵的回音', 3, -8, 'note'),
        point('ahead16', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('cedarMaster', '調音師傅柏姨', 3, 2, 'resident-b'),
        point('cedarHand', '木工學徒阿榫', 6, 6, 'apprentice'),
        point('sledKid', '等雪橇的小棠', -3, 7, 'child'),
        {
          ...point('redSled', '紅雪橇修理架', -7, 5, 'detail'),
          detail: { model: 'rope', text: '小雪橇翻了個身，露出兩條磨得發亮的木底。一邊裂成兩半，旁邊擺著備用滑條和一把還沒壓緊的銅鉚釘。' },
        },
        {
          ...point('cedarLedger', '被銅屑埋住的退件簿', -9, -4, 'detail'),
          detail: { model: 'book', text: '「雪崩後第三天，收回山口的舊鐘。銅片改打觸板，木架改做娃娃床。」最後一行沒有日期。「守門者，不必修好。讓牠記得我們睡著的聲音。」' },
        },
      ],
    };
    continue;
  }
  if (n === 17) {
    const echo = formation(n, false), guide = formation(n, true);
    districts[id] = {
      name,
      sub: v.name + ' · 6 / 6',
      region: v.region,
      w: 12,
      d: 11,
      inside: false,
      entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, -5, 3, 3, 'house'],
        [-7, -6, 1, 1, 'tree'],
        [-10, -1, 3, 1, 'tools', 'glove', 'map', 'horn'],
        [-10, 2, 3, 1, 'timber'],
        [-9, 4, 1, 1, 'cookfire'],
        [-8, 7, 1, 1, 'tree'],
        [-7, 6, 3, 1, 'sacks'],
        [-3, 8, 3, 1, 'bench'],
        [4, 8, 3, 1, 'tools', 'rope', 'flag', 'wick'],
        [10, 5, 1, 1, 'tree'],
        [10, 0, 3, 1, 'controls'],
        [9, -5, 1, 1, 'tree'],
        [8, -7, 1, 1, 'stump'],
        [-1, -7, 1, 1, 'tree'],
      ],
      sites: [
        point('backWay17', stops[n - 1][0], 0, 11, 'gate', back),
        point('hearth17', '避風坪的星燈', -1, 9, 'lamp'),
        point('see17', artifact, 0, 5, 'note'),
        point('raid17', echo.name, 7, 2, echo.art),
        point('first17', '融雪槽的' + runeName(n, 0), 9, 1, 'gong'),
        point('middle17', '結繩橋的' + runeName(n, 1) + ' · 架橋', 6, 0, 'wheel'),
        point('stand17', guide.name, 5, -6, guide.art),
        point('last17', '旗索滑輪的' + runeName(n, 2), 1, -5, 'gong'),
        point('tell17', '白旗下的回音', 2, -8, 'note'),
        point('depart17', '隘頂的返航燈', 0, -11, 'gate'),
        point('stash17', '舊引路人的救援箱', 7, -7, 'box'),
        point('passWatch', '守望員桑婆婆', -7, -3, 'resident-b'),
        point('passPatrol', '巡旗人阿湛', -7, 1, 'resident-a'),
        point('passPorter', '送炭的秋叔', -4, 6, 'resident-c'),
        {
          ...point('turnFlag', '西坡岔路的紅旗', -6, 4, 'detail'),
          detail: { model: 'flag', text: '旗面纏在桿子上，繡線全翻進了裡面。木牌上只看得清兩個字，「回家」。' },
        },
        {
          ...point('notchRoll', '缺了一角的點名牌', -5, -5, 'detail'),
          detail: { model: 'board', text: '七年前，山雷蓋過了最後一聲點名。守望員把每個名字換成繩結，回來一個就拆一個。板上還留著一小截白繩，末端的結剛打好，雪都沒沾上。' },
        },
      ],
    };
    continue;
  }
  if (n === 18) {
    const crab = formation(n, false), watch = formation(n, true);
    districts[id] = {
      name, sub: v.name + ' · 1 / 6', region: v.region,
      w: 12, d: 11, inside: false, entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-4, 8, 3, 1, 'bench'],
        [4, 8, 3, 1, 'shelter'],
        [5, 5, 3, 1, 'counter'],
        [-9, 5, 3, 1, 'drawers'],
        [-10, -2, 3, 1, 'drying'],
        [-5, -2, 3, 1, 'drying'],
        [10, 2, 3, 1, 'controls'],
        [5, -3, 3, 1, 'press'],
        [-6, -8, 3, 1, 'plant'],
        [5, -9, 3, 1, 'shelf'],
      ],
      sites: [
        point('backWay18', '返回不眠書庫', 0, 11, 'gate', back),
        point('hearth18', '收傘處的星燈', 2, 8, 'lamp'),
        point('see18', artifact, 0, 5, 'note'),
        point('first18', '還書抽屜的' + runeName(n, 0), -7, 5, 'gong'),
        point('middle18', '浮蓮橋的' + runeName(n, 1) + ' · 架橋', -4, 1, 'wheel'),
        point('raid18', crab.name, 7, 0, crab.art),
        point('stand18', watch.name, 5, -7, watch.art),
        point('last18', '集字槽的' + runeName(n, 2), -3, -7, 'gong'),
        point('tell18', '芙蕾的接字盆', 0, -8, 'note'),
        point('ahead18', stops[n + 1][0], 0, -11, 'gate', reachId(n + 1)),
        point('stash18', '清淤班的藥箱', 10, -2, 'box'),
        point('courtClerk', '收書的岑姨', 3, 5, 'resident-b'),
        point('pageTurner', '晾書學徒阿箋', -8, 2, 'apprentice'),
        point('waitingCook', '等書的陶伯', -3, 7, 'resident-c'),
        {
          ...point('plumLeaf', '梅紅夾下的食譜', -10, -1, 'detail'),
          detail: { model: 'paper', text: '「一小撮」旁邊有四顆小圓點，底下一團厚厚的白粉。下一頁的魚乾只剩一條尾巴。' },
        },
        {
          ...point('jadeLeaf', '青瓷夾下的食譜', -5, -1, 'detail'),
          detail: { model: 'paper', text: '糖罐旁邊有個小小的掌印，五根指頭全沾了麵粉。最短的指頭剛好碰到「一小撮」的「撮」。' },
        },
        {
          ...point('floodRule', '倒刻的水尺', 9, -3, 'detail'),
          detail: { model: 'gauge', text: '七年前，黑雨淹到第三格。此後的水位全刻在倒影裡。最底下那一格還沒刻完，水面就先浮出了明天的日期。' },
        },
      ],
    };
    continue;
  }
  if (n === 19) {
    const moth = formation(n, false), beast = formation(n, true), q = cases[n];
    districts[id] = {
      name, sub: v.name + ' · 2 / 6', region: v.region,
      w: 12, d: 11, inside: false, entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [-10, 4, 3, 3, 'tower'],
        [-8, 8, 3, 1, 'cart'],
        [-5, 2, 3, 1, 'drawers'],
        [-3, 6, 1, 1, 'shelf'],
        [1, 6, 1, 1, 'shelf'],
        [3, 3, 3, 1, 'counter'],
        [4, 7, 3, 1, 'tea'],
        [8, 7, 3, 1, 'drying'],
        [10, 2, 3, 1, 'controls'],
        [-8, -4, 3, 1, 'cart'],
        [-5, -8, 5, 1, 'loom'],
        [5, -8, 3, 1, 'press'],
        [9, -5, 3, 1, 'drawers'],
      ],
      sites: [
        point('backWay19', stops[n-1][0], 0, 11, 'gate', back),
        point('hearth19', '巷口的星燈', 1, 9, 'lamp'),
        point('see19', artifact, -1, 7, 'note'),
        point('traceA19', q.clues[0][0], -6, 6, 'note'),
        point('traceB19', q.clues[1][0], -5, 3, 'note'),
        point('traceC19', q.clues[2][0], 2, 4, 'note'),
        point('deduce19', q.name, -1, 3, 'gong'),
        point('raid19', moth.name, 8, 5, moth.art),
        point('first19', '誘蛾燈的' + runeName(n, 0), 10, 3, 'gong'),
        point('middle19', '送版橋的' + runeName(n, 1) + ' · 架橋', 6, 2, 'wheel'),
        point('last19', '試印臺的' + runeName(n, 2), 6, -5, 'gong'),
        point('stand19', beast.name, -5, -6, beast.art),
        point('tell19', '伊朵掌心的拓印', 0, -8, 'note'),
        point('ahead19', stops[n+1][0], 0, -11, 'gate', reachId(n+1)),
        point('stash19', '綁版工的急救匣', -9, -6, 'box'),
        point('sortMaster', '排字師傅杜叔', -9, 6, 'resident-c'),
        point('sortRunner', '送字學徒小樟', -4, 8, 'apprentice'),
        point('riceSeller', '飯攤的麥嬸', 5, 5, 'resident-b'),
        {
          ...point('warmSort','飯盒邊的小腳印',3,8,'detail'),
          detail: { model: 'meal', text: '每個飯盒都印著「帶回　」。兩行米粒大的黑腳印，在蒸籠下斷了。' },
        },
        {
          ...point('oldForm','綁在版架上的舊告示',-8,-7,'detail'),
          detail: { model: 'paper', text: '「黑雨第七天，粥棚照開。沒帶碗的，從排字鋪後門進。」七年前的紅繩還勒在版框裡。背面那一行新添的小字是「碗洗好了，明早還」。' },
        },
      ],
    };
    continue;
  }
  if (n === 20) {
    const crow = formation(n, false), guard = formation(n, true);
    districts[id] = {
      name, sub: v.name + ' · 3 / 6', region: v.region,
      w: 12, d: 11, inside: false, entry: { x: 0, z: 10, layer: 0 },
      solids: [
        [10, -5, 3, 3, 'tower'],
        [-9, 6, 3, 1, 'sacks'],
        [-5, 8, 3, 1, 'cart'],
        [0, 3, 5, 3, 'press'],
        [-10, 3, 3, 1, 'controls'],
        [8, 3, 3, 1, 'drying'],
        [6, 7, 3, 1, 'tea'],
        [-8, -7, 5, 1, 'hearth'],
        [-10, -2, 3, 1, 'timber'],
        [5, -8, 3, 1, 'shelf'],
        [5, -4, 3, 1, 'desk'],
      ],
      sites: [
        point('backWay20', stops[n-1][0], 0, 11, 'gate', back),
        point('hearth20', '收料口的星燈', 2, 9, 'lamp'),
        point('see20', artifact, 0, 5, 'note'),
        point('first20', '冷卻槽的' + runeName(n, 0), -7, 3, 'gong'),
        point('raid20', crow.name, -7, -4, crow.art),
        point('middle20', '送紙橋的' + runeName(n, 1) + ' · 架橋', -4, -2, 'wheel'),
        point('last20', '校對席的' + runeName(n, 2), 5, -3, 'gong'),
        point('stand20', guard.name, 5, -6, guard.art),
        point('stash20', '爐工的燙傷藥箱', -10, -5, 'box'),
        point('tell20', '封在第七版下的校樣', 0, -9, 'note'),
        point('ahead20', stops[n+1][0], 0, -11, 'gate', reachId(n+1)),
        point('pressBaker', '掌印的麥師傅', -3, 5, 'resident-b'),
        point('flourRunner', '搬粉學徒小穗', -6, 7, 'apprentice'),
        point('proofChild', '等媽媽下工的豆豆', 3, 7, 'child'),
        {
          ...point('proofClip','晾架上的紅夾子',8,4,'detail'),
          detail: { model: 'paper', text: '每個木夾都刻著一個姓。只有紅的那枚，刻著歪歪的笑臉。夾口還有一道新鮮的紅筆印。' },
        },
        {
          ...point('ovenTally','爐磚上的配給刻痕',-4,-6,'detail'),
          detail: { model: 'paper', text: '「黑雨第七天，粥棚缺柴。拆下西爐的門板，留半爐餘溫烘書。」底下刻了六道分麵包的短線。你把手貼上去，第七道線在掌心慢慢浮了起來。' },
        },
      ],
    };
    continue;
  }
  if (n === 21) {
    const spirit = formation(n,false), guide = formation(n,true);
    districts[id] = {
      name, sub: v.name + ' · 4 / 6', region: v.region,
      w:12, d:11, inside:false, entry:{x:0,z:10,layer:0},
      solids: [
        [-6, 8, 3, 1, 'cart'], [-4, 5, 3, 1, 'loom'], [4, 5, 3, 1, 'drying'],
        [7, 7, 1, 1, 'shelf'], [-5,-8,5,1,'drawers'], [4,-8,3,1,'desk'],
        [8,-5,3,1,'shelf'], [-8,-5,3,1,'winch'],
      ],
      sites: [
        point('backWay21', stops[n-1][0],0,11,'gate',back),
        point('hearth21','裝訂鋪的星燈',2,9,'lamp'),
        point('see21',artifact,0,7,'note'),
        point('raid21',spirit.name,-7,0,spirit.art),
        point('first21','浸線槽的'+runeName(n,0),-7,4,'gong'),
        point('middle21','縫頁架的'+runeName(n,1)+' · 架橋',1,4,'wheel'),
        point('stand21',guide.name,7,-1,guide.art),
        point('last21','七孔線板的'+runeName(n,2),6,1,'gong'),
        point('tell21','橋心的白袖口',0,0,'note'),
        point('stash21','東橋墩的補線匣',9,1,'box'),
        point('ahead21',stops[n+1][0],0,-11,'gate',reachId(n+1)),
        point('seamKeeper','裝訂師傅連婆婆',-4,6,'resident-b'),
        point('cordPage','曬線學徒小梭',4,7,'apprentice'),
        point('passClerk','守橋員梁伯',2,-7,'resident-c'),
        {
          ...point('lostTab','舊許可簿裡的銅書籤',-5,-7,'detail'),
          detail:{model:'paper',text:'「黑雨那年，出門要兩個人蓋章，回來只要一個。」七張存根的騎縫印拼成半碗湯。縫裡夾了一枚刻著半個太陽的銅書籤。'},
        },
        {
          ...point('halfSun','缺了半邊的書扣',-3,8,'detail'),
          detail:{model:'book',text:'一本食譜停在最後一頁，黃銅書扣缺了左半邊。扉頁蓋著北岸許可簿的印。'},
        },
      ],
    };
    continue;
  }
  if (n === 22) {
    const guard=formation(n,false), shadow=formation(n,true), q=cases[n];
    districts[id] = {
      name, sub:v.name+' · 5 / 6', region:v.region,
      w:12, d:11, inside:false, entry:{x:0,z:10,layer:0},
      solids:[
        [-10,4,3,3,'tower'],[-4,5,5,1,'herbBed'],[7,3,5,1,'herbBed'],
        [0,-8,5,1,'herbBed'],[-7,-9,3,1,'shelter'],[7,-9,3,1,'cart'],
        [-9,-2,3,1,'plantRack'],[4,8,3,1,'sacks'],[-5,8,3,1,'tools'],
        [0,-2,3,1,'well'],[9,-2,3,1,'plantRack'],
      ],
      sites:[
        point('backWay22',stops[n-1][0],0,11,'gate',back),
        point('hearth22','洗手井的星燈',-2,9,'lamp'),
        point('see22',artifact,0,6,'note'),
        point('traceA22',q.clues[0][0],7,4,'note'),
        point('traceB22',q.clues[1][0],-4,6,'note'),
        point('traceC22',q.clues[2][0],-2,-7,'note'),
        point('deduce22',q.name,-3,-5,'gong'),
        point('first22','分苗盤的'+runeName(n,0),-5,1,'gong'),
        point('middle22','引水閘的'+runeName(n,1)+' · 架橋',-6,-2,'wheel'),
        point('raid22',guard.name,-6,-7,guard.art),
        point('stand22',shadow.name,6,-7,shadow.art),
        point('last22','凍土槽的'+runeName(n,2),9,-6,'gong'),
        point('tell22','焦邊的名字',0,-6,'note'),
        point('ahead22',stops[n+1][0],0,-11,'gate',reachId(n+1)),
        point('stash22','守夜人的種匣',-9,-7,'box'),
        point('seedGran','留種人春姨',-8,6,'resident-b'),
        point('saltCarrier','擔水工阿汲',4,6,'resident-a'),
        point('soilChild','畫苗牌的小滿',10,5,'child'),
        {
          ...point('spareFurrow','寫著「再一次」的空盆',9,1,'detail'),
          detail:{model:'jar',text:'空盆底下墊了兩層碎瓦，盆邊寫著「再一次」。西邊種子庫送來的布袋裡，只剩幾顆搓圓的紙屑。'},
        },
        {
          ...point('rainLog','井沿的雨量簿',0,-1,'detail'),
          detail:{model:'paper',text:'七年前那場黑雨，井水一天比一天黑。最後一頁只記了一句話。「今晚廚房省下半碗淘米水，北邊的老根活了。」'},
        },
      ],
    };
    continue;
  }
  if (n === 23) {
    const wood=formation(n,false), giant=formation(n,true);
    districts[id] = {
      name, sub:v.name+' · 6 / 6', region:v.region,
      w:12, d:11, inside:false, entry:{x:0,z:10,layer:0},
      solids:[
        [10,-5,3,3,'tower'],[-6,5,5,1,'dining'],[6,5,5,1,'dining'],
        [-4,8,3,1,'cart'],[4,8,3,1,'tea'],[-10,0,1,3,'timber'],
        [-7,-4,3,1,'tools'],[6,-4,3,1,'bar'],[0,-4,3,1,'cookfire'],
        [-5,-9,5,1,'hearth'],[5,-9,5,1,'shelf'],[9,2,3,1,'bottles'],
      ],
      sites:[
        point('backWay23',stops[n-1][0],0,11,'gate',back),
        point('hearth23','候餐處的星燈',-2,9,'lamp'),
        point('see23',artifact,0,6,'note'),
        point('raid23',wood.name,-7,0,wood.art),
        point('first23','餐牌架的'+runeName(n,0),-6,2,'gong'),
        point('middle23','送餐臺的'+runeName(n,1)+' · 架橋',-4,-3,'wheel'),
        point('last23','爐前燈串的'+runeName(n,2),5,-2,'gong'),
        point('stand23',giant.name,-2,-7,giant.art),
        point('tell23','師傅的那一席',0,-2,'note'),
        point('depart23','書庫返航燈',0,-11,'gate'),
        point('stash23','夜班的備餐箱',-7,-7,'box'),
        point('soupHost','掌勺的湯姨',-4,6,'resident-b'),
        point('bowlPage','跑堂小瓷',4,7,'apprentice'),
        point('quietDiner','攥著餐票的老人',7,6,'resident-c'),
        {
          ...point('sunOrder','褪色的圖畫餐牌',-6,6,'detail'),
          detail:{model:'meal',text:'湯碗旁邊留了一個圓圈。麵包屑下壓著一行字。「看不清楚的時候，去東北邊屋裡翻翻碗底。」'},
        },
        {
          ...point('mealLedger','沒有姓名的賒帳簿',6,-8,'detail'),
          detail:{model:'book',text:'第一頁收的是星幣，後來收柴，再後來收洗乾淨的空碗。黑雨第七夜，掌勺的人把所有欠款改成一行小字。「明天還來。」'},
        },
      ],
    };
    continue;
  }
  districts[id] = vigilMap(n);
}
export function addRoads(maps: Record<MapId, MapDefinition>) {
  for (const [a, v] of voyages.entries()) {
    const [x, z] = v.entrance;
    maps[v.hub].sites.push(point('embark' + a, stops[a * 6][0], x, z, 'gate', reachId(a * 6)));
  }
}
