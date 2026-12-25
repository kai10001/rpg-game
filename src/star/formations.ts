import { entryFor, stops, arcOf } from './voyages';
import { formation, shapes } from './roads';
import type { Element } from './state';
import type { Monster } from './battle';
export const tactics = [
  '掩護 · 侍從在場時首領減傷六成',
  '汲取 · 雙數輪吸血，防禦可阻斷',
  '鏡甲 · 有盾時非弱點單擊會反傷',
  '變相 · 每次出手後更換弱點',
  '回春 · 雙數輪全敵療傷，可沉默',
  '鳴雷 · 雙數輪蓄力，下次橫掃全隊',
];
export const affinity: Element[][] = [
  ['火焰', '突刺'],
  ['星光', '冰霜'],
  ['突刺', '雷電'],
  ['斬擊', '星光'],
  ['火焰', '斬擊'],
  ['雷電', '星光'],
];
export const ranks: Record<string, Monster> = {},
  groups: Record<string, string[]> = {};
for (const n of stops.keys()) {
  const a = arcOf(n),
    rank = 4 + 3 * a + Math.ceil(n * 0.7),
    scale = (20 + 3 * rank) * (a ? 4 : 3);
  for (const strong of [false, true]) {
    const id = (strong ? 'stand' : 'raid') + n,
      { name, art, i } = formation(n, strong),
      elite = strong && n % 6 === 5;
    const hp = Math.round(scale * (strong ? (elite ? 9 : 5.8) : 3.6));
    const attack = 27 + rank * 3;
    ranks[id] = [name, hp, attack, 8 + i, elite ? 6 : strong ? 4 : 3, affinity[i], art];
    const squad = [id];
    for (let j = 1; j <= ((n + Number(strong)) % 3 === 1 || elite ? 2 : 1); j++) {
      const k = (i + j + 1) % 6,
        key = id + 'wing' + j;
      ranks[key] = [
        (j === 1 ? '左' : '右') + '翼' + ['甲', '蛾', '鴉', '靈', '衛', '木'][k],
        Math.round(scale * (elite ? 1.7 : 1.15)),
        Math.round(attack * 0.65),
        7 + k,
        2,
        affinity[k],
        shapes[k],
      ];
      squad.push(key);
    }
    groups[id] = squad;
  }
}
export function planFor(id: string, phase = 1) {
  const e = entryFor(id);
  if (!e || !groups[id]) return -1;
  return (e.n + arcOf(e.n) + (e.beat === 'stand' ? 3 : 0) + (phase === 2 ? 2 : 0)) % 6;
}
