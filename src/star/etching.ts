import { vigilHints } from './vigil';
import { recipeHints } from './recipe';
import { flourHints } from './flour';
import { alleyHints } from './alley';
import { courtHints } from './court';
import { button as btn } from '../cover';
import { advice, conflict, flowing, lit, rules, runLengths, type Pattern } from './runes';
import { entryFor, section, stops } from './voyages';
const directions = ['↑', '→', '↓', '←'];
const colors = ['#224559', '#674651', '#485834', '#4e406f', '#685035', '#355c59', '#40447b'];
function pipe(mask: number) {
  return (
    '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' +
    ['M16 16V0', 'M16 16H32', 'M16 16V32', 'M16 16H0']
      .map((path, i) => (mask & (1 << i) ? path : ''))
      .join('') +
    '"/><circle cx="16" cy="16" r="3"/></svg>'
  );
}
export function etching(id: string, p: Pattern, v: number[], hint: number, canUndo: boolean, digit: number) {
  const { n } = entryFor(id)!,
    k = p.kind,
    s = p.size,
    [name, rule, tip] = rules[k],
    water = k === 1 ? flowing(p, v) : new Set();
  const h = hint > 1 ? advice(p, v) : -1;
  const stars = p.base.flatMap((x, i) => (x === 3 ? [i] : []));
  const clue = (i: number, col: boolean) => {
    const r = runLengths(p.solution, s, i, col);
    return (
      '<span class="' +
      (r === runLengths(v, s, i, col) ? 'matched' : '') +
      '">' +
      (col ? r.replaceAll(' ', '<br>') : r) +
      '</span>'
    );
  };
  const grid =
    (k === 2
      ? '<span></span>' +
        p.base
          .slice(0, s)
          .map((_, i) => clue(i, true))
          .join('')
      : '') +
    p.base
      .map((x, i) => {
        const a = v[i],
          y = ~~(i / s),
          z = i % s,
          mark = a === 1 ? '✦' : a === 2 ? '×' : '',
          base = k === 4 ? String.fromCharCode(65 + x) : '';
        const on = k === 0 ? lit(p, v, i) : k === 1 ? water.has(i) : [2, 4].includes(k) && a === 1;
        let style = '',
          label = mark;
        if (k === 0) label = on ? '✦' : '·';
        if (k === 1) label = pipe(a);
        if (k === 3) {
          label = String(a || '·');
          style =
            (y % 2 ? 'border-bottom:2px solid #d9be84;' : '') +
            (z % (s / 2) === s / 2 - 1 ? 'border-right:2px solid #d9be84' : '');
        }
        if (k === 4) {
          label = '<i>' + base + '</i>' + mark;
          style = 'background:' + colors[x] + '!important';
        }
        if (k === 5) {
          const picked = (v[1] & (1 << stars.indexOf(i))) !== 0;
          return (
            '<span class="ice ' +
            (x === 1 ? 'wall' : x === 4 ? 'home' : '') +
            '">' +
            (i === v[0] ? '●' : x === 4 ? '⌂' : x === 3 && !picked ? '✦' : '') +
            '</span>'
          );
        }
        const fixed = k === 3 && x;
        const classes = [
          on ? 'on' : '',
          fixed ? 'given' : '',
          h === i ? 'beckon' : '',
          [3, 4].includes(k) && conflict(p, v, i) ? 'wrong' : '',
        ].join(' ');
        return (
          (k === 2 && z === 0 ? clue(y, false) : '') +
          `<button data-action="press:${i}" aria-label="第 ${y + 1} 行 第 ${z + 1} 格 ${base} ${k === 1 ? ['上', '右', '下', '左'].filter((_, d) => a & (1 << d)).join('') : k === 3 ? a : on ? '亮' : '暗'}" style="${style}" class="${classes}" ${fixed ? 'disabled' : ''}>${label}</button>`
        );
      })
      .join('');
  return `<small>${section(n).name}　／　${stops[n][0]}</small><h2>${name}</h2><p>${rule}</p>
 <div class="weave k${k}" style="--s:${s}">${grid}</div>
 ${k === 3 ? '<div class="numbers">' + Array.from({ length: s + 2 }, (_, i) => btn(i === 0 ? '輪換' : i === 1 ? '清空' : String(i - 1), 'digit:' + (i - 1), i - 1 === digit ? 'chosen' : '')).join('') + '</div>' : ''}
 ${k === 5 ? '<div class="slides">' + directions.map((x, i) => btn(x, 'press:' + i, h === i ? 'beckon' : '')).join('') + '</div>' : ''}
 <p class="whisper">${hint === 0 ? vigilHints[id] ?? recipeHints[id] ?? flourHints[id] ?? alleyHints[id] ?? courtHints[id] ?? (id === 'first17' ? '接通融雪槽的銅管，讓暖水流遍結冰的繩槽。' : id === 'middle17' ? '沿著行列刻痕排好繩結，放下直達隘頂的橋板。' : id === 'last17' ? '收齊星光，把卡住滑輪的冰塊滑到金色出口，將白旗拉上隘頂。' : id === 'first16' ? '對照舊件櫃的格號，每行、每列和粗框的數字各用一次。' : id === 'middle16' ? '點亮全部橋燈，放下通往東側試音廊的運料橋。' : id === 'last16' ? '每行、每列和每組試音管只開一個氣孔，斜角也要錯開。' : id === 'first15' ? '點亮每盞烘燈，讓凍硬的布重新舒展。' : id === 'middle15' ? '沿著結冰的橋軌收齊星光，把冰塊滑進金色出口。' : id === 'last15' ? '依照行、列和粗框的編號，把夜班衣夾分回各格。' : id === 'first14' ? '各區各放一顆星，讓鏡面照向不同的南坡人家。' : id === 'middle14' ? '接通融雪管，注滿配重槽，放下跨谷橋。' : id === 'last14' ? '依照行列數字還原北坡觸板上的凸釘。' : id === 'first13' ? '收齊星光，把堵在攔木閘的浮冰滑到出口。' : id === 'middle13' ? '織亮每一格，放下直通上層引水渠的吊橋。' : id === 'last13' ? '接通引水管，把山泉從舊水道送進洗毛槽。' : id === 'first12' ? '循著行列刻痕，還原東岸的試冰記錄。' : id === 'middle12' ? '排齊巡冰班次，放下連接東西兩岸的木橋。' : id === 'last12' ? '找出互不相鄰的星位，為北岸舊樂臺定拍。' : id === 'middle11' ? '接通油管，讓液壓橋板落在車頭與空座車之間。' : id === 'middle10' ? '將冰塊滑到出口，放下直通北側值夜間的送炭橋。' : id === 'middle9' ? '讓星光互不相鄰，每行、每列、每區各一顆，放下東西兩臺間的跨線橋。' : id === 'middle8' ? '點亮全部格子，放下橫跨淬水渠的運錢橋。' : id === 'middle7' ? '讓冰塊滑到出口，把冷藏滑槽推到分揀帶上接成便橋。' : id === 'middle6' ? '照票孔的行列填出印紋，放下直通北票口的貨軌橋。' : id === 'middle5' ? '織亮纜盤，放下直通東堤的橫橋。' : id === 'middle4' ? '校準星位，放下跨越魚道的鯨背橋。' : id === 'middle3' ? '排齊巡夜班次，放下通往東巷的木橋。' : id === 'middle2' ? '讓浮冰滑到閘口，接通南北兩岸的捷徑。' : id === 'middle1' ? '校準引航星位，放下兩座試音臺之間的吊橋。' : id.startsWith('middle') ? '解開後，中路將架起木橋。' : '解開封印後自動記錄。') : hint === 1 ? tip : h < 0 ? '滑入了死角，請撤回或重置。' : k === 5 ? '下一步往 ' + directions[h] + ' 滑行' : '試著將金框這一格' + ['按一次', '順時針旋轉一次', p.solution[h] ? '填亮' : '清空', '調為 ' + p.solution[h], p.solution[h] ? '放上星光' : '清空'][k] + '。'}</p>
 <footer>${btn('撤回', 'undo', '', !canUndo)}${btn('重置', 'clearRune')}${btn(hint === 0 ? '提示' : hint === 1 ? '指引一步' : '關閉指引', 'guidance')}</footer>`;
}
