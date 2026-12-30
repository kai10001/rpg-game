import { tiers, type Quality } from './hd2d/quality';
import { ranges } from './hd2d/occlusion-data';
import type { Visuals } from './hd2d/settings';
import { houseJournal } from './housework-panel';
import { shifts, vigilHands, vigilFoes } from './vigil';
import { recipeHands, recipeFoes } from './recipe';
import { bindingPath, plotPath, diningPath } from './recipe';
import { flourPath } from './flour';
import { alleyPath } from './alley';
import { courtPath } from './court';
import { passPath } from './pass';
import { cedarPath } from './cedar';
import { laundryPath } from './laundry';
import { belfryPath } from './belfry';
import { terracePath } from './terrace';
import { lakePath } from './lake';
import { freightPath } from './freight';
import { waitingPath } from './waiting';
import { switchPath } from './switchyard';
import { mintPath } from './mint';
import { facades } from '../scenery';
import { baggagePath } from './baggage';
import { coalPath } from './coal';
import { dykePath } from './dyke';
import { whalePath } from './whale';
import { rainPath } from './rain';
import { nurseryPath } from './nursery';
import { hornPath } from './horn';
import { marketPath } from './market';
import { spirePath } from './spire';
import { dialPath } from './dial';
import { vaultPath } from './vault';
import { stacksPath } from './stacks';
import { capePath } from './cape';
import { ridgePath } from './ridge';
import { stationPath, carPaint } from './station';
import { lockPath } from './locks';
import { quayPath } from './quay';
import { archPath } from './arch';
import { glenPath } from './glen';
import { trailPath } from './forest';
import { buildings } from './maps';
import { fronts } from './buildings';
import { button as btn, icon, esc } from '../cover';
import { maps, sites, open, water, steps, type LayoutV2, type Site } from './maps';
import { goal, lensIds, chimes, directions, gone, waypoint } from './story';
import {
  gear,
  slots,
  ranks,
  attributes,
  stats,
  moves,
  points,
  equipped,
  heroes,
  level,
  items,
  costs,
  read,
  saveSlots,
  titleOf,
  type State,
  type Member,
  type HeroId,
  type Settings,
} from './state';
import { harmonies, bonus } from './links';
import { encounters, echoes, effects } from './battle';
import { dialogueArtKey } from '../character-art';
import { texture } from './scene';
import { paths } from './mastery';
import { cases, clues } from './inquiry';
import { voyages, chosen, stops } from './voyages';
import { chapterNames, personal, objectives, epilogue } from './campaign';
import { isDevice, devices, capacity, pour, type DeviceId } from './devices';

export const art = (kind: string, dir = 0, frame = 0) => texture(kind, frame, dir).image as HTMLCanvasElement;
const sources = new Map<string, string>();
export function src(kind: string, dir = 0, frame = 0) {
  const key = kind + dir + frame;
  if (!sources.has(key)) sources.set(key, art(kind, dir, frame).toDataURL());
  return sources.get(key)!;
}
const faceKey = (name: string) =>
  Object.values(heroes).find(([hero]) => hero === name)?.[2] ?? dialogueArtKey(name);
export const portrait = (name: string) =>
  ['莉恩', '洛恩'].includes(name)
    ? `<div class="painting ${name === '莉恩' ? 'sun' : 'moon'}"></div>`
    : ['sefi', 'keel', 'ido', 'frey'].includes(faceKey(name) ?? '')
      ? '<div class="painting companion ' + faceKey(name) + '"></div>'
      : faceKey(name)
        ? `<img class="tiny" src="${src(faceKey(name)!)}" alt="">`
        : icon('star');
export const bar = (v: number, max: number, kind = '') =>
  `<span class="line ${kind}"><i style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></i></span>`;
export function card(s: State, id: HeroId) {
  const h = s.roster.find((a) => a.id === id)!,
    m = stats(s, h);
  return `<img class="tiny" src="${src(heroes[id][2])}" alt=""><span><strong>${heroes[id][0]}</strong> <small>Lv. ${level(s)}</small>
    <span class="meters">HP ${bar(h.hp, m.hp)} ${h.hp}/${m.hp}</span>
    <span class="meters">MP ${bar(h.mp, m.mp, 'mana')} ${h.mp}/${m.mp}</span></span>`;
}
export function chart(s: State, layout: LayoutV2, id = s.location.map, points: Site[] = sites(layout, id)) {
  const m = maps[id],
    mark = waypoint(layout, s)?.id;
  const terrain = new Map<string, string>();
  const shift = id.startsWith('reach') ? shifts[Number(id.slice(5))] : undefined;
  const path = shift ? shift.walk : id === 'reach21' ? bindingPath : id === 'reach22' ? plotPath : id === 'reach23' ? diningPath : id === 'reach20' ? flourPath : id === 'reach19' ? alleyPath : id === 'reach18' ? courtPath : id === 'reach17' ? passPath : id === 'reach16' ? cedarPath : id === 'reach15' ? laundryPath : id === 'reach14' ? belfryPath : id === 'reach13' ? terracePath : id === 'reach12' ? lakePath : id === 'reach11' ? freightPath : id === 'reach10' ? waitingPath : id === 'reach9' ? switchPath : id === 'reach8' ? mintPath : id === 'reach7' ? baggagePath : id === 'reach6' ? coalPath : id === 'reach5' ? dykePath : id === 'reach4' ? whalePath : id === 'reach3' ? rainPath : id === 'reach2' ? nurseryPath : id === 'reach1' ? hornPath : id === 'reach0' ? marketPath : id === 'spire' ? spirePath : id === 'dial' ? dialPath : id === 'vault' ? vaultPath : id === 'stacks' ? stacksPath : id === 'pipes' ? capePath : id === 'ridge' ? ridgePath : id === 'trail' ? trailPath : id === 'glen' ? glenPath : id === 'arch' ? archPath : id === 'quay' ? quayPath : id === 'locks' ? lockPath : id === 'station' ? stationPath : id === 'train' ? (_x:number,z:number)=>z===0 : undefined;
  for (let z = -m.d; z <= m.d; z++)
    for (let x = -m.w; x <= m.w; x++) {
      const fill =
        water(id, x, z, s.flags)
          ? shift ? '#1b1738' : id === 'reach22' ? '#163b43' : id === 'reach21' || id === 'reach23' ? '#241933' : id === 'reach20' ? '#211937' : id === 'reach19' ? '#1c162e' : id === 'reach18' ? '#211a40' : id === 'dial' || id === 'spire' || id === 'reach7' || id === 'reach9' || id === 'reach10' || id === 'reach11' || id === 'reach16' || id === 'reach17' || (id === 'reach6' && z === -2) ? '#171930' : '#326384'
          : !open(id, { x, z, layer: 0 }, s.flags)
            ? '#263445'
            : path?.(x, z)
              ? '#967854'
              : steps(id) && z < -4
                ? '#968e6c'
                : shift ? (z < shift.stair ? '#675683' : '#4b5069')
                : id === 'reach21' ? (Math.abs(z)<4?'#95576a':'#634463')
                : id === 'reach22' ? (z<-4?'#316059':'#629261')
                : id === 'reach23' ? (z>=3?'#92553f':'#684650')
                : id === 'reach20' ? (z >= 2 ? '#a66c46' : x < 0 ? '#883d3b' : '#427477') : id === 'reach19' ? (z >= 2 ? '#815448' : '#655771') : id === 'reach18' ? (z >= 4 || x <= -4 ? '#89515a' : '#675d88') : id === 'reach17' ? (x < -3 ? '#786459' : '#7290b5') : id === 'reach16' ? (z < 0 ? '#859bb4' : '#8f6749') : id === 'reach15' ? (z < 0 ? '#758daa' : '#477b80') : id === 'reach14' ? (x>0 && z < -3 ? '#768aab' : '#53657d') : id === 'reach13' ? (z >= 3 ? '#698357' : z >= -2 ? '#48817a' : '#536687') : id === 'reach12' ? '#6391ae' : id === 'dial' || id === 'spire' ? '#574e76' : id === 'stacks' || id === 'vault' ? '#534259' : '#52716c';
      terrain.set(fill, (terrain.get(fill) ?? '') + `M${x - 0.5} ${z - 0.5}h1v1h-1Z`);
    }
  let shapes = Array.from(
    terrain,
    ([fill, d]) => `<path fill="${fill}" d="${d}" shape-rendering="crispEdges"/>`,
  ).join('');
  for(const {x,z,w,d,key} of buildings(id)){
    const [name, finish] = fronts[key];
    const style = layout.facades?.[key] ?? finish;
    const color = typeof style === 'number' ? style : facades[style][1];
    shapes += `<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" fill="#${color.toString(16).padStart(6, '0')}"><title>${name}</title></rect>`;
  }
  if (id === 'glen') {
    shapes += '<path d="M-8 0H8" stroke="#b5996b" stroke-width=".7"/>';
    if (s.flags.includes('shortcut')) shapes += '<path d="M2 -3V3" stroke="#e4bb81" stroke-width=".6" stroke-dasharray=".34 .16"/>';
  }
  for (const p of points) {
    if (gone(s, p)) continue;
    const moving = m.region === 'forest' && encounters[p.id] || p.id === 'netEcho' || p.id === 'shells' || p.id === 'silt' || p.id === 'baggageClerk' || p.id === 'smoke' || [...vigilHands,...vigilFoes,...recipeHands,...recipeFoes,'flourRunner','raid20','stand20','sortRunner','raid19','stand19','pageTurner','raid18','stand18','passPatrol','raid17','stand17','cedarHand','raid16','stand16','linenRunner','raid15','stand15','bellRunner','raid14','stand14','woolHand','raid13','stand13','iceHand','raid12','stand12','freightHand','raid11','stand11','nightSweeper','raid10','stand10','switchHand','raid9','stand9','mintHand','raid8','stand8','trunkHand','raid7','stand7','coalHand','raid6','stand6','lineHand','raid5','stand5','pilotHand','raid4','stand4','rainTailor','raid3','stand3','waterHand','raid2','stand2','cordHand','raid1','stand1','scaleHand','raid0','stand0','supper','stowaway','porter','soupRunner','windPack','frost','cliffFlock','gale','binder','spill','bookMoths','pagekeeper','remnant','starCrows','oilSlimes','eclipse'].includes(p.id);
    shapes += `<circle ${moving ? 'data-patrol="' + p.id + '"' : ''} cx="${p.x}" cy="${p.z}" r="${p.id === mark ? 0.83 : 0.4}" fill="${p.id === mark ? '#ffcb55' : p.to ? '#f9f7cd' : encounters[p.id] ? '#f78470' : p.art === 'lamp' ? '#6af9ff' : '#e8d5b1'}" stroke="#182934" stroke-width=".15"><title>${p.name}</title></circle>`;
  }
  return `<svg class="chart" viewBox="${-m.w - 0.5} ${-m.d - 0.5} ${2 * m.w + 1} ${2 * m.d + 1}" aria-label="${m.name}">${shapes}
    <circle id="dot" cx="${s.location.x}" cy="${s.location.z}" r=".69" fill="#fff" stroke="#145db2" stroke-width=".31"/></svg>`;
}
export function hud(s: State, layout: LayoutV2, all: Site[]) {
  const m = maps[s.location.map],
    way = waypoint(layout, s);
  return `<div class="top-place"><small>${s.flags.includes('sunrise') && m.region === 'village' ? '尾聲　／　新的早晨' : chapterNames[m.region]}</small>
  <h1>${m.name}</h1><button data-action="menu:journal" class="task">${icon('star')} ${goal(s)[1]}</button></div>
  <nav class="shortcuts">${[
    ['book', 'journal', 'J'],
    ['people', 'party', 'C'],
    ['bag', 'bag', 'I'],
    ['gear', 'settings', 'Esc'],
  ]
    .map(([i, key, k]) => btn(icon(i) + '<small>' + k + '</small>', 'menu:' + key))
    .join('')}</nav>
  <div class="labels">${all.map((p) => `<button data-site="${p.id}" data-action="walk:${p.id}" class="${way?.id === p.id ? 'wanted' : encounters[p.id] ? 'danger' : ''}">${icon(way?.id === p.id ? 'star' : p.to ? 'arrow' : encounters[p.id] ? 'sword' : p.art === 'lamp' ? 'lantern' : 'chat')}${p.name}</button>`).join('')}</div>
  <section class="party-row ${s.active.length > 2 ? 'expanded' : ''}">${s.active.map((id) => btn(card(s, id), 'lead:' + id, 'traveler')).join('')}</section>
  ${btn('<span>' + icon('map') + ' ' + (s.location.map.startsWith('reach') ? m.name : m.sub) + '　M</span>' + chart(s, layout, s.location.map, all), 'menu:map', 'radar')}
  <div class="prompt"></div><small class="keys"><kbd>WASD</kbd> 移動　<kbd>E</kbd> 互動　<kbd>Tab</kbd> 帶隊</small>`;
}
export const titles = {
  party: '旅人隊伍',
  skills: '技能',
  gear: '裝備',
  bag: '行囊',
  journal: '旅途日誌',
  map: '世界地圖',
  saves: '星燈記錄',
  settings: '遊戲設定',
  help: '操作指南',
  shop: '行腳商店',
};
export type Tab = keyof typeof titles;
export const enabledTabs = (title: boolean, shop: boolean) =>
  (Object.keys(titles) as Tab[]).filter(
    (key) => (!title || ['saves', 'settings', 'help'].includes(key)) && (key !== 'shop' || shop),
  );
export const heroButtons = (s: State, id: HeroId) =>
  `<div class="row">${s.roster.map((h) => btn(heroes[h.id][0], 'select:' + h.id, h.id === id ? 'chosen' : '')).join('')}</div>`;
export const piece = (i: number) => {
  const [name, slot, stat, add, , rank] = gear[i];
  return `<b class="grade${rank}">${name}</b> <small>${ranks[rank]} · ${slot === 3 ? '飾品' : slots[slot]} · ${attributes[stat]} +${add}</small>`;
};
const itemText = ['回復 65 HP', '回復 18 MP', '復甦並回復 45% 生命'];
const labels: Record<keyof Settings, string> = {
  music: '配樂',
  fx: '動作音效',
  ambient: '環境音',
  low: '畫質',
  still: '減少動態效果',
  safe: '低血量停止自動攻擊',
  large: '放大文字',
};
export function trailRecord(s: State) {
  const j = s.journey;
  if (!j) return '';
  const stamp = (t?: number) =>
    t === undefined ? '—' : Math.floor(t / 60) + ' 分 ' + String(t % 60).padStart(2, '0') + ' 秒';
  return `<section class="footprints" aria-label="旅程足跡">
    <ol>${(
      [
        ['離開霧鐘村', j.trail],
        ['抵達古橋', j.arch],
        ['第一章完', j.ending],
      ] as const
    )
      .map(
        ([name, t]) =>
          `<li${t === undefined ? '' : ' class="reached"'}>${icon('star')}<b>${name}</b><span>${stamp(t)}</span></li>`,
      )
      .join('')}</ol>
    <small>提示 ${j.hints} 次　·　敗北 ${j.losses} 次</small>
    </section>`;
}
export function menuContent(s: State, layout: LayoutV2, tab: Tab, h: Member, title: boolean, slot: number, visual: Visuals, actual: Quality, live?: Site[]) {
  const id = h.id,
    statsNow = stats(s, h);
  switch (tab) {
    case 'party': {
      const active = s.active.map((id) => s.roster.find((a) => a.id === id)!);
      const reserves = s.roster.filter((a) => !s.active.includes(a.id));
      const order = [...active, ...reserves];
      const lineup = (group: Member[], sub: boolean) =>
        group
          .map((a) =>
            btn(
              '<img class="tiny" alt="" src="' +
                src(heroes[a.id][2]) +
                '"><span>' +
                heroes[a.id][0] +
                '<small>' +
                (sub ? '候補' : '戰位 ' + (s.active.indexOf(a.id) + 1)) +
                '</small></span>',
              'select:' + a.id,
              h === a ? 'chosen' : '',
            ),
          )
          .join('');
      const swap = reserves.length
        ? `<div class="formation">
        <small>上陣　／　選擇旅人，指定交換對象</small>
        <div class="formation-line">${lineup(active, false)}</div>
        <div class="formation-line reserve">${lineup(reserves, true)}</div>
        <div class="switches"><b>${heroes[h.id][0]}</b>　與
        ${(active.includes(h) ? reserves : active)
          .map((a) => {
            const [sub, regular] = active.includes(h) ? [a, h] : [h, a];
            return btn(
              heroes[a.id][0] + ' 交換',
              'swap:' + sub.id + ',' + s.active.indexOf(regular.id),
              '',
              !sub.hp,
            );
          })
          .join('')}</div></div>`
        : '';
      return (
        swap +
        `<div class="profiles ${s.roster.length > 2 ? 'company' : ''}">${order
          .map((t) => {
            const m = stats(s, t);
            return `<article>${portrait(heroes[t.id][0])}<small>${s.active.includes(t.id) ? '' : '候補 · '}${heroes[t.id][1]}　／　Lv. ${level(s)}</small><h2>${heroes[t.id][0]}</h2>
      <p>HP ${t.hp}/${m.hp}　 MP ${t.mp}/${m.mp}</p>${bar(t.hp, m.hp)}<p>攻擊 ${m.atk}　防禦 ${m.def}　速度 ${m.speed}</p>
      ${s.active.includes(t.id) ? btn(s.active[0] === t.id ? '帶隊中' : '切換帶隊', 'lead:' + t.id, '', !t.hp || s.active[0] === t.id) : btn('選擇換位', 'select:' + t.id)}
      ${btn('裝備', 'wear:' + t.id)}${btn('技能', 'train:' + t.id)}</article>`;
          })
          .join(
            '',
          )}</div><p>全隊經驗 ${s.xp}　下一級 ${level(s) === 40 ? '已滿級' : level(s) * 60 - s.xp}</p>`
      );
    }
    case 'skills':
      return (
        heroButtons(s, id) +
        `<p>技能點 ${points(s, h)}　每次升級增加 1 點。靠近藍色星燈即可重置。</p>` +
        moves[id]
          .map((v, i) =>
            btn(
              `<b>${v.name}　${v.mp} MP</b><small>${v.element ?? '支援'}　${v.status ?? ''} ${{ heal: '回復同伴生命', cover: '守護同伴並降低傷害', haste: '指定其他隊友額外行動', delay: '行動延後到最後', all: '攻擊全體' }[v.effect!] ?? ''}</small><em>${h.learned.includes(i) ? '習得' : i > 3 && !h.learned.includes(i - 2) ? '需先學 ' + moves[id][i - 2].name : '學習 · 1 點'}</em>`,
              'learn:' + i,
              'list',
              h.learned.includes(i) || points(s, h) < 1 || (i > 3 && !h.learned.includes(i - 2)),
            ),
          )
          .join('') +
        '<h3>專精 · ' +
        heroes[id][1] +
        '</h3><p>每人擇一路線，最高五階。星燈旁重置會退還全部技能點。</p>' +
        paths[id]
          .map(([name, description], i) => {
            const selected = h.mastery?.side === i,
              rank = selected ? h.mastery!.rank : 0;
            const locked = h.mastery && !selected;
            return btn(
              '<b>' +
                name +
                '　' +
                rank +
                ' / 5</b><small>' +
                (rank ? description(rank) + '　' : '') +
                (rank < 5 ? '下一階 · ' + description(rank + 1) : '') +
                '</small><em>' +
                (locked ? '路線未選' : rank === 5 ? '已精通' : (rank + 1) * 2 + ' 點') +
                '</em>',
              'mastery:' + i,
              'list' + (selected ? ' chosen' : ''),
              !!locked || rank >= 5 || points(s, h) < 2 * (rank + 1),
            );
          })
          .join('') +
        btn('重置技能', 'resetSkills') +
        '<h3>雙人聯手</h3><p>共鳴滿格時，可與另一名仍能行動的上陣同伴合作。只消耗發起者的行動。</p>' +
        harmonies
          .filter(
            (link) => link.pair.includes(id) && link.pair.every((a) => s.roster.some((t) => t.id === a)),
          )
          .map((link) => {
            const partner = link.pair.find((a) => a !== id)!;
            return (
              '<p>' +
              heroes[partner][0] +
              '　／　<b>' +
              link.name +
              '</b>　' +
              link.element +
              '全體 · ' +
              bonus(link) +
              '</p>'
            );
          })
          .join('')
      );
    case 'gear': {
      const current = h.equipment[slot],
        stat = gear[current]?.[2],
        amount = gear[current]?.[3] ?? 0;
      return (
        heroButtons(s, id) +
        `<p>攻擊 ${statsNow.atk}　防禦 ${statsNow.def}　速度 ${statsNow.speed}</p>
        <div class="row">${slots.map((v, n) => btn(v + '<br>' + (gear[h.equipment[n]]?.[0] ?? '—'), 'slot:' + n, n === slot ? 'chosen' : '')).join('')}</div>
        <h3>目前　${current === -1 ? '未裝備' : piece(current)}</h3>` +
        [...s.inventory, 0, 1]
          .filter(
            (n) => !equipped(s, n) && gear[n][1] === Math.min(slot, 3) && (!gear[n][6] || gear[n][6] === id),
          )
          .map((n) => {
            const p = gear[n];
            return btn(
              piece(n) +
                `<em>${amount && stat !== p[2] ? attributes[stat] + ' −' + amount + '　' : ''}${attributes[p[2]]} ${stat === p[2] ? p[3] - amount : '+' + p[3]}</em>`,
              'equip:' + n,
              'list',
            );
          })
          .join('') +
        btn('卸下', 'equip:-1', '', current === -1) +
        btn('推薦裝備', 'best')
      );
    }
    case 'bag':
      return (
        heroButtons(s, id) +
        `<p>HP ${h.hp}/${statsNow.hp}　MP ${h.mp}/${statsNow.mp}</p>` +
        items
          .map((v, i) =>
            btn(
              v + ' × ' + s.bag[i] + '<small>' + itemText[i] + '</small><em>使用</em>',
              'drink:' + i,
              'list',
              !s.bag[i],
            ),
          )
          .join('') +
        '<h3>裝備收藏</h3>' +
        s.inventory.map((n) => '<p>' + piece(n) + '</p>').join('') +
        '<h3>隨身物品</h3><p>守燈人提燈　' +
        (s.flags.includes('boat') ? '米菈的紙船' : '') +
        '</p>'
      );
    case 'shop':
      return (
        '<h3>補給</h3>' +
        items
          .map((v, i) =>
            btn(
              v + ' × ' + s.bag[i] + '<small>' + itemText[i] + '</small><em>' + costs[i] + ' 星幣</em>',
              'buy:' + i,
              'list',
              costs[i] > s.gold,
            ),
          )
          .join('') +
        '<h3>行裝</h3>' +
        gear
          .map((p, i) =>
            p[4] && (i < 28 || s.flags.includes('ending'))
              ? btn(
                  piece(i) + '<em>' + (s.inventory.includes(i) ? '售罄' : p[4] + ' 星幣') + '</em>',
                  'buyGear:' + i,
                  'list',
                  p[4] > s.gold || s.inventory.includes(i),
                )
              : '',
          )
          .join('')
      );
    case 'journal':
      return `<h3>主線　／　${goal(s)[1]}</h3>${btn('查看區域地圖', 'menu:map')}
      ${
        s.flags.includes('sunrise')
          ? `<h3>返鄉　／　${Object.values(epilogue).filter((id) => s.flags.includes(id)).length} / 5</h3>
      <p>${Object.values(epilogue)
        .map(
          (id, n) =>
            (s.flags.includes(id) ? '✦ ' : '◇ ') + ['守燈婆婆', '米菈', '家書', '守燈人名碑', '酒館老闆娘'][n],
        )
        .join('　')}</p>`
          : ''
      }
      ${
        s.flags.includes('ending')
          ? `<h3>同行的約定</h3>
      ${Object.entries(cases)
        .map(([n, q]) =>
          s.flags.includes('see' + n) && !s.flags.includes('deduce' + n)
            ? '<h3>' +
              q.investigator +
              ' · ' +
              q.name +
              '</h3><p>' +
              q.question +
              '</p>' +
              q.clues
                .map(
                  ([title, info], i) =>
                    '<p>' + title + '　' + (s.flags.includes(clues[i] + n) ? info : '尚未調查') + '</p>',
                )
                .join('')
            : '',
        )
        .join('')}
      ${voyages
        .map((v, a) => {
          if (!s.flags.includes(v.start)) return '';
          const path = chosen(s, a);
          const count = stops
            .slice(a * 6, a * 6 + 6)
            .filter((_, i) => s.flags.includes('tell' + (a * 6 + i))).length;
          const stamp = s.splitTimes?.[a * 6 + 5];
          return (
            '<p><b>' +
            v.speaker +
            ' · ' +
            v.name +
            '</b>　' +
            count +
            ' / 6' +
            (stamp !== undefined ? '　完成於第 ' + Math.floor(stamp / 60) + ' 分鐘' : '') +
            (path ? '<br>' + path[0] + '　✦ ' + path[1] : '') +
            '</p>'
          );
        })
        .join('')}
      <h3>同行者手記</h3>
      ${personal
        .filter((q) => s.roster.some((t) => t.id === q.id))
        .map(
          (q) =>
            '<p>' +
            heroes[q.id][0] +
            ' · ' +
            q.title +
            '　' +
            (s.flags.includes(q.end)
              ? '已完成 · ' + gear[q.piece][0]
              : s.flags.includes(q.start)
                ? '前往' + q.to
                : '尋找' + q.from) +
            '</p>',
        )
        .join('')}
      ${s.flags.includes('windNote') ? '<p>巡燈員的歌　溪流、鳥鳴、山泉、雲鐘、鳥鳴。</p>' : ''}
      ${s.flags.includes('borrower') ? '<p>讀者的記憶　烤好麵包，領了車票，過橋以後才登車。</p>' : ''}
      <h3>沿途紀事</h3><p>${
        objectives
          .filter(([id]) => s.flags.includes(id))
          .map(([, task]) => task)
          .reverse()
          .slice(0, 4)
          .join('　·　') || '水底的列車還在等著。'
      }</p>`
          : ''
      }
      <h3>星燈記憶</h3><p>已聽見　${['roof', 'flame', 'stone'].map((v, i) => (s.flags.includes(v) ? chimes[i] : '？')).join(' → ')}</p>
      ${s.flags.includes('riddle') ? '<p>獵人手記：西岸向東，橋心向北，北岸回望西方。從東西木坡可登橋。</p>' : ''}
      ${s.flags.includes('mural') ? '<p>壁畫：洛恩搬石，莉恩點燈。點選左下角隊員即可切換。</p>' : ''}
      <h3>支線　／　河床的匣子</h3><p>${s.flags.includes('bank') ? '已取得鏡湖耳環' : s.flags.includes('weir') ? '過西橋往北，找露出水面的匣子' : '調整水車擋板，讓河床露出來。'}</p>
      <h3>支線　／　一捧月露</h3><p>${s.flags.includes('cure') ? '已將月露草交給採藥人' : '月露草生在營地西側溪灘、獵舍下的泉邊和溪谷東岸，採齊後交給村東南藥圃的採藥人。　' + s.flags.filter((f) => /^herb\d/.test(f)).length + ' / 3'}</p>
      ${houseJournal(s)}
      <h3>旅途回聲</h3>${
        s.flags.includes('mira')
          ? echoes(s)
              .map((v) => '<p>' + v + ' · ' + effects[v] + '</p>')
              .join('')
          : '向米菈詢問暗號。'
      }${s.journey ? '<h3>第一章　／　旅程足跡</h3>' + trailRecord(s) : ''}`;
    case 'map': {
      const targets = sites(layout, s.location.map).filter((p) => !gone(s, p));
      const next = waypoint(layout, s)?.id;
      return `<div class="atlas-grid"><div>${chart(s, layout, s.location.map, live)}<p>● 白色 隊伍　● 金色 目標　● 紅色 遭遇</p>
        <h3>星燈接駁</h3>${s.visited.map((k) => btn(maps[k].name, 'travel:' + k, '', s.location.map === k)).join('')}</div>
        <div><h3>點選地點，自動步行</h3>${targets.map((p) => btn((p.id === next ? '✦ ' : '') + (p.id === 'memory' && s.flags.includes('ending') ? '前往沉星水巷' : p.name) + '<small>' + (p.layer ? '橋面' : p.id === 'box3' ? '橋下' : '') + '</small>', 'walk:' + p.id)).join('')}</div></div>`;
    }
    case 'saves':
      return (
        saveSlots
          .map((key, n) => {
            const r = read(key),
              ok = r && typeof r === 'object';
            return `<article><b>${n ? '手動 0' + n : '自動記錄'}</b>　${ok ? titleOf(r) : r === 'blocked' ? '瀏覽器不允許儲存' : r === 'damaged' ? '記錄損壞' : '尚無記錄'}
       <div>${btn('讀取', 'load:' + key, '', !ok)}${!title && n ? btn('儲存', 'save:' + key) : ''}</div></article>`;
          })
          .join('') +
        '<p>重製版與舊版分開儲存，僅限此瀏覽器及相同網址來源。<a href="?legacy">舊版續玩 ↗</a></p>'
      );
    case 'settings': {
      const o = visual.occlusion;
      const adjust = (key: keyof typeof ranges, label: string, unit = '') => {
        const [min, max] = ranges[key];
        return `<label>${label}<input type="range" data-occlusion="${key}" min="${min}" max="${max}"
          step="0.01" value="${o[key]}" data-unit="${unit}"><output>${o[key]}${unit}</output></label>`;
      };
      const quality = tiers[visual.quality].name + (actual === visual.quality ? '' : '（自動調為' + tiers[actual].name + '）');
      const mode = !visual.post || visual.mode === 'off' ? '關閉' : visual.mode === 'tilt' ? '移軸'
        : actual === 'low' ? '深度（低畫質使用移軸）' : '深度';
      const slider = (key: 'strength' | 'timeOfDay', label: string) => {
        const n = Math.round(visual[key] * 100);
        return `<label>${label}<input type="range" data-visual="${key}" min="0" max="100" value="${n}"><output>${n}%</output></label>`;
      };
      return (
        (Object.keys(labels) as (keyof Settings)[])
          .map((k) =>
            k === 'low' ? btn(labels[k] + '<em>' + quality + '</em>', 'setting:low', 'list')
            : typeof s.settings[k] === 'boolean'
              ? btn(labels[k] + '<em>' + (s.settings[k] ? '開啟' : '關閉') + '</em>', 'setting:' + k, 'list')
              : `<label>${labels[k]}<input type="range" data-volume="${k}" min="0" max="100" value="${s.settings[k]}"><output>${s.settings[k]}%</output></label>`,
          )
          .join('') +
        btn('鏡頭演出<em>' + (visual.cinematic ? visual.reduced ? '已減少動態' : '開啟' : '關閉') + '</em>', 'visual:cinematic', 'list') +
        btn('景深<em>' + mode + '</em>', 'visual:mode', 'list') +
        slider('strength', '後製強度') + slider('timeOfDay', '時刻') +
        btn('還原霧鐘村光影', 'visual:reset') +
        '<h3>角色遮擋</h3>' +
        btn('邊緣模式<em>' + (o.mode === 'dither' ? '網點' : '平滑') + '</em>', 'visual:cutMode', 'list') +
        btn('網點錨定<em>' + (o.anchor === 'screen' ? '螢幕' : '世界') + '</em>', 'visual:anchor', 'list') +
        adjust('strength', '遮擋強度') + adjust('holeRadius', '挖洞半徑', ' 倍身高') + adjust('falloff', '柔邊比例') +
        adjust('fadeTime', '淡化時間', ' 秒') + adjust('roofTime', '屋頂淡化', ' 秒') +
        btn('角色剪影<em>' + (actual === 'low' ? '低畫質停用' : o.silhouette ? '開啟' : '關閉') + '</em>', 'visual:silhouette', 'list') +
        `<label>剪影顏色<input data-occlusion="color" type="color" value="${o.color}"></label>` +
        btn('還原遮擋設定', 'visual:resetOcclusion') +
        (title ? '' : btn('儲存並返回標題', 'title')) +
        '<a href="?atlas">地圖編輯器 ↗</a>'
      );
    }
    case 'help':
      return `<h3>穿過霧鐘村</h3><p>方向鍵或 WASD 移動。點地面走路，點名字自動靠近互動。觸控可在地面拖曳移動。按 E 或 Enter 互動，Esc 略過劇情、返回或暫停。Tab 切換帶隊。</p><p>M 開啟地圖，選地點尋路或接駁。J 查日誌，C 編隊，I 開啟行囊。在藍色星燈回復並記錄位置。第五名旅人加入後，在隊伍頁點選上陣或候補旅人，再指定交換對象。</p>
      <h3>星軌戰鬥</h3><p>選擇目標後會顯示預估傷害。每輪獲得 1 點星能，使用後下一輪停一次。最多消耗 3 點，強化兩級可額外削盾。破盾使敵人錯過一次行動，受傷增為 1.6 倍。</p>
      <p>燃燒接破甲斬、凍結接碎岩重擊、感電接星光可連攜。共鳴滿 100 時可施放雙人聯手。上陣三人以上時可選擇同伴，技能頁會列出已解鎖的組合。每場可免費使用一次回聲。</p>
      <p>A 切換自動普通攻擊，Esc 停止。一般遇敵可撤離。全隊倒下可重試或回到星燈。</p>`;
  }
}
export function puzzle(s: State, p: Site, hint: number) {
  if (isDevice(p.id)) return newPuzzle(s, p.id, p.name, hint);
  const bell = p.id === 'bell',
    water = p.id === 'weir',
    i = lensIds.indexOf(p.id);
  const indexes = bell ? [0, 1, 2] : water ? [3, 4, 5] : [6 + i];
  const choices = bell ? chimes : water ? ['擋水', '放流'] : directions;
  const tips = bell
    ? ['鈴聲依照一個人離家的順序排列。', '從屋簷提燈出發，最後過石橋。']
    : water
      ? ['要讓河床露出來，請把水導向兩岸。', '左開、中關、右開。']
      : ['獵舍門廊的手記提過三盞林燈。', '西岸朝東照橋心，橋心朝北照對岸，北岸朝西照石門。'];
  return `<h2>${esc(p.name)}</h2><p>${bell ? '點擊鈴牌切換音色，依序試敲北門。' : water ? '翻轉擋板，引導水流。' : '旋轉鏡面，讓光照向下一盞林燈。'}</p>
    <div class="row">${indexes.map((v, n) => btn('<small>' + (i >= 0 ? '反射方向' : water ? ['西', '中', '東'][n] : '第 ' + (n + 1) + ' 響') + '</small><br>' + choices[s.dials[v]], 'dial:' + v)).join('')}</div>
    <p>${hint ? tips[hint - 1] : '可反覆嘗試，離開時會保留目前設定。'}</p>
    ${btn('重置', 'reset')}${btn('提示 ' + hint + '/2', 'hint', '', hint >= 2)}${btn(bell ? '試敲鐘' : '啟動', 'solve', 'chosen')}`;
}

function newPuzzle(s: State, id: DeviceId, name: string, hint: number) {
  const d = devices[id],
    v = s.boards?.[id] ?? d.initial;
  const key = (label: string, n: number, disabled = false) => btn(label, 'board:' + n, '', disabled);
  const undo = key('退一格', 4, !v.length);
  let board = '';
  if (id === 'sluice') {
    const labels = ['大', '中', '小'];
    board =
      '<div class="cistern">' +
      v
        .map(
          (value, i) =>
            `<div><i style="height:${(value / capacity[i]) * 100}%"></i><b>${labels[i]} ${value}/${capacity[i]}</b></div>`,
        )
        .join('') +
      '</div>' +
      '<div class="transfer">' +
      pour.map(([a, b], i) => key(labels[a] + ' → ' + labels[b], i, !v[a] || v[b] === capacity[b])).join('') +
      '</div>';
  }
  if (id === 'shunt') {
    board =
      '<small class="rail-axis">車頭　◀<i></i>車尾</small><div class="carriages">' +
      v
        .map((n, i) => '<b style="border-bottom:4px solid #' + carPaint[n].toString(16) + '">' + ['客席', '餐車', '郵車', '行李'][n] + '</b>' + (i < 3 ? key('⇄', i) : ''))
        .join('') +
      '</div>';
  }
  if (id === 'organ' || id === 'catalog') {
    const music = id === 'organ',
      labels = music ? ['溪流', '山泉', '鳥鳴', '雲鐘'] : ['取車票', '登上列車', '烤鹽麵包', '走過古橋'];
    const symbols = ['▁', '▃', '▅', '▇'];
    if (music)
      board =
        '<div class="score">' +
        btn('聽風 ♫', 'listen') +
        devices.organ.goal.map((n) => symbols[n]).join('　') +
        '</div>';
    board +=
      '<div class="phrase">' +
      d.goal.map((_, i) => '<b>' + (labels[v[i]] ?? '◇') + '</b>').join('') +
      '</div>' +
      labels
        .map((x, i) =>
          key(
            (music ? symbols[i] + ' ' : '') + x,
            i,
            v.length === d.goal.length || (!music && v.includes(i)),
          ),
        )
        .join('') +
      undo;
  }
  if (id === 'orrery') {
    board =
      '<div class="constellation">' +
      v
        .map((n, i) => {
          const a = (i * Math.PI * 2) / 5;
          return `<button data-action="board:${i}" aria-pressed="${!!n}" style="left:${50 + Math.sin(a) * 47}%;top:${50 - Math.cos(a) * 47}%">${icon('star')}${'一二三四五'[i]}</button>`;
        })
        .join('') +
      '<b>' +
      v.filter(Boolean).length +
      ' / 5</b></div>';
  }
  return `<h2>${esc(name)}</h2><p>${d.rule}</p>${board}<p>${hint ? d.tips[hint - 1] : '離開時保留目前進度。'}</p>
    ${btn('重置', 'reset')}${btn('提示 ' + hint + '/2', 'hint', '', hint >= 2)}${btn('確認', 'solve', 'chosen')}`;
}
