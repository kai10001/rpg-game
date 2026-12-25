import { cover, icon, esc, button } from './cover';
import { applyLayout, loadLayout, defaultLayout, layoutItem } from './map-layout';
import './style.css';
import './hud.css';
import { mapView, mapPoints, mapSymbol } from './map';
import { World } from './world';
import { loadCharacterAtlases, pixelTexture } from './sprites';
import { enemyAttackTiming } from './enemy-motion';
import { dialogueArtKey, ECLIPSE_FORM, enemyArtKey, TRAVELER_ART } from './character-art';
import { AudioDirector } from './audio';
import { ALL_ZONES as ZONES, SKILLS, ITEMS, ENEMIES, ELEMENT_NAMES, LORE, BRIDGE_CLUES, type GameState, type Hero, type HeroId, type ItemId, type Interactable, type Encounter, type ZoneId } from './data';
import { approachRoute, ECHOES, knownEchoes, newGame, has, grantFlag, bridgeClueFlag, completeBridgeQuest, refreshStats, healParty, partyLevel, areaObjects, objective, getObjective, discoverNearby, shouldStopAutoAttack, enemyIntent, enemyThreat, revealedWeaknesses, combatStatuses, closestObject, explorationMarkers, applyItem, saveGame, loadGame, startBattle, currentActor, resolveAction, advanceEnemies, finishBattle, earnsVictoryRewards, type Battle, type Action, type BattleEvent } from './game';
import { EPILOGUE_ZONES, MEDIUM_CHAPTERS, MEDIUM_NOTES, MEDIUM_QUESTS, MEDIUM_TALKS, MEDIUM_TEXT, type StoryStep } from './medium-content';
import { epilogueLines, finishMediumAction, finishQuestStop, finishMediumStep, mediumChapter, mediumDestination, mediumLines, mediumProgress, mediumSteps, nextQuestStop, unlockedRegions } from './medium';
import { boardSaved, boardValues, checkPuzzleBoard, choosePuzzleValue, FIELD_CLUES, nextForestBeacon, PUZZLE_BOARDS, skyAligned, turnValve, VALVES, valveLevel, waterDrained, type PuzzleBoard } from './puzzles';
import { storyShot, type StoryTone } from './story-direction';

type Mode = 'title' | 'explore' | 'dialogue' | 'battle' | 'pause' | 'puzzle' | 'ending';
type Tab = 'journal' | 'party' | 'items' | 'settings' | 'saves' | 'help' | 'shop' | 'map';
const ui = document.querySelector<HTMLDivElement>('#ui')!;
const game = document.querySelector<HTMLDivElement>('#game')!;
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const toastEl = document.querySelector<HTMLDivElement>('#toast')!;
try { applyLayout(loadLayout()); } catch (error) { applyLayout(defaultLayout()); console.warn('改用專案地圖配置', error); }
let world: World;
try { world = new World(canvas); } catch (error) {
  ui.innerHTML = '<div class="fatal"><span>✧</span><h1>星燈尚未亮起</h1><p>無法啟動 WebGL。請開啟瀏覽器的硬體加速後重新載入。</p><button onclick="location.reload()">重新載入</button></div>'; throw error;
}
let hudStamp = 0; // Changes whenever HUD boxes may have moved, so cached measurements are taken again.
function resizeGame() { world.resize(); hudStamp++; }
window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', resizeGame);
new ResizeObserver(resizeGame).observe(game);
const audio = new AudioDirector();
const previewParam = new URLSearchParams(location.search).get('preview') ?? '';
const previewZone = Object.hasOwn(ZONES, previewParam) ? previewParam as ZoneId : undefined;
const previewSaves = new Map<string,string>();
const storage = previewZone ? {
  getItem: (key:string) => previewSaves.get(key) ?? null,
  setItem: (key:string,value:string) => { previewSaves.set(key,value); },
} : { getItem: (key: string) => window.localStorage.getItem(key), setItem: (key: string, value: string) => window.localStorage.setItem(key, value) };
let state = newGame(); let mode: Mode = 'title'; let previousMode: Mode = 'explore'; let tab: Tab = 'journal'; let battle: Battle | null = null;
let battleStart: GameState | null = null; let battleMenu: 'main' | 'skills' | 'items' | 'echoes' | 'target' = 'main'; let pendingAction: Action | null = null;
let autoAttack = false; let nextAutoAttack = 0;
type DialogueChoices = { secondFlag: string; labels: string[]; replies: string[][] };
type Direction = { scene?: string; artScene?: string; target?: { x: number; z: number; id?: string }; offset?: number; reaction?: boolean };
let busy = false; let dialogue: { lines: string[][]; index: number; done?: () => void; atBridge: boolean; choices?: DialogueChoices; direction?: Direction; tone?: StoryTone } | null = null;
let pendingInteraction: (() => void) | undefined;
let nearby = ''; let toastTimer: ReturnType<typeof setTimeout>; let encounterCooldown = 0; let areaTimer: ReturnType<typeof setTimeout>;
let mapTick = 0;
let lastTick = performance.now(); let timeAccumulator = 0; const keys = new Set<string>();
const joystickRadius = 42;
const joystickDeadZone = 8;
const joystick = document.createElement('div');
joystick.className = 'touch-joystick';
joystick.hidden = true;
joystick.setAttribute('aria-hidden', 'true');
joystick.style.setProperty('--joystick-radius', `${joystickRadius}px`);
game.append(joystick);
let touchMove: { id: number; x: number; y: number; dx: number; dz: number } | undefined;
let ignoreCanvasClick = false;
let pressedHit: ReturnType<World['pick']>;
let approach: { path: GameState['position'][]; id: string } | undefined;

function approachObject(id: string) {
  if (mode !== 'explore' || pendingInteraction) return;
  const object = areaObjects(state).find(o => o.id === id);
  if (!object) return;
  clearMovement();
  if (closestObject(state,id)) { interact(object); return; }
  const path = approachRoute(state.position, object, (x,z) => world.canWalk(x,z));
  if (!path?.length) { toast('請從另一側靠近。'); return; }
  approach = {path,id};
  toastEl.classList.remove('visible');
}

function stopJoystick() {
  if (!touchMove) return;
  const { id } = touchMove;
  touchMove = undefined;
  joystick.hidden = true;
  if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}
function clearMovement() {
  approach = undefined; pressedHit = undefined;
  keys.clear();
  if (touchMove) ignoreCanvasClick = true;
  stopJoystick();
}
const portraits: Record<string, string> = {};
const portrait = (kind: string, cls = '') => `<img class="portrait ${cls}" src="${portraits[kind] ?? portraits.lien}" alt=""/>`;
const gauge = (value: number, max: number, kind: string) =>
  `<span class="bar ${kind}" aria-hidden="true"><i style="width:${max > 0 ? value / max * 100 : 0}%"></i></span>`;
function vitals(hero: Hero) {
  return `<span class="hud-vitals">
    <span class="vital-row hp${hero.hp * 10 <= hero.maxHp * 3 ? ' low' : ''}"><span>HP</span>${gauge(hero.hp, hero.maxHp, 'health')}<span><b>${hero.hp}</b><small>/${hero.maxHp}</small></span></span>
    <span class="vital-row mp"><span>MP</span>${gauge(hero.mp, hero.maxMp, 'magic')}<span><b>${hero.mp}</b><small>/${hero.maxMp}</small></span></span>
  </span>`;
}
function toast(message: string) { clearTimeout(toastTimer); toastEl.textContent = message; toastEl.classList.add('visible'); toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 4000); }
function store(slot: 'auto' | 'manual', silent = false) {
  const error = saveGame(storage, slot, state); if (error) toast(error); else if (!silent) toast(slot === 'manual' ? '旅途已記錄。願星燈照亮歸途。' : '進度已自動保存');
}
function autoSave() { store('auto', true); }
function settingsSync() { audio.setVolume(state.settings.volume); world.sync(state); }
function setMode(next: Mode) {
  if (next !== 'battle') autoAttack = false;
  if (next === 'explore' || next === 'battle' || next === 'title' || next === 'ending') {
    pendingInteraction = undefined;
    game.removeAttribute('aria-busy');
    world.endInteraction();
  }
  if (next !== 'explore') toastEl.classList.remove('visible');
  mode = next; clearMovement();
  const inForest = state.zone === 'forest' && next !== 'title' && !(next === 'pause' && previousMode === 'title');
  const score = dialogue?.atBridge || next === 'battle' ? 'guardian'
    : next === 'ending' || has(state, 'ending') ? 'dawn'
    : inForest ? 'forest' : ['waterway','archive','tower','corridor'].includes(state.zone) ? 'memory' : 'journey';
  audio.setScore(score, next === 'battle');
  render();
}
function showArea() {
  const el = document.querySelector('#area-announcement'); if (!el) return; el.classList.add('visible'); clearTimeout(areaTimer); areaTimer = setTimeout(() => el.classList.remove('visible'), state.settings.reducedMotion ? 2000 : 3600);
}
function startNew() {
  const settings = { ...state.settings }; state = newGame(); state.settings = settings; previousMode = 'explore'; battle = null; audio.start(); audio.setVolume(state.settings.volume); world.build(state);
  playMediumStep(mediumSteps(state)[0]);
}
function continueGame(slot: 'auto' | 'manual') {
  const result = loadGame(storage, slot); if (!result.state) { toast(result.error!); return; }
  state = result.state; previousMode = 'explore'; battle = null; world.build(state); settingsSync(); audio.start(); encounterCooldown = 3;
  if (!has(state, 'P00') && state.zone === 'village') { playMediumStep(mediumSteps(state)[0]); return; }
  setMode(has(state, 'C8-06') && !has(state, 'E06') ? 'ending' : 'explore');
  showArea(); toast('歡迎回來，守燈人。');
}
function returnToTitle() {
  autoSave();
  const settings = state.settings;
  state = newGame(); state.settings = settings;
  world.build(state);
  setMode('title');
}
function directDialogue() {
  const direction = dialogue?.direction;
  if (!dialogue || !direction?.scene && !direction?.target) {
    world.stageStory(); audio.stageStory(false); return;
  }
  const id = direction.scene ?? '';
  const [speaker] = dialogue.lines[dialogue.index];
  const target = id === 'P00' ? { x: -3, z: 0 } : id === 'C8-06' ? { x: 0, z: -7 } : direction.target;
  const shot = storyShot(id, direction.reaction ? -1 : dialogue.index + (direction.offset ?? 0), dialogueArtKey(speaker, id), target, target?.id);
  dialogue.tone = shot.tone;
  world.stageStory(shot); audio.stageStory(true, shot.sound);
}
function talk(lines: string[][], done?: () => void, atBridge = false, choices?: DialogueChoices, direction?: Direction) {
  dialogue = { lines, index: 0, done, atBridge, choices, direction };
  directDialogue(); setMode('dialogue');
}
function nextLine(skip = false, choice = 0) {
  if (!dialogue) return;
  if (!skip && dialogue.index < dialogue.lines.length - 1) {
    dialogue.index++;
    if (dialogue.direction?.scene || dialogue.direction?.target) directDialogue(); else audio.effect('confirm');
    render();
  }
  else if (!skip && dialogue.choices) {
    const reply = dialogue.choices.replies[choice];
    if (reply) {
      const { direction, done } = dialogue;
      const flag = dialogue.choices.secondFlag;
      talk([reply], () => {
        if (choice === 1 && !has(state, flag)) state.flags.push(flag);
        done?.();
      }, false, undefined, { ...direction, reaction: true });
    }
  }
  else {
    const { done, atBridge } = dialogue; dialogue = null;
    directDialogue();
    if (atBridge || mode === 'battle') { done?.(); return; }
    setMode('explore'); done?.(); render();
  }
}
function openMenu(next: Tab) {
  if (pendingInteraction || mode !== 'explore' && mode !== 'title') return;
  if (next !== 'shop') world.endInteraction();
  previousMode = mode === 'title' ? 'title' : 'explore'; tab = next; setMode('pause');
}
function closeMenu() { setMode(previousMode); }
function goToRegion(zone: ZoneId) {
  if (zone !== state.zone) {
    state.zone = zone; state.position = { x: 0, z: 8.5 };
    state.checkpoint = { zone, position: { ...state.position } };
    world.build(state); encounterCooldown = 3;
  }
  autoSave(); setMode('explore'); showArea();
}
function restAt(object: Interactable, move = false) {
  healParty(state);
  const position = { x: object.x + 0.8, z: object.z + 1 };
  state.checkpoint = { zone: state.zone, position: world.canWalk(position.x, position.z) ? position : { ...state.position } };
  if (move) state.position = { ...state.checkpoint.position };
  audio.effect('heal');
}
function updateStory() {
  refreshStats(state); world.build(state, true); autoSave(); render();
}
const storyChoices: Record<string, DialogueChoices> = {
  P03: { secondFlag: 'paper-boat', labels: ['學她敲窗 · 削盾', '收下紙船 · 治療'], replies: [
    ['米菈', '兩短一長。聽到就敲回來。這樣我就知道，你們還在路上。'],
    ['米菈', '放在燈裡。你們走累了，就讓船載你們一程。船長准假！'],
  ] },
  'C7-02': { secondFlag: 'asked-echo', labels: ['坐下聽完招呼', '問回音還記得什麼'], replies: [
    ['洛恩', '謝謝你喊我吃飯。這次輪到我起身了。'], ['洛恩', '你記得今天的麵包，卻記不得昨天誰沒能回來。我想帶走的是兩天都真實的記憶。'],
  ] },
  'C7-03': { secondFlag: 'shared-lantern', labels: ['把提燈放在桌上', '問村人誰願接燈'], replies: [
    ['莉恩', '就先放在這裡。我想歇一下，等會兒再和你一起提。'], ['莉恩', '你只會再謝我一次。外面的人會回答，也有人願意替我拿燈。'],
  ] },
};
function playMediumStep(step: StoryStep, object?: Interactable, steps = [step]) {
  const complete = () => {
    if (object?.id.startsWith('beacon') && !state.mechanisms[object.id]) {
      state.mechanisms[object.id] = 1;
      state.xp += 4;
      audio.effect('light');
    }
    for (const part of steps) finishMediumAction(state, part);
    if (step.scene === 'C8-01' && !has(state, 'star-aligned')) { state.flags.push('star-aligned'); state.xp += 24; }
    if (object?.kind === 'lamp') restAt(object);
    if (step.scene === 'C8-06') healParty(state);
    if (step.scene === 'P03') toast(has(state, 'paper-boat') ? '回聲「歸舟」 · 全隊治療，每戰一次' : '回聲「叩窗」 · 全敵護盾減一，每戰一次');
    if (step.scene === 'C3-06') toast('回聲「末班車」 · 喚醒倒下的同伴');
    if (step.scene === 'C6-04') toast('回聲「換班」 · 讓全隊一起防禦');
    if (step.scene === 'P00') toast('點選「守燈婆婆」走近交談，或用 WASD 移動、E 互動。');
    updateStory();
    if (step.scene === 'C8-06') { audio.effect('win'); setMode('ending'); }
    else if (object && mediumDestination(state, object.id) && mediumSteps(state).length === 0) {
      goToRegion(mediumDestination(state, object.id)!);
    }
  };
  const lines = step.scene === 'C2-02' ? steps.flatMap(part => mediumLines(state, part)) : mediumLines(state, step);
  talk(lines, complete, false, storyChoices[step.scene], { scene: step.scene, target: object });
}
let activePuzzle: { board: PuzzleBoard; point: Interactable; feedback: string } | null = null;
function openPuzzle(board: PuzzleBoard, point: Interactable) {
  activePuzzle = { board, point, feedback: '' };
  setMode('puzzle');
  ui.querySelector<HTMLElement>('.puzzle-panel .close-button')?.focus();
}
function closePuzzle() {
  activePuzzle = null;
  setMode('explore');
}
function puzzleAction(action: string, a: string, b: string, control: HTMLButtonElement) {
  if (mode !== 'puzzle' || !activePuzzle) return;
  const { board, point } = activePuzzle;
  if (action === 'puzzle-check') {
    const feedback = checkPuzzleBoard(state, board);
    if (!feedback) {
      autoSave();
      audio.effect('light');
      closePuzzle();
      interact(point);
      if (!dialogue?.direction) toast(board.success);
      return;
    }
    activePuzzle.feedback = feedback;
  } else {
    choosePuzzleValue(state, board, Number(a), Number(b));
    activePuzzle.feedback = '';
    autoSave();
  }
  const scrolled = ui.querySelector('.puzzle-panel .menu-scroll')?.scrollTop ?? 0;
  const hintOpen = ui.querySelector('.puzzle-hint')?.hasAttribute('open') ?? false;
  render();
  const scroll = ui.querySelector('.puzzle-panel .menu-scroll')!;
  ui.querySelector('.puzzle-hint')?.toggleAttribute('open', hintOpen);
  scroll.scrollTop = scrolled;
  ui.querySelector<HTMLElement>(`[data-action="${control.dataset.action}"]`)?.focus({ preventScroll: true });
}
function useFieldMechanism(object: Interactable) {
  const id = object.id;
  const scene = id.startsWith('beacon') ? 'C1-02' : id.startsWith('valve') ? 'C2-02' : 'C8-01';
  const steps = mediumSteps(state).filter(step => step.scene === scene);
  if (!steps.length) {
    toast(has(state, scene) ? '機關已固定。' : objective(state)); return;
  }
  if (scene === 'C1-02') {
    const current = steps.find(step => step.target === id);
    if (state.mechanisms[id] === 1) {
      if (current) playMediumStep(current, object);
      else toast('這盞林燈已亮。');
      return;
    }
    if (nextForestBeacon(state) !== id) {
      toast('燈芯沒有接到根紋的暖意。再讀營地旁的根紋碑。'); return;
    }
    if (current) playMediumStep(current, object);
    return;
  } else if (scene === 'C2-02') {
    turnValve(state, id);
    const balanced = waterDrained(state);
    toast(balanced ? '水流回穩，兩道水閘固定在分流位置。'
      : `分流尺 · 西 ${valveLevel(state, VALVES[0])} 格 · 東 ${valveLevel(state, VALVES[1])} 格。水位仍未平衡。`);
    if (balanced && steps.length) {
      world.sync(state); autoSave(); playMediumStep(steps[0], object, steps); return;
    }
  } else {
    if (!skyAligned(state)) state.mechanisms[id] = ((state.mechanisms[id] ?? 0) + 1) % 4;
    const aligned = skyAligned(state);
    toast(aligned ? '三道星光交會。星盤已固定。' : `這面星盤轉到 ${state.mechanisms[id]} 格。參照觀星碑比對方向。`);
    if (aligned && steps.length) {
      world.sync(state); autoSave(); playMediumStep(steps[0], object, steps); return;
    }
  }
  audio.effect('light'); refreshStats(state); world.sync(state); autoSave(); render();
}
function interactStory(object: Interactable): boolean {
  const step = mediumSteps(state).find(step => !step.battle && step.target === object.id);
  if (step) {
    const board = PUZZLE_BOARDS.find(board => board.scene === step.scene);
    if (board && !boardSaved(state, board)) afterInteractionReveal(() => openPuzzle(board, object));
    else playMediumStep(step, object);
    return true;
  }
  if (object.kind === 'exit' || object.kind === 'back') {
    const destination = mediumDestination(state, object.id);
    if (destination) afterInteractionReveal(() => goToRegion(destination));
    else toast(objective(state));
    return true;
  }
  if (object.id === 'loren-memory') { toast(objective(state)); return true; }
  if (object.kind !== 'story') return false;
  for (const quest of MEDIUM_QUESTS) {
    const stop = nextQuestStop(state, quest);
    if (stop?.point.id !== object.id) continue;
    talk(stop.lines, () => {
      const complete = finishQuestStop(state, quest, object.id);
      updateStory();
      toast(complete ? `支線完成 · ${MEDIUM_TEXT[quest.id].title}${quest.id === 'SQ05' ? ' · 回聲「逆風」' : quest.id === 'SQ11' ? ' · 回聲「歸舟」' : ''}` : '支線已更新 · 查看旅途日誌');
    }, false, undefined, { artScene: stop.point.id });
    return true;
  }
  if (object.id.startsWith('H')) {
    talk(MEDIUM_TEXT[object.id].lines, () => { state.flags.push(object.id); updateStory(); toast(object.id === 'H01' ? '回聲「分食」 · 回復魔力，增進共鳴' : '談心已收錄至旅途日誌。'); });
  } else if (object.id === 'corridor-meal' && has(state, 'C7-02')) {
    talk([['回顧', '這是洛恩離開古橋回音前的回憶。'], ...MEDIUM_TEXT['C7-02'].lines]);
  } else if (object.id === 'corridor-lantern' && has(state, 'C7-03')) {
    talk([['回顧', '莉恩曾在此放下提燈。'], ...MEDIUM_TEXT['C7-03'].lines]);
  } else toast(objective(state));
  return true;
}
function afterInteractionReveal(action: () => void) {
  if (!world.interactionRevealPending) { action(); return; }
  clearMovement();
  pendingInteraction = action;
  game.setAttribute('aria-busy', 'true');
}
function interact(object = closestObject(state)) {
  if (mode !== 'explore' || !object || pendingInteraction) return;
  approach = undefined;
  audio.start(); audio.effect('confirm');
  world.focusInteraction(state.position, object);
  if (world.interactionRevealPending) toastEl.classList.remove('visible');
  if (object.kind === 'chest' || object.kind === 'herb' || object.kind === 'memory' && object.id !== 'loren-memory') {
    afterInteractionReveal(() => useObject(object));
  } else useObject(object);
}
function useObject(object: Interactable) {
  const id = object.id;
  const custom = layoutItem(id);
  if (custom?.text) {
    talk(custom.text.split(/\r?\n/).filter(line => line.trim()).map(line => [custom.label,line]), undefined, false, undefined, {target:object});
    return;
  }
  const clue = FIELD_CLUES[state.zone];
  if (id === clue?.point.id) {
    talk([...clue.clues.map(text => [clue.point.label, text]), ['提示', clue.hint]]);
    return;
  }
  if (object.kind === 'mechanism') { useFieldMechanism(object); return; }
  if (interactStory(object)) return;
  if (id === 'bridge-lantern') {
    const hero = state.leaderId; const flag = bridgeClueFlag(hero);
    if (has(state, flag)) { toast('這條線索已收錄。換另一位旅人帶隊，可再看看這盞燈。'); return; }
    talk(BRIDGE_CLUES[hero].lines, () => { state = grantFlag(state, flag); autoSave(); toast('線索已收錄 · 橋上未響的鈴'); });
    return;
  }
  if (object.kind === 'lore') {
    talk((LORE[id] ?? MEDIUM_TEXT[id]).lines, () => {
      state = grantFlag(state, id);
      if (object.takeOnRead) world.sync(state);
      autoSave(); toast(object.takeOnRead ? '已拾取，內容已收錄至旅途日誌。' : '記憶已收錄至旅途日誌。');
    });
    return;
  }
  if (object.kind === 'lamp') {
    afterInteractionReveal(() => {
      restAt(object, true); autoSave(); toast('在星燈旁稍作歇息。生命與魔力已恢復，進度已保存。'); render();
    });
    return;
  }
  if (object.kind === 'chest') {
    if (has(state, id)) { toast('箱子已經空了，旅途還有許多驚喜。'); return; }
    state = grantFlag(state, id, s => { s.gold += 20; s.inventory.potion += 2; s.inventory.ether++; });
    audio.effect('light'); toast('獲得 20 枚星幣、月露藥 ×2、星泉水 ×1'); world.sync(state); autoSave(); render(); return;
  }
  if (object.kind === 'herb') {
    if (has(state, id)) return; state = grantFlag(state, id); world.sync(state); autoSave(); toast(`採到月露草（${[1, 2, 3].filter(n => has(state, `herb-${n}`)).length} / 3）。帶回給守燈婆婆吧。`); render(); return;
  }
  if (object.kind === 'memory') {
    if (has(state, id)) { toast('這段記憶，已好好收藏在心裡。'); return; }
    state = grantFlag(state, id); world.sync(state); autoSave(); audio.effect('light');
    talk([['莉恩', '一枚刻著小風鈴的墜飾……米菈說過，那是她母親留下的東西。'], ['洛恩', '替她帶回去吧。有些失去，是可以找回來的。']]); return;
  }
  if (id === 'merchant') { afterInteractionReveal(() => openMenu('shop')); return; }
  if (id === 'elder') {
    if (!has(state, 'bridge-reward') && (has(state, bridgeClueFlag('lien')) || has(state, bridgeClueFlag('loren')))) {
      talk([['守燈婆婆', '那串鈴啊……最後一個過橋的人會搖兩短一長，告訴守橋人：你也可以回家了。後來，再也沒有人替他搖那串鈴。'],
        ['洛恩', '難怪它一直守著。這一次，我們會告訴它，路上已經沒有人落下。'],
        ['守燈婆婆', '帶上這些補給。無論你們用什麼辦法過橋，記得替我向它道聲謝。']],
      () => { state = completeBridgeQuest(state); autoSave(); toast('橋上未響的鈴 · 叩窗回聲、月露藥 ×2、星泉水 ×1'); });
    } else if ([1, 2, 3].every(n => has(state, `herb-${n}`)) && !has(state, 'herb-reward')) {
      talk([['守燈婆婆', '這是……三株月露草？太好了，這下村裡的孩子都有藥喝了。'], ['守燈婆婆', '這枚月露護符送給你。別只照顧別人，也要照顧自己呀。']], () => { state = grantFlag(state, 'herb-reward', s => { s.party[0].accessory = 'moon-charm'; s.inventory.potion += 3; }); refreshStats(state); autoSave(); toast('支線完成：一捧月露。莉恩裝備月露護符，生命上限 +25。'); });
    } else {
      state = grantFlag(state, 'herb-quest'); autoSave(); talk([['守燈婆婆', has(state, 'ending') ? '你聽，鐘聲又和從前一樣了。不，是比從前還要溫柔呢。' : '森林裡有三株發光的月露草，若順路看見，替婆婆帶回來好嗎？'], ['守燈婆婆', '北邊是森林，穿過古橋就是水道。記住，防禦能恢復魔力，星燈能讓你重新出發。']]);
    }
    return;
  }
  if (id === 'child') {
    if (has(state, 'pendant') && !has(state, 'pendant-reward')) {
      talk([['米菈', '是媽媽的風鈴墜飾！我以為再也找不到了……謝謝你們。'], ['米菈', '這顆記憶石送給騎士哥哥。媽媽說，想念一個人的時候，星星也會聽見。']], () => { state = grantFlag(state, 'pendant-reward', s => { s.party[1].accessory = 'memory-charm'; s.inventory.ether += 3; s.inventory.revive++; }); refreshStats(state); autoSave(); toast('支線完成：水底的風鈴。洛恩裝備記憶石，魔力上限 +10。'); });
    } else {
      state = grantFlag(state, 'pendant-quest'); autoSave(); talk([['米菈', has(state, 'pendant-reward') ? '我把風鈴掛在窗邊了。你們回來的時候，它一定會響！' : '我把媽媽的墜飾弄丟在沉星水道了……它是銀色的，上面刻著小風鈴。'], ['莉恩', has(state, 'ending') ? '妳準備好以後，我們一起去看山上的花。' : '交給我們吧。等天亮了，一起去看山上的花。']]);
    }
  }
}
function beginBattle(encounter: Encounter) {
  if (mode !== 'explore') return;
  if (encounter.required || encounter.id === 'f1' && !has(state, 'C1-01')) {
    const step = mediumSteps(state).find(step => step.battle && step.target === encounter.id);
    if (!step) { toast(objective(state)); encounterCooldown = 3; return; }
    const lines = mediumLines(state, step);
    const split = battleLineSplit[step.scene] ?? lines.length;
    const atBridge = step.scene === 'C1-05';
    if (atBridge) audio.effect('bell');
    talk(lines.slice(0, split), () => enterBattle({ ...encounter, required: true }), atBridge, undefined, { scene: step.scene, target: encounter });
    return;
  }
  enterBattle(encounter);
}
function enterBattle(encounter: Encounter) {
  autoAttack = false; battleStart = structuredClone(state); battle = startBattle(state, encounter); battleMenu = 'main'; pendingAction = null;
  world.showBattle(battle); world.syncBattle(battle); busy = true; setMode('battle'); void enemyTurns();
}
async function enemyTurns() {
  if (!battle) return;
  try {
    const result = advanceEnemies(battle); await feedback(result.events, result.battle);
    battle = result.battle; world.syncBattle(battle);
    if (battle.status === 'victory') audio.effect('win');
  } finally { busy = false; nextAutoAttack = performance.now() + 350; if (battle?.status !== 'active') autoAttack = false; render(); }
}
async function battleAction(action: Action) {
  if (!battle || busy || battle.status !== 'active') return;
  const result = resolveAction(battle, action, partyLevel(state)); if (result.error) { toast(result.error); return; }
  if (action.kind === 'echo') audio.stageStory(false, 'reply');
  const commandHadFocus = ui.querySelector('.battle-commands')?.contains(document.activeElement);
  battleMenu = 'main'; pendingAction = null; busy = true; render();
  try {
    await feedback(result.events, result.battle); battle = result.battle; world.syncBattle(battle); render();
    await enemyTurns();
  } finally {
    busy = false; nextAutoAttack = performance.now() + 350;
    if (battle?.status !== 'active') autoAttack = false;
    render();
    if (commandHadFocus && document.activeElement === document.body) focusBattleCommand();
  }
}
async function feedback(events: BattleEvent[], nextBattle: Battle) {
  const pause = (ms: number) => new Promise<void>(done => setTimeout(done, ms));
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const log = ui.querySelector('.battle-log');
    if (log) log.textContent = event.text;
    if (event.target && (event.type === 'damage' || event.type === 'heal')) {
      const effect = event.effect ?? (event.type === 'heal' ? 'heal' : 'slash');
      const hits = new Map([[event.target, event.amount]]);
      if (event.enemyMove === 'sweep' || effect === 'resonance') {
        while (events[i + 1]?.source === event.source && events[i + 1]?.type === 'damage'
          && (event.enemyMove === 'sweep' ? events[i + 1].enemyMove === 'sweep' : events[i + 1].effect === 'resonance')) {
          const hit = events[++i];
          if (hit.target) hits.set(hit.target, (hits.get(hit.target) ?? 0) + (hit.amount ?? 0));
        }
      }
      const still = world.reducedBattleMotion;
      world.attackEffect(event.source, event.target, effect, event.enemyMove); audio.combat(effect, 'cast');
      await pause(still ? 0 : enemyAttackTiming.impact);
      audio.combat(effect);
      for (const [target, amount] of hits) {
        world.hitEffect(target, effect, event.source, false, event.enemyMove === 'sweep');
        if (amount !== undefined) world.numberEffect(target, amount, event.type === 'heal');
      }
      await pause(still ? 60 : 400);
    } else if (event.text.includes('進入第二階段')) {
      world.syncBattle(nextBattle);
      await new Promise<void>(resolve => {
        dialogue = {
          lines: MEDIUM_TEXT['C8-04'].lines, index: 0, done: resolve, atBridge: false,
          direction: { scene: 'C8-04', target: { id: 'enemy-0', x: 3.4, z: .15 } },
        };
        directDialogue(); render();
      });
    } else if (event.type === 'break' && event.target) {
      audio.combat('break'); world.hitEffect(event.target, 'resonance', undefined, true);
      if (event.text.includes('根鬚橫掃')) toast(event.text);
      else toast('破盾 · 下一次行動取消，受到傷害增加 60%');
    }
  }
}
function setLeader(id: HeroId, focusCard = false) {
  if (mode !== 'explore' || pendingInteraction || !['lien','loren'].includes(id)) return;
  state.leaderId = id; clearMovement(); world.setLeader(state); autoSave(); render();
  if (focusCard) ui.querySelector<HTMLButtonElement>(`[data-action="leader:${id}"]`)?.focus({preventScroll:true});
}
function autoAttackBlocked() {
  if (!battle || !shouldStopAutoAttack(battle.heroes,state.settings.autoStopLowHp)) return false;
  autoAttack = false; toast('隊員生命低於或等於 30%，已停止自動攻擊。請治療或關閉低血量保護。'); render(); return true;
}
function toggleAutoAttack() {
  if (dialogue || mode !== 'battle' || battle?.status !== 'active') return;
  if (!autoAttack && autoAttackBlocked()) return;
  autoAttack = !autoAttack; nextAutoAttack = performance.now() + 350; battleMenu = 'main'; pendingAction = null; render();
}
function prepareAction(action: Action) {
  if (busy) return;
  autoAttack = false; pendingAction = action;
  const skill = SKILLS.find(s => s.id === action.id);
  if (action.kind === 'guard' || action.kind === 'escape' || action.kind === 'resonance' || skill?.target === 'all' || skill?.target === 'self') battleAction(action);
  else { battleMenu = 'target'; renderBattleMenu(); }
}
function renderBattleMenu() {
  render();
  focusBattleCommand();
}
function focusBattleCommand() {
  const commands = ui.querySelector('.battle-commands');
  const first = commands?.querySelector<HTMLButtonElement>(':is(.command, .skill-command, .target-command, .battle-result button):not(:disabled)');
  (first ?? commands?.querySelector<HTMLButtonElement>('[data-action="battle:back"]'))?.focus();
}
const battleLineSplit: Record<string, number> = { 'C1-01': 4, 'C1-05': 4, 'C2-04': 3, 'C3-04': 3, 'C4-03': 3 };
function endBattle() {
  if (!battle) return;
  if (battle.status === 'defeat') return;
  const won = battle.status === 'victory'; const id = battle.encounter.id;
  state = finishBattle(state, battle);
  if (!won) state.position.z = Math.min(10, state.position.z + 2.5);
  battle = null; battleStart = null; encounterCooldown = 4;
  if (won) {
    const step = mediumSteps(state).find(step => step.battle && step.target === id);
    if (step) {
      finishMediumAction(state, step);
      const phaseTwo = mediumSteps(state).find(step => step.scene === 'C8-04');
      if (phaseTwo) finishMediumAction(state, phaseTwo);
      world.build(state); autoSave(); setMode('explore');
      const lines = mediumLines(state, step);
      const split = battleLineSplit[step.scene] ?? lines.length;
      const after = lines.slice(split);
      if (id === 'forest-elite' && has(state, 'bridge-reward')) {
        after.push(['洛恩', '兩短一長。橋上的人都到家了。守橋人，辛苦了。'],
          ['旁白', '古橋的鈴輕響一聲，根鬚落回河畔。']);
      }
      const message = id === 'forest-elite' ? '獲得第一縷星火，兩人的武器已強化。' : '戰鬥勝利。旅途進度已保存。';
      if (after.length) {
        talk(after, () => toast(message), false, undefined, {
          scene: step.scene, offset: split, target: ZONES[state.zone].encounters.find(encounter => encounter.id === id),
        });
      } else toast(message);
      return;
    }
  }
  world.build(state); setMode('explore');
  if (won) { autoSave(); toast('戰鬥勝利。生命與魔力略微恢復，進度已保存。'); }
}
function recoverBattle(retry: boolean) {
  if (!battleStart || !battle) return; autoAttack = false; const encounter = battle.encounter; const settings = { ...state.settings };
  if (retry) { state = structuredClone(battleStart); state.settings = settings; battle = startBattle(state, encounter); world.showBattle(battle); world.syncBattle(battle); battleMenu = 'main'; busy = true; render(); void enemyTurns(); }
  else { state = structuredClone(battleStart); state.settings = settings; state.zone = state.checkpoint.zone; state.position = { ...state.checkpoint.position }; healParty(state); battle = null; battleStart = null; world.build(state); encounterCooldown = 4; autoSave(); setMode('explore'); toast('星燈仍在等你。探索進度已保留。'); }
}
function nextEpilogue() {
  const index = EPILOGUE_ZONES.findIndex((_, index) => !has(state, `E0${index + 1}`));
  if (index < 0) { setMode('explore'); return; }
  const id = `E0${index + 1}`;
  goToRegion(EPILOGUE_ZONES[index]);
  const target = areaObjects(state).find(object => object.id === ['elder', 'child', 'station-chief', 'highland-workshop', 'archive-host', 'elder'][index]);
  talk(epilogueLines(state, id), () => {
    state.flags.push(id); autoSave(); setMode('ending');
  }, false, undefined, { scene: id, target });
}
const playTime = () => `${Math.floor(state.playSeconds / 3600).toString().padStart(2, '0')} : ${Math.floor(state.playSeconds / 60 % 60).toString().padStart(2, '0')}`;
function hud() {
  const z = ZONES[state.zone];
  const chapterTitle = mediumChapter(state)?.title ?? (has(state, 'E06') ? '黎明之後' : '返鄉尾聲');
  const dawn = has(state, 'ending');
  return `<header class="hud-top">
    <div class="hud-context">
      <div class="location"><span class="location-symbol">${icon('lantern')}</span><div><span class="eyebrow">${chapterTitle}</span><h1>${z.name}</h1></div></div>
      <aside class="quest-widget" aria-label="當前目標">
        <div class="quest-heading"><span>${icon('star')} ${dawn ? '旅途餘韻' : '當前目標'}</span></div>
        <p>${esc(objective(state))}</p>
      </aside>
    </div>
    <div class="moon-phase">${icon(dawn ? 'sun' : 'moon')} <span>${dawn ? '黎明' : '月蝕前夕'}</span></div>
    <nav class="hud-nav" aria-label="遊戲選單">${navButton('book', '任務日誌', 'journal', 'J')}${navButton('people', '旅人隊伍', 'party', 'C')}${navButton('bag', '旅途行囊', 'items', 'I')}${navButton('gear', '設定與存檔', 'settings', 'Esc')}</nav>
  </header>
  <div id="world-markers"></div><div class="area-announcement" id="area-announcement"><span class="eyebrow">${chapterTitle}</span><h2>${z.name}</h2><p>${z.description}</p></div>
  <div class="hud-tools">
    ${button('互動', 'interact', 'touch-interact')}
    <aside class="minimap">
      <button class="minimap-trigger" data-action="menu:map" aria-label="展開 M" title="開啟區域地圖 (M)">
        <span class="minimap-head">${icon('map')} <span>地圖</span><kbd>M</kbd></span>
        <span data-map-view>${mapView(state,world)}</span>
      </button>
    </aside>
    <div class="key-guide"><span><kbd>WASD</kbd> 移動</span><span><kbd>E</kbd> 互動</span></div>
  </div>
  <footer class="hud-bottom"><div class="party-strip">${state.party.map(hero => {
    const leader = hero.id === state.leaderId;
    return `<button class="hero-chip${leader ? ' is-leader' : ''}${hero.hp <= 0 ? ' fallen' : ''}" data-action="leader:${hero.id}" aria-pressed="${leader}" aria-label="設${hero.name}為帶隊角色" aria-description="生命 ${hero.hp}／${hero.maxHp}，魔力 ${hero.mp}／${hero.maxMp}">
      ${portrait(hero.id)}<span class="hero-readout"><span class="hero-name">${hero.name}<small>${hero.hp <= 0 ? '倒地' : leader ? '帶隊' : `Lv. ${partyLevel(state)}`}</small></span>${vitals(hero)}</span>
    </button>`;
  }).join('')}</div></footer>
  <div id="interaction" class="interaction"></div><div class="touch-controls" aria-label="觸控移動"><div class="direction-pad">${[['w','↑','向上移動'],['a','←','向左移動'],['s','↓','向下移動'],['d','→','向右移動']].map(([key,symbol,label])=>`<button data-move="${key}" aria-label="${label}">${symbol}</button>`).join('')}</div></div>`;
}
function navButton(name: string, label: string, next: Tab, shortcut: string) { return `<button class="nav-icon" data-action="menu:${next}" aria-label="${label}" title="${label} (${shortcut})">${icon(name)}<small>${shortcut}</small></button>`; }
function titleScreen() {
  const available = !!loadGame(storage, 'auto').state || !!loadGame(storage, 'manual').state;
  return cover(available, true);
}
function dialoguePanel() {
  if (!dialogue) return ''; const [speaker, text] = dialogue.lines[dialogue.index];
  const speakerKind = dialogueArtKey(speaker, dialogue.direction?.artScene ?? dialogue.direction?.scene);
  const hero = speakerKind === 'lien' || speakerKind === 'loren';
  const kind = hero ? speakerKind : layoutItem(dialogue.direction?.target?.id ?? '')?.actor ?? speakerKind;
  const end = dialogue.index === dialogue.lines.length - 1;
  const next = end && dialogue.choices
    ? dialogue.choices.labels.map((label, index) => button(esc(label), `dialogue:choice:${index}`, 'dialogue-next')).join('')
    : button(`${end ? '繼續旅程' : '繼續'} <kbd>E</kbd> ${icon('arrow')}`, 'dialogue:next', 'dialogue-next');
  const scene = dialogue.direction?.scene;
  const caption = !dialogue.atBridge && scene && MEDIUM_TEXT[scene]?.title;
  const art = `<div class="dialogue-art ${hero ? speakerKind : ''}">${kind ? portrait(kind) : icon('star')}</div>`;
  return `<div class="dialogue-scrim"></div><section class="dialogue-panel" role="dialog" aria-label="${esc(speaker)}的對話" aria-modal="true">${art}<div class="dialogue-body"><div class="dialogue-heading"><h2>${esc(speaker)}</h2><span>${dialogue.index + 1} / ${dialogue.lines.length}</span></div><p tabindex="0" aria-label="對話內容">${esc(text)}</p><div class="dialogue-footer">${button('略過對話 <kbd>Esc</kbd>', 'dialogue:skip', 'text-button')}${next}</div></div></section>${caption ? `<div class="story-caption" aria-hidden="true"><span>${esc(ZONES[state.zone].name)}</span><strong>${esc(caption)}</strong></div>` : ''}`;
}
function bridgeIntro() {
  return `<div class="bridge-title"><span class="eyebrow">螢光森林 · 古橋</span><strong>古橋守木</strong><span>✧</span></div>`;
}
function modalPanel() {
  const tabs: [Tab, string, string][] = [['map','區域地圖','pin'], ['journal', '旅途日誌', 'book'], ['party', '旅人隊伍', 'people'], ['items', '旅途行囊', 'bag'], ['saves', '星燈記錄', 'save'], ['settings', '旅途設定', 'gear'], ['help', '操作指南', 'star']];
  const title = tab === 'shop' ? '行腳商人的小鋪' : tabs.find(t => t[0] === tab)![1];
  return `<div class="modal-scrim"></div><section class="menu-panel" role="dialog" aria-modal="true" aria-label="${title}"><aside class="menu-sidebar"><div class="menu-brand">${icon('star')}<span>星燈紀行</span></div>${tabs.map(([key, label, symbol]) => button(`${icon(symbol)} ${label}`, `tab:${key}`, tab === key ? 'tab active' : 'tab', previousMode === 'title' && ['map', 'journal', 'party', 'items'].includes(key))).join('')}<div class="sidebar-bottom">${icon('moon')}<span>願微光，指引歸途</span></div></aside><div class="menu-main"><header class="menu-heading"><div><h2>${title}</h2></div>${button(icon('close'), 'close', 'close-button')}</header><div class="menu-scroll">${menuContent()}</div><footer class="menu-footer"><span>${icon('star')} ${state.gold} 星幣</span><span>旅途時間 ${playTime()}</span><span><kbd>Esc</kbd> 返回</span></footer></div></section>`;
}
function menuContent(): string {
  if (tab === 'map') return `<p class="menu-intro">${objective(state)}</p><div data-map-view class="large-map">${mapView(state,world)}</div><div class="map-legend">● 玩家　<span>★ 主線</span>　<span class="map-npc">◆ 村民</span>　<span class="map-shop">■ 商店</span>　<span class="map-lamp">● 星燈</span><br>北方朝上；道路與障礙完整顯示。收藏物接近四個單位後揭露。</div>${travelMenu()}<ul class="map-points">${mapPoints(state).map(o=>`<li>${mapSymbol(o.kind, o.id, getObjective(state).targetIds.includes(o.id))} ${esc(o.label)}${has(state,o.id)?'（已讀）':''}</li>`).join('')}</ul>`;

  if (tab === 'journal') return storyJournal();
  if (tab === 'party') return `<div class="party-cards">${state.party.map(h => `<article class="party-card"><div class="character-art ${h.id}">${portrait(h.id)}</div><div class="character-info"><span class="eyebrow">${h.id === 'lien' ? 'THE LANTERN KEEPER' : 'THE FORGOTTEN KNIGHT'}</span><h3>${h.name}<small>${h.id === state.leaderId ? '帶隊 · ' : ''}Lv. ${partyLevel(state)}</small></h3><p>${h.id === 'lien' ? '「只要還有人記得，燈火就不會熄滅。」' : '「這一次，我不會再獨自守燈。」'}</p><div class="stat-grid"><span>生命 <b>${h.hp} / ${h.maxHp}</b></span><span>魔力 <b>${h.mp} / ${h.maxMp}</b></span><span>攻擊 <b>${h.atk}</b></span><span>防禦 <b>${h.def}</b></span><span>速度 <b>${h.speed}</b></span><span>經驗 <b>${state.xp}</b></span></div><div class="equipment"><span>${icon('sword')} ${has(state, 'weapon-upgrade') ? '星火強化 · ' : ''}${h.id === 'lien' ? '守燈人的提燈' : '刻名的古劍'}</span><span>${icon('star')} ${h.accessory === 'moon-charm' ? '月露護符 · HP +25' : h.accessory === 'memory-charm' ? '記憶石 · MP +10' : '尚未裝備飾品'}</span></div><h4 class="section-label">旅人技能</h4>${SKILLS.filter(s => s.owner === h.id).map(s => `<div class="skill-row ${s.level > partyLevel(state) ? 'locked' : ''}"><span>${s.name}<small>${s.description}</small></span><b>${s.level > partyLevel(state) ? `Lv.${s.level} 解鎖` : `${s.cost} MP`}</b></div>`).join('')}</div></article>`).join('')}</div>`;
  if (tab === 'items' || tab === 'shop') return `<p class="menu-intro">${tab === 'shop' ? '「東西不多，但每一件都能讓旅途安心些。星燈旁休息免費，別忘了！」' : '留給漫漫長夜的一點準備。選擇道具，再選擇使用的旅人。'}</p><div class="inventory-list">${(Object.keys(ITEMS) as ItemId[]).map(id => `<article class="inventory-item"><div class="item-icon ${id}">${icon(id === 'revive' ? 'leaf' : id === 'ether' ? 'star' : 'bag')}</div><div><h3>${ITEMS[id].name}<small>持有 ${state.inventory[id]}</small></h3><p>${ITEMS[id].description}</p></div><div class="item-actions">${tab === 'shop' ? button(`購買 · ${ITEMS[id].price} 星幣`, `buy:${id}`, 'outline-button', state.gold < ITEMS[id].price) : state.party.map(h => button(`給${h.name}`, `use:${id}:${h.id}`, 'outline-button', state.inventory[id] <= 0 || (id === 'revive' ? h.hp > 0 : h.hp <= 0 || (id === 'potion' ? h.hp === h.maxHp : h.mp === h.maxMp)))).join('')}</div></article>`).join('')}</div>${tab === 'shop' ? '<p class="footnote">旅途的小提醒：守橋菁英也會留下補給。藍色星燈可以完全恢復生命與魔力。</p>' : ''}`;
  if (tab === 'saves') return `<p class="menu-intro">把此刻的星光，好好收藏。每個欄位獨立保存；自動記錄不會覆蓋手動記錄。</p>${(['auto', 'manual'] as const).map(slot => {
    const loaded = loadGame(storage, slot); const s = loaded.state;
    return `<article class="save-slot">${icon('save')}<div><span class="eyebrow">${slot === 'auto' ? 'AUTO SAVE' : 'MANUAL SAVE'}</span><h3>${slot === 'auto' ? '沿途的星光' : '親手留下的記號'}</h3><p>${s ? `${ZONES[s.zone].name} · Lv.${partyLevel(s)} · ${Math.floor(s.playSeconds / 60)} 分鐘` : loaded.error}</p></div><div>${button('讀取記錄', `load:${slot}`, 'outline-button', !s)}${slot === 'manual' && previousMode !== 'title' ? button('寫下此刻', 'save', 'outline-button') : ''}</div></article>`;
  }).join('')}<p class="footnote">進度保存在此瀏覽器。清除網站資料將移除記錄；不同裝置不會同步。</p>`;
  if (tab === 'settings') return `<p class="menu-intro">用適合自己的步調，走完這段旅程。</p><div class="setting-row"><div><h3>${icon('sound')} 星光的聲音</h3><p>調整音樂與音效的音量</p></div><label class="volume-control"><input aria-label="音量" type="range" id="volume" min="0" max="100" value="${Math.round(state.settings.volume * 100)}"/><output>${Math.round(state.settings.volume * 100)}%</output></label></div><div class="setting-row"><div><h3>${icon('sun')} 光影品質</h3><p>高畫質開啟陰影、泛光與螢火粒子</p></div><div class="segmented">${button('輕盈', 'quality:low', state.settings.quality === 'low' ? 'selected' : '')}${button('細緻', 'quality:high', state.settings.quality === 'high' ? 'selected' : '')}</div></div><div class="setting-row"><div><h3>${icon('leaf')} 減少動態效果</h3><p>固定劇情鏡頭與光效，停用角色浮動並縮短戰鬥等待</p></div><button class="toggle ${state.settings.reducedMotion ? 'on' : ''}" role="switch" aria-label="減少動態效果" aria-checked="${state.settings.reducedMotion}" data-action="motion"><i></i></button></div>${previousMode !== 'title' ? `<div class="setting-row"><div><h3>${icon('save')} 手動記錄</h3><p>將目前的旅程寫入手動存檔</p></div>${button('保存進度', 'save', 'outline-button')}</div><div class="setting-row"><div><h3>回到標題畫面</h3><p>返回前會先自動保存目前進度</p></div>${button('返回標題', 'title', 'text-button')}</div>` : ''}<div class="setting-row"><div><h3>低血量時停止自動攻擊</h3><p>任一隊員 HP ≤30%（含倒地）時停止；不自動補血。</p></div><button class="toggle ${state.settings.autoStopLowHp ? 'on' : ''}" role="switch" aria-label="低血量時停止自動攻擊" aria-checked="${state.settings.autoStopLowHp}" data-action="lowhp"><i></i></button></div><div class="settings-note">${icon('moon')} <p>所有星燈都能完全恢復隊伍。這是一段可以安心探索、隨時歇息的旅程。</p></div>`;
  return `<div class="help-grid"><article><span class="eyebrow">01 / EXPLORE</span><h3>循著燈火，往前走</h3><p><kbd>W A S D</kbd> 或方向鍵：依畫面方向移動<br><kbd>E</kbd> 或 <kbd>Enter</kbd>：互動、推進對話<br><kbd>Tab</kbd> 切換帶隊（未聚焦按鈕時）<br><kbd>M</kbd> 地圖　<kbd>J</kbd> 任務　<kbd>C</kbd> 隊伍　<kbd>I</kbd> 行囊<br><kbd>Esc</kbd> 略過整段對話、暫停或返回選單</p></article><article><span class="eyebrow">02 / BATTLE</span><h3>讓弱點，成為轉機</h3><p>依速度輪流行動，點擊指令與目標。按 A 或戰鬥右上角按鈕切換自動普通攻擊；按 Esc 停止。命中弱點可削減護盾，破盾會讓敵人跳過下一次行動並受到額外傷害。古橋守木的弱點需試探，蓄力可用破盾打斷。</p></article><article><span class="eyebrow">03 / RESONANCE</span><h3>兩個人的光</h3><p>每次行動都會累積共鳴。共鳴滿 100 且兩人存活時，可以施放聯手技。從旅人身上收集的回聲每場可用一次，不消耗回合。到日誌查閱來源。防禦恢復 4 MP，也能減少傷害。</p></article><article><span class="eyebrow">04 / REST</span><h3>總有一盞燈，等你回來</h3><p>藍色星燈提供免費休息與自動記錄。一般戰鬥可以逃跑；失敗能重試，或保留探索進度回到星燈。</p></article></div><p class="footnote">點選場景中的名牌可自動走近並互動，途中可用方向鍵中止，也可能遇敵。觸控時，單指按住場景並往想走的方向拖曳。拖得越遠走得越快，放開就停止。也可使用畫面方向鍵，靠近人物或物件後點「互動」。</p>`;
}
function travelMenu() {
  return `<h3 class="section-label">區域接駁</h3><div class="inline-actions regional-travel">${unlockedRegions(state).map(zone =>
    button(ZONES[zone].name, `travel:${zone}`, 'outline-button', zone === state.zone)
  ).join('')}</div>`;
}
function storyJournal() {
  const chapter = mediumChapter(state);
  const completed = mediumProgress(state);
  const notes = { ...LORE, ...Object.fromEntries(MEDIUM_NOTES.map(([id]) => [id, MEDIUM_TEXT[id]])) };
  const read = Object.entries(notes).filter(([id]) => has(state, id));
  const echoes = knownEchoes(state);
  const talks = MEDIUM_TALKS.filter(([id]) => has(state, id));
  const entry = (note: { title: string; lines: string[][] }) => `<details><summary>${esc(note.title)}</summary>${note.lines.map(([speaker, text]) => `<p><b>${esc(speaker)}</b>${esc(text)}</p>`).join('')}</details>`;
  const epilogue = has(state, 'C8-06') && !has(state, 'E06') ? button('續讀返鄉尾聲', 'epilogue', 'outline-button') : '';
  return `<div class="chapter-card"><span class="eyebrow">主線 · ${completed} / 54 場</span><h3>${chapter?.title ?? '返鄉尾聲'}</h3><p>${esc(objective(state))}</p><div class="progress-track"><i style="width:${completed / 54 * 100}%"></i></div>${epilogue}</div>
  <h3 class="section-label">提燈裡的回聲 · ${echoes.length} / ${ECHOES.length}</h3>
  <p class="menu-intro">每場戰鬥可喚起一次回聲，不消耗回合或魔力。</p>
  <div class="lore-notes">${ECHOES.map(e => `<details><summary>${echoes.includes(e) ? '✦' : '◇'} ${e.name} · ${e.effect}</summary><p>${e.source}</p></details>`).join('')}</div>
  <h3 class="section-label">旅途的足跡</h3><div class="chapter-list">${MEDIUM_CHAPTERS.map((item, i) => {
    const last = item.groups.at(-1)![0].scene;
    const complete = has(state, last);
    return `<div class="chapter-row ${chapter === item ? 'current' : ''}"><span class="chapter-number">0${i}</span><div><h4>${item.title}</h4><p>${complete ? item.result : ZONES[item.zone].name}</p></div><span>${complete ? '已完成' : chapter === item ? '旅途之中' : '待探訪'}</span></div>`;
  }).join('')}</div>
  <h3 class="section-label">拾回的記憶 · ${read.length} / 24</h3><div class="lore-notes">${read.map(([, note]) => entry(note)).join('') || '<p class="footnote">沿途的碑文與舊物，藏著山城的往事。</p>'}</div>
  <h3 class="section-label">星燈旁的談心 · ${talks.length} / 8</h3><div class="lore-notes">${talks.map(([id]) => entry(MEDIUM_TEXT[id])).join('') || '<p class="footnote">旅途中可在星燈附近與同伴聊聊。</p>'}</div>
  <h3 class="section-label">沿途的約定</h3>
  <div class="sidequest"><h4>${has(state, 'herb-reward') ? '✓' : '◇'} 一捧月露</h4><p>將森林裡的三株月露草帶給守燈婆婆。${[1, 2, 3].filter(n => has(state, `herb-${n}`)).length} / 3</p></div>
  <div class="sidequest"><h4>${has(state, 'pendant-reward') ? '✓' : '◇'} 水底的風鈴</h4><p>在沉星水道東南方找墜飾，帶回霧鐘村交給米菈。</p></div>
  ${MEDIUM_QUESTS.map(quest => {
    const stop = nextQuestStop(state, quest);
    return `<div class="sidequest"><h4>${has(state, quest.id) ? '✓' : '◇'} ${MEDIUM_TEXT[quest.id].title}</h4><p>${stop ? `${ZONES[stop.zone].name} · ${esc(stop.prompt)}` : has(state, quest.id) ? '已完成' : `繼續主線後，在${ZONES[quest.stops[0].zone].name}開放。`}</p>${quest.id === 'SQ06' ? '<small>洛恩武器保養 · 攻擊 +3</small>' : ''}</div>`;
  }).join('')}${bridgeJournal()}`;
}
function statusBadges(b: Battle, id: string) {
  return `<div class="status-badges">${combatStatuses(b,id).map(text=>`<button data-action="status" data-description="${esc(text)}" title="${esc(text)}">${esc(text.split('：')[0])}${text.startsWith('碎甲') ? ` · ${b.enemies.find(e=>e.id===id)!.armor}` : ''}</button>`).join('')}</div>`;
}
function turnTimeline(b: Battle) {
  const participants = [...b.heroes, ...b.enemies];
  return `<div class="turn-order"><span class="current-round">第 <b>${b.round}</b> 輪</span><ol aria-label="本輪行動順序">${b.status === 'active' ? b.order.slice(b.cursor).map(id => {
    const unit = participants.find(unit => unit.id === id);
    if (!unit || unit.hp <= 0) return '';
    const enemy = 'template' in unit ? unit : null;
    const threat = enemy && enemyThreat(b, enemy);
    const current = id === currentActor(b);
    return `<li class="turn-token ${enemy ? 'enemy' : 'ally'}${current ? ' current' : ''}${threat ? ' threat' : ''}" ${current ? 'aria-current="step"' : ''}
      title="${esc(enemy ? `${unit.name} · ${enemyIntent(b, enemy)}` : unit.name)}">
      ${portrait(enemy ? enemyArtKey(enemy.template, enemy.phase) : unit.id)}<span>${unit.name}</span>${threat ? '<sup aria-label="危險行動">!</sup>' : ''}
    </li>`;
  }).join('') : ''}</ol></div>`;
}
function enemyCard(b: Battle, enemy: Battle['enemies'][number]) {
  const weaknesses = revealedWeaknesses(enemy);
  const danger = enemyThreat(b, enemy);
  return `<article class="enemy-card${enemy.hp <= 0 ? ' fallen' : ''}">
    <div class="enemy-heading"><h3>${enemy.name}</h3>${enemy.template === 'eclipse' ? `<small class="boss-phase">階段 ${enemy.phase} / 2</small>` : ''}</div>
    <div class="enemy-meta"><span aria-label="生命 ${enemy.hp}／${enemy.maxHp}">${enemy.hp}<small>/${enemy.maxHp}</small></span>${gauge(enemy.hp, enemy.maxHp, 'enemy-hp')}</div>
    <div class="enemy-defense">
      <span class="shield${enemy.broken ? ' broken' : ''}" aria-label="${enemy.broken ? '破盾' : `護盾 ${enemy.shield}／${enemy.maxShield}`}">${icon('shield')}${enemy.broken ? '破盾' : `<b>${enemy.shield}/${enemy.maxShield}</b><span class="shield-pips" aria-hidden="true">${Array.from({ length: enemy.maxShield }, (_, i) => `<i class="${i < enemy.shield ? 'lit' : ''}"></i>`).join('')}</span>`}</span>
      <span class="weakness" aria-label="弱點">${weaknesses.length ? weaknesses.map(element => `<span class="element ${element}" title="${ELEMENT_NAMES[element]}">${icon(element === 'slash' ? 'sword' : element)}<span>${ELEMENT_NAMES[element]}</span></span>`).join('') : '<span class="element unknown"><b>?</b> 未發現</span>'}</span>
    </div>
    ${enemy.hp > 0 ? `<p class="enemy-intent${danger ? ' danger' : ''}">${danger ? '<b aria-hidden="true">!</b>' : ''}${enemyIntent(b, enemy)}</p>` : ''}
    ${statusBadges(b, enemy.id)}
  </article>`;
}
function bridgeJournal() {
  const clues = (['lien', 'loren'] as const).filter(hero => has(state, bridgeClueFlag(hero)));
  const completed = has(state, 'bridge-reward');
  return `<div class="sidequest"><h4>${completed ? '✓' : '◇'} 橋上未響的鈴</h4><p>${completed ? '婆婆說，那是讓守橋人也能回家的鈴。可再換人查看，補齊另一條線索。' : clues.length ? '把古橋提燈的線索告訴守燈婆婆，任一條都能交付。' : '到村莊廣場南側的小徑查看古橋的舊提燈。不同的帶隊角色會發現不同的線索。'}</p>
    ${clues.map(hero => `<p>✧ ${BRIDGE_CLUES[hero].summary}</p>`).join('')}<small>獎勵：月露藥 ×2、星泉水 ×1</small></div>`;
}
function battlePanel() {
  if (!battle) return ''; const b = battle; const actor = b.heroes.find(h => h.id === currentActor(b));
  const title = layoutItem(b.encounter.id)?.label ?? (b.encounter.id === 'eclipse' ? '最後的守望' : b.encounter.required ? ENEMIES[b.encounter.enemies[0]].name : '旅途遭遇');
  let commands = '';
  if (b.status === 'victory') {
    const xp = b.encounter.enemies.reduce((sum, k) => sum + ENEMIES[k].xp, 0); const gold = b.encounter.enemies.reduce((sum, k) => sum + ENEMIES[k].gold, 0);
    const rewards = earnsVictoryRewards(state, b.encounter)
      ? `經驗 +${xp}　星幣 +${gold}${b.encounter.required ? '　獲得旅途補給' : ''}`
      : '終戰的獎勵已在先前的旅程領取。';
    commands = `<div class="battle-result"><span class="eyebrow">VICTORY</span><h2>星光，仍與你同在。</h2><p>${rewards}</p>${button(`繼續旅程 ${icon('arrow')}`, 'battle:end', 'primary-button', busy)}</div>`;
  } else if (b.status === 'defeat') commands = `<div class="battle-result"><span class="eyebrow">A LIGHT STILL WAITS</span><h2>這段旅程，還沒有結束。</h2><p>站起來吧。星燈會記得你走過的路。</p><div class="inline-actions">${button('重新挑戰', 'battle:retry', 'outline-button')}${button('回到最近星燈', 'battle:checkpoint', 'outline-button')}</div></div>`;
  else if (b.status === 'escaped') commands = `<div class="battle-result"><h2>暫別，並非放棄。</h2>${button('返回探索', 'battle:end', 'outline-button')}</div>`;
  else if (busy) commands = `<div class="battle-thinking">${icon('star')} 星光交錯之時……</div>`;
  else if (battleMenu === 'main') commands = `<div class="turn-label"><h3>${actor?.name}的回合</h3>
    ${b.echoes.length ? button(`${icon('star')} ${b.echoUsed ? '回聲已用' : '喚起回聲 · 1 次'}`, 'battle:echoes', 'echo-button', !!b.echoUsed) : ''}</div><div class="command-grid">
    ${button(`${icon('sword')} 攻擊`, 'act:attack', 'command')}${button(`${icon('star')} 技能`, 'battle:skills', 'command')}
    ${button(`${icon('shield')} 防禦 <small>恢復 4 MP</small>`, 'act:guard', 'command')}${button(`${icon('bag')} 道具`, 'battle:items', 'command')}
    ${button(`${icon('sun')} 星燈破曉`, 'act:resonance', 'command resonance-command', b.resonance < 100 || b.heroes.some(h => h.hp <= 0))}
    ${button(`${icon('arrow')} 撤離`, 'act:escape', 'command', !!b.encounter.required)}
  </div>`;
  else if (battleMenu === 'skills') commands = `<div class="subcommand-heading"><h3>${actor?.name}的技能</h3>${button('返回', 'battle:back', 'text-button')}</div><div class="skill-commands">${SKILLS.filter(s => s.owner === actor?.id).map(s => button(`<span>${s.name}<small>${s.description}</small></span><b>${s.level > partyLevel(state) ? `Lv.${s.level}` : `${s.cost} MP`}</b>`, `skill:${s.id}`, 'skill-command', s.level > partyLevel(state) || (actor?.mp ?? 0) < s.cost)).join('')}</div>`;
  else if (battleMenu === 'echoes') commands = `<div class="subcommand-heading"><h3>回聲 · 不消耗回合</h3>${button('返回', 'battle:back', 'text-button')}</div><div class="skill-commands">${ECHOES.filter(e => b.echoes.includes(e.id)).map(e =>
    button(`<span>${e.name}<small>${e.effect}</small></span>`, `echo:${e.id}`, 'skill-command')
  ).join('')}</div>`;
  else if (battleMenu === 'items') commands = `<div class="subcommand-heading"><h3>旅途補給</h3>${button('返回', 'battle:back', 'text-button')}</div><div class="skill-commands">${(Object.keys(ITEMS) as ItemId[]).map(id => button(`<span>${ITEMS[id].name}<small>${ITEMS[id].description}</small></span><b>× ${b.inventory[id]}</b>`, `battle-item:${id}`, 'skill-command', b.inventory[id] <= 0)).join('')}</div>`;
  else {
    const ally = pendingAction?.kind === 'item' || SKILLS.find(s => s.id === pendingAction?.id)?.target === 'ally';
    commands = `<div class="subcommand-heading"><h3>選擇${ally ? '同伴' : '敵人'}</h3>${button('返回', 'battle:back', 'text-button')}</div><div class="target-commands">${(ally ? b.heroes : b.enemies.filter(e => e.hp > 0)).map(a => {
      const defense = 'template' in a ? ` · ${a.broken ? '破盾' : `護盾 ${a.shield}/${a.maxShield}`} · ${revealedWeaknesses(a).map(element => ELEMENT_NAMES[element]).join('／') || '弱點未發現'}` : '';
      const preview = !ally && pendingAction ? resolveAction(b, { ...pendingAction, target:a.id }, partyLevel(state)) : undefined;
      const hit = preview?.events.find(event => event.type === 'damage');
      const outcome = preview?.events.some(e => e.type === 'break') ? '破盾'
        : hit?.amount && a.hp <= hit.amount ? preview?.battle.enemies.find(e => e.id === a.id)?.hp ? '轉階段' : '擊倒' : '';
      const forecast = hit ? ` · 預計 ${hit.amount} 傷害${outcome && ' · ' + outcome}` : '';
      return button(`<span>${a.name}${forecast}</span><small>HP ${a.hp} / ${a.maxHp}${defense}</small>${icon('arrow')}`, `target:${a.id}`, 'target-command');
    }).join('')}</div>`;
  }
  const ready = b.resonance === 100 && b.heroes.every(h => h.hp > 0);
  return `<div class="battle-shade"></div><div class="battle-layout"><header class="battle-header">
    <div><span class="battle-area">${ZONES[state.zone].name}</span><h1>${esc(title)}</h1></div>
    ${turnTimeline(b)}
    <div class="battle-header-controls"><button class="auto-attack${autoAttack ? ' enabled' : ''}" data-action="auto-attack" aria-pressed="${autoAttack}" ${b.status !== 'active' ? 'disabled' : ''}>${icon('sword')} ${autoAttack ? '停止自動攻擊' : '自動攻擊'} <kbd>A</kbd></button></div>
  </header>
  <section class="enemy-info" aria-label="敵方情報">${b.enemies.map(enemy => enemyCard(b, enemy)).join('')}</section>
  <footer class="battle-bottom">
    <div class="battle-log" aria-live="polite">${esc(b.log.at(-1) ?? '')}</div>
    <section class="battle-commands" aria-label="戰鬥指令">
      ${commands}
      ${b.status === 'active' ? `<div class="auto-policy"><button data-action="lowhp" aria-pressed="${state.settings.autoStopLowHp}" aria-description="任一隊員 HP 低於或等於 30% 時停止自動攻擊">低血量保護 <b>${state.settings.autoStopLowHp ? '開' : '關'}</b></button></div>` : ''}
    </section>
    <div class="battle-party">
      ${b.heroes.map(hero => `<article class="battle-hero${hero.id === currentActor(b) ? ' active' : ''}${hero.hp <= 0 ? ' fallen' : ''}">
        ${portrait(hero.id)}<div class="hero-readout"><h3 class="hero-name">${hero.name}<small>${hero.hp <= 0 ? '倒地' : hero.id === currentActor(b) ? '行動中' : `Lv. ${partyLevel(state)}`}</small></h3>
        ${vitals(hero)}${statusBadges(b, hero.id)}</div>
      </article>`).join('')}
      <div class="resonance-meter${ready ? ' ready' : ''}"><span>${icon('star')} ${ready ? '聯手技就緒' : '共鳴'}</span>${gauge(b.resonance, 100, 'resonance')}<b>${b.resonance}%</b></div>
    </div>
  </footer></div>`;
}
function endingPanel() {
  const scenes = EPILOGUE_ZONES.filter((_, index) => has(state, `E0${index + 1}`)).length;
  const pending = scenes < EPILOGUE_ZONES.length;
  const quests = ['herb-reward', 'pendant-reward', 'bridge-reward', ...MEDIUM_QUESTS.map(quest => quest.id)];
  return `<div class="ending-scrim"></div><section class="ending-panel"><span class="ending-star">${icon('star')}</span><h1>${pending && scenes ? '返鄉尾聲' : '長夜盡頭，<br>是我們的黎明。'}</h1><p>${pending && scenes ? `下一站 · ${ZONES[EPILOGUE_ZONES[scenes]].name}` : '你找回了散落的星火，<br>也讓一座山城，重新記起了彼此。'}</p><div class="ending-stats"><span><b>${state.defeated.length}</b> 次並肩作戰</span><span><b>${quests.filter(f => has(state, f)).length}</b> 個完成的約定</span><span><b>${Math.floor(state.playSeconds / 60)}</b> 分鐘的旅程</span></div>${pending ? button(`${scenes ? '繼續返鄉尾聲' : '開始返鄉尾聲'} ${icon('arrow')}`, 'epilogue', 'primary-button') : button(`回到星光下 ${icon('arrow')}`, 'ending:explore', 'primary-button')}<small>${pending ? '每一站的進度都會自動保存。' : '通關進度已保存，可繼續探索與完成支線。'}</small></section>`;
}
function puzzlePanel() {
  if (!activePuzzle) return '';
  const { board, feedback } = activePuzzle;
  const values = boardValues(state, board);
  return `<div class="modal-scrim"></div><section class="menu-panel puzzle-panel" role="dialog" aria-modal="true" aria-labelledby="puzzle-title">
    <div class="menu-main">
      <header class="menu-heading"><div><span class="eyebrow">${ZONES[state.zone].name}</span><h2 id="puzzle-title">${esc(board.title)}</h2></div><button class="close-button" aria-label="離開機關" data-action="puzzle-close">${icon('close')}</button></header>
      <div class="menu-scroll">
        <p class="menu-intro">${esc(board.instructions)}</p>
        <ul class="puzzle-clues">${board.clues.map(clue => `<li>${esc(clue)}</li>`).join('')}</ul>
        <div class="puzzle-slots">${board.slots.map((slot, index) => `<fieldset><legend>${esc(slot.label)}</legend><div>
          ${slot.options.map((option, value) => `<button class="outline-button" data-action="puzzle:${index}:${value+1}" aria-pressed="${values[index] === value+1}">${esc(option)}</button>`).join('')}
        </div></fieldset>`).join('')}</div>
        <details class="puzzle-hint"><summary>再看一點提示</summary><p>${esc(board.hint)}</p></details>
      </div>
      <footer class="menu-footer puzzle-footer"><p role="status">${esc(feedback || '離開後會保留目前的設定。')}</p>${button(esc(board.checkLabel), 'puzzle-check', 'outline-button')}</footer>
    </div>
  </section>`;
}
function render() {
  ui.innerHTML = dialogue?.direction ? `${dialogue.atBridge ? bridgeIntro() : ''}${dialoguePanel()}` : mode === 'title' ? titleScreen() : mode === 'puzzle' ? puzzlePanel() : mode === 'battle' ? battlePanel() : `${previousMode === 'title' && mode === 'pause' ? titleScreen() : hud()}${mode === 'dialogue' ? dialoguePanel() : mode === 'pause' ? modalPanel() : mode === 'ending' ? endingPanel() : ''}`;
  ui.style.setProperty('--chapter-tint', ZONES[state.zone].color);
  game.className = `mode-${mode}${state.settings.reducedMotion ? ' reduced-motion' : ''}`;
  if (dialogue?.direction) game.dataset.storyTone = dialogue.tone ?? 'neutral';
  else delete game.dataset.storyTone;
  nearby = ''; hudStamp++;
  ui.querySelectorAll<HTMLButtonElement>('button').forEach(b => { if (!b.hasAttribute('aria-label') && !b.textContent?.trim()) b.setAttribute('aria-label', b.dataset.action === 'close' ? '關閉選單' : '開啟設定'); });
  if (mode === 'pause' || dialogue || mode === 'ending') requestAnimationFrame(() => (ui.querySelector('.close-button, .dialogue-next, .ending-panel button') as HTMLElement | null)?.focus({ preventScroll: true }));
}
ui.addEventListener('click', event => {
  const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]'); if (!target || target.disabled) return;
  const [action, a, b] = target.dataset.action!.split(':');
  audio.start(); audio.effect('confirm');
  if (mode === 'puzzle') {
    if (action === 'puzzle' || action === 'puzzle-check') puzzleAction(action, a, b, target);
    if (action === 'puzzle-close') closePuzzle();
    return;
  }
  if (action === 'approach') approachObject(a);
  else if (action === 'status') { toast(target.dataset.description!); }
  else if (action === 'leader') setLeader(a as HeroId,true);
  else if (action === 'lowhp') { state.settings.autoStopLowHp = !state.settings.autoStopLowHp; if (mode !== 'battle' && previousMode !== 'title') autoSave(); render(); }
  else if (action === 'auto-attack') toggleAutoAttack();
  else if (action === 'new') startNew();
  else if (action === 'travel' && mode === 'pause' && unlockedRegions(state).includes(a as ZoneId)) goToRegion(a as ZoneId);
  else if (action === 'epilogue' && has(state, 'C8-06')) nextEpilogue();
  else if (action === 'menu') openMenu(a as Tab);
  else if (action === 'tab') { tab = a as Tab; render(); }
  else if (action === 'close') closeMenu();
  else if (action === 'dialogue') nextLine(a === 'skip', a === 'choice' ? Number(b) : 0);
  else if (action === 'interact') interact();
  else if (action === 'save') { store('manual'); if (tab === 'saves') render(); }
  else if (action === 'load') continueGame(a as 'auto' | 'manual');
  else if (action === 'quality') { state.settings.quality = a as 'low' | 'high'; settingsSync(); if (previousMode !== 'title') autoSave(); render(); }
  else if (action === 'motion') { state.settings.reducedMotion = !state.settings.reducedMotion; settingsSync(); if (previousMode !== 'title') autoSave(); render(); }
  else if (action === 'title') returnToTitle();
  else if (action === 'buy') { const id = a as ItemId; if (state.gold >= ITEMS[id].price) { state.gold -= ITEMS[id].price; state.inventory[id]++; autoSave(); render(); toast(`已購買${ITEMS[id].name}`); } }
  else if (action === 'use') { const h = state.party.find(h => h.id === b)!; const id = a as ItemId; if (state.inventory[id] > 0 && applyItem(h, id)) { state.inventory[id]--; audio.effect('heal'); autoSave(); render(); } else toast('目前不需要使用這個道具。'); }
  else if (action === 'echo') battleAction({ kind:'echo', id:a });
  else if (action === 'act') prepareAction({ kind: a as Action['kind'] });
  else if (action === 'skill') prepareAction({ kind: 'skill', id: a });
  else if (action === 'battle-item') prepareAction({ kind: 'item', id: a });
  else if (action === 'target' && pendingAction) battleAction({ ...pendingAction, target: a });
  else if (action === 'battle') {
    if (busy) return;
    autoAttack = false;
    if (a === 'end') endBattle(); else if (a === 'retry') recoverBattle(true); else if (a === 'checkpoint') recoverBattle(false);
    else { battleMenu = a === 'back' ? 'main' : a as 'skills' | 'items' | 'echoes'; renderBattleMenu(); }
  }
  else if (action === 'ending') { setMode('explore'); showArea(); }
});
canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || touchMove) return;
  ignoreCanvasClick = false;
  if (mode !== 'explore' || pendingInteraction) return;
  approach = undefined;
  pressedHit = world.pick(event.clientX, event.clientY);
  if (event.pointerType !== 'touch') return;
  touchMove = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dz: 0 };
  canvas.setPointerCapture(event.pointerId);
  joystick.style.left = `${event.clientX}px`;
  joystick.style.top = `${event.clientY}px`;
  joystick.style.setProperty('--stick-x', '0px');
  joystick.style.setProperty('--stick-y', '0px');
  joystick.hidden = false;
});
canvas.addEventListener('pointermove', event => {
  if (!touchMove || event.pointerId !== touchMove.id) return;
  const x = event.clientX - touchMove.x;
  const y = event.clientY - touchMove.y;
  const distance = Math.hypot(x, y);
  const travel = Math.max(0, Math.min(distance, joystickRadius) - joystickDeadZone);
  const scale = travel > 0 ? travel / (joystickRadius - joystickDeadZone) / distance : 0;
  touchMove.dx = x * scale;
  touchMove.dz = y * scale;
  if (travel > 0) ignoreCanvasClick = true;
  joystick.style.setProperty('--stick-x', `${touchMove.dx * joystickRadius}px`);
  joystick.style.setProperty('--stick-y', `${touchMove.dz * joystickRadius}px`);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(name, event => {
  if (!touchMove || event.pointerId !== touchMove.id) return;
  if (name !== 'pointerup' || Math.hypot(event.clientX - touchMove.x, event.clientY - touchMove.y) > joystickDeadZone) {
    ignoreCanvasClick = true;
  }
  stopJoystick();
});
canvas.addEventListener('click', event => {
  if (mode !== 'explore' || pendingInteraction || touchMove || ignoreCanvasClick) return;
  const hit = pressedHit ?? world.pick(event.clientX, event.clientY);
  pressedHit = undefined;
  if (hit?.building) { toast(hit.building); return; }
  if (hit?.id === 'lien' || hit?.id === 'loren') {
    if (hit.id !== state.leaderId) setLeader(hit.id);
    return;
  }
  if (!hit?.id) return;
  approachObject(hit.id);
});
ui.addEventListener('input', event => { const t = event.target as HTMLInputElement; if (t.id === 'volume') { state.settings.volume = Number(t.value) / 100; audio.setVolume(state.settings.volume); t.nextElementSibling!.textContent = `${t.value}%`; if (previousMode !== 'title') autoSave(); } });
window.addEventListener('keydown', e => {
  if (e.repeat && !['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) return;
  const k = e.key.toLowerCase();
  if (mode === 'title' && ['arrowup', 'arrowdown', 'enter', 'e'].includes(k)) {
    const menu = Array.from(ui.querySelectorAll<HTMLButtonElement>('.title-actions button:enabled'));
    const selected = menu.findIndex(button => button === document.activeElement);
    const current = selected >= 0 ? selected : Math.max(0, menu.findIndex(button => button.dataset.action === 'menu:saves'));
    if (k === 'enter' && e.target instanceof HTMLAnchorElement) return;
    e.preventDefault();
    if (k === 'enter' || k === 'e') menu[current].click();
    else {
      menu[(current + (k === 'arrowdown' ? 1 : -1) + menu.length) % menu.length].focus();
      audio.start(); audio.effect('confirm');
    }
    return;
  }
  if (mode === 'explore' && k === 'tab' && !(e.target as HTMLElement).closest('button,input,a,select,textarea,[tabindex]')) { e.preventDefault(); setLeader(state.leaderId === 'lien' ? 'loren' : 'lien'); return; }
  if (mode === 'explore' && k === 'm') { e.preventDefault(); openMenu('map'); return; }
  if (dialogue && ['e', 'enter', ' '].includes(k)) {
    const selected = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action^="dialogue:choice"]');
    if (selected) { e.preventDefault(); selected.click(); return; }
    e.preventDefault(); nextLine(); return;
  }
  if (dialogue && k === 'escape') { e.preventDefault(); nextLine(true); return; }
  if ((dialogue || mode === 'battle' && !busy) && ['arrowup','arrowdown','arrowleft','arrowright'].includes(k)) {
    const controls = Array.from(ui.querySelectorAll<HTMLButtonElement>(dialogue ? '[data-action^="dialogue:choice"]' : '.battle-commands button:enabled'));
    if (!controls.length) return;
    e.preventDefault();
    const at = controls.findIndex(b => b === document.activeElement);
    const delta = k === 'arrowleft' || k === 'arrowup' ? -1 : 1;
    controls[at === -1 ? 0 : (at + delta + controls.length) % controls.length].focus();
    return;
  }
  if (mode === 'battle' && !dialogue && !busy && ['e','enter'].includes(k)) {
    e.preventDefault();
    const command = (e.target as HTMLElement).closest<HTMLButtonElement>('button:enabled');
    if (command) command.click(); else focusBattleCommand();
    return;
  }
  if (mode === 'battle' && k === 'a') { e.preventDefault(); if (!e.repeat) toggleAutoAttack(); return; }
  if (mode === 'battle' && k === 'escape' && autoAttack) { e.preventDefault(); toggleAutoAttack(); return; }
  if (k === 'escape') { e.preventDefault(); if (mode === 'puzzle') closePuzzle(); else if (mode === 'pause') closeMenu(); else if (mode === 'explore' || mode === 'title') openMenu('settings'); else if (mode === 'battle' && !busy && battle?.status === 'active') { battleMenu = 'main'; render(); } return; }
  if (mode !== 'explore') return;
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e', 'enter', 'j', 'c', 'i', 'm'].includes(k)) e.preventDefault();
  if (k === 'e' || k === 'enter') {
    const marker = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-marker]');
    if (marker) marker.click(); else interact();
    return;
  }
  if (['j', 'c', 'i'].includes(k)) { openMenu(k === 'j' ? 'journal' : k === 'c' ? 'party' : 'items'); return; }
  keys.add(k);
});
ui.addEventListener('pointerdown', event => {
  const control = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-move]');
  if (!control || mode !== 'explore' || pendingInteraction) return;
  event.preventDefault(); control.setPointerCapture(event.pointerId); keys.add(control.dataset.move!);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) ui.addEventListener(name, event => {
  const control = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-move]');
  if (control) keys.delete(control.dataset.move!);
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', clearMovement);
window.addEventListener('orientationchange', clearMovement);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearMovement(); });
window.addEventListener('beforeunload', () => { if (mode !== 'title' && mode !== 'battle' && !(mode === 'pause' && previousMode === 'title')) autoSave(); });
ui.addEventListener('keydown', e => {
  if ((mode !== 'pause' && mode !== 'puzzle' && mode !== 'ending' && !dialogue) || e.key !== 'Tab') return;
  const container = ui.querySelector('.menu-panel, .dialogue-panel, .ending-panel')!; const focusable = Array.from(container.querySelectorAll<HTMLElement>('button:not(:disabled), input, a[href], summary, [tabindex="0"]'));
  const first = focusable[0]; const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
let promptCheck: { x: number; z: number; stamp: number; at: number; object?: Interactable } | undefined;
function updatePrompt(now: number) {
  // Standing still, the nearest object only changes with the story, so look again ten times a second.
  if (promptCheck && promptCheck.x === state.position.x && promptCheck.z === state.position.z && promptCheck.stamp === hudStamp && now - promptCheck.at < 100) return promptCheck.object;
  const obj = closestObject(state); const next = obj?.id ?? ''; world.highlight(obj?.id);
  if (next !== nearby) {
    hudStamp++;
    nearby = next; const prompt = document.querySelector('#interaction');
    if (prompt) prompt.innerHTML = obj ? button(`<kbd>E</kbd> ${obj.id === 'bridge-lantern' ? BRIDGE_CLUES[state.leaderId].action : obj.kind === 'npc' && obj.id !== 'merchant' ? `與${esc(obj.label)}交談` : `${obj.takeOnRead ? '拾取' : ''}${esc(obj.label)}`} ${icon('arrow')}`, 'interact', 'interact-button') : '';
  }
  promptCheck = { x: state.position.x, z: state.position.z, stamp: hudStamp, at: now, object: obj };
  return obj;
}
type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
let markerLayout: { stamp: number; at: number; frame: DOMRect; view: DOMRect; occupied: Box[]; sizes: DOMRect[] } | undefined;
let markerView = '';
function updateMarkers(nearest: Interactable | undefined) {
  const layer = ui.querySelector<HTMLElement>('#world-markers');
  if (!layer) return;
  const candidates = explorationMarkers(state, nearest);
  const signature = candidates.map(({ object, active, main }) => `${object.id}:${Number(active)}:${Number(main)}`).join(',');
  if (layer.dataset.markers !== signature) {
    layer.dataset.markers = signature;
    layer.innerHTML = candidates.map(({ object, active, main }) => {
      const symbol = main ? 'star' : object.id === 'merchant' ? 'bag' : object.kind === 'npc' ? 'chat' : object.kind === 'lamp' ? 'lantern' : 'pin';
      return `<button data-action="approach:${object.id}" class="world-marker${main ? ' is-main' : ''}${active ? ' is-active' : ''}" data-marker="${object.id}">${icon(symbol)}<span>${esc(object.label)}</span></button>`;
    }).join('');
    hudStamp++;
  }
  // Measuring forces layout, so HUD boxes are read again only after the HUD changed, or four times a second.
  const now = performance.now();
  if (!markerLayout || markerLayout.stamp !== hudStamp || now - markerLayout.at > 250) {
    markerLayout = { stamp: hudStamp, at: now, frame: layer.getBoundingClientRect(), view: canvas.getBoundingClientRect(),
      occupied: Array.from(ui.querySelectorAll('.location, .moon-phase, .hud-nav, .quest-widget, .party-strip, .hud-tools, .touch-controls button, .interaction button'))
        .map(element => element.getBoundingClientRect()).filter(rect => rect.width && rect.height),
      sizes: Array.from(layer.children, element => element.getBoundingClientRect()) };
    markerView = '';
  }
  const { frame, view, sizes } = markerLayout;
  if (!frame.width || !frame.height) return;
  // Markers only move on screen when the camera does.
  const viewKey = `${world.camera.matrixWorld.elements.join()}|${world.camera.left}|${world.camera.top}`;
  if (viewKey === markerView) return;
  markerView = viewKey;
  const compact = frame.width < 650;
  const occupied: Box[] = [...markerLayout.occupied];
  for (const sprite of world.sprites.values()) {
    if (!sprite.visible) continue;
    const point = world.project(sprite.position,sprite.position.y);
    const x = view.left + point.x * view.width / 100;
    const y = view.top + point.y * view.height / 100;
    const size = view.height * sprite.scale.y / (world.camera.top - world.camera.bottom);
    occupied.push({left:x - size*.22, right:x + size*.22, top:y - size*.45, bottom:y + size*.45});
  }
  let shown = 0;
  const placements = Array.from(layer.children, (node, index) => {
    const element = node as HTMLElement;
    const { object } = candidates[index];
    const point = world.project(object, object.kind === 'lamp' ? 2.75 : object.kind === 'npc' ? 1.85 : 1.4);
    const x = view.left + view.width * point.x / 100;
    const y = view.top + view.height * point.y / 100;
    const { width, height } = sizes[index];
    const anchorY = y + 6;
    const side = width * .65;
    for (const [offset, lift] of [[0, 0], [side, 0], [-side, 0], [side, height + 16], [-side, height + 16]]) {
      const box = { left: x + offset - width / 2, right: x + offset + width / 2, top: y - height - lift, bottom: y - lift };
      if (shown >= (compact ? 4 : 6) || box.left < frame.left + 4 || box.right > frame.right - 4 || box.top < frame.top + 4 || anchorY > frame.bottom - 4
        || occupied.some(rect => box.left < rect.right + 4 && box.right > rect.left - 4 && box.top < rect.bottom + 4 && box.bottom + 4 > rect.top)) continue;
      occupied.push(box); shown++;
      return { element, left: x + offset - frame.left, top: y - lift - frame.top, offset, lift };
    }
    return { element };
  });
  for (const { element, left, top, offset, lift } of placements) {
    element.style.visibility = offset === undefined ? 'hidden' : 'visible';
    if (offset !== undefined && lift !== undefined) {
      element.style.left = `${left}px`;
      element.style.top = `${top}px`;
      element.style.setProperty('--stem-angle', `${Math.atan2(offset, lift + 6)}rad`);
      element.style.setProperty('--stem-length', `${Math.hypot(offset, lift + 6)}px`);
    }
  }
}
const frameCosts: number[] = [], frameGaps: number[] = [];
function frame(now: number) {
  requestAnimationFrame(frame);
  const began = import.meta.env.DEV ? performance.now() : 0;
  if (import.meta.env.DEV) { world.renderer.info.reset(); frameGaps.push(now - lastTick); } const dt = Math.min((now - lastTick) / 1000, 0.05); lastTick = now; let moving = false; let mx = 0; let mz = 0;
  let nearest: Interactable | undefined;
  if (!document.hidden && mode !== 'title' && !(mode === 'pause' && previousMode === 'title')) {
    timeAccumulator += dt; if (timeAccumulator >= 1) { state.playSeconds++; timeAccumulator -= 1; const el = document.querySelector('#play-time'); if (el) el.textContent = playTime(); }
  }
  if (mode === 'battle' && !document.hidden && autoAttack && !busy && battle?.status === 'active' && now >= nextAutoAttack) {
    nextAutoAttack = now + 350; if (!autoAttackBlocked()) void battleAction({ kind: 'attack' });
  }
  if (mode === 'explore' && !pendingInteraction && !document.hidden) {
    encounterCooldown = Math.max(0, encounterCooldown - dt);
    const dx = touchMove?.dx ?? (Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft')));
    const dz = touchMove?.dz ?? (Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup')));
    if (dx || dz) {
      approach = undefined;
      const dir = world.screenDirection(dx, dz, !!touchMove);
      const speed = 4.2 * (touchMove ? Math.hypot(dx, dz) : 1);
      const step = dt * speed / Math.hypot(dir.x, dir.z);
      mx = dir.x * step; mz = dir.z * step;
      if (mx && world.canWalk(state.position.x + mx, state.position.z)) { state.position.x += mx; moving = true; }
      if (mz && world.canWalk(state.position.x, state.position.z + mz)) { state.position.z += mz; moving = true; }
    } else if (approach) {
      const next = approach.path[0];
      const x = next.x - state.position.x, z = next.z - state.position.z;
      const distance = Math.hypot(x,z);
      const step = Math.min(1, dt * 4.2 / distance);
      mx = x * step; mz = z * step;
      if (!world.canWalk(state.position.x + mx, state.position.z + mz)) {
        approach = undefined;
      } else {
        state.position.x += mx; state.position.z += mz; moving = true;
        if (step === 1) approach.path.shift();
      }
    }
    if (now - mapTick >= 100) {
      mapTick = now;
      if (discoverNearby(state)) { autoSave(); document.querySelectorAll('[data-map-view]').forEach(el=>{el.innerHTML=mapView(state,world);}); }
      else document.querySelectorAll('[data-map-player]').forEach(el=>{el.setAttribute('cx',String(state.position.x));el.setAttribute('cy',String(state.position.z));});
    }
    nearest = updatePrompt(now);
    if (encounterCooldown <= 0) { const encounter = ZONES[state.zone].encounters.find(e => !state.defeated.includes(e.id) && Math.hypot(e.x - state.position.x, e.z - state.position.z) < (e.required ? 1.55 : 0.95)); if (encounter) beginBattle(encounter); }
  }
  if (approach && !approach.path.length && mode === 'explore') {
    const reached = closestObject(state, approach.id);
    approach = undefined;
    if (reached) interact(reached);
  }
  if (mode !== 'title' && !(mode === 'pause' && previousMode === 'title')) world.render(state, moving, mode, mx, mz, dialogue?.atBridge);
  if (pendingInteraction && !world.interactionRevealPending) {
    const action = pendingInteraction;
    pendingInteraction = undefined;
    game.removeAttribute('aria-busy');
    clearMovement();
    action();
  }
  if (mode === 'explore' && !document.hidden) updateMarkers(nearest);
  if (import.meta.env.DEV) { frameCosts.push(performance.now() - began); if (frameCosts.length > 240) { frameCosts.shift(); frameGaps.shift(); } }
}
void loadCharacterAtlases().then(() => {
  for (const kind of ['lien', 'loren', ...Object.keys(TRAVELER_ART), ...Object.keys(ENEMIES), ECLIPSE_FORM]) {
    const texture = pixelTexture(kind, 0, 0, true);
    portraits[kind] = texture.image.toDataURL();
    texture.dispose();
  }
  if (previewZone) {
    const revisit = previewZone === 'village' && new URLSearchParams(location.search).has('return');
    const chosenChapter = revisit ? MEDIUM_CHAPTERS.find(c => c.exit === 'village-corridor') : MEDIUM_CHAPTERS.find(c => c.zone === previewZone);
    for (const chapter of MEDIUM_CHAPTERS) {
      if (chapter === chosenChapter) break;
      for (const step of chapter.groups.flat()) {
        finishMediumStep(state, step);
        if (step.battle && !state.defeated.includes(step.target)) state.defeated.push(step.target);
      }
    }
    state.zone = previewZone;
    state.position = {x:0,z:8.5};
    state.checkpoint = {zone:previewZone,position:{...state.position}};
    state.xp = 470; refreshStats(state); healParty(state);
    if (previewZone === 'village') finishMediumStep(state, MEDIUM_CHAPTERS[0].groups[0][0]);
    mode='explore';
    const back=document.createElement('a');
    back.className='editor-return'; back.href='?editor&zone='+previewZone; back.textContent='試玩中 · 返回地圖編輯器';
    document.body.append(back);
  }
  world.build(state); render(); requestAnimationFrame(frame);
});
// Development-only fixture access for reproducible browser QA; omitted from production builds.
if (import.meta.env.DEV) {
  world.renderer.info.autoReset = false;
  Object.assign(window, { __starlight: {
    canWalk: (x: number, z: number) => world.canWalk(x, z),
    obstacles: () => world.obstacles.map(o => ({ ...o })),
    // Script time per frame, frame spacing and the draw work of the latest frame, for scripts/perf-qa.js.
    perf: (reset = false) => {
      if (reset) { frameCosts.length = 0; frameGaps.length = 0; return null; }
      const summary = (list: number[]) => { const sorted = [...list].sort((a, b) => a - b); return { mean: +(list.reduce((sum, v) => sum + v, 0) / list.length).toFixed(2), p95: +sorted[Math.floor(sorted.length * .95)].toFixed(2) }; };
      const { render, memory } = world.renderer.info;
      return { frames: frameCosts.length, script: summary(frameCosts), gap: summary(frameGaps), calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures };
    },
    facing: (id: string) => world.sprites.get(id)?.userData.facing as number | undefined,
    view: () => ({
      left: world.camera.left, right: world.camera.right, top: world.camera.top, bottom: world.camera.bottom,
      yaw: Math.atan2(world.camera.matrixWorld.elements[8], world.camera.matrixWorld.elements[10]),
    }),
    screenPoint: (x: number, z: number, height: number) => {
      const projected = world.project({ x, z }, height);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + projected.x * rect.width / 100, y: rect.top + projected.y * rect.height / 100 };
    },
    pick: (x: number, y: number) => world.pick(x, y),
    getState: () => structuredClone(state), getMode: () => mode, getBattle: () => structuredClone(battle),
    fixture: (zone: ZoneId, options: { ready?: boolean; strong?: boolean } = {}) => {
      state = newGame(); state.zone = zone; state.flags = ['intro', 'main-quest', 'P00', 'P01'];
      const chapterIndex = MEDIUM_CHAPTERS.findIndex(chapter => chapter.zone === zone);
      const before = MEDIUM_CHAPTERS.slice(0, chapterIndex).flatMap(chapter => chapter.groups.flat());
      for (const step of before) {
        if (has(state, step.scene)) continue;
        finishMediumStep(state, step);
        if (step.battle && !state.defeated.includes(step.target)) state.defeated.push(step.target);
      }
      if (options.ready) {
        const chapter = MEDIUM_CHAPTERS[chapterIndex];
        const target = ({ forest: 'C1-05', waterway: 'C2-04', station: 'C3-04', highland: 'C4-03', archive: 'C5-04', corridor: 'C7-05', tower: 'C8-03' } as Partial<Record<ZoneId, string>>)[zone];
        const prerequisiteGroups = chapter.groups.findIndex(group => group.some(step => step.scene === target));
        for (const step of chapter.groups.slice(0, Math.max(0, prerequisiteGroups)).flat()) finishMediumStep(state, step);
        Object.assign(state.mechanisms, { 'beacon-1': 1, 'beacon-2': 1, 'beacon-3': 1, 'valve-1': 1, 'valve-2': 1, 'dial-1': 2, 'dial-2': 1, 'dial-3': 3 });
        state.flags.push('loren-memory');
      }
      if (options.strong) { state.xp = 160; refreshStats(state); healParty(state); }
      state.position = { x: 0, z: 7 }; state.checkpoint = { zone, position: { x: 0, z: 7 } }; battle = null; world.build(state); setMode('explore'); encounterCooldown = 2;
    },
    interact: (id: string) => { const obj = areaObjects(state).find(o => o.id === id); if (obj) { state.position = { x: obj.x + 0.4, z: obj.z + 0.6 }; interact(obj); } },
    encounter: (id: string) => { const e = ZONES[state.zone].encounters.find(e => e.id === id); if (e) beginBattle(e); },
    action: battleAction, advanceDialogue: () => nextLine(true), moveTo: (x: number, z: number) => { if (world.canWalk(x, z)) state.position = { x, z }; },
  } });
}
