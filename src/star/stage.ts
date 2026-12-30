import { vigilArena } from './vigil-art';
import { spireArena } from './spire-arena';
import { vaultArena } from './vault-arena';
import { inkArena, courtArena, alleyArena, flourArena, recipeArena } from './ink-arena';
import { capeArena } from './cape-arena';
import { ridgeArena } from './ridge-arena';
import { trainArena } from './train-arena';
import { lockArena } from './lock-arena';
import { tactics, planFor } from './formations';
import { icon, button as btn } from '../cover';
import {
  actor,
  act,
  echoes,
  effects,
  fighters,
  required,
  spoils,
  warning,
  type Battle,
  type Command,
  type Hit,
} from './battle';
import { gear, level, moves, items, type HeroId } from './state';
import { harmony, bonus } from './links';
import { bosses } from './campaign';
import { maps } from './maps';
import { bar, card, src } from './panels';
export type Page = 'main' | 'skills' | 'bag' | 'echo' | 'targets';
function victory(b: Battle) {
  const { xp, gold, piece } = spoils(b.id);
  const current = level(b.state);
  const after = level({ ...b.state, xp: b.state.xp + xp });
  return `<div class="prize" role="status">
  <small>${icon('star')}　歷經 ${b.round} 輪　${icon('star')}</small>
  <h2>戰鬥勝利</h2>
  <p>全隊經驗 <b>+${xp}</b>　星幣 <b>+${gold}</b></p>
  ${piece >= 0 ? '<p>獲得　<b>' + gear[piece][0] + '</b></p>' : ''}
  ${after > current ? '<p class="rise-level">Lv. ' + current + ' → ' + after + '　全員技能點 +' + (after - current) + '</p>' : ''}
  ${btn('返回探索 ' + icon('arrow'), 'finish', 'chosen')}</div>`;
}
export function stage(b: Battle, page: Page, cmd: Command, boost: number, locked: boolean, auto: boolean) {
  const all = fighters(b),
    who = actor(b),
    unit = b.state.roster.find((h) => h.id === who?.id);
  const lineup = b.queue.map((id) => all.find((h) => h.id === id)!).filter(Boolean);
  const ancient = b.id === 'guardian';
  const weighing = b.id === 'warden';
  const engine = b.id === 'railkeeper';
  const powered = engine && b.enemies.slice(1).some(t=>t.hp);
  const boss = b.enemies[0];
  // Keep the core fixed when roots emerge. Each living root protects it only in phase two.
  const roots =
    ancient && !b.result && b.phase === 2
      ? b.enemies
          .slice(1)
          .map((v, i) => {
            if (!v.hp) return '';
            const d = i ? 'M68 52 Q76 47 84 54' : 'M68 52 Q61 47 52 54';
            return `<path d="${d}" stroke="#352333" stroke-width="1.6"/><path d="${d}" stroke="#ffd880" stroke-width=".46"/>`;
          })
          .join('')
      : '';
  const units = [b.team, b.enemies]
    .map((group, side) =>
      group
        .map((t, i) => {
          const large = t.kind === 'guardian' || t.kind === 'giant' || bosses.includes(t.kind);
          const facing = side ? 3 : 1;
          const left =
            (ancient || engine) && side
              ? [68, 52, 84][i]
              : side
                ? group.length === 3
                  ? [68, 55, 84][i]
                  : 64 + (group.length > 1 ? i * 12 : 2)
                : group.length > 2
                  ? [32, 40, 14, 22][i]
                  : 29 + i * 8;
          const top =
            b.id === 'eclipse' && side ? 46 : b.id === 'gale' && side ? 45 : engine && side ? (i ? 54 : 53) : weighing && side ? 53 : ancient && side
              ? i === 0
                ? 52
                : 54
              : !side && group.length > 2
                ? [42, 52, 42, 52][i]
                : group.length > 2
                  ? i === 0
                    ? 46
                    : i === 1
                      ? 51
                      : 42
                  : 43 + i * 8;
          return `<div data-unit="${t.id}" data-art="${t.art}" class="actor ${side ? 'foe' : ''} ${!t.hp ? 'down' : ''} ${large ? (b.phase === 3 ? 'huge exposed' : 'huge') : ''} ${who === t ? 'turn' : ''}" style="left:${left}%;top:${top}%;z-index:${top}">
      <img alt="${t.name}" src="${src(t.art, facing)}" data-strike="${src(t.art, facing, 4)}">
      <small>${t.guard ? '防禦 ' : ''}${t.broken ? '破盾 ' : ''}${Object.keys(t.status).join(' ')}</small></div>`;
        })
        .join(''),
    )
    .join('');
  let body = '';
  if (b.result) {
    body =
      b.result === 'loss'
        ? '<h2>星燈還在等你</h2>' + btn('重新挑戰', 'retry') + btn('回到星燈', 'revive')
        : b.result === 'win'
          ? victory(b)
          : '<h2>暫時撤離</h2>' + btn('返回探索', 'finish', 'chosen');
  } else if (locked || !unit || auto) body = '<p>' + (auto ? '自動攻擊中' : '行動中') + ' …</p>';
  else if (page === 'main')
    body = `<div class="boost">${who.name}　${'✦'.repeat(who.energy) + '✧'.repeat(5 - who.energy)}
    ${btn('−', 'minus', '', !boost)}<b>強化 × ${boost}</b>${btn('＋', 'plus', '', boost >= Math.min(3, who.energy))}</div>
    <div class="commands">${btn(icon('sword') + ' 攻擊', 'act:attack')}${btn(icon('star') + ' 技能', 'actions:skills')}${btn(icon('shield') + ' 防禦', 'act:guard')}
    ${btn('道具', 'actions:bag')}${btn('回聲', 'actions:echo', '', b.used)}${btn('撤離', 'act:escape', '', required(b.id))}</div>
    ${btn((b.team.length === 2 ? '星燈破曉' : '雙人聯手') + '　' + b.meter + ' / 100', 'act:duo', 'ultimate', b.meter < 100 || b.team.filter((t) => t.hp).length < 2)}`;
  else {
    body = btn('‹ 返回', 'actions:main');
    if (page === 'skills')
      body += unit.learned
        .map((n) => {
          const v = moves[unit.id][n];
          return btn(
            v.name +
              ' · ' +
              v.mp +
              ' MP <small>' +
              (v.element ?? '支援') +
              ' ' +
              (v.status ?? '') +
              '</small>',
            'skill:' + n,
            '',
            unit.mp < v.mp,
          );
        })
        .join('');
    if (page === 'bag')
      body += items.map((v, n) => btn(v + ' × ' + b.state.bag[n], 'item:' + n, '', !b.state.bag[n])).join('');
    if (page === 'echo')
      body += echoes(b.state)
        .map((v, n) => btn(v + ' · ' + effects[v], 'echo:' + n))
        .join('');
    if (page === 'targets' && cmd.kind === 'duo') {
      body += b.team
        .filter((t) => t !== who && t.hp > 0)
        .map((t) => {
          const move = harmony(who.id, t.id)!;
          return btn(
            t.name + ' · ' + move.name + '<small> ' + move.element + '全體 · ' + bonus(move) + '</small>',
            'aim:' + t.id,
          );
        })
        .join('');
    } else if (page === 'targets') {
      const ally =
        cmd.kind === 'item' ||
        (cmd.kind === 'skill' && ['heal', 'haste'].includes(moves[unit.id][cmd.index!].effect ?? ''));
      body += (ally ? b.team : b.enemies.filter((t) => t.hp))
        .map((t) => {
          const r = act(b, { ...cmd, target: t.id });
          const n = r.hits.find((hit) => hit.to === t.id)?.amount;
          const after = r.battle.enemies.find((e) => e.id === t.id);
          return btn(
            t.name +
              '　' +
              (r.error
                ? '無法使用'
                : n !== undefined
                  ? '預計 ' + (n > 0 ? n + ' 傷害' : '回復 ' + -n)
                  : cmd.kind === 'skill'
                    ? '立即行動'
                    : '恢復魔力') +
              (!ally && after ? (!after.hp ? ' · 擊倒' : after.broken ? ' · 破盾' : '') : ''),
            'aim:' + t.id,
            '',
            !!r.error,
          );
        })
        .join('');
    }
  }
  return `<div class="duel ${maps[b.state.location.map].region} ${b.team.length > 2 ? 'expanded' : ''} ${b.result} ${ancient ? 'ancient' : weighing ? 'weighing' : engine ? 'engine' : ''}">
    ${b.id === 'eclipse' ? spireArena(b) : b.id === 'pagekeeper' ? vaultArena(b) : /^(raid|stand)2[4-9]$/.test(b.id) ? vigilArena(b.id) : /^(raid|stand)2[123]$/.test(b.id) ? recipeArena(b.id) : b.id === 'raid20' || b.id === 'stand20' ? flourArena(b.id === 'stand20') : b.id === 'raid19' || b.id === 'stand19' ? alleyArena(b.id === 'stand19') : b.id === 'raid18' || b.id === 'stand18' ? courtArena(b.id === 'stand18') : b.id === 'spill' || b.id === 'bookMoths' ? inkArena() : weighing || b.id === 'silt' ? lockArena(b) : b.state.location.map === 'train' ? trainArena(b) : b.state.location.map === 'pipes' ? capeArena(b) : b.state.location.map === 'ridge' || b.state.location.map === 'reach15' || b.state.location.map === 'reach16' || b.state.location.map === 'reach17' ? ridgeArena(b) : ''}
    ${
      ancient && !b.result
        ? `<svg class="guard-mark" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
      <ellipse cx="68" cy="52" rx="10" ry="3.3" stroke="${boss.charge ? '#ff8050' : '#ffd680'}" stroke-width=".36"/>
      <ellipse cx="68" cy="52" rx="11" ry="3.9" stroke="#ffdb91" stroke-dasharray="1 2" stroke-width=".29"/>
      ${roots}</svg>`
        : ''
    }
    <div class="motes">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${31 + ((i * 29) % 53)}%;animation-delay:-${i * 0.37}s"></i>`).join('')}</div>
    <header><b>第 ${b.round} 輪</b>${lineup.map((v) => `<img src="${src(v.art)}" alt="${v.name}" title="${v.name}">`).join('')}${!b.result && planFor(b.id) >= 0 ? '<small class="battle-plan">' + tactics[planFor(b.id, b.phase)] + '</small>' : ''}</header>
    ${!b.result ? btn(auto ? '停止自動' : '自動攻擊 <kbd>A</kbd>', 'auto', 'auto') : ''}
    <div class="threats">${b.enemies
      .filter((t) => !b.result && t.hp)
      .map(
        (
          t,
        ) => `<section><b>${t.name} ${t.kind === 'guardian' || t.kind === 'eclipse' ? b.phase + '/3' : bosses.includes(t.kind) ? b.phase + '/2' : ''}</b>　${t.hp}/${t.max}
      ${bar(t.hp, t.max, 'red')}<span>${'◆'.repeat(t.shield) + '◇'.repeat(t.cap - t.shield)} <span class="weak">${t.weak.join('・')}</span></span><small>${t === boss && roots ? '根鬚減傷 · ' : t === boss && powered ? '號誌減傷 · ' : ''}${warning(b, t)}</small></section>`,
      )
      .join('')}</div>
    ${units}<div class="notice" role="status">${b.log.length > 1 ? '<span class="previous">' + b.log.at(-2) + '　／　</span>' : ''}${b.log.at(-1) || '星光與你同在'}</div>
    <div class="commandbox">${body}</div>
    <div class="fighters">${b.team.map((t) => '<div class="traveler ' + (t === who ? 'chosen' : '') + '">' + card(b.state, t.id as HeroId) + '</div>').join('')}</div></div>`;
}
const hues: Record<string, string> = {
  火焰: '#ff8842',
  燃燒: '#ff8842',
  雷電: '#b496ff',
  冰霜: '#6bd6ff',
  星光: '#9cfff6',
  治療: '#81ffc9',
  破盾: '#ffe28a',
  星燈破曉: '#ffcf65',
};
export async function animate(hits: Hit[], still: boolean, sound: (effect: string, impact?: boolean) => void) {
  const from = document.querySelector<HTMLElement>('[data-unit="' + hits[0]?.from + '"]');
  const img = from?.querySelector('img');
  const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
  if (!hits.length || !img || !from) {
    await delay(still ? 80 : 330);
    return;
  }
  const dx = from.classList.contains('foe') ? -1 : 1;
  if (!still) {
    const partner = hits[0].partner;
    if (partner) {
      const ally = document.querySelector<HTMLImageElement>('[data-unit="' + partner + '"] img');
      if (ally) {
        ally.src = ally.dataset.strike!;
        ally.animate(
          [
            { transform: 'none' },
            { filter: 'brightness(1.8)', transform: 'translate(26px,-12px)' },
            { transform: 'none' },
          ],
          { duration: 520 },
        );
        sound('星燈破曉');
      }
    }
    img.src = img.dataset.strike!;
    img.animate(
      [
        { transform: 'none' },
        { transform: 'translateX(' + -dx * 12 + 'px) rotate(' + dx * 6 + 'deg)' },
        { transform: 'translateX(' + dx * 60 + 'px) rotate(' + -dx * 7 + 'deg)' },
        { transform: 'none' },
      ],
      { duration: 480 },
    );
    const origin = from.getBoundingClientRect();
    for (const hit of hits) {
      if (hit.broken || hit.from === hit.to) continue;
      const to = document.querySelector<HTMLElement>('[data-unit="' + hit.to + '"]');
      if (!to) continue;
      const arc = document.createElement('span');
      const magic = hues[hit.effect] ?? (hit.partner ? '#ffcf65' : undefined);
      arc.className = magic ? 'comet' : 'cut';
      arc.style.color = magic || '#fff1c9';
      to.append(arc);
      if (magic) {
        const r = to.getBoundingClientRect();
        const x = origin.x + origin.width / 2 - r.x - r.width / 2,
          y = origin.y + origin.height / 2 - r.y - r.height / 2;
        arc.animate(
          [
            { opacity: 1, transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)' },
            { opacity: 1, transform: 'translate(' + x * 0.5 + 'px,' + (y * 0.5 - 45) + 'px)' },
            { transform: 'scale(' + (hit.partner ? 5 : 1.6) + ')' },
          ],
          { duration: 225, delay: 65, fill: 'backwards' },
        );
      } else
        arc.animate(
          [
            { opacity: 1, transform: 'rotate(-55deg) scaleX(.1)' },
            { opacity: 1, transform: 'rotate(-40deg) scaleX(1.2)' },
            { transform: 'rotate(-35deg) scaleX(.9)', opacity: 0 },
          ],
          { duration: 220, delay: 185 },
        );
    }
    await delay(285);
  }
  sound(hits.find((h) => h.broken)?.effect ?? hits[0].effect, true);
  for (const hit of hits) {
    const to = document.querySelector<HTMLElement>('[data-unit="' + hit.to + '"]');
    if (!to) continue;
    const flash = document.createElement('b');
    flash.className = 'flash';
    flash.style.color = hues[hit.effect] ?? '#f6f4dc';
    if (hit.broken) flash.classList.add('shatter');
    flash.textContent = hit.broken ? '破盾' : String(Math.abs(hit.amount));
    to.append(flash);
    if (!still) {
      if (hit.amount > 0)
        to.querySelector('img')?.animate(
          [
            { filter: 'brightness(5)', transform: 'translateX(' + dx * 14 + 'px)' },
            { filter: 'none', transform: 'none' },
          ],
          220,
        );
      flash.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-38px)' }], {
        duration: 530,
        fill: 'both',
      });
      for (let i = 0; i < 10; i++) {
        const spark = document.createElement('i');
        to.append(spark);
        spark.style.background = spark.style.color = flash.style.color;
        spark.animate(
          [
            { transform: 'rotate(' + i * 36 + 'deg) translateX(2px)' },
            { transform: 'rotate(' + i * 36 + 'deg) translateX(70px)', opacity: 0 },
          ],
          { duration: 330, fill: 'both' },
        );
      }
    }
  }
  await delay(still ? 230 : 510);
}
