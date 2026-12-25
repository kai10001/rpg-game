import { artwork, propImage, storyActors } from './prop-art';
import { facadeOptions, facades, type Facade } from './scenery';
import './map-editor.css';
import { ALL_ZONES, ENEMIES, type ZoneId } from './data';
import { MEDIUM_ROUTE } from './medium-content';
import { NPC_ART } from './character-art';
import { areaArt } from './art';
import { houseStyle, addKinds, canTransform, catalog, defaultLayout, fixedEncounter, kinds, landmarks, loadLayout, original, parseLayout, removable, storageKey, terrainKinds, unreachable, zoneItems, type Kind, type Layout, type MapItem } from './map-layout';

document.title = '地圖編輯器 · 星燈紀行';
document.body.innerHTML = `<main class="atlas">
<header><a class="brand" href="?legacy" aria-label="返回遊戲">✧</a><div><small>星燈紀行</small><h1>地圖編輯器</h1></div><span id="status" role="status"></span>
<div class="files"><button id="import">匯入</button><input type="file" id="file" accept=".json,application/json" hidden><button id="export">匯出 JSON</button><button class="gold" id="save">儲存地圖</button></div></header>
<div class="workspace"><aside class="library"><label class="caption" for="zone">探索區域</label><select id="zone"></select>
<div class="section-title"><h2>物件清單</h2><span id="count"></span></div><input id="search" type="search" placeholder="搜尋名稱或 ID" aria-label="搜尋物件"><select id="layer" aria-label="篩選類型"></select><div id="list"></div>
<div class="create"><label for="newkind">新增物件</label><div><select id="newkind"></select><button id="add" title="新增所選類型">新增</button></div></div></aside>
<section class="canvas-panel"><div class="map-title"><div><small id="subtitle"></small><h2 id="mapname"></h2></div><div class="playtools"><select id="phase" aria-label="霧鐘村試玩章節"><option value="">序章</option><option value="return">第六章回村</option></select><button id="preview">儲存並試玩 ↗</button></div></div>
<div class="instruments"><button id="undo" title="復原 Ctrl / ⌘ Z">↶ 復原</button><button id="redo" title="重做 Ctrl / ⌘ Shift Z">↷ 重做</button><label><input id="grid" type="checkbox" checked>格線</label><label><input id="snap" type="checkbox" checked>吸附半格</label><div class="zoom"><button id="minus" aria-label="縮小">−</button><button id="zoom" title="回到原比例">100%</button><button id="plus" aria-label="放大">＋</button></div></div>
<div id="viewport"><div id="paper"><svg id="map" viewBox="-17 -14 34 28" role="group" tabindex="0" aria-label="北向地圖，選取物件後可用方向鍵移動"></svg></div></div>
<div class="foot"><span>拖曳移動 · 方向鍵微調</span><output id="cursor">X —　Z —</output></div></section>
<aside class="inspector"><h2>物件屬性</h2><div id="details"></div><div class="restore"><button id="restore">還原本區預設配置</button></div></aside></div></main>`;

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const map = document.querySelector<SVGSVGElement>('#map')!;
const input = (id: string) => el<HTMLInputElement>(id);
const select = (id: string) => el<HTMLSelectElement>(id);
const esc = (s: string) => s.replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const options = (pairs: string[][]) => pairs.map(([value,name]) => `<option value="${esc(value)}">${esc(name)}</option>`).join('');
const status = (s: string) => { el('status').textContent = s; };
let layout: Layout = {version:1,items:[]};
let storageVersion: string | null = null;
try { storageVersion = localStorage.getItem(storageKey); layout = loadLayout(); } catch { layout = defaultLayout(); status('已載入專案配置，可匯入備份'); }
let saved = JSON.stringify(layout);
const initialZone = new URLSearchParams(location.search).get('zone') as ZoneId;
let zone = MEDIUM_ROUTE.includes(initialZone) ? initialZone : 'village';
let selected = '';
let zoom = 1;
let drag: {id:string; pointer:number; offsetX:number; offsetZ:number; x:number; z:number; moved:boolean} | undefined;
const undoStack: Layout[] = [], redoStack: Layout[] = [];
let blocked = new Set<string>();
const blockedNote = () => blocked.size ? ' · ' + (blocked.has('') ? '入口被擋住' : blocked.size + ' 個物件可能無法抵達') : '';
const items = () => zoneItems(layout, zone);
const current = () => items().find(p => p.id === selected);
const matches = (p: MapItem) => (!select('layer').value || p.kind === select('layer').value) && (p.label+' '+p.id).toLowerCase().includes(input('search').value.toLowerCase().trim());
const groupColor = (kind: Kind) => ({npc:'#ffcb83',enemy:'#ff9693',lamp:'#9df5ec',exit:'#ffdb98',back:'#ffdb98',house:'#dac199',tree:'#a4d9a3',river:'#83cce2',bridge:'#debb8c',tower:'#ded4b0'} as Partial<Record<Kind,string>>)[kind] ?? '#cfc1eb';
const glyph: Record<Kind,string> = {npc:'◆',lamp:'✧',mechanism:'⊕',chest:'▣',herb:'✿',memory:'◈',exit:'↑',back:'↓',lore:'▤',clue:'◇',story:'✦',enemy:'×',tree:'♠',house:'⌂',tower:'♜',bridge:'═',river:'≈',feature:'▧'};
select('zone').innerHTML = options(MEDIUM_ROUTE.map(z => [z,ALL_ZONES[z].name]));
select('zone').value = zone;
select('layer').innerHTML = options([['','全部類型'],...Object.entries(kinds)]);
select('newkind').innerHTML = options(addKinds.map(k => [k,kinds[k]]));
function persistChange(next: Layout) {
  next = parseLayout(JSON.stringify(next));
  if (JSON.stringify(next) === JSON.stringify(layout)) return;
  undoStack.push(layout);
  if (undoStack.length > 100) undoStack.shift();
  redoStack.length = 0; layout = next;
  status(JSON.stringify(layout) === saved ? '已儲存' : '有未儲存的修改');
}
function update(p: MapItem) {
  persistChange({version:1,items:[...layout.items.filter(e => e.id !== p.id),p]});
}
function limits(kind: Kind) { return terrainKinds.includes(kind) ? [16,13] : [13.9,10.9]; }
function constrain(v: number, max: number) { return Math.round(Math.max(-max,Math.min(max,v))*100)/100; }
function position(event: PointerEvent) {
  const matrix = map.getScreenCTM()!;
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
}
function shape(p: MapItem) {
  if (['story','lore','herb','memory'].includes(p.kind) && !Object.hasOwn(storyActors,p.id)) {
    const icon=propImage(artwork(p.id,p.label) ?? 'board',p.label);
    return `<image x="-.7" y="-.7" width="1.4" height="1.4" style="image-rendering:pixelated" href="${icon.toDataURL()}"/>`;
  }
  const style = houseStyle(p);
  const land = landmarks.find(l => l.id === p.id);
  const w = land?.w ?? 4, d = land?.d ?? 3;
  if (p.kind === 'river') return `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="url(#water)" stroke="#75aebb" stroke-width=".06"/>`;
  if (p.kind === 'bridge') return `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="url(#boards)" stroke="#d8bd8d" stroke-width=".12"/>`;
  if (p.kind === 'feature') return `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" rx=".18" fill="#637672" stroke="#e2c99a" stroke-width=".09"/><path d="M-.3 0h.6M0-.3v.6" stroke="#ffdf9d" stroke-width=".08"/>`;
  if (p.kind === 'house') return `<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" rx=".14" fill="#${style ? facades[style][1].toString(16) : '936b54'}" stroke="#d6b991" stroke-width=".1"/><path d="M${-w/2} ${-d/2}l.55 .55h${w-1.1}l.55 -.55M0 ${-d/2+.55}v${d-1.1}M${-w/2} ${d/2}l.55 -.55h${w-1.1}l.55 .55" fill="none" stroke="#efd4ab" stroke-width=".08"/>`;
  if (p.kind === 'tree') return '<path d="M0 -1.2l.7 1h-.3l.6 .8H.27v.45h-.54V.6h-.73l.6-.8h-.3z" fill="#28654f" stroke="#a3bc83" stroke-width=".08"/>';
  if (p.kind === 'tower') return '<path d="M0 -1.8l1.6 1v1.6l-1.6 1-1.6-1V-.8z" fill="#697671" stroke="#d5c4a4" stroke-width=".12"/><path d="M0 -1.25L1.1 -.55v1.1L0 1.25-1.1 .55v-1.1z" fill="#475955" stroke="#afbaa2" stroke-width=".1"/>';
  return `<circle r=".55" fill="#152d32" stroke="${groupColor(p.kind)}" stroke-width=".1"/><text text-anchor="middle" dominant-baseline="central" font-size=".72" fill="${groupColor(p.kind)}">${glyph[p.kind]}</text>`;
}
function drawMap() {
  const art = areaArt[zone];
  const color = (v:number) => '#'+v.toString(16).padStart(6,'0');
  const grid = input('grid').checked ? '<rect x="-16" y="-13" width="32" height="26" fill="url(#atlas-grid)" pointer-events="none"/>' : '';
  const rank = (p:MapItem) => p.kind === 'river' ? 0 : p.kind === 'bridge' ? 1 : terrainKinds.includes(p.kind) ? 2 : 3;
  const markers = items().sort((a,b) => rank(a)-rank(b)).map(p => {
    const visible = matches(p);
    if (!visible && !terrainKinds.includes(p.kind)) return '';
    const pos = drag?.id === p.id ? drag : p;
    return `<g data-point="${p.id}" transform="translate(${pos.x} ${pos.z})" ${visible ? '' : 'opacity=".35" pointer-events="none"'}><title>${esc(p.label)} (${p.x}, ${p.z})</title><g transform="rotate(${p.angle ?? 0}) scale(${p.scale ?? 1})">${shape(p)}</g>${blocked.has(p.id) ? '<circle class="blocked" r=".74"/>' : ''}</g>`;
  }).join('');
  const selectedItem = current();
  const mark = drag ?? selectedItem;
  map.innerHTML = `<defs><pattern id="atlas-grid" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#f7edcc" stroke-opacity=".21" stroke-width=".036"/></pattern>
  <pattern id="water" width="1.5" height="1.1" patternUnits="userSpaceOnUse"><rect width="1.5" height="1.1" fill="#356879"/><path d="M.1 .52q.22-.13.45 0t.45 0" fill="none" stroke="#7db3ba" stroke-width=".05"/></pattern>
  <pattern id="boards" width=".36" height="1" patternUnits="userSpaceOnUse"><rect width=".36" height="1" fill="#a08768"/><path d="M0 0v1" stroke="#554b3d" stroke-width=".07"/></pattern></defs>
  <rect x="-16" y="-13" width="32" height="26" rx=".15" fill="${color(art.ground)}" stroke="#9aab97" stroke-width=".08"/>
  <path d="M0 -11v22M-11 1.8h22" stroke="${color(art.paving)}" stroke-width="2.8" opacity=".75"/>
  ${grid}${markers}${mark && selectedItem && matches(selectedItem) ? `<g pointer-events="none" transform="translate(${mark.x} ${mark.z})"><circle r=".88" fill="none" stroke="#fff0aa" stroke-dasharray=".25 .12" stroke-width=".13"/><circle r=".09" fill="#fff2b3"/></g>` : ''}
  <g fill="#ede6cd" font-size=".48" font-family="monospace" pointer-events="none">${[-12,-8,-4,0,4,8,12].map(x => `<text x="${x}" y="-13.25" text-anchor="middle">${x}</text>`).join('')}${[-8,-4,0,4,8].map(z => `<text x="-16.16" y="${z}" text-anchor="end">${z}</text>`).join('')}<text x="15" y="-11.65" text-anchor="middle">▲ N</text></g>`;
}
function drawList() {
  const points = items().filter(matches);
  el('count').textContent = points.length.toString();
  el('list').innerHTML = points.map(p => `<button data-select="${p.id}" aria-pressed="${selected === p.id}"><i style="color:${groupColor(p.kind)}">${glyph[p.kind]}</i><span>${esc(p.label)}</span>${blocked.has(p.id) ? '<b class="blocked" title="可能無法抵達">⚠</b>' : ''}</button>`).join('') || '<p>沒有符合的物件</p>';
}
function details() {
  const p = current();
  if (!p) { el('details').innerHTML='<p>從地圖或清單選取物件。</p>'; return; }
  const [x,z] = limits(p.kind);
  const transform = !canTransform(p.kind) ? '' : `<div class="coords"><label>尺寸倍率<input name="scale" type="number" step=".01" min=".25" max="3" required value="${p.scale ?? 1}"></label><label>旋轉角度<select name="angle">${[0,90,180,270].map(a=>`<option value="${a}" ${a === (p.angle ?? 0) ? 'selected' : ''}>${a}°</option>`).join('')}</select></label></div>`;
  const dialogue = p.text === undefined ? '' : `<label>${p.kind === 'npc' ? '對話' : '告示內容'}（每行一頁）<textarea name="text" maxlength="1500" required>${esc(p.text)}</textarea></label>`;
  const actor = !p.actor ? '' : `<label>人物外觀<select name="actor">${options(Object.entries(NPC_ART).map(([id,a])=>[id,a.name]))}</select></label>`;
  const squad = p.enemies?.map((_,i) => `<label>敵人 ${i+1}<select name="enemy" ${fixedEncounter(p.id) ? 'disabled' : ''}>${options(Object.entries(ENEMIES).map(([id,e]) => [id,e.name]))}</select></label>`).join('');
  el('details').innerHTML = `<div class="selected-icon" style="color:${groupColor(p.kind)}">${glyph[p.kind]}</div><strong>${kinds[p.kind]}</strong><code>${p.id}</code>
  <form id="fields"><label>名稱<input name="label" required maxlength="80" value="${esc(p.label)}"></label><div class="coords"><label>X<input name="x" type="number" step=".01" min="-${x}" max="${x}" value="${p.x}" required></label><label>Z<input name="z" type="number" step=".01" min="-${z}" max="${z}" value="${p.z}" required></label></div>${p.kind==='house'?`<label>建築樣式<select name="facade">${facadeOptions(p.facade)}</select></label>`:''}${transform}${actor}${dialogue}${squad ?? ''}</form>
  ${squad && !fixedEncounter(p.id) ? '<div class="buttons"><button id="more">增加敵人</button><button id="less">減少敵人</button></div>' : ''}
  <div class="buttons"><button id="copy" ${!addKinds.includes(p.kind) ? 'disabled' : ''}>複製</button><button id="delete" ${removable(p) ? '' : 'disabled title="此物件供劇情使用"'}>刪除</button></div>
  ${!removable(p) ? '<p>此物件與劇情相連，移動及改名會保留事件 ID。</p>' : ''}
  <p class="blocked" id="warning" role="status" hidden>⚠ 從入口 (0, 8.5) 走不到這個物件的互動範圍，可能被建築、地標或水渠擋住。仍可儲存。</p>`;
  warn();
  const fields = el<HTMLFormElement>('fields');
  if (p.actor) (fields.elements.namedItem('actor') as HTMLSelectElement).value=p.actor;
  const enemyInputs = [...fields.querySelectorAll<HTMLSelectElement>('[name="enemy"]')];
  enemyInputs.forEach((s,i) => s.value=p.enemies![i]);
  const apply = () => {
    if (!fields.reportValidity()) { details(); return; }
    const field = (name:string) => fields.elements.namedItem(name) as HTMLInputElement;
    const label = field('label').value.trim();
    if (!label) { status('請輸入物件名稱'); details(); return; }
    const text = p.text !== undefined ? field('text').value.trim() : undefined;
    if (text === '') {status('請輸入對話或告示內容');details();return;}
    update({...p,label,text,facade:p.kind==='house' ? (field('facade').value || undefined) as Facade|undefined : undefined,...(canTransform(p.kind) ? {scale:Number(field('scale').value),angle:Number(field('angle').value)} : {}),actor:p.actor ? field('actor').value : undefined,x:Number(field('x').value),z:Number(field('z').value),...(p.enemies ? {enemies:enemyInputs.map(s => s.value)} : {})});
    blocked = new Set(unreachable(layout, zone));
    drawList();drawMap();controls();warn();
  };
  fields.onchange = apply;
  fields.onsubmit = e => {e.preventDefault();apply();};
  if (el('more')) {
    el<HTMLButtonElement>('more').disabled = p.enemies!.length >= 3;
    el<HTMLButtonElement>('less').disabled = p.enemies!.length <= 1;
    el('more').onclick = () => {const item=current()!;update({...item,enemies:[...item.enemies!,'slime']});render();};
    el('less').onclick = () => {const item=current()!;update({...item,enemies:item.enemies!.slice(0,-1)});render();};
  }
  el('copy').onclick=()=>add(current()!.kind,current());
  el('delete').onclick=()=>{
    if (original(p.id)) update({...current()!,removed:true});
    else persistChange({...layout,items:layout.items.filter(i => i.id !== p.id)});
    selected='';render();
  };
}
function warn() { if (el('warning')) el('warning').hidden = !blocked.has(selected); }
function controls() {
  el<HTMLButtonElement>('undo').disabled=!undoStack.length;
  el<HTMLButtonElement>('redo').disabled=!redoStack.length;
}
function render() {
  select('phase').hidden = zone !== 'village';
  el('mapname').textContent=ALL_ZONES[zone].name;el('subtitle').textContent=ALL_ZONES[zone].subtitle;
  blocked = new Set(unreachable(layout, zone));
  drawMap();drawList();details();controls();
}
function choose(id:string) {selected=id;render();}
function add(kind:Kind, source?:MapItem) {
  const [mx,mz]=limits(kind);
  const p:MapItem={kind,zone,facade:source && houseStyle(source),scale:source?.scale,angle:source?.angle,id:'map-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),label:source ? source.label.slice(0,75)+' 副本' : '新'+kinds[kind],
    x:constrain((source?.x ?? 0)+.5,mx),z:constrain((source?.z ?? 0)+.5,mz),...(kind==='npc' || kind==='story' ? {text:source?.text ?? '旅途平安。'} : {}),
    ...(kind==='npc' ? {actor:source?.actor ?? (source && Object.hasOwn(NPC_ART,source.id) ? source.id : 'elder')} : {}),
    ...(kind==='enemy'?{enemies:source?.enemies ?? ['slime']}:{})};
  update(p);input('search').value='';select('layer').value='';choose(p.id);
}
function history(back:boolean) {
  const from=back?undoStack:redoStack,to=back?redoStack:undoStack;
  if (!from.length) return;
  to.push(layout);layout=from.pop()!;status(JSON.stringify(layout)===saved?'已儲存':'有未儲存的修改');render();
}
function save() {
  try {
    if(localStorage.getItem(storageKey)!==storageVersion) {status('另一分頁已儲存。請匯出修改後重新載入。');return false;}
    const next=JSON.stringify(layout);localStorage.setItem(storageKey,next);storageVersion=saved=next;status('已儲存至此瀏覽器'+blockedNote());return true;
  } catch {status('瀏覽器無法儲存，請匯出 JSON');return false;}
}
function setZoom(value:number) {
  zoom=Math.max(1,Math.min(3,value));el('paper').style.width=zoom*100+'%';el('paper').style.height=zoom*100+'%';el('zoom').textContent=zoom*100+'%';
}
select('zone').onchange=()=>{zone=select('zone').value as ZoneId;selected='';input('search').value='';select('layer').value='';setZoom(1);render();};
el('list').onclick=e=>{const b=(e.target as Element).closest<HTMLElement>('[data-select]');if (b) choose(b.dataset.select!);};
input('search').oninput=()=>{drawMap();drawList();};
select('layer').onchange=()=>{drawMap();drawList();};
input('grid').onchange=drawMap;
el('minus').onclick=()=>setZoom(zoom-.25);el('plus').onclick=()=>setZoom(zoom+.25);el('zoom').onclick=()=>setZoom(1);
el('undo').onclick=()=>history(true);el('redo').onclick=()=>history(false);
el('add').onclick=()=>add(select('newkind').value as Kind);
el('save').onclick=save;
el('preview').onclick = () => {
  if (save()) location.assign('?preview='+zone+(zone === 'village' && select('phase').value ? '&return' : ''));
};
el('restore').onclick = () => {
  const otherZones = layout.items.filter(item => item.zone !== zone);
  const defaults = defaultLayout().items.filter(item => item.zone === zone);
  persistChange({version:1, items:[...otherZones,...defaults]});
  selected = '';
  render();
};
el('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(layout,null,2)+'\n'],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='map-layout.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
el('import').onclick=()=>input('file').click();
input('file').onchange=async()=>{
  const file=input('file').files?.[0];if(!file)return;
  try {if(file.size>2_000_000)throw Error('檔案過大');const next=parseLayout(await file.text());persistChange(next);selected='';render();status('已匯入，可復原或儲存');}
  catch(error){status('匯入失敗 · '+(error instanceof Error ? error.message : '格式錯誤'));}
  input('file').value='';
};
map.onpointerdown=e=>{
  if(e.button!==0 || drag)return;
  const id=(e.target as Element).closest<SVGElement>('[data-point]')?.dataset.point;
  if(!id)return;
  choose(id);const p=current()!,mouse=position(e);
  drag={id,pointer:e.pointerId,offsetX:p.x-mouse.x,offsetZ:p.z-mouse.y,x:p.x,z:p.z,moved:false};
  map.focus();map.setPointerCapture(e.pointerId);e.preventDefault();
};
map.onpointermove=e=>{
  const mouse=position(e);el('cursor').textContent='X '+mouse.x.toFixed(1)+'　Z '+mouse.y.toFixed(1);
  if(!drag || drag.pointer!==e.pointerId)return;
  const p=current()!, [mx,mz]=limits(p.kind), step=input('snap').checked ? .5 : .01;
  const x=mouse.x+drag.offsetX,z=mouse.y+drag.offsetZ;
  if(!drag.moved && Math.hypot(x-p.x,z-p.z)<.09)return;
  drag.x=constrain(Math.round(x/step)*step,mx);drag.z=constrain(Math.round(z/step)*step,mz);drag.moved=true;drawMap();
  el('cursor').textContent='X '+drag.x+'　Z '+drag.z;
};
map.onpointerup = event => {
  if (!drag || drag.pointer !== event.pointerId) return;
  const {moved, x, z} = drag;
  drag = undefined;
  if (moved) update({...current()!, x, z});
  render();
};
map.onpointercancel=()=>{drag=undefined;render();};
window.addEventListener('keydown',e=>{
  if((e.target as Element).closest('input,select,textarea') || drag)return;
  if((e.ctrlKey||e.metaKey) && ['z','y'].includes(e.key.toLowerCase())){e.preventDefault();history(e.key.toLowerCase()==='z'&&!e.shiftKey);return;}
  const delta:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.target!==map||!delta[e.key]||!current())return;
  e.preventDefault();const p=current()!,[dx,dz]=delta[e.key],[mx,mz]=limits(p.kind),step=e.shiftKey?1:input('snap').checked ? .5 : .1;
  update({...p,x:constrain(p.x+dx*step,mx),z:constrain(p.z+dz*step,mz)});render();
});
window.addEventListener('beforeunload',e=>{if(JSON.stringify(layout)!==saved){e.preventDefault();e.returnValue='';}});
selected=catalog.find(p=>p.zone===zone)?.id ?? '';render();
