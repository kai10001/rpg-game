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
  ['hunt', '到南碼頭找濕透的獵人', 'sefi'],
  ['chalk', '走過退潮的西巷，查看門框刻痕'],
  ['ferry', '到西側水道擊退空渡船上的幽光'],
  ['sluice', '到西側分潮水槽，平分八升水'],
  ['warden', '穿過退水的閘道，迎戰沉星守衛'],
  ['roster', '在閘後東側的驗票桌翻閱名冊'],
  ['bardReturn', '在候車所東側找戴帽子的旅人', 'keel'],
  ['teller', '到西月臺聽候車母親說完往事'],
  ['shunt', '到報時塔前的調車臺重排車廂'],
  ['porter', '在客席東端通過查票員的考驗'],
  ['ticket', '到餐車東端找桑榆商量最後一張票'],
  ['railkeeper', '折返客席西側，擊敗車頭的巡軌人'],
  ['whistle', '拉響駕駛室的汽笛'],
  ['tuner', '到東南工坊前的試音桌找伊朵', 'ido'],
  ['windNote', '到北岸山屋東側找巡燈員亞岑'],
  ['organ', '在風琴岬西臺重現五音'],
  ['gale', '登上北側引航臺，解救鳴鷲'],
  ['reply', '查看引航臺北緣的紅圍巾'],
  ['scholar', '到書庫入口櫃檯找保管員芙蕾', 'frey'],
  ['borrower', '到西側閱覽桌找失憶的讀者'],
  ['catalog', '修復北側的錯頁索引'],
  ['proof', '到密室西側透光臺查驗無字證詞'],
  ['pagekeeper', '登上中央誓頁，挑戰白頁典守'],
  ['ledger', '翻開北牆鐘門右側的借書卡'],
  ['oath', '在雙塔間的交班庭面對過去的洛恩'],
  ['remnant', '過西橋，擊破舊鐘索旁的誓約殘影'],
  ['orrery', '到北側觀星臺，點亮連星盤的五顆星'],
  ['lastFire', '到鐘塔西南側的營火旁，和大家約好早餐'],
  ['eclipse', '登上中央鐘面，迎戰無光的守鐘人'],
  ['sunrise', '帶借書卡登上塔頂，點亮第十三盞燈'],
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
    from: '水巷引航燈塔前的狗牌',
    to: '水閘東岸高臺上的狗屋',
    piece: 20,
  },
  {
    start: 'stamp',
    end: 'post',
    id: 'keel',
    title: '七年後的郵戳',
    from: '灰港寄送站北側的失物招領處',
    to: '餐車以東的郵務車老郵筒',
    piece: 21,
  },
  {
    start: 'reed',
    end: 'flute',
    id: 'ido',
    title: '一個人的二重奏',
    from: '高地西岸舊長椅旁的蘆葦灘',
    to: '風琴岬東側修笛桌前的無聲風笛',
    piece: 22,
  },
  {
    start: 'recipe',
    end: 'flour',
    id: 'frey',
    title: '一小撮',
    from: '東側修書桌前沾著麵粉的紙',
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
