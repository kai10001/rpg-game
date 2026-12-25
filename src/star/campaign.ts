import { isClue, verdict } from './inquiry';
import { maps, type MapId, type RegionId } from './maps';
import { entryFor, section, stops, reachId, sequence, voyages, decision, chosen, arcOf } from './voyages';
import { puzzleFor } from './runes';
import { recruit, reward, restore, type HeroId, type State } from './state';
import { isDevice } from './devices';

export const chapterNames: Record<RegionId, string> = {
  village: '序章　／　第十三響',
  forest: '第一章　／　不存在的村莊',
  tide: '第二章　／　沉沒於星海的城市',
  rail: '第三章　／　最後一張票',
  wind: '第四章　／　逆風的合奏',
  ink: '第五章　／　留白的名字',
  eclipse: '終章　／　天亮前的約定',
};
type Step = [id: string, task: string, recruit?: HeroId];
const milestones: Step[] = [
  ['hunt', '問水巷的獵人怎麼上岸', 'sefi'],
  ['chalk', '到西岸查看門框的刻痕'],
  ['ferry', '擊退空渡船上的幽光'],
  ['sluice', '前往水閘，平分八升水'],
  ['warden', '喚醒閘前的沉星守衛'],
  ['roster', '在水閘北側翻閱名冊'],
  ['bardReturn', '去灰港找戴帽子的旅人', 'keel'],
  ['teller', '聽候車母親說完往事'],
  ['shunt', '操作調車臺，重排車廂'],
  ['porter', '通過列車查票員的考驗'],
  ['ticket', '與驛務長商量最後一張票'],
  ['railkeeper', '擊敗巡軌人，奪回車頭'],
  ['whistle', '拉響駕駛室的汽笛'],
  ['tuner', '尋找高地的調律師伊朵', 'ido'],
  ['windNote', '到北方找巡燈員亞岑'],
  ['organ', '到風琴岬重現風的旋律'],
  ['gale', '讓鳴鷲放開風笛'],
  ['reply', '聆聽岬角風中的回信'],
  ['scholar', '在書庫詢問保管員芙蕾', 'frey'],
  ['borrower', '去西側書架找失憶的讀者'],
  ['catalog', '修復北側的錯頁索引'],
  ['proof', '調查密室裡的無字證詞'],
  ['pagekeeper', '挑戰白頁典守'],
  ['ledger', '翻開洛恩的借書卡'],
  ['oath', '在月蝕迴廊面對過去的洛恩'],
  ['remnant', '擊破西側的誓約殘影'],
  ['orrery', '讓連星盤上的五顆星一起亮起'],
  ['lastFire', '到鐘塔營火邊與同伴道別'],
  ['eclipse', '迎戰無光的守鐘人'],
  ['sunrise', '把第十三盞燈帶回家'],
];
export const objectives: Step[] = milestones.flatMap<Step>((task) => {
  const a = voyages.findIndex((v) => v.before === task[0]);
  if (a < 0) return [task];
  const rows: Step[] = [];
  for (let n = a * 6; n < a * 6 + 6; n++)
    for (const beat of sequence(n)) {
      const id = beat + n,
        name = maps[reachId(n)].sites.find((p) => p.id === id)!.name;
      rows.push([
        id,
        (isClue(beat)
          ? '調查'
          : beat === 'deduce'
            ? '推理 · '
            : beat === 'tell'
              ? '聆聽'
              : beat === 'see'
                ? '調查'
                : beat === 'raid' || beat === 'stand'
                  ? '擊退'
                  : '解開') + name,
      ]);
    }
  return [...rows, task];
});
export const gates: Partial<Record<MapId, string>> = {
  quay: 'ending',
  locks: 'ferry',
  station: 'roster',
  train: 'shunt',
  ridge: 'whistle',
  pipes: 'windNote',
  stacks: 'reply',
  vault: 'catalog',
  dial: 'ledger',
  spire: 'orrery',
};
for (const n of stops.keys()) gates[reachId(n)] = n % 6 ? 'tell' + (n - 1) : section(n).start;
export const personal = [
  {
    start: 'locket',
    end: 'kennel',
    id: 'sefi',
    title: '一直在找你',
    from: '水巷西岸的狗牌',
    to: '水閘東岸的狗屋',
    piece: 20,
  },
  {
    start: 'stamp',
    end: 'post',
    id: 'keel',
    title: '七年後的郵戳',
    from: '灰港失物招領處',
    to: '列車上的郵筒',
    piece: 21,
  },
  {
    start: 'reed',
    end: 'flute',
    id: 'ido',
    title: '一個人的二重奏',
    from: '高地西邊的簧片',
    to: '風琴岬的無聲風笛',
    piece: 22,
  },
  {
    start: 'recipe',
    end: 'flour',
    id: 'frey',
    title: '一小撮',
    from: '書庫東側的紙張',
    to: '密室的第七本食譜',
    piece: 23,
  },
] as const;
export const chapterBattles = [
  'ferry',
  'warden',
  'porter',
  'railkeeper',
  'gale',
  'pagekeeper',
  'remnant',
  'eclipse',
];
for (const n of stops.keys()) chapterBattles.push('raid' + n, 'stand' + n);
export const bosses = ['warden', 'railkeeper', 'gale', 'pagekeeper', 'eclipse'];
export const epilogue: Record<string, string> = {
  elder: 'elderDawn',
  mira: 'miraDawn',
  letter: 'logDawn',
  plaque: 'plaqueDawn',
  host: 'breadDawn',
};
export const scenes = [
  ...Object.values(epilogue),
  ...milestones.map(([id]) => id).filter((id) => !isDevice(id)),
  ...personal.flatMap((p) => [p.start, p.end]),
  'stay',
  'rush',
  'homecoming',
];
export const companions = new Map(objectives.filter((t) => t[2]).map(([id, , hero]) => [id, hero!]));
export function nextTask(s: State): [string, string] {
  // Existing V3 saves that passed a junction can revisit that story without being pulled back.
  const task = objectives.find(([id]) => {
    if (s.flags.includes(id)) return false;
    const e = entryFor(id);
    return !e || !s.flags.includes(section(e.n).before);
  });
  return task ? [task[0], task[1]] : ['', '黎明後 · 自由探索'];
}
export function locked(s: State, id: string) {
  const event = entryFor(id);
  if (event) {
    const { beat, n } = event,
      path = sequence(n);
    if (!s.flags.includes(gates[reachId(n)]!)) return true;
    if (isClue(beat) || beat === 'first' || beat === 'middle' || beat === 'last') {
      // The seals can be explored out of order once the investigation starts.
      return !s.flags.includes('see' + n);
    }
    return path.slice(0, path.indexOf(beat)).some((b) => !s.flags.includes(b + n));
  }
  if (s.flags.includes(id)) return false;
  const step = objectives.findIndex(([key]) => key === id);
  return step >= 0 && !s.flags.includes(step === 0 ? 'ending' : objectives[step - 1][0]);
}
export function complete(s: State, id: string, side?: number) {
  const event = entryFor(id);
  if (event) {
    if (locked(s, id) || s.flags.includes(id)) return false;
    const { beat, n } = event,
      a = arcOf(n);
    if (beat === 'deduce' && (side === undefined || !verdict(n, side))) return false;
    if (beat === 'tell' && n % 6 === 2 && !chosen(s, a)) {
      if (side !== 0 && side !== 1) return false;
      reward(s, decision(a, side));
    }
    if (puzzleFor(id) && s.runes) delete s.runes[id];
    if (beat === 'tell') {
      (s.splitTimes ??= {})[n] = s.seconds;
      if (n % 6 === 5) restore(s);
    }
    return reward(s, id, puzzleFor(id) ? 4 : 0);
  }
  const quest = personal.find((p) => p.end === id);
  if (locked(s, id) || (quest && !s.flags.includes(quest.start))) return false;
  const join = companions.get(id);
  if (!reward(s, id, quest ? 25 : join || isDevice(id) ? 30 : 0, quest ? 45 : 0, quest?.piece)) return false;
  if (join) recruit(s, join);
  if (join || id === 'lastFire' || id === 'sunrise') restore(s);
  return true;
}
