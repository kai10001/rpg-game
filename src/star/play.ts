import '../style.css';
import './theme.css';
import './voyage.css';
import { specialize } from './mastery';
import { cases, verdict } from './inquiry';
import { etching } from './etching';
import { puzzleFor, startRune, moveRune, solvedRune } from './runes';
import { entryFor, section, conversation, chosen, voyages, stops } from './voyages';
import { tactics, planFor } from './formations';
import story from '../../STAR.md?raw';
import { cover, button as btn, esc, icon } from '../cover';
import { loadCharacterAtlases } from '../sprites';
import { forestPatrol } from './patrol';
import { Scene } from './scene';
import { Sound } from './sound';
import {
  distance,
  layoutKey,
  maps,
  neighbor,
  pos,
  readLayout,
  route,
  interactionRange,
  sites,
  type Cell,
  type LayoutV2,
  type MapId,
  type Site,
} from './maps';
import {
  fresh,
  heroes,
  livingLeader,
  swapIn,
  gear,
  read,
  write,
  equip,
  equipped,
  drink,
  restore,
  reward,
  milestone,
  moves,
  points,
  costs,
  saveSlots,
  type HeroId,
} from './state';
import { companions, complete, personal, gates, objectives, locked, bosses, epilogue } from './campaign';
import { devices, isDevice, changeBoard, solved, organNotes } from './devices';
import { script, goal, answer, storyIds, gone, waypoint, lensIds, type Page } from './story';
import { hud, puzzle, portrait, enabledTabs, menuContent, titles, trailRecord, type Tab } from './panels';
import {
  act,
  autoAttack,
  actor,
  encounters,
  fight,
  required,
  spoils,
  type Battle,
  type Command,
} from './battle';
import { stage, animate, type Page as BattlePage } from './stage';

const tales = script(story);
const game = document.querySelector<HTMLElement>('#game')!;
const ui = document.querySelector<HTMLElement>('#ui')!;
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const notice = document.querySelector<HTMLElement>('#toast')!;
const sound = new Sound();
let timer = 0;
function toast(text: string) {
  notice.textContent = text;
  notice.classList.add('visible');
  clearTimeout(timer);
  timer = window.setTimeout(() => notice.classList.remove('visible'), 3200);
}
let layout: LayoutV2 = { version: 2, placements: {} };
try {
  const data = localStorage.getItem(layoutKey);
  if (data) layout = readLayout(data, true);
} catch {
  toast('無法載入自訂地圖，這次使用預設地圖。');
}
type Mode = 'title' | 'explore' | 'talk' | 'puzzle' | 'battle' | 'ending';
let state = fresh(),
  mode: Mode = 'title',
  menu: Tab | undefined,
  selected: HeroId = 'lien',
  slot = 0;
let world: Scene;
let all: Site[] = [],
  look: Site | undefined,
  path: Cell[] = [],
  destination: Site | undefined;
let from: Cell = state.location,
  progress = 1,
  last = 0,
  elapsed = 0,
  near = '',
  cooldown = 0;
let forestTime = 0;
let avoided = '';
let talk: { id: string; pages: Page[]; n: number; done: () => void } | undefined;
let history: number[][] = [];
let digit = -1;
let hint = 0,
  shop = false,
  battle: Battle | undefined,
  busy = false,
  auto = false,
  boost = 0,
  autoTime = 0;
let panel: BattlePage = 'main',
  command: Command = { kind: 'attack' };
let mark = '',
  safeError = false;
const keys = new Set<string>();
let drag: { x: number; y: number; id: number; dx: number; dz: number; hit?: Cell | Site } | undefined;
const has = (id: string) => state.flags.includes(id);
const take = (flag: string, xp = 0, gold = 0, piece = -1) => reward(state, flag, xp, gold, piece);
const current = () => state.roster.find((h) => h.id === selected)!;
const nearby = (p: Site) => distance(p, state.location) <= interactionRange(p);
const site = (id: string) => all.find((p) => p.id === id);
function save(key = 'auto') {
  if (mode === 'battle' || mode === 'title') return false;
  const ok = write(state, key);
  safeError = !ok;
  if (!ok) toast('無法儲存進度。請檢查瀏覽器的網站儲存設定。');
  return ok;
}
function stop() {
  path = [];
  destination = undefined;
  keys.clear();
  drag = undefined;
}
function track() {
  const id =
    mode === 'title'
      ? 'star'
      : (mode === 'ending' && has('sunrise')) || talk?.id === 'homecoming' || talk?.id === 'sunrise'
        ? 'dawn'
        : mode === 'ending' || talk?.id === 'ending'
          ? 'lost'
          : battle
            ? bosses.includes(battle.id)
              ? 'eclipse'
              : battle.id === 'guardian'
                ? 'wood'
                : 'duel'
            : talk?.id === 'intro'
              ? 'bell'
              : talk?.id === 'lunch' || state.location.map === 'inn'
                ? 'bread'
                : maps[state.location.map].region === 'forest'
                  ? 'grove'
                  : maps[state.location.map].region === 'village'
                    ? has('sunrise')
                      ? 'dawn'
                      : 'square'
                    : maps[state.location.map].region;
  sound.change(id, state.settings);
}
function render() {
  const ending = mode === 'ending' || ['ending', 'sunrise', 'homecoming'].includes(talk?.id ?? '');
  if (mode !== 'explore' || menu) notice.classList.remove('visible');
  game.className =
    'mode-' +
    mode +
    ' v3' +
    (state.settings.still ? ' reduced-motion' : '') +
    (state.settings.large ? ' larger' : '') +
    (ending ? ' under-stars' : '') +
    (ending && (has('sunrise') || talk?.id === 'homecoming' || talk?.id === 'sunrise') ? ' dawn' : '');
  canvas.style.visibility = mode === 'battle' || mode === 'title' || ending ? 'hidden' : 'visible';
  track();
  near = '';
  let view = '';
  if (mode === 'title')
    view = cover(
      saveSlots.some((key) => {
        const record = read(key);
        return record !== null && record !== 'blocked';
      }),
    );
  else if (mode === 'battle' && battle) view = stage(battle, panel, command, boost, busy, auto);
  else if (mode === 'talk' && talk) {
    const { id, n, pages } = talk,
      [speaker, line] = pages[n],
      scene = entryFor(id),
      journey = scene && section(scene.n),
      deciding = scene?.beat === 'tell' && scene.n % 6 === 2 && n === pages.length - 1,
      choice = ['mira', 'ticket'].includes(id) && n === pages.length - 1;
    const painting = journey && Object.values(heroes).some(([name]) => speaker === name);
    const ribbon =
      scene && journey
        ? `<aside class="route-title"><small>${journey.name}　·　${(scene.n % 6) + 1} / 6</small><h2>${stops[scene.n][0]}</h2>
    ${planFor(id) >= 0 ? '<b>' + tactics[planFor(id)] + '</b>' : '<b>' + stops[scene.n][1] + '</b>'}</aside>`
        : '';
    const options =
      deciding && journey
        ? journey.paths
            .map(([label, effect], i) => btn(label + '<small>' + effect + '</small>', 'vow' + i))
            .join('')
        : '';
    view = `
      ${ribbon || '<div class="chapter"><small>' + maps[state.location.map].name + '</small><h2>' + (tales[id]?.title ?? look?.name ?? '旅途') + '</h2></div>'}
      ${painting ? '<div class="cut-in" aria-hidden="true">' + portrait(speaker) + '</div>' : ''}
      <section class="words" role="dialog" aria-label="${speaker}">${painting ? '<div class="speaker-seal">' + icon('star') + '<small>' + Object.values(heroes).find(([name]) => speaker === name)![1] + '</small></div>' : portrait(speaker)}<div><small>${n + 1} / ${pages.length}</small><b>${speaker}</b>
      <p>${esc(line)}</p></div>
      <footer class="${deciding ? 'promise' : ''}">${options || btn(id === 'ticket' ? '略過並等候 <kbd>Esc</kbd>' : '略過對話 <kbd>Esc</kbd>', 'skip', 'subtle') + (choice && id === 'ticket' ? btn('等候 · 復甦', 'stay') + btn('直達 · 削盾', 'rush') : choice ? btn('學暗號 · 削盾', 'tap') + btn('收紙船 · 治療', 'boat') : btn('繼續 <kbd>E</kbd> ' + icon('arrow'), 'next', 'plain'))}</footer></section>`;
  } else if (mode === 'puzzle' && look) {
    const pattern = puzzleFor(look.id);
    const e = entryFor(look.id),
      inquiry = e?.beat === 'deduce' && cases[e.n];
    view = inquiry
      ? `<section class="device inquiry" role="dialog">${btn('×', 'close', 'cross')}
      <small>${inquiry.investigator}　／　${inquiry.action}</small><h2>${inquiry.name}</h2>
      ${inquiry.clues.map(([name, text]) => '<p><b>' + name + '</b>　' + text + '</p>').join('')}
      <h3>${inquiry.question}</h3>
      ${inquiry.options.map((v, i) => btn(v, 'deduce:' + i, '', !!(hint & (1 << i)))).join('')}
      ${hint ? '<div role="status">還有線索對不上，再比對一次。</div>' : ''}</section>`
      : pattern
        ? `<section class="device engraving" role="dialog">${btn('×', 'close', 'cross')}${etching(look.id, pattern, state.runes?.[look.id] ?? startRune(pattern), hint, history.length > 0, digit)}</section>`
        : `<section class="device">${btn('×', 'close', 'cross')}${puzzle(state, look, hint)}</section>`;
  } else if (mode === 'ending')
    view = has('sunrise')
      ? `<div class="finale"><small>星燈紀行　／　第十三響　完</small><h1>天亮後的第一天</h1>
    <p>同行 ${state.roster.length} 人　·　走過 ${state.visited.length} 處　·　共同旅行 ${Math.floor(state.seconds / 60)} 分</p>
    <p>同行者故事　${personal.filter((q) => has(q.end)).length} / 4　·　${has('stay') ? '等到最後一位乘客' : '替月臺上的人開路'}</p>
    ${btn('回霧鐘村 · 自由探索', 'returnHome', 'chosen')}${btn('返回標題', 'title')}</div>`
      : `<div class="finale"><small>星燈紀行　／　第一章　完</small><h1>無人記得的城市</h1>${trailRecord(state)}<p>第二章　沉沒於星海的城市</p>${btn('進入第二章 ' + icon('arrow'), 'descend', 'chosen')}
    ${btn('回到古橋 · 自由探索', 'free')}${btn('返回標題', 'title')}</div>`;
  else if (!menu) view = hud(state, layout, all);
  if (menu) {
    const title = mode === 'title';
    const tabs = enabledTabs(title, shop);
    view =
      (title ? view : '') +
      `<section class="curtain"><div class="book" role="dialog" aria-modal="true" aria-label="${titles[menu]}">
      <nav>${tabs.map((k) => btn(titles[k], 'menu:' + k, k === menu ? 'chosen' : '')).join('')}</nav>
      <main><header><h2>${titles[menu]}</h2><span>${state.gold} 星幣　${Math.floor(state.seconds / 60)} 分</span>${btn('×', 'close', 'cross')}</header>
      <div class="paper">${menuContent(state, layout, menu, current(), title, slot, all)}</div></main></div></section>`;
  }
  const scroll = ui.querySelector('.paper,.device')?.scrollTop ?? 0;
  const focus = ui.querySelector<HTMLButtonElement>('.book button:focus,.device button:focus')?.dataset
    .action;
  ui.innerHTML = view;
  const paper = ui.querySelector('.paper,.device');
  if (paper) paper.scrollTop = scroll;
  if (menu) ui.querySelector('.book nav .chosen')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  const same = focus
    ? ui.querySelector<HTMLButtonElement>(
        '.book [data-action="' + focus + '"]:enabled,.device [data-action="' + focus + '"]:enabled',
      )
    : null;
  if (menu || same)
    (same ?? ui.querySelector<HTMLButtonElement>('.book .cross'))?.focus({ preventScroll: true });
  if (safeError && mode === 'explore')
    ui.insertAdjacentHTML('beforeend', '<span class="no-save">無法儲存進度</span>');
}
function explore(snap = false, persist = false) {
  if (snap) {
    avoided = '';
    forestTime = 0;
  }
  mode = 'explore';
  menu = undefined;
  talk = undefined;
  look = undefined;
  battle = undefined;
  shop = false;
  auto = false;
  stop();
  all = sites(layout, state.location.map).filter((p) => !gone(state, p));
  if (has('ending'))
    all = all.map((p) => (p.id === 'memory' ? { ...p, name: '前往沉星水巷', art: 'gate' } : p));
  if (state.location.map === 'trail' || state.location.map === 'glen') moveWildlife(0);
  mark = waypoint(layout, state)?.id ?? '';
  from = state.location;
  progress = 1;
  world.build(state, all, snap, layout.facades);
  if (persist) save();
  render();
}
function arrive(id: MapId, door = false) {
  const previous = state.location.map;
  const exit = door && sites(layout, id).find((p) => p.to === previous);
  state.location = pos(id, exit || maps[id].entry);
  if (!state.visited.includes(id)) {
    state.visited.push(id);
    if (id === 'trail' || id === 'arch') milestone(state, id);
  }
  cooldown = 1.5;
  explore(true, true);
  toast(maps[id].name + '　·　' + maps[id].sub);
}
function dialogue(id: string, done: () => void, pages: Page[] = tales[id].pages) {
  stop();
  mode = 'talk';
  talk = { id, n: 0, done, pages };
  sound.bell(id === 'intro' ? 165 : 330);
  render();
}
function say(text: string, done = () => explore()) {
  dialogue('note', done, [['旁白', text]]);
}
function next(skip = false, choice = 'tap') {
  if (!talk) return;
  const t = talk;
  if (!skip && t.n < t.pages.length - 1) {
    t.n++;
    sound.tone(560, 0.1);
    if (t.id === 'intro' && t.n === 2) sound.bell(131);
    render();
    return;
  }
  const e = entryFor(t.id);
  if (e?.beat === 'tell' && e.n % 6 === 2) {
    if (!['vow0', 'vow1'].includes(choice)) {
      t.n = t.pages.length - 1;
      render();
      return;
    }
    const side = Number(choice.at(-1));
    complete(state, t.id, side);
    explore(false, true);
    sound.bell(784);
    toast('約定 · ' + section(e.n).paths[side][1]);
    return;
  }
  talk = undefined;
  if (t.id === 'ticket') {
    const route = choice === 'rush' ? 'rush' : 'stay';
    const commit = () => {
      take(route);
      complete(state, 'ticket');
      explore(false, true);
    };
    if (skip) commit();
    else dialogue(route, commit);
  } else if (t.id === 'mira') {
    const commit = () => {
      take(choice === 'boat' ? 'boat' : 'tap');
      take('mira', 10);
      explore(false, true);
    };
    if (skip) commit();
    else dialogue(choice === 'boat' ? 'boat' : 'tap', commit);
  } else t.done();
}
function begin(id: string) {
  stop();
  look = undefined;
  talk = undefined;
  menu = undefined;
  mode = 'battle';
  auto = false;
  busy = false;
  panel = 'main';
  boost = 0;
  battle = fight(state, id);
  render();
  if (actor(battle).kind !== 'hero') void action({ kind: 'enemy' });
}
async function action(c: Command) {
  if (!battle || busy || battle.result) return;
  let r = act(battle, c);
  if (r.error) {
    auto = false;
    render();
    toast(r.error);
    return;
  }
  busy = true;
  panel = 'main';
  boost = 0;
  do {
    render();
    sound.tone(370, 0.22, 0, 'triangle');
    await animate(r.hits, state.settings.still, (effect) => {
      if (effect === '星燈破曉' || effect === '破盾') sound.bell(effect === '破盾' ? 990 : 523);
      else if (['星光', '冰霜', '治療', '雷電'].includes(effect))
        sound.tone(effect === '治療' ? 880 : 659, 0.35);
      else sound.tone(effect === '火焰' ? 95 : 180, 0.35, 0, 'triangle');
    });
    const transition = battle.phase !== r.battle.phase;
    battle = r.battle;
    if (transition) {
      render();
      sound.bell(battle.phase === 2 ? 196 : 262);
      await new Promise((resolve) => setTimeout(resolve, state.settings.still ? 450 : 1150));
    }
    if (battle.result || actor(battle).kind === 'hero') break;
    r = act(battle, { kind: 'enemy' });
  } while (!r.error);
  busy = false;
  if (battle.result || (state.settings.safe && battle.team.some((h) => h.hp <= h.max * 0.3))) auto = false;
  if (battle.result === 'win') sound.bell(660);
  if (battle.result === 'loss' && state.journey && !has('ending')) state.journey.losses++;
  autoTime = performance.now() + 400;
  render();
}
function finish() {
  if (!battle || !['win', 'escape'].includes(battle.result)) return;
  const { id, result } = battle;
  battle.state.seconds = state.seconds;
  state = battle.state;
  livingLeader(state);
  selected = state.active[0];
  cooldown = 3;
  battle = undefined;
  if (result === 'escape') {
    avoided = id;
    explore(false, true);
    return;
  }
  const { xp, gold, piece } = spoils(id);
  take(id, xp, gold, piece);
  if (id === 'guardian' || bosses.includes(id)) restore(state);
  explore(false, true);
  if (id === 'guardian') dialogue('victory', () => explore());
}
function approach(p: Cell | Site) {
  if (mode !== 'explore') return;
  if (menu) {
    menu = undefined;
    shop = false;
    render();
  }
  stop();
  const target = 'id' in p ? p : undefined;
  const plan = route(state.location.map, state.location, p, state.flags, target ? interactionRange(target) : 0);
  if (!plan) {
    toast('沒有可通行的路，請檢查附近的機關或樓層。');
    return;
  }
  if (!plan.length && target && progress === 1) {
    interact(target);
    return;
  }
  path = plan;
  destination = target;
}
function interact(p: Site) {
  if (mode !== 'explore' || menu || !nearby(p) || progress < 1) return;
  stop();
  look = p;
  const id = p.id;
  const block = (text: string) => {
    look = undefined;
    toast(text);
  };
  if (p.detail) return say(p.detail.text);
  if (id.startsWith('depart')) {
    const n = Number(id.slice(6));
    if (!has('tell' + n)) return block('先完成這一段旅程。');
    return arrive(section(n).hub);
  }
  if (p.to && (id !== 'memory' || has('ending'))) {
    const gate = gates[p.to];
    if (maps[p.to].lot && state.location.map === 'locks' && !has('sluice')) return block('先打開分潮水槽。');
    if (gate && !has(gate) && !maps[state.location.map].lot) return block('尚未開通 · ' + goal(state)[1]);
    if (id === 'north' && !has('bell')) return block('先到北門敲響三枚鈴。');
    if (id === 'east' && (!has('lesson') || !has('lunch') || !has('riddle')))
      return block('先擊退軟泥、分食午餐，並在獵舍讀取手記。');
    if (id === 'ruin' && !lensIds.every(has)) return block('三盞林燈還沒有連通。');
    arrive(p.to, true);
    return;
  }
  if (locked(state, id)) return block('目前目標 · ' + goal(state)[1]);
  const event = entryFor(id);
  if (event) {
    const { n, beat } = event;
    if (beat === 'deduce' || puzzleFor(id)) {
      mode = 'puzzle';
      hint = 0;
      history = [];
      digit = -1;
      render();
      return;
    }
    const finishScene = () => {
      if (encounters[id]) return begin(id);
      complete(state, id);
      if (beat === 'tell' && n % 6 === 5) {
        arrive(section(n).hub);
        toast(section(n).name + ' · 旅程結束，全員恢復');
      } else explore(false, true);
    };
    return dialogue(id, finishScene, conversation(state, n, beat));
  }
  if (id.startsWith('stash')) {
    const item = Number(id.slice(5)) % 3;
    if (take(id, 0, 25)) state.bag[item] += 2;
    explore(false, true);
    toast('獲得' + ['月露藥', '星泉水', '復甦花'][item] + ' ×2 和 25 星幣');
    return;
  }
  if (id === 'sunrise') {
    const pages = tales.homecoming.pages.slice();
    pages.splice(
      1,
      0,
      [
        '旁白',
        has('stay')
          ? '月臺上，母親牽著長鬍子的兒子下車。那件毛衣已經拆了一半。'
          : '列車倒回灰港，接走了最後一位乘客。她的兒子正把那件小毛衣披在肩上。',
      ],
      [
        '米菈',
        has('boat')
          ? '兩位乘客，回程票用掉了。船還你們，明天還能出發。'
          : '兩短，一長。聽到了嗎？這一次，換我來開門。',
      ],
    );
    if (has('kennel')) pages.splice(3, 0, ['瑟菲', '來福！別跳！……好吧，這回不叫你等了。']);
    pages.splice(
      -1,
      0,
      ...voyages.flatMap<Page>((v, a) => {
        const path = chosen(state, a);
        return path ? [['旁白', path[3]]] : [];
      }),
    );
    dialogue('sunrise', () =>
      dialogue(
        'homecoming',
        () => {
          complete(state, 'sunrise');
          mode = 'ending';
          save();
          render();
        },
        pages,
      ),
    );
    return;
  }
  if (p.art === 'lamp') {
    state.checkpoint = { ...state.location };
    restore(state);
    sound.bell();
    explore(false, true);
    toast('星燈記錄　·　全隊恢復，可重置技能');
    return;
  }
  if (encounters[id]) {
    if (id === 'guardian' && !has('seal')) return block('先解除古橋封印。');
    if (required(id)) dialogue(id, () => begin(id));
    else begin(id);
    return;
  }
  if (p.art === 'merchant') {
    openMenu('shop');
    return;
  }
  if (has('sunrise') && epilogue[id]) {
    dialogue(epilogue[id], () => {
      if (id === 'host') restore(state);
      take(epilogue[id]);
      explore(false, true);
    });
    return;
  }
  if (id === 'host') {
    dialogue('host', () => {
      restore(state);
      explore(false, true);
    });
    return;
  }
  if (id === 'mira') {
    if (!has('elder')) return say('米菈正聽著河水。先問問守燈婆婆，廣場上發生了什麼。');
    if (has(id)) return say(has('boat') ? '船長說，船票要留到回程。' : '兩短，一長。窗框後傳來一樣的節奏。');
    dialogue(id, () => {});
    return;
  }
  if (id === 'herbs') {
    if (has('cure')) return say('窗內傳來老人哼歌的聲音。');
    if (['herb1', 'herb2', 'herb3'].every(has))
      return dialogue('cure', () => {
        take('cure', 25, 45, 10);
        explore(false, true);
      });
  }
  if (p.art === 'box' || p.art === 'herb') {
    if (id === 'bank' && !has('weir')) return block('水位太高，先調整水車。');
    const loot: Record<string, number> = { bank: 13, box1: 15, box2: 9, box3: 8, skyCache: 30 };
    take(id, 0, p.art === 'box' ? 25 : 0, loot[id]);
    if (id === 'box3') state.bag[2]++;
    explore(false, true);
    sound.bell(700);
    if (id === 'box2') toast('取得守夜人的帽子與 25 星幣，已放下獵舍東側的繩梯。');
    else if (id === 'box3') toast('取得苔紋指環、復甦花與 25 星幣。');
    else toast(p.art === 'herb' ? '採到月露草' : '獲得裝備與 25 星幣');
    return;
  }
  if (id === 'shortcut') {
    if (has(id)) return say('藤梯已繫牢。沿著踏板往南走，就能經橋底回到南岸。');
    take(id);
    explore(false, true);
    toast('藤梯已放下，沿踏板可到橋底和南岸。');
    return;
  }
  if (id === 'seal') {
    if (has('seal')) return say('星火在橋面上流淌。');
    if (!has('mural')) return block('先看看西側的壁畫。');
    const lift = has('lift');
    if (state.active[0] !== (lift ? 'lien' : 'loren'))
      return block(lift ? '請切換莉恩帶隊點燈。' : '請切換洛恩帶隊搬開巨石。');
    take(lift ? 'seal' : 'lift');
    explore(false, true);
    sound.bell();
    toast(lift ? '古橋封印解除。' : '石頭挪開了。換莉恩點燈。');
    return;
  }
  if (isDevice(id) || id === 'bell' || id === 'weir' || lensIds.includes(id)) {
    if (has(id)) return say('機關已啟動。');
    if (id === 'bell' && !['mira', 'roof', 'flame', 'stone'].every(has))
      return block('先向米菈道別，聽齊屋簷、懸燈、橋邊的鈴聲。');
    const show = () => {
      mode = 'puzzle';
      hint = 0;
      look = p;
      render();
    };
    if (id === 'weir') dialogue(id, show);
    else show();
    return;
  }
  if (id === 'memory') {
    if (!has('guardian')) return block('先平復守木。');
    const lines = tales.ending.pages.slice();
    lines.splice(2, 0, [
      '旁白',
      has('boat')
        ? '燈裡的紙船漂向倒懸的城門。船頭歪歪地寫著「兩位，回程」。'
        : '兩短，一長。水底有一千扇窗，一扇接著一扇，敲了回來。',
    ]);
    dialogue(
      'ending',
      () => {
        take('ending');
        milestone(state, 'ending');
        mode = 'ending';
        save();
        render();
      },
      lines,
    );
    return;
  }
  if (objectives.some(([step]) => id === step) || personal.some((q) => q.start === id || q.end === id)) {
    const q = personal.find((q) => q.start === id || q.end === id);
    if (q && !state.roster.some((t) => t.id === q.id)) return block('先找到' + heroes[q.id][0] + '。');
    if (q && id === q.end && !has(q.start)) return block('先尋找' + q.from + '。');
    if (has(id))
      return say(
        id === 'ticket'
          ? has('stay')
            ? '母親在第一排座位旁織毛衣。'
            : '車票蓋著直達高地的戳印。'
          : q
            ? '已取得' + gear[q.piece][0] + '。'
            : '這段記憶已收進星燈。',
      );
    dialogue(id, () => {
      if (!complete(state, id)) return explore();
      if (id === 'lastFire') state.checkpoint = { ...state.location };
      const join = companions.get(id);
      explore(false, true);
      if (join || q?.end === id) {
        sound.bell(659);
        toast(
          join
            ? heroes[join][0] + ' 加入' + (state.active.includes(join) ? '隊伍' : '候補 · 按 C 編隊')
            : '取得 ' + gear[q!.piece][0] + ' · 45 星幣',
        );
      }
    });
    return;
  }
  if (id === 'lunch' && !has('lesson')) return block('先清除營地入口的軟泥。');
  if (storyIds.includes(id)) {
    dialogue(id, () => {
      take(id, id === 'elder' ? 20 : 0);
      explore(false, true);
    });
    return;
  }
  say(has('weir') ? '黑貓盯著退水後的淺灘。石縫裡有條小魚甩了一下尾巴。' : '黑貓打了個哈欠，爪子指向河岸的水車。');
}
function openMenu(t: Tab) {
  if (!['explore', 'title'].includes(mode) || !Object.hasOwn(titles, t)) return;
  stop();
  menu = t;
  if (t === 'shop') shop = true;
  render();
  ui.querySelector('.paper')?.scrollTo(0, 0);
}
function close() {
  if (mode === 'battle' && busy) {
    auto = false;
    return;
  }
  if (menu) {
    menu = undefined;
    shop = false;
    look = undefined;
    render();
  } else if (mode === 'puzzle') {
    explore(false, true);
  } else if (mode === 'talk') next(true);
  else if (mode === 'explore' || mode === 'title') openMenu('settings');
  else if (mode === 'battle') {
    auto = false;
    panel = 'main';
    render();
  }
}
function dispatch(raw: string) {
  const [key, arg] = raw.split(':'),
    n = Number(arg),
    h = current();
  sound.start(state.settings);
  sound.tone(680, 0.082);
  if (key === 'close') {
    close();
    return;
  }
  if (key === 'menu') {
    openMenu(arg as Tab);
    return;
  }
  if (key === 'new') {
    const record = read('auto');
    if (record && record !== 'blocked' && !confirm('啟程會取代重製版的自動記錄。手動及舊版記錄會保留。'))
      return;
    elapsed = 0;
    state = { ...fresh(), settings: state.settings };
    world.config(state.settings.low);
    selected = 'lien';
    explore(true);
    dialogue('intro', () => {
      take('intro');
      explore(false, true);
    });
    return;
  }
  if (key === 'title') {
    if (!save() && !confirm('無法儲存。仍要回到標題嗎？')) return;
    mode = 'title';
    menu = undefined;
    shop = false;
    render();
    return;
  }
  if (key === 'load') {
    const loaded = read(arg);
    if (loaded && typeof loaded === 'object') {
      elapsed = 0;
      state = loaded;
      selected = state.active[0];
      world.config(state.settings.low);
      safeError = false;
      cooldown = 2;
      explore(true);
      if (!has('intro'))
        dialogue('intro', () => {
          take('intro');
          explore(false, true);
        });
    } else toast('無法讀取記錄');
    return;
  }
  if (key === 'save') {
    const record = read(arg);
    if (record && record !== 'blocked' && !confirm('取代此手動記錄？')) return;
    const ok = save(arg);
    render();
    toast(ok ? '記錄完成' : '無法儲存。請檢查瀏覽器的網站儲存設定。');
    return;
  }
  if (key === 'setting') {
    const k = arg as 'still' | 'low' | 'large' | 'safe';
    state.settings[k] = !state.settings[k];
    world.config(state.settings.low);
    if (mode === 'explore') save();
    render();
    return;
  }
  if (key === 'walk') {
    const p = site(arg);
    if (p) approach(p);
    return;
  }
  if (key === 'lead') {
    const id = arg as HeroId;
    if (!state.roster.find((t) => t.id === id)?.hp) return;
    const i = state.active.indexOf(id);
    if (i < 0) return;
    else [state.active[0], state.active[i]] = [id, state.active[0]];
    selected = id;
    stop();
    save();
    render();
    return;
  }
  if (menu) {
    if (key === 'swap' && menu === 'party') {
      const [id, index] = arg.split(',');
      if (!swapIn(state, id as HeroId, Number(index))) return toast('請選擇可上陣的候補。');
      selected = id as HeroId;
      sound.bell(494);
    }
    if (key === 'select' || key === 'wear' || key === 'train') {
      selected = arg as HeroId;
      if (key !== 'select') return openMenu(key === 'wear' ? 'gear' : 'skills');
    }
    if (key === 'slot') slot = n;
    if (key === 'equip') equip(state, h, slot, n);
    if (key === 'best') {
      for (let i = 0; i < 5; i++) {
        const available = [0, 1, ...state.inventory].filter(
          (j) => !equipped(state, j) && gear[j][1] === Math.min(i, 3) && (!gear[j][6] || gear[j][6] === h.id),
        );
        const best = available.sort((a, b) => gear[b][5] - gear[a][5] || gear[b][3] - gear[a][3])[0];
        if (best !== undefined && (h.equipment[i] === -1 || gear[best][5] > gear[h.equipment[i]][5]))
          equip(state, h, i, best);
      }
    }
    if (
      key === 'learn' &&
      points(state, h) > 0 &&
      !h.learned.includes(n) &&
      moves[h.id][n] &&
      (n < 4 || h.learned.includes(n - 2))
    )
      h.learned.push(n);
    if (key === 'mastery' && menu === 'skills') specialize(h, n, points(state, h));
    if (key === 'resetSkills') {
      if (!all.some((v) => v.art === 'lamp' && nearby(v))) return toast('請靠近星燈再重置技能。');
      delete h.mastery;
      h.learned = moves[h.id].length > 1 ? [0, 1] : [0];
    }
    if (key === 'buy' && shop && state.gold >= costs[n]) {
      state.gold -= costs[n];
      state.bag[n]++;
    }
    if (key === 'buyGear' && shop && gear[n][4] && state.gold >= gear[n][4] && !state.inventory.includes(n)) {
      state.gold -= gear[n][4];
      state.inventory.push(n);
    }
    if (key === 'drink' && !drink(state, h, n)) return toast('目前無法使用。');
    if (key === 'travel' && state.visited.includes(arg as MapId)) {
      arrive(arg as MapId);
      return;
    }
    if (mode === 'explore' && !['slot', 'select', 'wear', 'train'].includes(key)) save();
    render();
    if (key === 'select' && menu === 'party') ui.querySelector('.paper')?.scrollTo(0, 0);
    return;
  }
  if (mode === 'talk') {
    next(key === 'skip', key);
    return;
  }
  if (mode === 'ending' && key === 'descend' && has('ending')) return arrive('quay');
  if (mode === 'ending' && key === 'returnHome' && has('sunrise')) return arrive('square');
  if (mode === 'ending' && key === 'free') {
    explore(true, true);
    return;
  }
  if (mode === 'puzzle' && look) {
    const id = look.id;
    const trace = entryFor(id);
    if (trace?.beat === 'deduce') {
      if (key !== 'deduce') return;
      if (verdict(trace.n, n)) {
        dialogue(
          id,
          () => {
            complete(state, id, n);
            explore(false, true);
            sound.bell(784);
          },
          conversation(state, trace.n, trace.beat),
        );
      } else {
        hint |= 1 << n;
        sound.tone(139, 0.3);
        render();
      }
      return;
    }
    const rune = puzzleFor(id);
    if (rune) {
      const records = (state.runes ??= {}),
        v = records[id] ?? startRune(rune);
      if (key === 'digit' && rune.kind === 3 && Number.isInteger(n) && n >= -1 && n <= rune.size) {
        digit = n;
        render();
        return;
      }
      if (key === 'guidance') {
        hint = (hint + 1) % 3;
        digit = -1;
      }
      if (key === 'undo' && history.length) records[id] = history.pop()!;
      if (key === 'press' || key === 'clearRune') {
        const w = key === 'press' ? moveRune(rune, v, n, digit) : startRune(rune);
        if (w.join() !== v.join()) {
          history.push(v);
          if (history.length > 200) history.shift();
          records[id] = w;
          sound.tone(250 + ((n || 0) % 8) * 45, 0.13);
        }
        if (solvedRune(rune, w)) {
          complete(state, id);
          sound.bell(784);
          explore(false, true);
          toast(id.startsWith('middle') ? '封印解除 · 中路已架橋' : '封印解除 · 全隊經驗 +4');
          return;
        }
      }
      if (key !== 'guidance') save();
      render();
      return;
    }
    if (key === 'hint' && hint < 2) {
      hint++;
      if (state.journey && !has('ending')) state.journey.hints++;
    }
    if (isDevice(id)) {
      const d = devices[id],
        boards = (state.boards ??= {}),
        v = boards[id] ?? d.initial;
      if (key === 'listen' && id === 'organ') {
        d.goal.forEach((note, i) => sound.tone(organNotes[note], 0.48, i * 0.54));
        return;
      }
      if (key === 'board') {
        boards[id] = changeBoard(id, v, n);
        sound.tone(id === 'organ' && n < 4 ? organNotes[n] : 392, 0.35);
      }
      if (key === 'reset') delete boards[id];
      if (key === 'solve') {
        if (!solved(id, v)) return toast('還差一點。可以查看提示，再試一次。');
        complete(state, id);
        sound.bell();
        explore(false, true);
        toast(d.success);
        return;
      }
      render();
      return;
    }
    if (key === 'dial') {
      const count = id === 'bell' ? 3 : id === 'weir' ? 2 : 4;
      state.dials[n] = (state.dials[n] + 1) % count;
      sound.bell([330, 440, 554, 660][state.dials[n]]);
    }
    if (key === 'reset') {
      const i = id === 'bell' ? 0 : id === 'weir' ? 3 : 6 + lensIds.indexOf(id);
      state.dials.fill(0, i, i + (i < 6 ? 3 : 1));
    }
    if (key === 'solve') {
      if (!answer(state, id)) {
        toast('沒有回應。再看看線索。');
        return;
      }
      const complete = () => {
        take(id, id === 'bell' ? 30 : 10);
        sound.bell();
        explore(false, true);
        const lens = lensIds.indexOf(id);
        if (lens >= 0) toast(lensIds.every(has) ? '三盞林燈相連，古橋遺跡的石門已開。' :
          ['光照上了橋心。', '光越過溪水，落在北岸。', '光照亮了西邊石門的鏡座。'][lens]);
        else toast('機關啟動 · ' + (id === 'bell' ? '北門開啟' : id === 'weir' ? '河水退去' : '林燈亮起'));
      };
      if (id === 'bell') dialogue('bell', complete);
      else complete();
      return;
    }
    render();
    return;
  }
  if (mode === 'explore' && key === 'interact' && site(near)) interact(site(near)!);
  if (mode !== 'battle' || !battle) return;
  if (key === 'auto' && !battle.result) {
    auto = !auto;
    autoTime = performance.now() + 420;
    panel = 'main';
    boost = 0;
    if (!busy) render();
    else {
      const toggle = ui.querySelector('.duel .auto');
      if (toggle) toggle.textContent = auto ? '停止自動' : '自動攻擊';
    }
    return;
  }
  if (busy) return;
  if (key === 'finish') {
    finish();
    return;
  }
  if (key === 'retry') {
    begin(battle.id);
    return;
  }
  if (key === 'revive') {
    state.location = { ...state.checkpoint };
    restore(state);
    cooldown = 2;
    explore(true, true);
    return;
  }
  if (battle.result || auto) return;
  if (key === 'plus') boost = Math.min(3, actor(battle).energy, boost + 1);
  if (key === 'minus') boost = Math.max(0, boost - 1);
  if (key === 'actions') panel = arg as BattlePage;
  if (key === 'aim') {
    void action({ ...command, target: arg });
    return;
  }
  if (['act', 'skill', 'item', 'echo'].includes(key)) {
    const kind = (key === 'act' ? arg : key) as Command['kind'];
    command = { kind, index: n, boost: ['attack', 'skill'].includes(kind) ? boost : 0 };
    const move = kind === 'skill' ? moves[actor(battle).id as HeroId][n] : undefined;
    if (
      (kind === 'duo' && battle.team.length > 2) ||
      kind === 'attack' ||
      kind === 'item' ||
      (kind === 'skill' && !['cover', 'all'].includes(move?.effect ?? ''))
    )
      panel = 'targets';
    else {
      void action(command);
      return;
    }
  }
  render();
}
ui.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLButtonElement>('button[data-action]');
  if (el && !el.disabled && (!menu || el.closest('.book'))) dispatch(el.dataset.action!);
});
ui.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement;
  if (el.dataset.volume) {
    state.settings[el.dataset.volume as 'music' | 'fx' | 'ambient'] = Number(el.value);
    el.nextElementSibling!.textContent = el.value + '%';
    track();
    if (mode === 'explore') save();
  }
});
const directions: Record<string, [number, number]> = {
  w: [0, -1],
  a: [-1, 0],
  s: [0, 1],
  d: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
};
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k in directions && mode === 'explore' && !menu) {
    e.preventDefault();
    destination = undefined;
    path = [];
    keys.add(k);
    return;
  }
  if (e.repeat) return;
  if (k === 'escape') {
    e.preventDefault();
    close();
    return;
  }
  if (mode === 'explore' && !menu) {
    const tab = ({ j: 'journal', c: 'party', i: 'bag', m: 'map' } as Record<string, Tab>)[k];
    if (tab) {
      openMenu(tab);
      return;
    }
    if (k === 'tab') {
      e.preventDefault();
      const i = state.active.findIndex((id, n) => n > 0 && state.roster.find((h) => h.id === id)?.hp);
      if (i > 0) {
        state.active.push(...state.active.splice(0, i));
        selected = state.active[0];
        stop();
        save();
        render();
      }
      return;
    }
    if (['e', 'enter', ' '].includes(k)) {
      e.preventDefault();
      dispatch('interact');
    }
    return;
  }
  if (k === 'a' && mode === 'battle') {
    dispatch('auto');
    return;
  }
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLAnchorElement) return;
  const scope = menu
    ? '.book'
    : mode === 'title'
      ? '.title-actions'
      : mode === 'battle'
        ? '.commandbox'
        : mode === 'talk'
          ? '.words'
          : ':is(.device,.finale)';
  const buttons = Array.from(ui.querySelectorAll<HTMLButtonElement>(scope + ' button:enabled'));
  if (!buttons.length) return;
  const focused = buttons.findIndex((el) => el === document.activeElement);
  if (mode === 'puzzle' && look && /^[0-6]$/.test(k)) {
    const rune = puzzleFor(look.id),
      cell = buttons[focused]?.dataset.action;
    if (rune?.kind === 3 && Number(k) <= rune.size) {
      e.preventDefault();
      if (cell?.startsWith('press:')) {
        digit = Number(k);
        dispatch(cell);
      } else dispatch('digit:' + k);
      return;
    }
  }
  const firstAction = buttons.findIndex(
    (el) => el.dataset.action !== 'actions:main' && !['plus', 'minus'].includes(el.dataset.action!),
  );
  const initial =
    mode === 'title' && !menu && buttons[1]?.dataset.action === 'menu:saves'
      ? 1
      : mode === 'talk' || mode === 'puzzle'
        ? ui.querySelector('.promise')
          ? 0
          : 1
        : mode === 'battle'
          ? Math.max(0, firstAction)
          : 0;
  if (k in directions) {
    e.preventDefault();
    const p = mode === 'puzzle' && look ? puzzleFor(look.id) : undefined;
    const [dx, dz] = directions[k];
    if (p) {
      if (p.kind === 5) {
        dispatch('press:' + (dx === 1 ? 1 : dx === -1 ? 3 : dz === 1 ? 2 : 0));
        return;
      }
      const cell = buttons[focused < 0 ? initial : focused]?.dataset.action;
      if (cell?.startsWith('press:')) {
        const i = Number(cell.split(':')[1]);
        for (let step = 1; step < p.size; step++) {
          const x = (i % p.size) + dx * step,
            z = Math.floor(i / p.size) + dz * step;
          if (x < 0 || z < 0 || x >= p.size || z >= p.size) break;
          const hit = buttons.find((el) => el.dataset.action === 'press:' + (z * p.size + x));
          if (hit) {
            hit.focus();
            return;
          }
        }
      }
    }
    const delta = directions[k][0] + directions[k][1];
    buttons[((focused < 0 ? initial : focused) + delta + buttons.length) % buttons.length].focus();
  }
  if (['e', 'enter', ' '].includes(k)) {
    e.preventDefault();
    buttons[focused < 0 ? Math.min(buttons.length - 1, initial) : focused].click();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', stop);
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (document.hidden) {
    stop();
    if (mode === 'explore' || mode === 'puzzle') save();
    if (mode === 'battle' && auto) {
      auto = false;
      if (!busy) render();
    }
  }
});
window.addEventListener('pagehide', () => {
  if (mode === 'explore' || mode === 'puzzle') save();
});
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'explore' || menu || !e.isPrimary || e.button) return;
  stop();
  canvas.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    dx: 0,
    dz: 0,
    hit: world.pick(e.clientX, e.clientY, all),
  };
});
canvas.addEventListener('pointermove', (e) => {
  if (drag?.id === e.pointerId) {
    drag.dx = e.clientX - drag.x;
    drag.dz = e.clientY - drag.y;
    if (Math.hypot(drag.dx, drag.dz) > 10) drag.hit = undefined;
  }
});
canvas.addEventListener('pointercancel', stop);
canvas.addEventListener('pointerup', (e) => {
  if (drag?.id !== e.pointerId) return;
  const hit = drag.hit;
  drag = undefined;
  if (hit) approach(hit);
});
function moveWildlife(dt: number) {
  // Hold a selected encounter still while auto-walk closes the distance.
  if (!destination || !encounters[destination.id]) forestTime += dt;
  for (const p of all) {
    if (!encounters[p.id] || layout.placements[p.id]) continue;
    const home = maps[state.location.map].sites.find(t => t.id === p.id)!;
    const point = forestPatrol(p.id, home, state.settings.still ? 0 : forestTime);
    if (!point) continue;
    Object.assign(p, point);
    const actor = world.actors.get(p.id);
    if (actor) {
      actor.position.x = p.x;
      actor.position.z = p.z;
    }
    const dot = ui.querySelector('[data-patrol="' + p.id + '"]');
    dot?.setAttribute('cx', String(p.x));
    dot?.setAttribute('cy', String(p.z));
  }
}
function step(dt: number) {
  if (state.location.map === 'trail' || state.location.map === 'glen') moveWildlife(dt);
  const p = state.location;
  cooldown = Math.max(0, cooldown - dt);
  progress = Math.min(1, progress + dt * 5);
  if (progress < 1) return;
  // A moving patrol can pass the same stationary player again after an escape.
  if (avoided && p.map !== 'glen' && !all.some((v) => v.id === avoided && distance(p, v) < 1.1)) avoided = '';
  const enemy = all.find(
    (v) =>
      encounters[v.id] && v.id !== avoided && (v.id !== 'guardian' || has('seal')) && distance(p, v) < 1.1,
  );
  if (enemy && !cooldown) {
    interact(enemy);
    return;
  }
  if (!path.length && destination) {
    interact(destination);
    destination = undefined;
    return;
  }
  let n = path.shift();
  const key = Array.from(keys).at(-1);
  const dir = key
    ? directions[key]
    : drag && Math.hypot(drag.dx, drag.dz) > 10
      ? Math.abs(drag.dx) > Math.abs(drag.dz)
        ? [Math.sign(drag.dx), 0]
        : [0, Math.sign(drag.dz)]
      : undefined;
  if (dir) n = neighbor(p.map, p, dir[0], dir[1], state.flags);
  if (!n) return;
  if (avoided && p.map === 'glen' && !all.some(v => v.id === avoided && distance(n, v) < 1.1)) avoided = '';
  from = p;
  state.location = pos(p.map, n);
  progress = 0;
  sound.tone(maps[p.map].inside ? 135 : 86, 0.1, 0, 'triangle');
  const dot = ui.querySelector('#dot');
  dot?.setAttribute('cx', String(n.x));
  dot?.setAttribute('cy', String(n.z));
}
function markers() {
  const p = state.location;
  const closest = all.filter(nearby).sort((a, b) => distance(p, a) - distance(p, b))[0];
  if ((closest?.id ?? '') !== near) {
    near = closest?.id ?? '';
    ui.querySelector('.prompt')!.innerHTML = closest
      ? btn('<kbd>E</kbd> ' + closest.name + '　' + icon('arrow'), 'interact')
      : '';
  }
  const bounds = ui.getBoundingClientRect();
  const rects = Array.from(ui.querySelectorAll('.top-place,.shortcuts,.radar,.party-row,.prompt')).map((e) =>
    e.getBoundingClientRect(),
  );
  for (const p of [world.hero, world.friend, ...world.followers, ...world.actors.values()]) {
    if (!p.visible) continue;
    const q = p.position.clone().project(world.camera);
    const n = Math.min(68, (p.scale.y * bounds.height) / (world.camera.top * 3.6));
    rects.push(
      new DOMRect(
        (q.x + 1) * canvas.clientWidth * 0.5 - n * 0.55,
        (1 - q.y) * canvas.clientHeight * 0.5 - n * 0.65,
        n * 1.1,
        n * 1.3,
      ),
    );
  }
  const labels = Array.from(ui.querySelectorAll<HTMLElement>('[data-site]'));
  const weight = (id: string) => (id === near ? 2 : id === mark ? 1 : 0);
  labels.sort((a, b) => weight(b.dataset.site!) - weight(a.dataset.site!));
  for (const el of labels) {
    const t = site(el.dataset.site!)!;
    const range = p.map === 'trail' || p.map === 'glen' ? (encounters[t.id] ? 4.5 : 3.1) : 6.6;
    if (!weight(t.id) && Math.hypot(t.x - p.x, t.z - p.z) > range) {
      el.hidden = true;
      continue;
    }
    const q = world.project(t, world.siteHeight(t.id));
    if (t.id !== mark && (q.x < bounds.left || q.x > bounds.right || q.y < 0 || q.y > bounds.bottom)) {
      el.hidden = true;
      continue;
    }
    const x = Math.max(bounds.left + 68, Math.min(q.x, bounds.right - 68));
    let hidden = true;
    for (const offset of [8, 42, 76]) {
      const y = q.y - offset;
      if (
        y < bounds.top + 34 ||
        rects.some((r) => x + 67 > r.left && x - 67 < r.right && y > r.top && y - 34 < r.bottom)
      )
        continue;
      el.style.left = x - bounds.left + 'px';
      el.style.top = y - bounds.top + 'px';
      hidden = false;
      rects.push(new DOMRect(x - 67, y - 34, 134, 34));
      break;
    }
    if (hidden && t.id === mark) {
      const edges = [...Array(7)].map((_, i) => i * 0.115 + 0.15);
      const candidates = edges.flatMap((u) => [
        [68, bounds.height * u],
        [bounds.width - 68, bounds.height * u],
        [bounds.width * u, 48],
        [bounds.width * u, bounds.height - 22],
      ]);
      const spot = candidates
        .filter(
          ([x, y]) =>
            x >= 68 &&
            x <= bounds.width - 68 &&
            !rects.some((r) => x + 68 > r.left && x - 68 < r.right && y > r.top && y - 36 < r.bottom),
        )
        .sort(([x, y], [a, b]) => Math.hypot(x - q.x, y - q.y) - Math.hypot(a - q.x, b - q.y))[0];
      if (spot) {
        const [x, y] = spot;
        hidden = false;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.setProperty('--turn', Math.atan2(q.y - y, q.x - x) + 'rad');
        el.classList.add('distant');
        rects.push(new DOMRect(x - 68, y - 36, 136, 36));
      }
    } else el.classList.remove('distant');
    if (el.hidden !== hidden) el.hidden = hidden;
  }
}
function frame(now: number) {
  const delta = Math.max(0, (now - last) / 1000);
  const dt = Math.min(0.08, delta);
  last = now;
  if (!document.hidden && mode !== 'title') {
    if (!menu && mode !== 'ending') {
      elapsed += delta;
      state.seconds += Math.floor(elapsed);
      elapsed %= 1;
    }
    if (mode === 'battle' && battle && auto && !busy && now >= autoTime) {
      if (state.settings.safe && battle.team.some((t) => t.hp <= t.max * 0.3)) {
        auto = false;
        render();
        toast('生命偏低，已停止自動攻擊。');
      } else void action(autoAttack(battle));
    }
    if (mode === 'explore' && !menu) step(dt);
    if (
      mode !== 'battle' &&
      mode !== 'ending' &&
      !['ending', 'homecoming', 'sunrise'].includes(talk?.id ?? '') &&
      !menu
    ) {
      world.render(state, from, progress, dt, look, talk?.pages[talk.n][0]);
      if (mode === 'explore') markers();
    }
  }
  requestAnimationFrame(frame);
}
async function start() {
  await loadCharacterAtlases();
  world = new Scene(canvas);
  world.config(false);
  render();
  requestAnimationFrame(frame);
}
void start().catch((error) => {
  console.error(error);
  ui.innerHTML = '<div class="fatal">無法啟動 3D 場景，請確認瀏覽器硬體加速已開啟並重新載入。</div>';
});
