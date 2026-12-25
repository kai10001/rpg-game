import type { Member, HeroId } from './state';
type Path = [name: string, description: (rank: number) => string];
// The two paths for each traveler are exclusive until a lantern respec.
export const paths: Record<HeroId, [Path, Path]> = {
  lien: [
    ['餘燼', (r) => '火焰命中燃燒中的敵人，傷害增加 ' + r * 18 + '%'],
    ['燈下', (r) => '治療時額外回復目標生命上限的 ' + r * 7 + '%'],
  ],
  loren: [
    ['斷岩', (r) => '攻擊碎甲中的敵人時傷害增加 ' + r * 16 + '%'],
    ['守門', (r) => '防禦或護衛時受擊，共鳴增加 ' + r * 5],
  ],
  sefi: [
    ['追獵', (r) => '命中弱點時傷害增加 ' + r * 10 + '%'],
    ['先機', (r) => '第一輪命中弱點額外削盾 ' + r + ' 格'],
  ],
  keel: [
    ['補票', (r) => '使用加速指令時額外累積 ' + r * 7 + ' 共鳴'],
    ['歸途', (r) => '攻擊沉默中的敵人時傷害增加 ' + r * 18 + '%'],
  ],
  ido: [
    ['共振', (r) => '雷電命中時增加 ' + r * 3 + ' 共鳴'],
    ['和弦', (r) => '治療時，其他存活隊友各回復 ' + r * 12 + ' HP'],
  ],
  frey: [
    ['註解', (r) => '冰霜命中弱點時，額外削盾 ' + r + ' 格'],
    ['終卷', (r) => '攻擊已破盾的敵人時傷害增加 ' + r * 20 + '%'],
  ],
};
export const rankOf = (h: Member, id: HeroId, side: number) =>
  h.id === id && h.mastery?.side === side ? h.mastery.rank : 0;
export const cost = (rank: number) => rank * (rank + 1);
export const validMastery = (m: Member['mastery']) =>
  m === undefined ||
  (!!m && [0, 1].includes(m.side) && Number.isInteger(m.rank) && m.rank > 0 && m.rank <= 5);
export function specialize(h: Member, side: number, remaining: number) {
  if (![0, 1].includes(side) || (h.mastery && h.mastery.side !== side)) return false;
  const rank = (h.mastery?.rank ?? 0) + 1;
  if (rank > 5 || remaining < rank * 2) return false;
  h.mastery = { side, rank };
  return true;
}
