import { workshops, houseLine, beginWork, operate, finishWork, type Trial } from './housework';
import { workPanel } from './housework-panel';
import { vigilFoes, vigilHands, vigilVisit } from './vigil';
import { recipeHands, recipeFoes, recipeVisit } from './recipe';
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
import { pawlsReleased } from './spire';
import { lowTide } from './quay';
import { Scene, texture } from './scene';
import { Sound } from './sound';
import {
  distance,
  streetIndex,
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
  items,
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
import { script, goal, answer, dockReports, storyIds, gone, waypoint, lensIds, type Page } from './story';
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
import { occlusionDefaults } from './hd2d/occlusion-data';
import { GameView } from './hd2d/game-view';
import { preset, readVisuals, saveVisuals } from './hd2d/settings';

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
let display: GameView;
const visual = readVisuals(state.settings);
let gui: import('lil-gui').default | undefined;
function syncVisuals() {
  state.settings.low = visual.quality === 'low';
  state.settings.still = visual.reduced;
  game.classList.toggle('reduced-motion', visual.reduced);
  gui?.controllersRecursive().forEach(c => c.updateDisplay());
}
function storeVisuals() {
  syncVisuals();
  if (!saveVisuals(visual)) toast('無法儲存畫面偏好，本次遊玩仍會套用。');
}
async function toggleLensPanel() {
  if (gui) return gui.show(gui._hidden);
  const { lensPanel, occlusionPanel } = await import('./hd2d/debug');
  gui = lensPanel(visual, preset, storeVisuals, toast, true);
  gui.add(visual, 'post').name('後製');
  gui.add(visual, 'mode', { 移軸: 'tilt', 深度: 'depth', 關閉: 'off' }).name('景深');
  gui.add(visual, 'maxRotation', 0, 90, 1).name('戰鬥旋轉上限');
  occlusionPanel(gui, visual.occlusion, display.occlusion.debug);
}
function battleSound(effect: string) {
  if (effect === '出手') sound.tone(370, .22, 0, 'triangle');
  else if (effect === '星燈破曉' || effect === '破盾') sound.bell(effect === '破盾' ? 990 : 523);
  else if (['星光', '冰霜', '治療', '雷電'].includes(effect))
    sound.tone(effect === '治療' ? 880 : 659, .35);
  else sound.tone(effect === '火焰' ? 95 : 180, .35, 0, 'triangle');
}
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
const hasPatrols = (map: MapId) => streetIndex(map) >= 0 || maps[map].region === 'forest' || map === 'quay' || map === 'locks' || map === 'station' || map === 'train' || map === 'ridge' || map === 'pipes' || map === 'stacks' || map === 'vault' || map === 'dial' || map === 'spire';
let forestTime = 0;
let avoided = '';
let talk: { id: string; pages: Page[]; n: number; done: () => void } | undefined;
let history: number[][] = [];
let digit = -1;
let workTrial: Trial | undefined;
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
  const ending = mode === 'ending' || ['ending', 'homecoming'].includes(talk?.id ?? '');
  if (mode !== 'explore' || menu) notice.classList.remove('visible');
  game.className =
    'mode-' +
    mode +
    ' v3' +
    (state.settings.still ? ' reduced-motion' : '') +
    (state.settings.large ? ' larger' : '') +
    (ending ? ' under-stars' : '') +
    (ending && (has('sunrise') || talk?.id === 'homecoming') ? ' dawn' : '');
  if (mode !== 'battle' && canvas.parentElement !== game) {
    display.arena.leave();
    game.prepend(canvas);
  }
  canvas.style.visibility = mode === 'title' || ending ? 'hidden' : 'visible';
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
    view = workTrial ? workPanel(workshops[maps[state.location.map].lot!],workTrial,maps[state.location.map].name) : inquiry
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
      <div class="paper">${menuContent(state, layout, menu, current(), title, slot, visual, display.budget.current, all)}</div></main></div></section>`;
  }
  const scroll = ui.querySelector('.paper,.device')?.scrollTop ?? 0;
  const focus = ui.querySelector<HTMLButtonElement>('.book button:focus,.device button:focus')?.dataset
    .action;
  ui.innerHTML = view;
  if (mode === 'battle' && battle) display.arena.mount(ui.querySelector<HTMLElement>('.duel')!);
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
  workTrial = undefined;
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
  if (hasPatrols(state.location.map)) moveWildlife(0);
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
    if (t.id === 'sunrise' && t.n === 4) {
      // Show the city's answer now, but only commit the ending after homecoming.
      world.build({ ...state, flags: [...state.flags, 'sunrise'] }, all, false, layout.facades);
      sound.bell();
    }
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
  let skill = c.kind === 'skill' || c.kind === 'duo' || c.kind === 'echo';
  do {
    render();
    display.arena.start(r.hits, skill);
    await animate(r.hits, state.settings.still, (effect, impact) =>
      impact ? display.arena.impact(effect) : battleSound(effect));
    skill = false;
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
    if (state.location.map === 'train') {
      if (p.x >= -3 && !has('porter')) return toast('查票鉗鎖住了通往餐車的門。');
      if (p.x >= 15 && !has('cargoBrake')) return toast('安全閂在郵車東端。');
      if (p.x <= -14 && !has('ticket')) return toast('想進車頭，得先向餐車的桑榆領票。');
      if (p.x <= -20 && !has('railkeeper')) return toast('巡軌人封住了駕駛室。');
    }
    if (state.location.map === 'spire') {
      if (p.z<=-5 && !has('eclipse')) return toast('守鐘人的鎖鏈吊住了通往塔頂的階梯。');
      if (Math.abs(p.x)===5 && p.z===0) return toast('兩翼各有一枚止爪，鬆開後可放下檢修橋。');
      if (Math.abs(p.x)<=4 && p.z<=2 && !has('lastFire')) return toast('鐘面還在轉。先去西南營火旁，等大家到齊。');
    }
    if (state.location.map === 'dial') {
      if (p.x <= -3 && Math.abs(p.z)<=2 && !has('tell29') && !has('remnant')) return toast('西橋等著接班人的簽名。從西塔旁的歪燈回到昨天的廣場。');
      if (p.z <= -7 && Math.abs(p.x)<=2 && !has('orrery')) return toast('通往鐘塔的光橋還沒接通。先校準連星盤。');
    }
    if (state.location.map === 'vault') {
      if (p.x >= 4 && p.z <= -4 && !has('blind')) return toast('捲簾擋住了光。旁邊的手輪還能轉。');
      if (!has('proof')) return toast('封條上留著掌印。先去西側的透光臺查驗白紙。');
      if (!has('pagekeeper')) return toast('典守還看守著北牆的借閱記錄。');
      if (!has('ledger')) return toast('鐘門的卡槽空著。看看右邊的借書卡。');
    }
    if (state.location.map === 'stacks' && p.z === -8 && !has('catalog')) return toast('北牆的書架緊緊合著。先修復錯頁索引。');
    if (state.location.map === 'pipes' && p.z <= 0 && !has('organ')) return toast('風門緊閉。西臺的四音風琴還在等巡燈員的訊號。');
    if (state.location.map === 'pipes' && p.z <= -7 && !has('gale')) return toast('鳴鷲的翅風封住了北端的隘口。');
    if (state.location.map === 'locks' && p.z <= 0 && !has('sluice')) return toast('巡檢橋還在水下。先到西側平分八升水。');
    if (state.location.map === 'locks' && p.z <= -7 && !has('warden')) return toast('沉星守衛擋住了驗票區。');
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
  const map = state.location.map, workshop = workshops[maps[map].lot ?? ''];
  if (workshop && !p.to) {
    const line = houseLine(workshop,p,state);
    if (line) {
      if (id === 'inspect-' + map && take(id)) {
        world.build(state, all, false, layout.facades);
        save();
      }
      return p.detail ? say(line) : dialogue('note', () => explore(), [[p.name, line]]);
    }
    if (id === 'work-' + map) {
      if (!has('inspect-' + map)) return say('工具旁夾了一張小紙條。「動手以前，先看看' + site('inspect-' + map)!.name + '。」');
      workTrial = beginWork(workshop);
      mode = 'puzzle';
      render();
      return;
    }
  }
  const visit = vigilVisit(p,state.flags) ?? recipeVisit(p,state.flags);
  if (visit) {
    if (visit.flag && take(visit.flag) && visit.item !== undefined) state.bag[visit.item]++;
    const leave = () => explore(false,!!visit.flag);
    return p.detail ? say(visit.line,leave) : dialogue('note',leave,[[p.name,visit.line]]);
  }
  if (id === 'inspect-room-reach20-10--5' && p.detail) {
    if (has('proofHome')) return say('桌角多了一張畫。媽媽拿著紅筆，豆豆坐在她膝上，兩個人的笑臉都歪向同一邊。');
    if (has('proofCool')) return say('紅筆壓著一張便條。「豆豆在南邊茶桌旁等我。謝謝你，終於有一張能讓她自己拿了。」');
    if (has('proofBag')) return say('厚布裡的紙還在燙。順著東階往南，晾架上有一枚紅夾子。');
    take('proofBag');
    return say(p.detail.text + '　你用厚布墊著紙拿起來。背面有行小字。「給豆豆的，先掛到南階下那枚紅夾子上吹涼。」', () => explore(false,true));
  }
  if (id === 'proofClip' && p.detail) {
    if (has('proofHome')) return say('紅夾子下掛著兩隻洗乾淨的隔熱手套。一大一小，小的那隻有一根手指補了三回。');
    if (has('proofCool')) return say('摸摸紙角，和手心一樣溫。往西南走幾步，豆豆在茶桌旁等著。');
    if (!has('proofBag')) return say(p.detail.text + '　沿著東階上去，校樣印刷間的窗邊也露出了一截紅筆。');
    take('proofCool');
    return say('紙夾一合，熱氣就從笑臉的嘴裡呼了出來。等到最後一縷散盡，你取下校樣。背面那個名字，剛好能讓茶桌旁的孩子自己念出來。', () => explore(false,true));
  }
  if (id === 'proofChild' && has('proofCool') && !has('proofHome')) {
    take('proofHome');
    state.bag[1]++;
    return dialogue('note', () => explore(false,true), [[p.name,'豆、豆。是我耶！媽媽每天只把印錯的帶回家，今天終於有一張是特地印給我的。'],
      ['旁白','豆豆把紙對摺，讓笑臉露在口袋外面。她踮起腳，把茶桌上那瓶星泉水遞給你。']]);
  }
  if (id === 'pressBaker' || id === 'flourRunner' || id === 'proofChild') {
    const line = id === 'pressBaker'
      ? has('vow3-0') ? '七個人輪流寫的「放涼」，最後一筆是小指頭抹的。這回我一筆都沒擦。'
        : has('vow3-1') ? '我把鉛筆綁在書脊上。客人從前問一斤粉配多少水，今天問我，能不能多留兩頁。'
        : has('middle20') ? '送紙橋放平了。從西爐推過去，紙上的麵包剛好涼到能校字。'
        : '西階前的冷卻槽卡了冰，紙一出滾筒就鼓起來。先給我把那槽冰推開，當心爐灰裡啄食的烏鴉。'
      : id === 'flourRunner'
        ? has('sortHome') ? '今天的飯盒上有個「家」，還沾了一粒米。麥嬸說牠吃過飯，自己跑回字盤去了。'
          : has('raid20') ? '總算能掃爐灰了。上回師傅借我一把掃帚，掃出三行烤焦的食譜。'
          : '一袋送去揉麵，一袋留著上紙。要是扛錯了，明早的麵包掰開來會有頁碼。'
        : has('proofHome') ? '今天換我在背面畫媽媽。等她下工，我把這一面先給她看。'
          : has('proofBag') ? '還在冒煙呢。媽媽說，那邊架子上的紅夾子會幫忙吹。'
          : '媽媽在東階上那間屋子改錯字。她說要把我的笑臉印在第一張上，妳看，這邊的嘴角比較高。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'inspect-room-reach19--10-4' && p.detail) {
    if (has('sortHome')) return say('「家」字在自己的格子裡睡著了。那枚扶正的「門」靠在旁邊，像替它留了一條縫。');
    if (has('sortFound')) {
      take('sortHome');
      state.bag[2]++;
      return say('你把「門」扶正。「家」蹬掉腳上的飯粒，自己爬回了格子。抽屜裡有一朵壓平的復甦花，紙條寫著「謝謝替我送牠回來的人」。', () => explore(false,true));
    }
    take('sortLoan');
    return say(p.detail.text + '　「門」的底面黏著半張飯票。順著小腳印，去東邊飯攤的蒸籠找找。', () => explore(false,true));
  }
  if (id === 'warmSort' && p.detail) {
    if (has('sortFound')) return say('每個盒蓋都多了個歪歪的「家」。' + (has('sortHome') ? '麥嬸把最上面那盒留給了送字的學徒。' : '小鉛字在掌心直打呵欠，帶牠回西邊排字鋪的字盤吧。'));
    if (!has('sortLoan')) return say(p.detail.text + '　麥嬸壓低聲音。「借了哪一個字，西邊排字鋪會留記號。」');
    take('sortFound');
    return say('你拿半張飯票輕輕一搔，「家」就從蒸籠下鑽了出來。牠在盒蓋上跳了一圈，替每一份「帶回」補上最後一個字。送牠回排字鋪吧。', () => explore(false,true));
  }
  if (id === 'sortMaster' || id === 'sortRunner' || id === 'riceSeller') {
    const line = id === 'sortMaster'
      ? has('stand19') ? '我把版繩重新打了結。明早開工之前，先給這雙磨破的手套也補兩針。'
        : has('deduce19') ? '鉛框要綁緊。北邊版架傳來啪的一聲，就知道那畜生又在磨牙了。'
        : '鋪前的鉛框，櫃邊的殘模，再對照飯攤的舊菜單。湊齊了，拿到渠邊的揀字臺給我瞧瞧。'
      : id === 'sortRunner'
        ? has('sortHome') ? '家字回來了！師傅說，以後把飯送來就好，別讓整排鉛字自己去吃。'
          : has('middle19') ? '水壓把東橋托起來了。現在我能推著整版字上北臺，再也不怕掉一個「不」了。'
          : '重的版車得走東橋，走路倒是西邊石階快。師傅叫我回鋪裡查查，今天誰借了字沒還。'
        : has('sortFound') ? '上回印成「帶回」，好多人走到巷口又把飯盒帶回來。這次總算能吃口熱飯了。'
          : has('printReturned') ? '陶伯來教我做餅了。問他多少鹽，他就把女兒的手印攤給我看。你瞧，那邊飯盒也少了個字。'
          : '東頭晾紙用的是麵糊，天一黑就招燐蛾。聞見一股甜味可別往那邊跑，吃的在我這兒。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'courtClerk' || id === 'pageTurner') {
    const line = id === 'courtClerk'
      ? has('tell18') ? '盆裡的字我替妳看著。往北上活字巷，假如有鉛字跟出來，別踩到牠的小腳。'
        : has('stand18') ? '司夜人終於肯歇一歇了。把冰槽裡的字收齊，替我看看北邊盆裡接住了什麼。'
        : has('raid18') ? '泥甲走了，去北邊把散字送回盆裡吧。過月門前小聲點，司夜人最愛偷人家話尾那幾個字。'
        : has('middle18') ? '橋東攔墨，北坡接字。泥甲一吸水，雨就往上飛。等牠換氣再去水尺旁取藥。'
        : '傘留在南邊，書給我。借書證擱在池邊瀝水，登完西邊的簿子，走浮蓮橋送書最省力。'
      : has('printReturned') ? '陶伯叫我也印一個。我的手掌大概得占掉半頁，哪還寫得下食譜呀。'
        : has('printSaved') ? '我用兩張薄紙墊著手印，晾乾也不會蹭掉。快拿給陶伯看吧。'
        : '濕紙要從背面吸水，萬一把人家的批註也吸走就糟了。架子前面還夾著兩張等人認領的食譜。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'waitingCook') {
    if (has('printReturned')) return say('陶伯伸手比了比。「她現在一小撮，就夠我炒兩盤菜了。」他用油紙把那一頁仔仔細細包了起來。');
    if (!has('printSaved')) {
      take('printAsked');
      return say('「我女兒五歲時問，一小撮有多少？我讓她把沾了麵粉的手按在書上。」陶伯望著西邊的晾架。「能幫我找回那頁嗎？那個印子可別擦掉。」', () => explore(false,true));
    }
    take('printReturned');
    state.bag[1]++;
    return say('「五根指頭一根也沒少。明天她回來，我再讓她按一次。」陶伯把食譜攤在長凳上，分你一瓶星泉水。', () => explore(false,true));
  }
  if ((id === 'plumLeaf' || id === 'jadeLeaf') && p.detail) {
    if (id === 'jadeLeaf' && has('printSaved')) return say(has('printReturned')
      ? '青瓷夾空了。晾線下，幾顆麵粉粒還黏著一小片糖霜。' : '手印已經護好了，拿給南邊等書的陶伯吧。');
    if (!has('printAsked')) return say(p.detail.text + '　頁角留著一行字，「認領請到南邊長凳」。');
    if (id === 'plumLeaf') return say(p.detail.text + '　架底傳來一聲「喵」。');
    take('printSaved');
    return say(p.detail.text + '　你在背面墊了吸水紙，阿箋鬆開青瓷夾。拿回南邊長凳給陶伯吧。', () => explore(false,true));
  }
  if (id === 'inspect-room-reach17--10--5' && p.detail) {
    take('flagPattern');
    return say(p.detail.text + (has('arrowHome') ? '　旗桿旁晾著剛脫下來的兩雙雪靴。' : '　西坡岔路那面紅旗也是這樣縫的。'), () => explore(false,true));
  }
  if (id === 'turnFlag' && p.detail) {
    if (has('arrowHome')) return say('箭頭朝著哨屋，沿路一盞盞暖燈都亮了。' + (has('fireShift') ? '雪裡多了兩行交錯的腳印。' : '去問桑婆婆，最後一班巡旗人都回來了嗎？'));
    if (!has('flagPattern')) return say(p.detail.text + '　坡上哨屋裡還收著一面舊旗。');
    take('arrowHome');
    world.build(state, all, false, layout.facades);
    return say('你照著哨屋裡的舊旗把紅布翻過來。雪霧裡有兩點微光拐了彎，順著箭頭，一前一後往暖爐去了。', () => explore(false,true));
  }
  if (id === 'passWatch' && has('arrowHome') && !has('fireShift')) {
    take('fireShift');
    state.bag[2]++;
    return dialogue('note', () => explore(false,true), [[p.name, '那兩個傻孩子差點摸到斷崖去。幸好，還認得我縫的箭頭。喏，這朵復甦花給你，縫在領子裡，不怕凍。']]);
  }
  if (id === 'passWatch' || id === 'passPatrol' || id === 'passPorter') {
    const line = id === 'passWatch'
      ? has('fireShift') ? '爐上兩碗湯都喝乾了。明天我再縫兩面紅旗，讓他們自己去插。' : '兩個換班的孩子還沒回來。進屋瞧瞧床邊的路旗，能幫我把岔路口那面也翻過來嗎？'
      : id === 'passPatrol'
        ? has('last17') ? '白旗上去了！最後那個結得親手摸，手套借你放在我這兒。'
          : has('middle17') ? '橋已經接上北崖了。繩子上有兩種結，大的可以扶，小的是給人讀的。'
          : '想上隘頂就沿西坡紅白樁走，經哨屋上石階。東壁的短橋得先照著刻痕重新打結。'
        : has('sledHome') ? '小棠說修好滑條的人會經過這裡。那車炭一塊也沒落下，夠哨屋燒到開春。'
          : has('vow2-1') ? '光鏡一閃，我就把炭筐放下來。東壁那道霧會學人揮手，只有鏡光騙不了人。'
          : '觸板從靴底敲了兩下，我就停步了。東壁那個影子還在走，腳底下卻沒有印子。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'sledKid') {
    if (has('sledHome')) return say('小棠把繩圈套在手腕上，拉了兩步，又蹲下來看雪地。兩道細痕一樣深。');
    if (!has('sledFixed')) {
      take('sledAsked');
      return say(has('sharedGrip')
        ? '「那把鉗子要兩個人握？我去扶滑條，你幫我壓鉚釘！」小棠指著西邊的紅雪橇。'
        : '「我要給哨屋送炭，雪橇卻老往左轉。阿榫說要兩個人才修得好。你能去東邊木器間看看他的鉗子嗎？」', () => explore(false,true));
    }
    take('sledHome');
    state.bag[0]++;
    return say('「下面這一排兩個小圓點，是咱倆的記號。」小棠從炭袋裡掏出一瓶還溫著的月露藥，塞進你手裡。', () => explore(false,true));
  }
  if (id === 'inspect-room-reach16-10-4' && p.detail) {
    take('sharedGrip');
    return say(p.detail.text + (has('sledFixed') ? '　鉗口還黏著一片紅漆。' : '　兩隻手疊在一起，才壓得緊滑條上的鉚釘。'), () => explore(false,true));
  }
  if (id === 'redSled' && p.detail) {
    if (has('sledFixed')) return say(has('sledHome') ? '紅雪橇往靜雷隘口去了。架子上只剩換下的滑條，兩個舊鉚釘排得整整齊齊。' : '新滑條已經裝好了，去候修席告訴小棠吧。');
    if (!has('sledAsked') || !has('sharedGrip')) return say(p.detail.text + (has('sledAsked') ? '　木器間有把刻著兩個姓的鉗子。' : '　座板刻了個「棠」字。'));
    take('sledFixed');
    world.build(state, all, false, layout.facades);
    const kid = world.actors.get('sledKid'), seat = kid?.position.clone();
    kid?.position.set(p.x - 1.45, .94, p.z);
    return say('小棠用膝蓋頂著新滑條，把手搭上你的手背。喀、喀，兩枚鉚釘平了。你們把雪橇翻回來，裝上第一袋炭。', () => {
      if (kid && seat) kid.position.copy(seat);
      explore(false,true);
    });
  }
  if (id === 'cedarMaster' || id === 'cedarHand') {
    const line = id === 'cedarMaster'
      ? has('tell16') ? '從前那兩個孩子一趴在雪地上畫畫，我就知道，晚飯又要涼了。'
        : has('deduce16') ? '西頭收舊件，東頭試音。吵的和靜的得隔座谷。把西邊橋燈點齊，省得扛著老銅管繞下來。'
        : '拿音叉去西邊試鹽沙，對照北邊木框留下的圈數，再去東邊布包挑齒。試敲時躲開屋簷，當心落雪。'
      : has('sledFixed') ? '我聽見兩下，一下不多一下不少。師傅頭回教我，也是這樣按著我的手。'
        : has('vow2-1') ? '分臺的光照過來，先照到門口的小鏡子。我在屋裡低著頭刨木頭，手背也看得見。'
        : '師傅把觸板接到門前了。就算屋裡鋸木聲再響，光靠腳底也知道該停工了。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'seamChild') {
    if (has('quiltHome')) return say('小緋把棉被捲起來，特意留了有結的那角在外頭。「這樣奶奶一伸手就摸得到。」');
    if (!has('quiltFound')) {
      take('quiltAsked');
      return say(has('twinKnots')
        ? '「兩個結，跟奶奶教我打的一樣！花被晾在渠對岸，兩條看起來一模一樣。你能摸摸被角嗎？」'
        : '「奶奶看不清了，找被子都用摸的。她的布籤掉了，幫我到東邊縫紉籃裡找找好嗎？她是羊毛梯田的。」', () => explore(false, true));
    }
    take('quiltHome');
    state.bag[1]++;
    return say('小緋把布籤縫回被角，每一針都拉得很緊。「下次就不會掉了。奶奶說這瓶星泉水給幫忙的人。」', () => explore(false, true));
  }
  if (id === 'clothTags' && p.detail) {
    if (has('quiltHome')) return say('籃子裡多了一張摺好的紙。兩個並排的繩結旁，畫著一張笑臉。');
    take('twinKnots');
    return say(p.detail.text + '　「羊毛梯田」的布籤上有兩個並排的小結。' + (has('quiltAsked') ? '去北岸的花被上找同樣的記號吧。' : '旁邊繡了小緋的名字。'), () => explore(false, true));
  }
  if ((id === 'eastQuilt' || id === 'westQuilt') && p.detail) {
    if (id === 'eastQuilt' && has('quiltFound')) return say('晾索上只剩兩枚木夾。' + (has('quiltHome') ? '一隻小鳥站在中間。' : '把花被送回南岸給小緋吧。'));
    if (!has('quiltAsked') || !has('twinKnots') || has('quiltFound')) return say(p.detail.text);
    if (id === 'westQuilt') return say(p.detail.text + '　跟布籤上的結不同。東邊還有一條花被。');
    take('quiltFound');
    return say(p.detail.text + '　你把布籤和被角疊起來，兩個結恰好對上。收下花被，拿回南岸給小緋吧。', () => explore(false, true));
  }
  if (id === 'washKeeper' || id === 'linenRunner') {
    const line = id === 'washKeeper'
      ? has('tell15') ? '那條床單我沒洗過。每年只幫她把褪色的手印外面，再多縫一圈。'
        : has('first15') ? '西邊的烘燈亮了，床單總算能翻面了。等風小一點，去北岸看看那些線頭吧。'
        : '先在木槽搓掉泥，再到水車邊漂乾淨。西邊烘衣架的燈只敢留一盞，亮多了就招燐蛾。'
      : has('stand15') ? '風停了。剛才晾索上明明只有一個人的影子，收下來的衣服卻有兩件。'
        : has('last15') && has('middle15') && has('raid15') ? '衣夾都收齊了，北邊舊索上怎麼還有手在拉？'
        : has('middle15') ? '西橋能推車了！上去就是收夾臺，交夜班前得照簿子把衣夾各歸各位。'
        : has('vow2-0') ? '腳底震了兩下，我就把車停了。西橋的軌道全是冰，得先抱著衣服走東階。'
        : '分臺的光照到衣車上，我才看到西橋軌道裡的冰。現在過渠得走東邊的石階。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'flagChild') {
    if (has('lunchHome')) return say('小禾把空飯筒貼在耳邊。「爹說他吃過了。你聽，連一粒米都沒剩。」');
    if (!has('lunchSent')) {
      take('lunchPacked');
      return say(has('softRing')
        ? '「你也知道怎麼讓飯筒安靜啦！可以幫我沿橋頭南邊的送飯索，把午飯送到谷底嗎？」'
        : '「爹在谷底巡燈。送飯索一動，鐵飯筒就撞得叮噹響。雪這麼厚……西北試響間裡的銅環怎麼就不響呢？」', () => explore(false, true));
    }
    take('lunchHome');
    state.bag[0]++;
    return say('小禾踮起腳數著旗角。「一短一長，爹吃飽了！」空飯筒裡還有一瓶用布包好的月露藥，瓶上寫著「給送飯的人」。', () => explore(false, true));
  }
  if (id === 'inspect-room-reach14--10--5' && p.detail) {
    take('softRing');
    return say(p.detail.text + (has('lunchSent') ? '　籃子裡又補上了兩片洗過的袖口。' : '　旁邊的碎布籃寫著「送飯筒也裹兩層，布頭自取」。'), () => explore(false, true));
  }
  if (id === 'lunchCable' && p.detail) {
    if (has('lunchSent')) return say(has('lunchHome') ? '繩鉤上晾著兩片袖口，遠處的紅旗還在搖。' : '飯筒裡有東西。把它拿給南邊等旗的小禾吧。');
    if (!has('lunchPacked')) return say(p.detail.text + '　南邊有個孩子一直往這兒看。');
    if (!has('softRing')) return say('鐵筒一碰繩鉤就響。先去西北的試響間，看看敲鐘人怎麼裹住銅環。');
    take('lunchSent');
    world.build(state, all, false, layout.facades);
    return say('舊袖口繞兩圈，飯筒悄悄滑進雲裡。過了一會兒，谷底升起一面紅旗。拉回來的飯筒輕了好多。', () => explore(false, true));
  }
  if (id === 'bellRunner' || id === 'bellKeeper') {
    const line = id === 'bellRunner'
      ? has('vow2-1') ? '光一直閃到南坡最後一戶。那家把鍋蓋擦得好亮，也照了一下回來。'
        : has('vow2-0') ? '我把靴子脫了。北坡那邊醒來的人，正用腳跟一個個報數。'
        : has('stand14') ? '只剩一小段銅線。鐘下的觸板和南坡的光鏡，得挑一邊接。'
        : has('raid14') ? '從工具桌右邊上石階。司夜人還守著鐘下的觸板，當心牠的提燈。'
        : has('middle14') ? '配重槽一沉，橋就穩了。我每天去東邊換銅管，最怕泥甲聞到銅鏽。'
        : '我走北面舊橋巡線。背著一捆銅管走那麼多石階，真想快點修好東邊的跨谷橋。'
      : has('tell14') ? '以前我一個人值夜，天亮才有人來接班。今天山谷裡回了這麼多聲，我捨不得睡了。'
        : '七年前，鐘響得比雪慢。後來南坡改用鏡子，北坡的孩子腳下多了塊板。試響間裡還留著最後一口能敲的鐘。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'woolKid') {
    if (has('mittensHome')) return say('莓子把兩手合在羊耳邊，悄悄給牠看掌心那兩顆小星星。');
    if (!has('spareMitten')) {
      take('mittSize');
      return say('莓子把右手往袖口裡縮。「趕羊時丟了一隻手套。東邊織坊有個剩線籃，能幫我找一隻嗎？掌心有顆黃星星的。」', () => explore(false,true));
    }
    take('mittensHome');
    state.bag[2]++;
    return say('右手剛好合身。莓子伸出兩個暖烘烘的拳頭，讓你猜復甦花藏在哪一邊。猜錯了，一樣送你。', () => explore(false,true));
  }
  if (id === 'inspect-room-reach13-10-4' && p.detail) {
    if (!has('mittSize')) return say(p.detail.text);
    if (!take('spareMitten')) return say(has('mittensHome') ? '籃子裡又多了半束紅線，紙條上歪歪斜斜地寫著「莓子也留一點」。' : '紙條上畫著一隻小羊。把手套送給西邊牧場的莓子吧。');
    return say(p.detail.text + '　翻到籃底，一隻小右手套的黃星星正好落在你掌心。', () => explore(false,true));
  }
  if (id === 'woolHand' || id === 'cradleKeeper') {
    const line = id === 'woolHand'
      ? has('last13') ? '上游來水了！這批洗乾淨的毛，明早就能紡成線。'
        : has('stand13') ? '羊角石像歇下了。東北的引水管還堵著，洗毛槽裡一點水也沒有。'
        : has('middle13') ? '橋架好了。過橋往右走，帶羊角的石像守著舊水道。'
        : has('deduce13') ? '先上西坡清掉攔木閘前的落木。要去上層修水渠，兩邊都有石階，中間還有座吊橋。'
        : '羊毛在西邊剪，送上坡洗淨，晾乾才送進東邊織坊。架上的毛線可別收，那是小床的耳朵。'
      : has('tell13') ? '伊朵睡過的那張床，每年都要換一根新線。那孩子每次回來都會拉兩下。'
        : has('deduce13') ? '這是孩子頭一回自己報平安。以前總得我握著他的小腳，替他敲第二下。'
        : '我守著床，你去摸摸西坡的羊角，再翻翻織坊前的手札。最後順著三束線找到每個結，手指比眼睛準。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'iceFisher') {
    if (has('iceReply')) return say('冬姨把手指搭在繩上，笑了。「兩下，又多一下。阿穗催我回去吃飯呢。」');
    if (has('iceSignal')) return say('「東頭那個學鼓的就是我女兒。幫我看看，她把手放在繩上了嗎？」');
    take('iceKnots');
    return say('「我拉了半天，東頭的旗子都沒動。麻煩把旁邊滑輪上的冰敲掉，再照繩結的數目拉兩下。兩下就是報平安。」', () => explore(false,true));
  }
  if (id === 'iceLine' && p.detail) {
    if (!has('iceKnots')) return say(p.detail.text);
    if (!take('iceSignal')) return say(has('iceReply') ? '繩上傳回兩下，又輕輕跳了一下。' : '兩面小旗都立起來了。東頭的孩子把手伸向紅繩。');
    world.build(state, all, false, layout.facades);
    return say('你用木柄輕敲滑輪，碎冰落下。照著兩個繩結拉了兩下，東岸的小紅旗跟著跳了兩回。', () => explore(false,true));
  }
  if (id === 'drumPupil') {
    if (!has('iceSignal')) return say('「風大的時候，娘都用繩子跟我說話。今天一早出去冰釣，西岸那頭就再也沒動過。」');
    if (!take('iceReply')) return say('阿穗一隻手練鼓，一隻手還握著繩。這兩種拍子她從來沒弄混過。');
    state.bag[0]++;
    return say('「兩下，娘平安！」阿穗拉了兩下，想了想又補一下。「這下是喊她回來吃飯。」她把暖在掌心的月露藥塞給你。', () => explore(false,true));
  }
  if (id === 'iceHand') {
    const line = has('tell12') ? '今年開春，我想把這段鼓譜織在手套上。山那邊的孩子也能摸著學。'
      : has('stand12') ? '北臺安靜了。去臺前那面小鼓試試，這回把手掌貼平。'
      : !has('see12') ? '走到木棧道盡頭，手按在鼓皮上。指尖要是跳了一下，就知道魚醒了。'
      : !has('first12') ? '魚只沿著薄冰走，人得繞岸。東邊試冰石上，亮起來的印子才是巡冰班走的路。'
      : !has('raid12') ? '東岸那盞巡燈還在走，可這一班的人早回來了。'
      : !has('middle12') ? '去東橋頭把巡夜簿補齊吧。人到齊了才能放橋，七年前就立了這條規矩。'
      : !has('last12') ? '沿木橋去西岸，找那座嵌著星星的石盤。從前湖上的鼓手都靠它定拍。'
      : '北邊兩排風管之間，那個舉槌的人影又回來了。每捶一下，冰就多裂一道。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'inspect-room-reach11--10-4' && p.detail) {
    if (has('peachesLoaded')) return say('調度員在貨單上補了兩個小小的紅圈。背面寫著「到了灰港，先卸桃子，再卸煤」。');
    if (!take('peachBill')) return say('「兩袋煤改裝兩筐桃，車鉤旁墊稻草。」東頭的果農留了指印。');
    return say(p.detail.text + '　調度員在車鉤旁的貨格上畫了一撮稻草，請東頭送桃的人先過目。', () => explore(false,true));
  }
  if (id === 'peachGrower') {
    if (!has('peachBill')) return say('「煤袋不能壓在水蜜桃上頭。西邊調度臺明明答應挪兩袋煤，能幫我去看看貨單嗎？」');
    if (has('peachesLoaded')) return say('「車倒著走，桃子也會變回花苞嗎？」春姨把最後一顆桃貼在耳邊聽。');
    if (!take('peachWrap')) return say('「桃子包好了。就在車鉤旁墊了稻草的格子，別往煤堆裡送啊。」');
    return say('春姨對過貨單，用舊車票把桃子一顆顆裹起來。「你抬一筐，我抬一筐。看見車鉤旁邊那撮稻草了嗎？」', () => explore(false,true));
  }
  if (id === 'peachBay' && p.detail) {
    if (!has('peachWrap')) return say(p.detail.text + (has('peachBill') ? '　先把改過的貨單拿給春姨看看。' : '　格子上還留著西邊調度臺的封條。'));
    if (!take('peachesLoaded')) return say('桃筐穩穩卡在木框裡。最上頭那顆桃子的包紙上，還看得見一行「兒童半票」。');
    state.bag[1]++;
    world.build(state, all, false, layout.facades);
    return say('兩筐桃落進稻草裡，一顆也沒碰傷。春姨替你擦掉袖口的煤灰，送你一瓶星泉水。', () => explore(false,true));
  }
  if (id === 'freightHand' || id === 'brakeKeeper') {
    const line = id === 'freightHand'
      ? has('tell11') ? '今早送回來的座椅少了一把。我沒報失，車窗上有人寫了「有人坐」。'
        : has('stand11') ? '空座車不再倒退了。有人在車頭那扇窗上呵氣，你去聽聽他還想去哪裡。'
        : !has('see11') ? '青鉗是給空座車剪票的。昨晚每張椅子底下都落了一張票根，明明一個人也沒坐。'
        : !has('raid11') ? '東邊那群燐蛾又繞著煞車燈打轉了。牠們一來，我就分不清哪盞才是停車的紅燈。'
        : !has('first11') ? '燐蛾散了。東側燈架上還有幾盞沒亮，得把煞車燈全接上。'
        : !has('middle11') ? '煞車燈都亮了，油管接板在北邊。那裡聽得見車輪聲，從來沒人看見它往前走。'
        : !has('last11') ? '接板穩了。西邊星盤記的是回送車次，得倒著讀，末班才是頭班。'
        : '聽這股顫音。西北吊架底下那頭獸，又在咬鋼索了。'
      : has('tell11') ? '帶他回第零月臺的票，這回只剪了一個孔。是個小小的袖口。'
        : has('stand11') ? '吊索終於不響了。車頭那扇窗又起霧了，快過去看看。'
        : has('last11') ? '七年前吊索斷過一回。西北吊架底下那頭獸，總沿著當年繃斷的鋼索兜圈。'
        : '那孩子小時候靠著車窗等。每回他在霧上畫一筆，外頭就有個人拆掉一針毛線。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'warmShoes' && p.detail) {
    if (has('shoesHome')) return say('爐邊剩下兩團皺巴巴的時刻表。上頭用炭筆圈起了明早的頭班車。');
    if (has('warmPair')) return say('鞋子已經烘乾了。東邊那個裹著毯子的孩子，腳上還只有襪子。');
    if (!has('starToes')) return say(p.detail.text + '　邱叔隔著爐火朝東邊的毯子堆指了指。「先問問是誰的，別又穿錯了。」');
    take('warmPair');
    return say('把兩隻鞋尖一併，正好是一顆星。邱叔抽走吸飽水的時刻表，替你把暖烘烘的小鞋包好。', () => explore(false,true));
  }
  if (id === 'slipperKid') {
    if (take('starToes')) return say('「邱叔叫我在這裡等鞋乾。我的鞋要把腳尖靠在一起，才看得見一整顆星。明天頭班車開以前，能幫我去西邊的火爐找找嗎？」', () => explore(false,true));
    if (!has('warmPair')) return say('「兩隻鞋，一顆星。爐子旁邊那麼多鞋，別拿成別人的喔。」');
    if (!take('shoesHome')) return say('「你看，我坐著也能讓星星一閃一閃。」孩子把腳尖碰在一起，又慢慢分開。');
    state.bag[2]++;
    return say('小禾把兩隻腳尖碰在一起，笑得毯子直抖。她從小包裡取出一朵復甦花。「換你帶一顆星走。」', () => explore(false,true));
  }
  if (id === 'nightSweeper' || id === 'nightCook') {
    const line = id === 'nightSweeper'
      ? has('tell10') ? '他以前蹲在第三張椅子下面刻尺。每回兒子來，就讓孩子脫了鞋，踩在上一回的腳印旁邊。'
        : has('stand10') && has('last10') ? '三號椅子底下有幾道刻痕。那雙小腳印，剛才好像又往前挪了一點。'
        : has('raid10') ? '北邊的叫醒臺旁邊晾著五隻襪子。每次收下來，數一數就剩四隻。'
        : has('middle10') ? '橋通了。北邊那張長椅只留給值夜的人，你替我看看，下面那團煤灰還在動嗎？'
        : has('deduce10') ? '他睡著也認得那把刷子。後頭有條送炭槽，西邊的寄衣牌、橋頭的滑槽都結了霜。'
        : '昨晚三個人都朝南看車。掃到二、三號中間，布條忽然被勾住了。你瞧，還掛在我的水桶上。'
      : has('shoesHome') ? '那孩子學會了。下回碰上下雨天，記得把報紙揉鬆再塞，鞋尖才不會變形。'
        : has('last10') ? '叫醒鈴響過了。我得把熱湯再滾一回，給趕頭班車的人暖暖胃。'
        : has('middle10') ? '送炭橋通了。你聽，後頭的叫醒鈴還沒響，晾襪子那排鐵鉤倒先唱起來了。'
        : '吃碗熱的吧。睡過站不用怕，北邊值夜間有塊叫醒牌，寫下車次就有人來拍肩膀。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'inspect-room-reach9-10--5' && p.detail) {
    if (!take('signalCode')) return say(p.detail.text);
    return say(p.detail.text + '　窗框上刻著「紅停，綠行」。東側備用柄的布套也是這雙手縫的。', () => explore(false,true));
  }
  if ((id === 'signalOne' || id === 'signalTwo') && p.detail) {
    if (has('flagStopped')) return say(id === 'signalTwo' ? '紅臂仍舊橫著。巡道車穩穩停在東側的白線前。' : '綠柄已經鎖好，等石伯收完工具才放車。');
    if (!has('signalCode')) return say(p.detail.text + '　要攔下巡道車，得先去東北角的信號房認清哪支是紅柄。');
    if (id === 'signalOne') return say('一顆扣是綠柄。你把手縮了回來。石伯還在收工具，現在不能放車。');
    take('flagStopped');
    world.build(state, all, false, layout.facades);
    sound.bell(523);
    return say('兩顆扣，紅停。你拉下備用柄，紅臂橫過來，巡道車停在白線前。小柳在工具桌旁朝你招手。', () => explore(false,true));
  }
  if (id === 'signalPupil') {
    if (!has('flagStopped')) return say(has('signalCode') ? '「得讓巡道車停在白線前。兩支備用柄就在桌子兩邊，哪一支是紅停？」' : '「東線的巡道車快回來了，備用柄卻都黑了。師傅說，去東北角的信號房摸摸布套，閉著眼也認得紅停。」');
    if (!take('signalLesson')) return say('小柳閉著眼睛一針一針縫。「兩顆是停，一顆是行。這次我再多繞兩圈線，洗不掉了。」');
    state.bag[0]++;
    return say('「石伯平安下工啦！」小柳從值夜包裡拿出一瓶月露藥送你。她把兩顆備用鈕扣牢牢縫進袖口。', () => explore(false,true));
  }
  if (id === 'switchHand' || id === 'lateMother') {
    const line = id === 'switchHand'
      ? has('tell9') ? '他站了一輩子。你看椅腳旁那兩塊磚，靴底都磨出窩了。'
        : !has('raid9') ? '拉桿卸了，西邊的廢枕木還在往岔尖爬。昨晚我剪斷一條根，切口裡全是鐵釘。'
        : !has('first9') ? '西邊岔槽裡還卡著一塊冰。上回我伸手去掏，連手套都凍在裡頭。'
        : !has('middle9') ? '去對一對西橋頭的星位吧。夜班工都靠那座橋換班。'
        : !has('stand9') ? '跨線橋落下來了。東臺那尊巨像還在替早就撤掉的死巷守夜，別讓它扳回去。'
        : !has('last9') ? '巨像歇了。北口還缺一枚通車印，壓印的機器就在班表前頭。'
        : '你也聽見那聲「喀」了？去看看值班椅，踏板底下的彈簧是我換的。'
      : has('tell9') ? '椅背放平了，剛好夠我抱著孩子坐。那年也是這樣。有個穿舊靴子的人說，他喜歡站著看風景。'
        : '每次聽到「沒位子啦」，窗裡就會響兩下。喀，嗒。孩子總是聽到第二聲才肯睡。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'inspect-room-reach8--10-4' && p.detail) {
    if (has('mintRefund')) return say('小盤裡多了一張還溫著的油紙。上頭歪歪斜斜寫著「夜班的，趁熱吃」。');
    if (!take('mintSlip')) return say('半張領條，十七號，紙角沾滿白麵粉。東邊等車的人手裡也有半張。');
    return say(p.detail.text + '　你在盤底找到半張領條。十七號，摺痕裡全是麵粉。', () => explore(false,true));
  }
  if (id === 'mintBaker') {
    if (!has('mintSlip')) return say('「趕早車送麵包那天，找零忘了拿。西邊爐房的師傅說替我留著。你瞧，這半張領條都快洗爛了。」');
    if (!take('mintRefund')) return say('「孩子問我，麵包怎麼少了兩個？我說，夜裡有人守著爐子，咱們早上才有零錢找。」');
    state.bag[1]++;
    return say('兩截十七號正好拼攏。麵包師領回了銅錢，給夜班留了兩個熱麵包，又把隨身的星泉水塞進你手裡。', () => explore(false,true));
  }
  if (id === 'mintHand' || id === 'mintClerk') {
    const line = id === 'mintHand'
      ? has('last8') ? '水涼了，錢邊就不捲了。今晚總算能摘下手套，捧著碗喝口熱的。'
        : has('middle8') ? '這下能走直橋了。東邊淬水槽還是燙的，幫我接通轉流管好嗎？'
        : has('first8') ? '聽，西橋有人討錢。爐子停了七年，那副盔甲還是準點來收夜班費。'
        : '先撥銅算盤，亮了燈才輪到我們開爐。西邊的巡夜簿上，一班人只能排一次。'
      : has('vow1-0') ? '他念到第三個名字就啞了。我替他翻了一頁，排隊的人跟著一個個念下去。'
        : has('vow1-1') ? '我替他按門牌裝袋。他回來時口袋裡只剩半顆糖，還跟我借了條乾淨手帕。'
        : has('stand8') ? '那兩本帳從櫃裡消失了。你聽，算盤底下有翻頁聲。'
        : '北庫的左冊寫人名，右冊記斤兩。每晚鎖門前，我都得把左冊翻回第一頁。早上來，它又翻到最後一頁了。';
    return dialogue('note', () => explore(), [[p.name,line]]);
  }
  if (id === 'inspect-room-reach7-10--5' && p.detail) {
    if (has('bellsHome')) return say('寄存格裡只剩一張簽收單，背面寫著「下回寄東西，記得把兩顆鈴都繫在外頭。奶奶聽得見。」');
    sound.tone(746,.76,.32);
    if (!take('caseChime')) return say('一低、一高。蘇婆婆說她閉上眼也認得孫子推的車。');
    return say(p.detail.text + '　你扶穩箱子，聽清了兩個音，一低、一高。', () => explore(false,true));
  }
  if (id === 'bellCart' && p.detail) {
    sound.tone(746,.76,.32);
    if (take('cartChime')) return say(p.detail.text + '　車把兩端各繡了一個「蘇」字。', () => explore(false,true));
    return say(has('bellsHome') ? '車鈴又響了兩聲。東邊長椅上的小鈴也跟著響了。' : p.detail.text);
  }
  if (id === 'bellGran') {
    if (!has('caseChime')) return say('「孫子給我寄了個會唱歌的箱子。牌上的小字我看不清，能替我去北邊的託運所聽聽嗎？」');
    if (!has('cartChime')) return say('「兩個音？他小時候跟我推車，一人搖一顆鈴。西邊過磅臺旁還停著那輛車呢。」');
    if (!take('bellsHome')) return say('蘇婆婆輕輕搖著小鈴。「這回啊，換我叫他回家吃飯。」');
    state.bag[2]++;
    sound.tone(746,.76,.32);
    return say('你敲出車鈴的節拍。託運所裡也響了兩聲。「是我教他的送貨調！」蘇婆婆簽收了提箱，從胸前解下一朵復甦花，別在你衣襟上。', () => explore(false,true));
  }
  if (id === 'trunkHand' || id === 'tagMender') {
    const line = id === 'trunkHand'
      ? has('middle7') ? '滑槽接好了。以前我們得繞去北端車尾，兩人抬一口箱子，肩膀都磨破了。'
        : has('raid7') ? '西庫照星位分車次。分完線，沿地上的銅條去推冷藏滑槽，就能抄近路送到東庫。'
        : has('deduce7') ? '剛才西邊有口箱子自己開了。裡面伸出一隻手，把我的鎖扣又扣了回去。'
        : '藍箱子我搬上去三回了，回頭它又往下溜。先看看綁在把手上的牌，價目表在西邊的秤上。'
      : has('tell7') ? '我把拓印紙裁成小塊了。下回有孩子寫不出名字，就讓他把想去的地方畫下來。'
        : has('deduce7') ? '以前的收據，正本交給客人，底下一張留給自己。他把那張紙折得那麼小，手心都攥白了。'
        : '票夾卡死了，裡頭還夾著兩張票。先對著光看孔，再去東北角的託運所讀換票規矩。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'childScale' && has('tell7')) return say('量尺的背面貼著七張薄紙，第一張的筆畫抖得厲害。最後一張上，「媽媽」兩個字寫得端端正正。');
  if (id === 'inspect-room-reach6--10-4' && p.detail) {
    if (!take('gloveStar')) return say(has('paperLantern') ? '手套的小袋裡換了一張紙條。「梅姨，今晚我替妳照路。」' : '票根的星尖缺了一角。背面寫著「小星，另一半等洗煤溝的水清了再找。」');
    return say(p.detail.text + '　票根背面寫著「給小星的燈」。你記下了星尖的缺口。', () => explore(false,true));
  }
  if (id === 'wetStar') {
    take(id);
    return say('你從濾網上揭下一片紫色油紙。剪成星形的半張票根，尖角剛好能嵌進另一半。', () => explore(false,true));
  }
  if (id === 'paperKid') {
    if (!has('gloveStar')) return say('「梅姨每晚拿廢票幫我糊燈。今天她把星星藏在值房的白手套裡，說要我自己找。」');
    if (!has('wetStar')) return say(has('first6') ? '「溝裡的水變清了！北頭那張濾網上，有塊紫色的東西在閃。」' : '「另一半被風吹進東邊的洗煤溝了。轉流管一堵，水就黑得什麼都看不見。」');
    if (!take('paperLantern')) return say('「爹認得這顆星。就算下煤雨，他走過橋也看得見我。」');
    state.bag[0]++;
    sound.bell();
    return say('小星照著手套裡的缺口拼好兩半票根。燈一亮，紫星就落在長椅上。「爹的夜班快下工了。這瓶月露藥給你，洗掉手上的煤灰吧。」', () => explore(false,true));
  }
  if (id === 'coalHand' || id === 'punchAunt') {
    const line = id === 'coalHand'
      ? !has('first6') ? '我洗一車煤，街坊就少一桶乾淨水。幫我把北頭的轉流管接好，這水還能再用一遍。'
        : !has('middle6') ? '瞧，沉下來的煤泥還能壓成煤餅。沿銅管往西走，橋頭那塊石板得照票孔填。'
        : has('raid6') ? '北邊打卡鐘停了七年。可每次這頭一交班，對岸就有人跟著排隊。'
        : '過橋先收好票。那隻鴉專挑新剪的票根，昨晚還在北口叼走我的飯錢。'
      : has('tell6') ? '那孩子說要賠一雙，問我左手也得量嗎？我讓他把左右都寫上，免得他忘。'
        : has('see6') ? '以前過西邊的平交道得繞一大圈。北口那本巡夜簿還在，翻到凱爾頭一天上工那頁看看。'
        : '破傘底下那把票夾，我早就卸了彈簧。可一下雨，它就自己剪起票來。你瞧瞧地上的腳印。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'shiftClock' && has('tell6')) return say('七年沒動的分針往前跳了一格。卡槽裡多了一雙毛線手套，左手包著右手。');
  if (id === 'inspect-room-reach5-10-4' && p.detail) {
    if (!take('shortLine')) return say(has('rescueKnot') ? '鉤上掛了三段短纜，末端都收得整整齊齊。' : '小繞在圈裡畫了兩隻手。繩頭從底下穿過來，兩人各拉一端。');
    return say(p.detail.text + '　圈裡是小繞的手印，旁邊留了一個空位，剛好夠你放下另一隻手。', () => explore(false,true));
  }
  if (id === 'knotBoy') {
    if (!has('shortLine')) return say('「師傅把我的短纜掛在屋裡。你看得懂最後那個圈嗎？我總少一隻手。」');
    if (!has('middle5')) return say('「等西堤的纜橋放穩，我就能鬆手了。到時候你拉另一頭，好不好？」');
    if (!take('rescueKnot')) return say('小繞把剛學會的繩結繫在矮樁上。「這樣，跟我一樣矮的人也夠得著。」');
    state.bag[1]++;
    sound.bell();
    return say('你把手伸進圈裡。小繞從底下穿回繩頭，試著拉了三下。這回圈沒縮緊。「成功了！這壺星泉水給你，咱們輪著歇。」', () => explore(false,true));
  }
  if (id === 'lineHand' || id === 'rollKeeper') {
    const line = id === 'lineHand'
      ? has('tell5') ? '昨晚收纜，北頭多了一個結。我認得那手勢。她總把繩尾留得長，怕孩子抓不住。'
        : has('stand5') ? '巨像放下劍的時候，北堤傳來一聲「到」。洪伯的簿子上，也有它的名字嗎？'
        : has('raid5') && has('first5') && has('middle5') ? '沿東堤往北走，穿過兩根斷柱就是擱淺的救生艇。當心守著缺口的巨像。'
        : has('see5') && !has('raid5') ? '西邊的斷木纏住纜了。我剛才想去解，木頭底下竟有東西眨了眨眼。'
        : has('first5') ? '冰排乾淨了。順著銅軌往東走，橋頭的絞盤上有三盞小燈。'
        : has('see5') ? '斷木清掉了，西堤盡頭的槽裡還塞滿碎冰。別用手去掏，那下頭有暗流。'
        : '聽，拉三下是報平安。南樁這個圈七年沒換過，每回剪下來，隔天又好端端套在樁上。'
      : has('tell5') ? '昨夜點名，七年來頭一回沒喊第二遍。早上起來，嗓子倒有點不習慣。'
        : has('last5') && has('stand5') ? '點完名，照例該收簿了。可北樁還有人在拉繩。你替我去應一聲吧。'
        : has('vow0-1') ? '你看，當年綁在纜上的嫩根都開花了。我每天數一遍，剛好一戶一朵。'
        : '那年大家躺在網上，一個接一個報名字。如今孩子拿它盪鞦韆，還會照那個順序喊。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'tideNotches' && has('tell5')) return say('水痕下露出兩行小腳印。一行往海裡去，另一行剛剛上岸。貝釦已經扣回一截小小的袖口。');
  if (id === 'inspect-room-reach4-6-3' && p.detail) {
    if (!take('salmonLog')) return say(has('lateSalmon') ? '銀鱗旁多了一道歪歪斜斜的勾。小澄寫著「今年也到齊了」。' : '值更簿後面夾著小澄的畫。缺角的尾鰭朝著西邊的鯨骨。');
    return say(p.detail.text + '　落款是小澄。西邊的魚道旁，還有個孩子在數數。', () => explore(false, true));
  }
  if (id === 'fishCounter') {
    if (has('lateSalmon')) return say('小澄把濕漉漉的袖子擰乾。「我跟秋姨說好了，明年換我來記。」');
    if (!has('salmonLog')) return say('「每回都少一尾。你會讀大人的字嗎？塔裡有本值更簿，夾著我畫的魚。」');
    if (!has('first4')) return say('「再等一個浪頭……可是水都堵在東礁了。」小澄指著燈塔東邊的轉流管。');
    take('lateSalmon');
    state.bag[2]++;
    sound.bell();
    return say('你陪小澄多等了一個浪頭。一截缺角的尾鰭拍上水面，濺了你倆一身。小澄把髮間的復甦花別在你袖口。「這次我數齊了！」', () => explore(false, true));
  }
  if (id === 'pilotHand' || id === 'wickKeeper') {
    const line = id === 'pilotHand'
      ? has('middle4') ? '鯨背橋落穩了。過去看北岸的潮尺，西邊那條救生艇上還有一匣星泉水。'
        : has('first4') ? '魚道通了。東礁上有個影子，魚往上游，牠卻盯著水面來回走。'
        : '藍燈給船認岸，太陽落了就收。我爹說，早在有燈塔以前，水手就是數著鯨肋回家的。'
      : has('tell4') ? '七年前那晚，我還嫌她把油壺弄得一股魚味。第二天洗了三遍，還是捨不得倒掉最後一口。'
        : has('deduce4') ? '端湯的人都走北面那道堤。天黑了，沿著濕腳印走，別踩空。'
        : '白芯擱在塔簷下，灶邊那盞裹著布，藍的在西碼頭。你烘一烘，聞聞看。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'inspect-room-reach3--10--5' && p.detail) {
    if (!take('blueCuff')) return say(has('fittedCoat') ? '藍線軸上多了一朵笨拙的蝴蝶結，兩邊的翅膀一大一小。' : '領衣條上寫著「小絮，左袖多放一寸」。');
    return say(p.detail.text + '　你記下藍線的位置。領衣條上寫著南巷小絮的名字。', () => explore(false, true));
  }
  if (id === 'rainChild') {
    if (!has('blueCuff')) return say('「春天我長高了，師傅說替我放長了一截。可每件都有那塊紅補丁……」小絮踮起腳，望向西北的縫補鋪。');
    if (!has('see3')) return say('「等一下，先聽聽看。」小絮指著南巷兩排空袖子。明明沒有風，腳步聲卻越來越近。');
    if (!take('fittedCoat')) return say('小絮伸出手指。袖口剛好落在手腕上，這回能牽緊大人的手了。');
    state.bag[0]++;
    sound.bell();
    return say('你翻出藍線縫的左袖。小絮一套上就笑了，把一包月露藥塞進你手裡。「娘說，帶我回家的也得有一份。」', () => explore(false, true));
  }
  if (id === 'rainTailor' || id === 'porridge') {
    const line = id === 'rainTailor'
      ? has('tell3') ? '她把紙捲在豆子外頭。我拆到最後一針才懂，豆子硌著手，摸黑也能找到那張紙。'
        : has('first3') ? '西邊的更燈亮了。橋頭那本簿子得排滿班才放橋，漏一班，就有一條巷子聽不見報潮。'
        : '紅布是她剪的，一戶補一塊。認衣服得看裡頭的線，線軸就擱在鋪裡。更夫從西邊的觀星庭看見紅布，就知道哪家還有人。'
      : has('vow0-1') ? '那條根一扯，我就知道網上還有人。船底發的芽，咱們留了一盆在桌邊，誰也捨不得下鍋。'
        : '從網上接一個人，我就添一雙筷子。那碗涼了又熱了三回，小的堅持要等阿婆一起吃。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'inspect-room-reach2-10-4' && p.detail) {
    if (!take('turnedPot')) return say('新葉貼在玻璃上，葉脈間凝著一滴甜甜的水。');
    return say(p.detail.text + '　你把盆轉了半圈。葉尖朝窗外挑水的人點了點頭。', () => explore(false, true));
  }
  if (id === 'seedKeeper') {
    if (!has('turnedPot')) return say('屋裡靠窗那盆，是我孫女頭一回自己留的種。能替我把花盆轉半圈嗎？我這兩手都是鹽。');
    if (!take('seedDew')) return say('看，連外頭那畦也跟著開了。她爺爺說，鹽花隔著窗也認得自家人。');
    state.bag[1]++;
    sound.bell();
    return say('婆婆用小瓶接住第一滴花露。「留一半給明年的苗，這一瓶給你。」獲得星泉水 ×1。', () => explore(false, true));
  }
  if (id === 'waterHand' || id === 'netMender') {
    const line = id === 'waterHand'
      ? has('vow0-1') ? '你聽，根還在往船板裡鑽。我挑了十幾年水，頭一回見花開在石縫裡。'
        : has('vow0-0') ? '小的都上岸了，還差一個人。原來是老漁婆，坐在鞦韆上不肯下來呢。'
        : has('middle2') ? '橋通了！北岸那片白花花的可不是花。哨鴉拿尖嘴一啄，鹽就撲到苗上。'
        : '陶罐裝雨水，木桶洗鹽。先去西邊分種，再開中間的淡水閘，省得繞兩邊的棧道。'
      : has('vow0-0') ? '孩子們剛把補好的網掛成鞦韆。昨晚我在網上數了幾次人頭，今天就替他們推幾下。'
        : has('vow0-1') ? '我跟著那條白根摸過去，摸到一隻小手。拉上一個，底下還牽著一個。'
        : '魚網破了補一層，接人得補三層。工棚送來的粗繩全用上了，藥箱也搬到西北的船邊了。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'inspect-room-reach1--10--5' && p.detail) {
    if (!take('shortHorn')) return say(has('hornReply') ? '小號架上多了一截綁在一起的鞋帶，旁邊用炭筆補了一道新身高。' : '軟布下壓著一張字條：「借給桌邊的小滿，試完記得擦乾。」');
    return say(p.detail.text + '　你用軟布包好短號，帶去給南棚的小滿試吹。', () => explore(false, true));
  }
  if (id === 'shellChild') {
    if (has('hornReply')) return say('小滿把兩根鞋帶打成一個結。這一次，水底也傳回兩聲。');
    if (!has('deduce1')) return say('「噓，桌底聽得最清楚。」小滿把半截螺殼讓給你。水泡跟著遠方的腳步，一顆一顆冒出來。');
    if (!has('shortHorn')) return say('「我也想回一聲。西北那間試吹室有一支小號，我踮著腳還是搆不到。」');
    take('hornReply');
    state.bag[2]++;
    sound.bell();
    return say('小滿接過短號，朝井裡吹了兩聲。吊桶一沉，再拉起來時，裡面多了一朵包在貝殼裡的復甦花。', () => explore(false, true));
  }
  if (id === 'cordHand' || id === 'hornMaker') {
    const line = id === 'cordHand'
      ? has('tell1') ? '圖上最後一個結在苗圃。我這條繩送過去，剛好夠把兩張網拉在一起。'
        : has('middle1') ? '橋板放平了。聽，東臺的弦明明斷了，怎麼還有聲音？'
        : '井繩用四股麻，號弦只用一股。你要過海溝，沿著粗繩找西北的觀星庭。'
      : has('hornReply') ? '聽見孩子們互相回號，我這雙老耳朵總算能歇一會了。'
        : has('deduce1') ? '西棚刷了新漆，守夜燈又惹來一群燐蛾。進試吹間看看，那支小號今年該有人吹得動了。'
        : '以前聽潮靠耳朵。工棚淹過一次，師父就在牆裡埋了銅管，讓院裡每個角落都聽得見。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'inspect-room-reach0-10-4' && p.detail) {
    if (!take('blueFish')) return say(has('fedCat') ? '秤盤空了，窗臺上多出幾個沾著魚油的小腳印。' : '荷葉裡的小魚還繫著藍繩。秤棚外傳來一聲貓叫。');
    return say(p.detail.text + '　你把這尾魚包進荷葉，帶去找秤棚外的瘦貓。', () => explore(false, true));
  }
  if (p.detail) return say(p.detail.text);
  if (id === 'fishCat') {
    if (!has('blueFish')) return say('瘦貓舔了舔空碟，伸爪去扒瞭望臺的門。碟邊纏著一截藍繩。');
    if (!take('fedCat')) return say('空碟裡只剩一根魚骨。牠把尾巴搭在你的鞋尖，睡著了。');
    state.bag[1]++;
    return say('牠一口咬住小魚，扒開碟底的油布。裡面藏著一瓶星泉水，瓶上寫著「給替我餵貓的人」。', () => explore(false, true));
  }
  if (id === 'scaleHand' || id === 'fishWife' || id === 'bowlChild') {
    const line = id === 'scaleHand'
      ? has('fedCat') ? '總算肯吃了。牠以前跟著送魚船，認得的門比我還多。' : '整簍的送去瞭望臺過秤，散尾的擺到西邊剖。咦？那隻小的又沒來吃飯？'
      : id === 'fishWife'
        ? has('tell0') ? '聽，敲窗聲回來了。明早得多留幾尾小的，孩子才好挑刺。'
          : has('see0') ? '往西點亮卸魚埠的燈，泥甲就會從碎殼裡鑽出來。沿著牠拖過的石子找洗魚槽，水一通，橋就浮起來了。'
          : '今早收網，只有這攤的銀魚還在動。刀都放下半天了，砧板底下還在響。'
        : has('tell0') ? '一短一長！娘開窗了。她說你們那份湯也盛好了。'
          : has('last0') ? '窗上的印子跟石頭一樣。可是東邊水裡那個人，每次都比我先敲。'
          : '以前我在這裡等娘收攤。現在窗戶都關著，只有水裡的窗還亮。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'westPawl' || id === 'eastPawl') {
    if (has(id)) return block(pawlsReleased(state.flags) ? '兩枚止爪都已抬起，檢修橋接上了鐘面。' : '另一頭還繃得很緊。沿外廊去另一側鬆開止爪。');
    if (id === 'eastPawl' && !has('oilSlimes')) return block('噬油泥纏住了齒輪，先清掉漏油處的泥群。');
    take(id);
    explore(false,true);
    sound.bell();
    toast(pawlsReleased(state.flags) ? '兩側檢修橋落下。備藥吊籃已升到中階右側。' :
      id==='westPawl' ? '十一響止爪鬆開了。東廊傳來齒輪打滑的聲音。' : '十二響止爪鬆開了。西廊還有一根繃緊的鐘索。');
    return;
  }
  if (id === 'relayKit') {
    if (take(id)) {
      state.bag[1]+=2;
      state.bag[2]++;
    }
    return say('兩瓶星泉水、一朵復甦花。籃底的小紙條寫著「喝完把空瓶送下來。看見籃子動，我才知道樓上還有人醒著。」',()=>explore(false,true));
  }
  if (id === 'watchRoll') {
    if (has('vow4-0')) return say('第一格寫著「莉恩」。米菈在旁邊搶了第二格，第三格印著一枚濕漉漉的爪印。最下方有人替洛恩填了「休假」。');
    if (has('vow4-1')) return say('交班表上多了鐵匠鋪、碼頭和山城的印記。有人在碼頭那一欄添了一句「湯杓用完，記得還給廚房」。');
    if (has('remnant')) return say('七年來只寫過一個名字的交班表，今天終於換了筆跡。旁邊的小鈴還裹著布。');
    return say('一百年前的銅牌上刻著「兩人同行，交班後方可離崗」。近七年的紙條都只有洛恩的簽名。有人把西塔肩帶上的鈴拆下，用布包好，擱在這裡。');
  }
  if (id === 'blind') {
    if (has(id)) return block('薄紙上七個信封的影子疊成了一個。只有最底下多出一行字。');
    take(id);
    explore(false, true);
    sound.bell();
    toast('遮光簾升起。燈下有七封寫給同一個人的信。');
    return;
  }
  if (id === 'waxKit') {
    if (!has('bookMoths')) return block('蠹紙蛾聞到了封口的麥糊，整群撲在匣蓋上。');
    if (take(id)) {
      state.bag[1]++;
      state.bag[2]++;
    }
    return say('星泉水和復甦花各一份。值夜人把藥包塞進退信袋，在封口畫了朵花。「半夜割破手，別再摸黑跑回書庫。」', () => explore(false,true));
  }
  if (id === 'shelfLatch') {
    if (has(id)) return block('送書架已經收起。推車從這裡直達中廊，不必再繞過印床。');
    take(id);
    explore(false, true);
    sound.bell();
    toast('送書架向上收起，修書間和中廊相通了。');
    return;
  }
  if (id === 'inkCase') {
    if (!has('spill')) return block('墨水正順著匣縫往上爬。先清掉洇墨怪。');
    if (take(id)) {
      state.bag[1] += 2;
      state.bag[2]++;
    }
    return say('兩瓶星泉水、一朵復甦花，壓著七年前的搶救清單。其他書都有編號，只有最後一行寫著「先救人」。', () => explore(false,true));
  }
  if (id === 'coatReader' || id === 'binder') {
    const line = id === 'coatReader'
      ? has('catalog')
        ? '那排書架剛才挪開時，我的傘滴了一地的水。外面還下著七年前那場雨嗎？'
        : has('borrower')
          ? '他今天終於記起來了。我天天把鹽麵包放在他老位子上，連老闆娘都以為我愛吃。'
          : '我和妹妹一人寄了半把傘。她說等雨停再來領。我在這兒坐了七年，連傘柄都磨亮了。'
      : has('vow3-0')
        ? '校錯的地方我全印進去了。師傅笑我浪費紙，自己卻把第一張塞進了袖口。'
        : has('vow3-1')
          ? '我留下的空白頁，昨天有人寫了「祖母的手」。底下描了一大一小兩個掌印。'
          : has('recipe')
            ? '那頁食譜總是晾不乾。我試著換紙，麵粉印卻跟著沾到下一張。'
            : '桌上那頁食譜不能刷，麵粉也是原件。旁邊的手輪轉開，就能推車走中廊。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'windValve') {
    if (has(id)) return block('指針穩在綠線，兩道檢修蓋都能走人了。');
    take(id);
    explore(false, true);
    sound.bell();
    toast('風從側管逸出，兩道檢修蓋落平了。現在能直接穿往西臺。');
    return;
  }
  if (id === 'lakeWinch') {
    if (has(id)) return block('兩岸的扣環都已扣緊。沿繩索過湖，就能接上山屋的石階。');
    take(id);
    explore(false, true);
    sound.bell();
    toast('木板沿著纜索展開了。現在可以從南岸直達山口。');
    return;
  }
  if (id === 'soupRunner' || id === 'windApprentice') {
    const line = has('windNote')
        ? '留給亞岑的湯又涼了。那晚他靠數風聲撐到天亮，現在一聽到風就要出去點人。'
        : has('lakeWinch')
          ? '能走渡板了！以前繞半個湖，湯面都結了冰。這一鍋能讓山屋的人喝口熱的。'
          : '上山送湯得繞湖走。西岸別靠近破糧袋，群鴉連我圍裙上的麵包屑都不放過。',
      apprentice = has('vow2-0')
        ? '我把銅線接到月臺長椅上了。閉上眼，哪一節車廂煞了車，手心都知道。'
        : has('vow2-1')
          ? '山路轉角的鏡子亮了。隔著雪霧，我也看得見北坡的人向我比「在」。'
          : has('reed')
            ? '這兩個小齒印我認得。師傅一直留著一支少了半片簧的笛子。'
            : '風把試音架上的東西都吹到西岸。那張長椅是師傅跟弟弟小時候坐的，我昨天還在蘆葦裡聽見笛聲。';
    return dialogue('note', () => explore(), [[p.name, id === 'soupRunner' ? line : apprentice]]);
  }
  if (id === 'cargoBrake') {
    if (has(id)) return say(has('stowaway') ? '安全閂仍舊開著。車尾只剩下車輪的聲音。' : '安全閂已扣在開位。木板下面還有東西在振翅。');
    take(id);
    explore(false,true);
    sound.bell(440);
    toast('行李車的閘門升起了。煤屑一路撒到車尾的藥箱旁。');
    return;
  }
  if (id === 'railKit' && !has('stowaway')) return block('箱蓋上全是煤煙蛾。先把牠們趕走。');
  if (state.location.map === 'train') {
    const lines: Record<string,string> = {
      windowSon: has('stay') ? '媽說我長高了，袖子得接一截。其實是她記得的那個我，還只有這麼高。' : has('rush') ? '她還記得我怕熱啊。幫我告訴她，我有把領口鬆開。' : '車窗起霧，我就把臉貼上去。這樣月臺上的人，才知道這個位子有人。',
      knitting: '領子拆了，還能織一雙手套。這回讓他把手伸過來，我親自量。',
      supper: has('stay') ? '第一排加一碗湯。七年來，頭一回有人肯動那副筷子。' : '最前面那桌的湯不能盛滿。那孩子一暈車，連窗外的燈都得替他遮上。',
      diner: has('whistle') ? '這次玻璃上是霜。你看，我能在上面寫自己的名字了。' : '那晚我們端著碗從水裡爬上來。水線還在碗沿上，怎麼洗都洗不掉。',
      mailGuard: has('post')
        ? '你聽到了幾聲？我數到第七聲，窗上的回郵地址才消失。'
        : has('cargoBrake')
          ? '閘門既然開了，請把信袋留在這一頭。寄給座位的信，投進西邊那只紅郵筒。'
          : '寄給座位的信，投進西邊那只紅郵筒。東邊的安全閂別亂拉，押運員說行李箱會喘氣。',
    };
    if (lines[id]) return dialogue('note', () => explore(), [[p.name, lines[id]]]);
  }
  if (id === 'ticketChild' || id === 'baggageClerk') {
    const line = id === 'ticketChild'
      ? has('vow1-0')
        ? '售票窗裡的算盤，外頭也能撥！剛剛我把找零算對了，婆婆說明天讓我自己來買票。'
        : has('vow1-1')
          ? '我把薄荷糖放在窗邊了。那個挨家退票的大哥哥，走到我家時都快說不出話了。'
          : '聽見鐘響就跑呀！報時伯伯每次看見我的菜籃，都會把長針往回撥一格。'
      : has('post')
        ? '今天清點退件，第一次少了那一包。原來「第一排靠窗」真的收得到信。'
        : has('stamp')
          ? '紅色的郵車裡有個老郵筒。等列車開門，替我試試它還收不收信吧。'
          : '這裡只收托運的箱子。退回來的信都放在東頭那張桌上，有七封寫著同一個座位。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'stamp' && has(id)) return say(has('post') ? '退信簿上，那七個紅圈都劃掉了。' : '桌上只剩七道淺淺的圓痕。凱爾收好銀幣，望向列車上的郵筒。');
  if (id === 'teller' && has('rush')) return say('她把兩手攏在嘴邊，向車窗呵了一口氣。玻璃上慢慢浮出一隻比她還大的手印。');
  if (id === 'breadEcho' || id === 'netEcho') {
    const line = id === 'breadEcho'
      ? lowTide(state.flags)
        ? '店後那條巷子露出來了！她家只剩一扇門框。她哥哥每回去，都要先在門邊蹲下來。'
        : '四點了，怎麼還沒聞到麵包香？她說等店後的巷子退了水就來。我要替她留兩個。'
      : !has('quayBridge')
        ? '我從船夫家走來補網，總要繞到南邊。替我轉轉北頭的絞盤好嗎？那座便橋收了七年了。'
        : has('vow0-0')
          ? '這兩條繩子是我親手搓的。曬網場保住了，鞦韆也掛回去了。你聽，還在吱呀響呢。'
          : has('vow0-1')
            ? '我把你帶回的種子塞進木板縫裡。今早補網的時候，發現它們開了小白花。'
            : '別踩南灘的碎貝。鳴沙甲循著響聲來，昨天採貝的人連水箱都丟在那裡了。';
    return dialogue('note', () => explore(), [[p.name, line]]);
  }
  if (id === 'quayBridge') {
    if (has(id)) return block('便橋已經放下，可以從漁市直達水閘前的石道。');
    take(id);
    explore(false, true);
    sound.bell();
    toast('絞盤鬆開，便橋落在對岸的石座上。');
    return;
  }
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
  if (id === 'see21' && has('middle21')) return block('翻過去的紙又乖乖待在原處。兩股棉線一長一短，像大手牽著小手。');
  if (id === 'see22' && has('tell22')) return block('鹽罐輕了一點。罐底有兩個字沒被帶走。「師傅」。');
  if (id === 'see23' && has('tell23')) return block('缺口補好了。長桌上擺著兩個乾淨的碗，下一個來的人也有位子坐。');
  if (id === 'see20' && has('tell20')) return block(has('vow3-0') ? '七種筆跡在紙上擠成一團。最後一筆寫著「放涼了再給孩子」。' : '新紙一張張滑出來。小小的鉛筆擱在紙邊，等下一個人拆開。');
  if (id === 'see19' && has('tell19')) return block('牆邊只剩一對小腳印。另一對從北邊追上來，兩行並成一行，往印刷間去了。');
  if (id === 'last19' && has('stand19')) return block('新綁的版繩繃得筆直，紅線沒有再斷。');
  const report = dockReports[id];
  if (report && has(id)) return block(report);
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
    // Reveal the scene alongside the narration, before committing the story.
    if ((beat==='tell' && n>=24) || id === 'tell9' || id === 'tell10' || id === 'tell11' || id === 'tell13' || id === 'tell16' || id === 'tell17' || id === 'tell18' || id === 'tell19' || id === 'tell20' || id === 'tell21' || id === 'tell22' || id === 'tell23') world.build({ ...state, flags: [...state.flags, id] }, all.filter(site => site.id !== id), false, layout.facades);
    return dialogue(id, finishScene, conversation(state, n, beat));
  }
  if (id.startsWith('stash') || id === 'saltCache' || id === 'coalKit') {
    const item = id === 'coalKit' ? 2 : id === 'saltCache' ? 1 : Number(id.slice(5)) % 3;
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
  if (p.art === 'merchant' || id === 'inkMarket') {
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
  if (id === 'snowKit' || id === 'capeKit') {
    if (id === 'capeKit' && !has('cliffFlock')) return block('逐風鴉正在拆吊索築巢。先趕開牠們，才能取下藥箱。');
    if (id === 'snowKit' && !has('frost')) return block('霜背獸正守著鹽岩，還不能靠近巡山隊的藥箱。');
    if (take(id)) {
      state.bag[1] += 2;
      state.bag[2]++;
    }
    explore(false,true);
    sound.bell(700);
    toast((id === 'capeKit' ? '吊索班的藥箱' : '防雪藥箱') + '裡有兩瓶星泉水和一朵復甦花。');
    return;
  }
  if (id === 'bridgeKit' || id === 'dredgeKit' || id === 'railKit') {
    if (take(id)) {
      state.bag[0] += 2;
      state.bag[2]++;
    }
    explore(false, true);
    sound.bell(700);
    toast(id === 'railKit' ? '押運員的藥箱裡有兩瓶月露藥和一朵復甦花。' : id === 'dredgeKit' ? '清淤班的急救箱裡有兩瓶月露藥和一朵復甦花。' : '從防潮油布裡取出月露藥兩瓶、復甦花一朵。');
    return;
  }
  if (p.art === 'box' || p.art === 'herb') {
    if (id === 'bank' && !has('weir')) return block('水位太高，先調整水車。');
    if (id === 'skyCache' && !has('starCrows')) return block('銜星鴉把箱扣銜進了巢。先趕走東臺的鴉群。');
    const loot: Record<string, number> = { bank: 13, box1: 15, box2: 9, box3: 8, skyCache: 30 };
    take(id, 0, p.art === 'box' ? 25 : 0, loot[id]);
    if (id === 'box3') state.bag[2]++;
    explore(false, true);
    sound.bell(700);
    if (id === 'skyCache') toast('取得留星石與 25 星幣。扣回銅榫，東側便橋接上了描星室。');
    else if (id === 'box2') toast('取得守夜人的帽子與 25 星幣，已放下獵舍東側的繩梯。');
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
    toast(lift ? '星火沿石縫亮起，橋心的樹根動了。' : '石頭挪開了。換莉恩點燈。');
    return;
  }
  if (isDevice(id) || id === 'bell' || id === 'weir' || lensIds.includes(id)) {
    if (has(id)) return say(id === 'orrery' ? '五顆星都亮著。沿光橋向北，就是第十三扇門。' : '機關已啟動。');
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
    display.reset();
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
      const loadedVisuals = readVisuals(state.settings);
      Object.assign(visual.occlusion, loadedVisuals.occlusion);
      Object.assign(visual, { ...loadedVisuals, occlusion: visual.occlusion });
      syncVisuals();
      display.reset();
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
  if (key === 'visual' || key === 'setting') {
    if (arg === 'safe' || arg === 'large') state.settings[arg] = !state.settings[arg];
    else {
      if (arg === 'low') {
        visual.quality = visual.quality === 'high' ? 'low' : visual.quality === 'low' ? 'medium' : 'high';
        display.budget.reset(visual.quality);
      }
      const o = visual.occlusion;
      if (arg === 'cutMode') o.mode = o.mode === 'smooth' ? 'dither' : 'smooth';
      if (arg === 'anchor') o.anchor = o.anchor === 'screen' ? 'world' : 'screen';
      if (arg === 'silhouette') o.silhouette = !o.silhouette;
      if (arg === 'resetOcclusion') Object.assign(o, occlusionDefaults);
      if (arg === 'still') visual.reduced = !visual.reduced;
      if (arg === 'cinematic') visual.cinematic = !visual.cinematic;
      if (arg === 'mode') {
        visual.mode = visual.mode === 'tilt' ? 'depth' : visual.mode === 'depth' ? 'off' : 'tilt';
        visual.post = true;
      }
      if (arg === 'reset') Object.assign(visual, preset, { strength: 1, reduced: visual.reduced });
      storeVisuals();
    }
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
    if (workTrial) {
      if (key !== 'work') return;
      const w = workshops[maps[state.location.map].lot!];
      const solved = operate(w, workTrial, n);
      if (w.motif === 'pipes') sound.tone([660,440,220][n], .38);
      if (!solved) {
        if (workTrial.message) sound.tone(146, .16);
        render();
        return;
      }
      const gift = finishWork(state,w);
      workTrial = undefined;
      world.build(state, all, false, layout.facades);
      save();
      const pages: Page[] = [['旁白', houseLine(w, look, state) ?? w.result]];
      if (gift) pages.push([gift[0], gift[2] + '　收到 ' + items[gift[1]] + ' × 1。']);
      return dialogue('note', () => explore(), pages);
    }
    const trace = entryFor(id);
    if (trace?.beat === 'deduce') {
      if (key !== 'deduce') return;
      if (verdict(trace.n, n)) {
        if (id === 'deduce10' || id === 'deduce13' || id === 'deduce16' || id === 'deduce19' || id === 'deduce22') world.build({ ...state, flags: [...state.flags, id] }, all, false, layout.facades);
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
          toast(dockReports[id] ?? (id.startsWith('middle') ? '封印解除 · 中路已架橋' : '封印解除 · 全隊經驗 +4'));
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
  const key = el.dataset.occlusion;
  if (key === 'color') {
    visual.occlusion.color = el.value;
    storeVisuals();
    return;
  }
  if (key === 'strength' || key === 'holeRadius' || key === 'fadeTime' || key === 'roofTime' || key === 'falloff') {
    visual.occlusion[key] = Number(el.value);
    el.nextElementSibling!.textContent = el.value + (el.dataset.unit ?? '');
    storeVisuals();
    return;
  }
  if (el.dataset.visual === 'strength' || el.dataset.visual === 'timeOfDay') {
    visual[el.dataset.visual] = Number(el.value) / 100;
    el.nextElementSibling!.textContent = el.value + '%';
    storeVisuals();
  }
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
  if (k === 'f8' && !e.repeat) {
    e.preventDefault();
    void toggleLensPanel();
    return;
  }
  if (e.target instanceof Element && e.target.closest('.lil-gui')) return;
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
const walkingResident = (id: string) => vigilHands.includes(id) || recipeHands.includes(id) || id === 'flourRunner' || id === 'sortRunner' || id === 'pageTurner' || id === 'passPatrol' || id === 'cedarHand' || id === 'linenRunner' || id === 'bellRunner' || id === 'woolHand' || id === 'iceHand' || id === 'freightHand' || id === 'nightSweeper' || id === 'switchHand' || id === 'mintHand' || id === 'trunkHand' || id === 'coalHand' || id === 'lineHand' || id === 'pilotHand' || id === 'rainTailor' || id === 'waterHand' || id === 'cordHand' || id === 'scaleHand' || id === 'netEcho' || id === 'baggageClerk' || id === 'supper' || id === 'soupRunner' || id === 'binder';
function moveWildlife(dt: number) {
  // Hold a selected encounter still while auto-walk closes the distance.
  if (!destination || (!encounters[destination.id] && !walkingResident(destination.id))) forestTime += dt;
  for (const p of all) {
    if ((!encounters[p.id] && !walkingResident(p.id)) || layout.placements[p.id]) continue;
    const home = maps[state.location.map].sites.find(t => t.id === p.id)!;
    const point = forestPatrol(p.id, home, state.settings.still ? 0 : forestTime);
    if (!point) continue;
    Object.assign(p, point);
    const actor = world.actors.get(p.id);
    if (actor) {
      if (p.id === 'frost') actor.material.map = texture(p.art, 0, p.x < actor.position.x ? 3 : 1);
      if (walkingResident(p.id) || p.id === 'raid12' || p.id === 'raid14' || p.id === 'raid16' || p.id === 'stand16' || p.id === 'raid17' || p.id === 'stand17' || p.id === 'raid18' || p.id === 'stand18' || p.id === 'raid19' || p.id === 'stand19' || p.id === 'raid20' || p.id === 'stand20' || vigilFoes.includes(p.id) || recipeFoes.includes(p.id)) {
        const dx = p.x - actor.position.x;
        actor.userData.walk = (actor.userData.walk ?? 0) + Math.abs(dx);
        actor.material.map = dx ? texture(p.art, Math.floor(actor.userData.walk * 5) % 4, dx > 0 ? 1 : 3) : texture(p.art);
      }
      actor.position.x = p.x;
      actor.position.z = p.z;
    }
    const dot = ui.querySelector('[data-patrol="' + p.id + '"]');
    dot?.setAttribute('cx', String(p.x));
    dot?.setAttribute('cy', String(p.z));
  }
}
function step(dt: number) {
  if (hasPatrols(state.location.map)) moveWildlife(dt);
  const p = state.location;
  cooldown = Math.max(0, cooldown - dt);
  progress = Math.min(1, progress + dt * 5);
  if (progress < 1) return;
  // A moving patrol can pass the same stationary player again after an escape.
  if (avoided && streetIndex(p.map) < 0 && !['glen', 'arch', 'quay', 'locks', 'station', 'train', 'ridge', 'pipes', 'stacks', 'vault', 'dial','spire'].includes(p.map) && !all.some((v) => v.id === avoided && distance(p, v) < 1.1)) avoided = '';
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
  if (avoided && (streetIndex(p.map) >= 0 || ['glen', 'arch', 'quay', 'locks', 'station', 'train', 'ridge', 'pipes', 'stacks', 'vault', 'dial','spire'].includes(p.map)) && !all.some(v => v.id === avoided && distance(n, v) < 1.1)) avoided = '';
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
    const q = p.position.clone().project(world.activeCamera);
    const n = Math.min(100, p.scale.y * world.pixelsPerUnit(p.position) * .56);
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
    const range = hasPatrols(p.map) ? (encounters[t.id] ? 4.5 : 3.1) : 6.6;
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
  if (!document.hidden && !display.suspended && mode !== 'title') {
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
      mode !== 'ending' &&
      !['ending', 'homecoming'].includes(talk?.id ?? '') &&
      !menu && display.begin(delta, dt, talk?.id ?? (look ? 'interaction' : ''),
        talk?.id === 'sunrise' && talk.n >= 4, mode === 'battle')
    ) {
      world.render(state, from, progress, dt, look, talk?.pages[talk.n][0]);
      if (mode === 'explore') markers();
    }
  }
  requestAnimationFrame(frame);
}
async function start() {
  await loadCharacterAtlases();
  world = new Scene(canvas, true, true);
  display = new GameView(world, visual, toast, battleSound);
  canvas.addEventListener('webglcontextlost', stop);
  syncVisuals();
  const params = new URLSearchParams(location.search);
  if (params.has('hd2d-debug') || params.has('debug')) void toggleLensPanel();
  render();
  requestAnimationFrame(frame);
}
void start().catch((error) => {
  console.error(error);
  ui.innerHTML = '<div class="fatal">無法啟動 3D 場景，請確認瀏覽器硬體加速已開啟並重新載入。</div>';
});
