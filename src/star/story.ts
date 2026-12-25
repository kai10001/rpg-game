import { entryFor } from './voyages';
import { maps, type Site, type MapId, type LayoutV2, sites } from './maps';
import type { State } from './state';
import { scenes, nextTask, companions, locked, chapterBattles, personal } from './campaign';
export const storyIds = [
  'intro',
  'elder',
  'mira',
  'tap',
  'boat',
  'roof',
  'flame',
  'stone',
  'letter',
  'plaque',
  'host',
  'bard',
  'herbs',
  'cure',
  'weir',
  'bell',
  'lesson',
  'lunch',
  'riddle',
  'mural',
  'guardian',
  'victory',
  'ending',
  ...scenes,
];
const cast = [
  '旁白',
  '莉恩',
  '洛恩',
  '守燈婆婆',
  '米菈',
  '老闆娘',
  '旅客',
  '鄰居',
  '守橋人的回音',
  '瑟菲',
  '凱爾',
  '伊朵',
  '芙蕾',
  '候車母親',
  '桑榆',
  '亞岑',
  '寄存者丙',
  '過去的洛恩',
  '無光的守鐘人',
];
export type Page = [string, string];
export function script(source: string) {
  const stories: Record<string, { title: string; pages: Page[] }> = {};
  for (const section of source.trim().split(/^## /m).slice(1)) {
    const [head, ...lines] = section.trim().split(/\r?\n/);
    const [id, title] = head.split('　');
    if (!storyIds.includes(id) || !title || stories[id] || !lines.length) throw Error('劇本場次錯誤 ' + head);
    const pages = lines.map<Page>((line) => {
      const [name, text] = line.split('｜');
      if (!cast.includes(name) || !text) throw Error(line);
      return [name, text];
    });
    stories[id] = { title, pages };
  }
  for (const id of storyIds) if (!stories[id]) throw Error('缺少劇情 ' + id);
  return stories;
}
export const directions = ['北 ↑', '東 →', '南 ↓', '西 ←'];
export const chimes = ['屋簷', '提燈', '石橋'];
export const lensIds = ['mirror1', 'mirror2', 'mirror3'];
export const lensAnswers = [1, 0, 3];
export const answer = (s: State, id: string) => {
  if (id === 'bell')
    return (
      [0, 1, 2].every((n, i) => s.dials[i] === n) &&
      ['roof', 'flame', 'stone'].every((f) => s.flags.includes(f))
    );
  if (id === 'weir') return [1, 0, 1].every((n, i) => s.dials[i + 3] === n);
  const n = lensIds.indexOf(id);
  return n >= 0 && s.dials[n + 6] === lensAnswers[n];
};
export function gone(s: State, p: Site) {
  if (p.id === 'bank' && !s.flags.includes('weir')) return true;
  const e = entryFor(p.id);
  if (e && (s.flags.includes(p.id) || (e.beat === 'tell' && locked(s, p.id)))) return true;
  if (chapterBattles.includes(p.id) && locked(s, p.id)) return true;
  if (p.id === 'bard' && s.flags.includes('bardReturn')) return true;
  return (
    s.flags.includes(p.id) &&
    (companions.has(p.id) ||
      personal.some((q) => q.start === p.id) ||
      chapterBattles.includes(p.id) ||
      ['herb', 'box', 'guardian', 'raven', 'wisp', 'sentinel', 'root', 'moth', 'slime'].includes(p.art))
  );
}
export function goal(s: State): [string, string] {
  const has = (id: string) => s.flags.includes(id);
  if (has('ending')) return nextTask(s);
  if (!has('elder')) return ['elder', '找廣場上的守燈婆婆'];
  if (!has('mira')) return ['mira', '向水車旁的米菈道別'];
  if (!has('roof')) return ['roof', '到守燈人之家聽風鈴'];
  if (!has('flame')) return ['flame', '在酒館尋找懸燈的聲音'];
  if (!has('stone')) return ['stone', '過西側石橋，聽橋頭的銅鈴'];
  if (!has('bell')) return ['bell', '登上石階，敲響北門右側的三枚鈴'];
  if (!has('lesson')) return ['lesson', '穿過北門，擊退林橋上的露珠軟泥'];
  if (!has('lunch')) return ['lunch', '在星燈旁的營火邊與洛恩分食'];
  if (!has('riddle')) return ['riddle', '沿泉邊木階到獵舍門廊讀手記'];
  for (const [i, id] of lensIds.entries())
    if (!has(id)) return [id, ['到西岸木棧臺調鏡', '沿木坡登上橋心調鏡', '到北岸石門東側調鏡'][i]];
  if (!has('mural')) return ['mural', '查看古橋西側的壁畫'];
  if (!has('seal')) return ['seal', has('lift') ? '讓莉恩帶隊，點亮古橋封印' : '讓洛恩帶隊，搬開封印石'];
  if (!has('guardian')) return ['guardian', '平復古橋守木'];
  return ['memory', '走到橋北，望向水底'];
}
export function waypoint(layout: LayoutV2, s: State) {
  const id = goal(s)[0];
  if (!id) return;
  const q: { map: MapId; first?: Site }[] = [{ map: s.location.map }],
    seen = new Set<MapId>();
  for (const { map, first } of q) {
    if (seen.has(map)) continue;
    seen.add(map);
    for (const site of sites(layout, map)) {
      if (site.id === id) return first ?? site;
      if (site.to && maps[site.to]) q.push({ map: site.to, first: first ?? site });
    }
  }
}
