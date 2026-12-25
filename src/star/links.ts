import type { Condition, Element, HeroId } from './state';

type Harmony = {
  pair: [HeroId, HeroId];
  name: string;
  element: Element;
  power: number;
  status?: Condition;
  effect?: 'mend' | 'shield' | 'restore';
};
// One entry for each unordered pair. The initiating actor spends the turn.
export const harmonies: Harmony[] = [
  { pair: ['lien', 'loren'], name: '星燈破曉', element: '星光', power: 3.2 },
  { pair: ['lien', 'sefi'], name: '萬點流螢', element: '火焰', power: 2.8, status: '燃燒' },
  { pair: ['lien', 'keel'], name: '夜行星軌', element: '星光', power: 2.6, effect: 'shield' },
  { pair: ['lien', 'ido'], name: '晚安曲', element: '星光', power: 2.3, effect: 'mend' },
  { pair: ['lien', 'frey'], name: '雪中明燈', element: '冰霜', power: 2.8, status: '虛弱' },
  { pair: ['loren', 'sefi'], name: '林間交鋒', element: '突刺', power: 2.8, status: '碎甲' },
  { pair: ['loren', 'keel'], name: '月影雙刃', element: '斬擊', power: 3.25 },
  { pair: ['loren', 'ido'], name: '鳴雷行軍', element: '雷電', power: 2.8, status: '感電' },
  { pair: ['loren', 'frey'], name: '封緘之誓', element: '冰霜', power: 2.7, status: '沉默' },
  { pair: ['sefi', 'keel'], name: '無聲獵場', element: '突刺', power: 2.7, status: '沉默' },
  { pair: ['sefi', 'ido'], name: '穿雲之矢', element: '雷電', power: 2.6, effect: 'shield' },
  { pair: ['sefi', 'frey'], name: '銀白獵季', element: '冰霜', power: 3.2 },
  { pair: ['keel', 'ido'], name: '過站小夜曲', element: '雷電', power: 2.55, effect: 'restore' },
  { pair: ['keel', 'frey'], name: '焚書密令', element: '火焰', power: 2.8, status: '碎甲' },
  { pair: ['ido', 'frey'], name: '風之詩篇', element: '星光', power: 2.45, effect: 'restore' },
];
export const harmony = (a: string, b: string) =>
  harmonies.find(({ pair: [x, y] }) => (a === x && b === y) || (a === y && b === x));
export function bonus(move: Harmony) {
  if (move.status) return move.status;
  if (move.effect === 'mend') return '全隊回復 20% HP';
  if (move.effect === 'restore') return '全隊回復 12 MP';
  if (move.effect === 'shield') return '額外削盾 1';
  return '高傷害';
}
