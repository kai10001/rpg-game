import './preview.css';
import * as T from 'three';
import { occlusionDefaults } from './occlusion-data';
import { OcclusionView } from './occlusion-view';
import { lensPanel, occlusionPanel } from './debug';
import { loadCharacterAtlases } from '../../sprites';
import { cell, height, neighbor, pos, route, sites, type Cell } from '../maps';
import { Scene } from '../scene';
import { fresh } from '../state';
import { gone } from '../story';
import { lightActors } from './actors';
import { lightWorld } from './lighting';
import { createPost } from './post';
import { CameraDirector, type Point, type Pose } from './director';
import { view, villageShots, homeShot } from './shots';
import { preset } from './settings';
import { applyPose, releaseBuffers } from './camera';

const query = new URLSearchParams(location.search);
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const ui = document.querySelector<HTMLElement>('#ui')!;
const status = document.querySelector<HTMLElement>('#toast')!;
const byId = (id: string) => document.getElementById(id)!;
const times = [.5, .681, .92];
const modes = { tilt: '移軸景深', depth: '深度景深', off: '關閉景深' };
const defaults = { ...preset };
defaults.reduced ||= matchMedia('(prefers-reduced-motion: reduce)').matches;
const options = { ...defaults };
let timer = 0;
function notify(text: string) {
  clearTimeout(timer);
  status.textContent = text;
  timer = window.setTimeout(() => status.textContent = '', 2000);
}

const icon = (path: string) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
function controls() {
  ui.innerHTML = `
    <header class="place">
      <svg class="crest" viewBox="0 0 60 76" aria-hidden="true">
        <path d="M30 1v74M3 38h54M8 16l44 44M8 60l44-44" opacity=".6"/>
        <path d="M30 7L54 38 30 69 6 38Z M30 12L50 38 30 64 10 38Z"/>
        <circle cx="30" cy="38" r="17"/><path fill="currentColor" d="M30 12L34 33 52 38 34 43 30 64 26 43 8 38 26 33Z"/>
        <path fill="#392c2a" d="M30 29L34 38 30 47 26 38Z"/>
      </svg>
      <div><h1>霧鐘村</h1><div class="subtitle">星燈廣場</div></div>
    </header>
    <aside class="upper">
      <div class="rim time" role="group" aria-label="時段">
        <button data-time="0" title="白晝（1）">${icon('M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0')}白晝</button>
        <button data-time="1" title="黃昏（2）">${icon('M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v4M3 7l3 3m15-3-3 3')}黃昏</button>
        <button data-time="2" title="夜晚（3）">${icon('M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6')}夜晚</button>
      </div>
      <button class="rim square" id="hide" title="隱藏介面（H）" aria-label="隱藏介面">${icon('M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}</button>
    </aside>
    <footer>
      <div class="hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>或點地面移動</span></div>
      <nav class="rim tools" aria-label="鏡頭控制">
        <button id="play" title="播放運鏡（空白鍵）">${icon('M7 4l13 8-13 8Z')}播放運鏡</button>
        <button id="mode" title="切換景深（F）">${icon('M3 5h18M3 19h18M3 9h3m12 0h3M3 15h3m12 0h3M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}<span></span></button>
        <button id="post" title="切換全部後製（P）">${icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M15 5v14m3-12v10')}<span></span></button>
        <button id="edit" title="鏡頭參數（G）">${icon('M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 4h4v4H9zM14 10h4v4h-4zM6 16h4v4H6z')}調校</button>
      </nav>
      <button id="reset" title="回到起點（R）">${icon('M4 4v6h6M4 10a8 8 0 1 1 .5 6')}回到起點</button>
    </footer>
    <div id="film"><span id="shot"></span><button class="rim" id="cancel">結束演出</button></div>
    <button id="show" aria-label="顯示介面" title="顯示介面（H）">顯示介面</button>`;
}
async function start() {
  document.title = '霧鐘村・點燈時分 ｜ 星燈紀行';
  status.textContent = '點亮星燈中…';
  await loadCharacterAtlases();
  const state = fresh();
  state.location = pos('square', cell(0, 3));
  const all = sites({ version: 2, placements: {} }, 'square').filter(site => !gone(state, site));
  const world = new Scene(canvas, false, true);
  world.config(false);
  world.build(state, all);
  const occlusion = new OcclusionView(world);
  const visibility = { ...occlusionDefaults };
  const camera = new T.PerspectiveCamera(options.fov, 1, .5, 130);
  const actors = lightActors(world);
  const lighting = lightWorld(world);
  let post = createPost(world.renderer, world.scene, camera);
  let lost = false, size = '', last = 0, queued = false;
  let from: Cell = state.location, path: Cell[] = [], progress = 1, time = options.timeOfDay;
  const keys = new Set<string>();
  const directions: Record<string, [number, number]> = {
    w: [0,-1], arrowup: [0,-1], s: [0,1], arrowdown: [0,1],
    a: [-1,0], arrowleft: [-1,0], d: [1,0], arrowright: [1,0],
  };
  const director = new CameraDirector(id => byId('shot').textContent = id);
  const explore = (target: Point = [world.focus.x, world.focus.y + .08, world.focus.z]): Pose => {
    return { ...view(target, 22.8 * Math.max(1, .95 / camera.aspect), options.pitch), fov: options.fov,
      focusTarget: target, focusBandWidth: options.focusBandWidth, blurStrength: options.blurStrength };
  };
  let pose = explore();
  controls();
  status.textContent = '';
  const gui = lensPanel(options, defaults, refresh, notify, query.has('debug'));
  occlusionPanel(gui, visibility, occlusion.debug);
  if (query.has('debug')) {
    const walk = gui.addFolder('遮擋驗收路線');
    for (const [name, goal] of Object.entries({
      樹後: cell(11,-7), 屋後: cell(-7,-6), 門廊: cell(-6,0), 廣場: cell(0,3),
    })) {
      walk.add({ go() {
        keys.clear();
        path = route('square', state.location, goal, state.flags) ?? [];
      } }, 'go').name(name);
    }
  }
  const timesUI = ui.querySelectorAll<HTMLButtonElement>('[data-time]');
  function refresh() {
    gui.controllers.forEach(c => c.updateDisplay());
    for (const [i, btn] of timesUI.entries()) btn.setAttribute('aria-pressed', String(options.timeOfDay === times[i]));
    byId('mode').querySelector('span')!.textContent = modes[options.mode];
    byId('post').querySelector('span')!.textContent = options.post ? '後製開' : '後製關';
    byId('post').setAttribute('aria-pressed', String(options.post));
    byId('edit').setAttribute('aria-expanded', String(!gui._hidden));
    state.settings.still = options.reduced;
  }
  function hide(value: boolean) {
    gui.hide();
    ui.classList.toggle('hidden', value);
    refresh();
  }
  function play() {
    if (lost || director.active) return;
    if (options.reduced) return notify('請先在「調校」中取消「減少動態效果」');
    gui.hide();
    keys.clear();
    path = [];
    queued = true;
    refresh();
  }
  const cancel = () => {
    queued = false;
    if (director.active) director.play(pose, [homeShot(explore(), .65)]);
  };
  for (const [i, btn] of timesUI.entries()) btn.onclick = () => { options.timeOfDay = times[i]; refresh(); };
  byId('hide').onclick = () => hide(true);
  byId('show').onclick = () => hide(false);
  byId('play').onclick = play;
  byId('cancel').onclick = cancel;
  byId('edit').onclick = () => { gui.show(gui._hidden); refresh(); };
  byId('reset').onclick = () => location.reload();
  byId('post').onclick = () => { options.post = !options.post; refresh(); };
  byId('mode').onclick = () => {
    options.mode = options.mode === 'tilt' ? 'depth' : options.mode === 'depth' ? 'off' : 'tilt';
    options.post = true;
    refresh();
  };
  refresh();

  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (director.active || queued) cancel();
      else hide(false);
      return;
    }
    if (e.target instanceof HTMLInputElement) return;
    if (k === ' ' && e.target instanceof Element && gui.domElement.contains(e.target)) return;
    if (!e.repeat && ['1','2','3'].includes(k)) timesUI[Number(k) - 1].click();
    if (director.active || queued) return;
    if (directions[k]) {
      e.preventDefault();
      path = [];
      keys.add(k);
    }
    if (e.repeat) return;
    if (k === 'h') hide(!ui.classList.contains('hidden'));
    if (k === ' ') { e.preventDefault(); play(); }
    if (k === 'p') byId('post').click();
    if (k === 'f') byId('mode').click();
    if (k === 'g') byId('edit').click();
    if (k === 'r') byId('reset').click();
  }, { capture: true }); // lil-gui stops bubbling on focused buttons.
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()), { capture: true });
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => { last = 0; keys.clear(); });
  const ray = new T.Raycaster();
  canvas.addEventListener('pointerup', e => {
    if (e.button !== 0 || director.active || queued || !e.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - rect.left) / rect.width * 2 - 1,
      1 - (e.clientY - rect.top) / rect.height * 2), camera);
    for (const y of [1.8, 1.2, .6, 0]) {
      const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0), -y), new T.Vector3());
      if (!hit) continue;
      const goal = cell(Math.round(hit.x), Math.round(hit.z));
      if (Math.abs(height('square', goal) - y) > .01) continue;
      const next = route('square', state.location, goal, state.flags) ?? route('square', state.location, goal, state.flags, 1);
      keys.clear();
      path = next ?? [];
      if (!next) notify('這裡無法通行');
      return;
    }
  });
  function step(dt: number) {
    progress = Math.min(1, progress + dt * 4.65);
    if (progress < 1) return;
    let p: Cell | undefined;
    for (const key of keys) {
      p = neighbor('square', state.location, ...directions[key], state.flags);
      if (p) break;
    }
    p ??= path.shift();
    if (p) { from = state.location; state.location = pos('square', p); progress = 0; }
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    lost = true;
    keys.clear();
    clearTimeout(timer);
    status.textContent = '正在等待繪圖裝置恢復…';
    // Release targets while the old context is still lost, before Three restores it.
    post.dispose();
    occlusion.dispose();
    releaseBuffers(world.scene);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    post = createPost(world.renderer, world.scene, camera);
    size = ''; last = 0; lost = false;
    status.textContent = '';
  });
  function frame(now: number) {
    const dt = last ? Math.min(.08, (now - last) / 1000) : .016;
    last = now;
    if (!document.hidden && !lost) {
      if (!director.active) step(dt);
      time = T.MathUtils.damp(time, options.timeOfDay, 3.1, dt);
      world.render(state, from, progress, dt, undefined, undefined, () => {
        const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
        const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(2950000 / (w * h)));
        const key = [w,h,ratio].join('/');
        const resized = key !== size;
        if (resized || world.renderer.getPixelRatio() !== ratio) {
          camera.aspect = w / h;
          world.renderer.setPixelRatio(ratio);
          post.resize(w, h);
          size = key;
        }
        const home = explore();
        if (queued && progress === 1) {
          queued = false;
          const hero = world.hero.position.clone();
          hero.y += .4;
          // Capture the settled tile, not the damped mid-step tracking point.
          const target: Point = [state.location.x, height('square', state.location) + 1.28, state.location.z];
          director.play(pose, villageShots(explore(target), hero.toArray(), camera.aspect, 0));
        } else if (director.active && resized) {
          director.play(pose, [homeShot(home, .65)]);
        }
        pose = director.update(dt, home);
        ui.classList.toggle('playing', director.active);
        applyPose(camera, pose);
        actors.hero.flipX = options.flipX;
        actors.update(camera, from !== state.location, dt);
        const night = lighting(time, camera);
        occlusion.update(camera, actors.hero.mesh, visibility, 'high', options.reduced, dt);
        occlusion.render(camera, () => post.render(pose, options, night, dt));
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
void start().catch(e => {
  console.error(e);
  status.textContent = '無法載入霧鐘村，請確認瀏覽器已啟用 WebGL 2。';
});
