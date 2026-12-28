import '../style.css';
import './theme.css';
import { artwork, propImage } from '../prop-art';
import { facadeOptions, isFacade } from '../scenery';
import {
  houses,
  ids,
  maps,
  layoutKey,
  sites,
  pos,
  cell,
  readLayout,
  type LayoutV2,
  type MapId,
} from './maps';
import { fronts } from './buildings';
import { chart } from './panels';
import { trainFlags } from './train';
import { fresh } from './state';
import { button as btn } from '../cover';

const ui = document.querySelector<HTMLElement>('#ui')!;
document.querySelector('#game')!.className = 'v3';
let data: LayoutV2 = { version: 2, placements: {} },
  map: MapId = 'square',
  id = 'elder',
  message = '';
const s = fresh();
s.flags.push(...trainFlags, 'organ', 'gale', 'catalog', 'proof', 'pagekeeper', 'ledger', 'blind', 'tell29', 'remnant', 'skyCache', 'orrery', 'lastFire', 'eclipse', 'westPawl', 'eastPawl', 'warden', 'tell5', 'weir', 'seal', 'shortcut', 'guardian', 'sluice');
try {
  data = readLayout(localStorage.getItem(layoutKey) ?? JSON.stringify(data), true);
} catch {
  message = '舊配置無法載入，暫時顯示預設配置。';
}
function draw() {
  s.location = pos(map);
  const list = sites(data, map),
    p = list.find((t) => t.id === id)!;
  const buildings = houses(map);
  const art = p.detail?.model ?? (
    ['note', 'herb', 'gong'].includes(p.art) || p.id === 'sluice' || p.id === 'box2'
      ? artwork(p.id, p.name)
      : undefined);
  ui.innerHTML = `<section class="curtain"><div class="book"><nav>${ids.map((k) => btn(maps[k].name, 'map:' + k, k === map ? 'chosen' : '')).join('')}<a href="./">返回遊戲</a></nav>
    <main><header><h2>地圖編輯器</h2>地形層 V2</header><div class="paper">
    ${chart(s, data)}<p>${maps[map].name}　入口 (${s.location.x}, ${s.location.z})　點選地圖或輸入座標</p>
    ${buildings.length ? `<details><summary>建築樣式 · ${buildings.length} 棟</summary>${buildings.map((h) => `<label>${fronts[h.key][0]} (${h.x}, ${h.z}) <select data-house="${h.key}">${facadeOptions(data.facades?.[h.key])}</select></label>`).join(' ')}</details>` : ''}
    <label>互動點 ${art ? `<img alt="${p.name}" style="height:2em;image-rendering:pixelated;vertical-align:middle" src="${propImage(art, p.name).toDataURL()}">` : ''}<select id="point">${list.map((v) => `<option value="${v.id}" ${v.id === id ? 'selected' : ''}>${v.name} ${v.to ? ' → ' + maps[v.to].name : ''}</option>`).join('')}</select></label>
    <div class="row">${(['x', 'z', 'layer'] as const).map((k) => `<label>${k === 'layer' ? '樓層' : k}<input style="max-width:4em" type="number" id="${k}" value="${p[k]}"></label>`).join('')}</div>
    ${btn('檢查並套用', 'apply')}${btn('重設此點', 'reset')}${btn('儲存配置', 'save')}${btn('匯出', 'export')}<label>匯入<input id="file" type="file" accept=".json"></label>
    <p role="status"></p></div></main></div></section>`;
  ui.querySelector('[role="status"]')!.textContent = message;
  for (const select of ui.querySelectorAll<HTMLSelectElement>('[data-house]')) {
    select.onchange = () => {
      const key = select.dataset.house!;
      if (isFacade(select.value)) (data.facades ??= {})[key] = select.value;
      else delete data.facades?.[key];
      message = '已套用建築樣式，尚未儲存。';
      ui.querySelector('[role="status"]')!.textContent = message;
      const updated = document.createElement('template');
      updated.innerHTML = chart(s, data);
      svg.replaceChildren(...updated.content.querySelector('svg')!.childNodes);
    };
  }
  ui.querySelector<HTMLSelectElement>('#point')!.onchange = (e) => {
    id = (e.target as HTMLSelectElement).value;
    draw();
  };
  const svg = ui.querySelector<SVGSVGElement>('.chart')!;
  svg.onclick = (e) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    input('x').value = String(Math.round(q.x));
    input('z').value = String(Math.round(q.y));
  };
  input('file').onchange = async () => {
    const file = input('file').files?.[0];
    if (!file) return;
    try {
      if (file.size > 1e6) throw Error('檔案太大');
      data = readLayout(await file.text(), true);
      message = '匯入完成，儲存後生效。';
    } catch (e) {
      message = String(e);
    }
    draw();
  };
}
const input = (k: string) => ui.querySelector<HTMLInputElement>('#' + k)!;
ui.onclick = (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;
  const [act, key] = button.dataset.action!.split(':');
  try {
    if (act === 'map') {
      map = key as MapId;
      id = maps[map].sites[0].id;
      message = '';
    }
    if (act === 'reset' || act === 'apply') {
      const next = structuredClone(data);
      if (act === 'reset') delete next.placements[id];
      else
        next.placements[id] = pos(
          map,
          cell(input('x').valueAsNumber, input('z').valueAsNumber, input('layer').valueAsNumber),
        );
      data = readLayout(JSON.stringify(next));
      message = '通行檢查通過，尚未儲存。';
    }
    if (act === 'save') {
      localStorage.setItem(layoutKey, JSON.stringify(data));
      message = '已儲存，重新進入重製版生效。';
    }
    if (act === 'export') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)]));
      a.download = 'star-layout.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  } catch (e) {
    message = String(e);
  }
  draw();
};
draw();
