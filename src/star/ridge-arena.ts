import type { Battle } from './battle';

function clothesline(dryer: boolean, warm: boolean) {
  const towels = dryer ? ['#365d99', '#b43749', '#167974'] : ['#b3c6e2', '#fff2d9', '#b3c6e2'];
  return `<g transform="translate(34 74)">
    <path d="M0 80V-6 M191 78V-6" stroke="#5d3941" stroke-width="6"/>
    <path d="M-4 0H195" stroke="#a7673d" stroke-width="4"/>
    ${towels.map((color, i) => `<g transform="translate(${20+i*55} 0)">
      <path fill="${color}" d="M0 1H41V49L27 46 14 50 0 47Z"/>
      <path d="M0 40H41" stroke="${dryer ? '#ffedc4' : '#396399'}" stroke-width="4"/>
      <path d="M5 -3V6 M36 -3V6" stroke="#e1a459" stroke-width="4"/>
      ${dryer ? `<path d="M14 -13H27V1H14Z" fill="${i===1 || warm ? '#ffdf79' : '#392b40'}"/><path d="M10 -13H31L26 -19H15Z" fill="#a32e39"/>`
        : i===1 ? '<path fill="#352e47" d="M10 21H31V34H10Z"/><path stroke="#352e47" stroke-width="2.5" d="M11 23L8 14 M15 23L13 11 M19 23V9 M23 23V10 M27 23L29 12 M31 23L34 16"/>' : ''}
    </g>`).join('')}
  </g>`;
}

const roost = `<g id="copper-roost">
  <path d="M58 141V83H137V144 M59 119L93 86 M136 119L103 86" fill="none" stroke="#593443" stroke-width="8"/>
  <path d="M47 83H148" stroke="#ac633b" stroke-width="7"/>
  <path d="M59 59Q91 85 137 56L124 79H74Z" fill="#452a32"/>
  <path fill="none" stroke="#995035" stroke-width="4" d="M54 64L129 77 M71 78L146 56 M50 54L91 72 M86 74L132 67"/>
  <path fill="none" stroke="#ffc064" stroke-width="4" d="M73 46V57H84V46 M78 58V67 M104 66L126 51 M112 59L108 51"/>
  <ellipse cx="95" cy="61" rx="7" ry="9" fill="#b0ecf6"/>
  <g fill="#532b39" stroke="#cd7340" stroke-width="5">
    <circle cx="175" cy="116" r="11"/><circle cx="199" cy="110" r="14"/><circle cx="222" cy="119" r="8"/>
  </g>
  <path fill="#823f30" d="M151 117H241L234 152H158Z"/>
  <path stroke="#d9955a" stroke-width="4" d="M150 118H242 M161 134H234 M171 118V151 M222 118V151"/>
  <path stroke="#dcefff" stroke-width="5" d="M51 79H73 M123 79H144 M186 117H227 M51 143H71"/>
</g>`;

function tuningRack() {
  return `<g id="test-pipes">
    <path d="M48 145V68H228V151 M50 113H228" fill="none" stroke="#63313b" stroke-width="8"/>
    <path d="M40 63H237" stroke="#f8faff" stroke-width="6"/>
    ${[45, 53, 62, 70, 78, 85, 92].map((y, i) => `<g transform="translate(${66+i*24} ${y})">
      <rect width="17" height="${133-y}" fill="#8e462f"/>
      <path d="M5 0V${131-y}" stroke="#e59a58" stroke-width="7"/>
      <path d="M4 1V${130-y}" stroke="#ffdf9a" stroke-width="2"/>
      <ellipse cx="8.5" rx="9" ry="3" fill="#372943" stroke="#ffbb67" stroke-width="2"/>
      <path d="M0 9H17 M0 ${129-y}H17" stroke="#5c8785" stroke-width="4"/>
    </g>`).join('')}
  </g>`;
}

function signalPosts(high: boolean) {
  return `<g id="pass-flags">
    <path d="M38 155V57 M205 152V67" stroke="#602f35" stroke-width="6"/>
    <path d="M38 147V78 M205 143V84" stroke="#fff9df" stroke-width="7" stroke-dasharray="9 7"/>
    <path d="M38 64Q116 83 205 73" fill="none" stroke="#674242" stroke-width="3"/>
    <path d="M58 68Q116 81 185 74L176 115Q110 121 49 108Z" fill="#fcf7de"/>
    <path d="M55 79Q110 91 182 84 M52 102Q120 114 178 105" fill="none" stroke="#217070" stroke-width="4"/>
    <path d="M59 89Q119 101 172 95" fill="none" stroke="#843d39" stroke-width="8" stroke-dasharray="3 7 3 3 3 14"/>
    ${high ? '<path fill="#b73e45" d="M205 70L247 56 233 70 251 76 205 90Z"/>' : '<path fill="#ad6431" d="M88 124H163V150H88Z"/><path stroke="#81dcef" stroke-width="7" d="M98 124H150"/>'}
  </g>`;
}

export function ridgeArena(b: Battle) {
  const trees = (n: number, y: number, size: number) =>
    Array.from({ length: n }, (_, i) => {
      const x = ((i * 149) % 673) - 13;
      const k = size * (0.72 + 0.28 * Math.cos(i * 7.7));
      return `<use href="#snow-fir" transform="translate(${x} ${y + Math.sin(i * 5) * 4}) scale(${k})"/>`;
    }).join('');
  return `<svg class="ridge-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs>
      <linearGradient id="alpine-sky" x2="0" y2="1">
        <stop stop-color="#192a53"/><stop offset=".52" stop-color="#6984b5"/><stop offset="1" stop-color="#ffc3a1"/>
      </linearGradient>
      <linearGradient id="alpine-ice" x2="0" y2="1">
        <stop stop-color="#afdfed"/><stop offset="1" stop-color="#377eb0"/>
      </linearGradient>
      <linearGradient id="alpine-snow" x2="0" y2="1">
        <stop stop-color="#e4f1ff"/><stop offset=".38" stop-color="#97b9d8"/><stop offset="1" stop-color="#1a3558"/>
      </linearGradient>
      <g id="snow-fir">
        <path d="M-2 0V-9H-19L-9-25H-14L-6-40H-9L0-60 9-40H6L14-25H9L19-9H2V0Z" fill="#193658"/>
        <path d="M0-62L-9-43 -2-47 8-43ZM-5-40L-14-28 -3-34 2-32 13-28 5-40 0-37ZM-10-25L-20-11 -6-17 2-15 9-18 18-11 10-25 0-21Z" fill="#c5dcf0"/>
      </g>
      <g id="salt-spire">
        <path fill="#4f7ba4" d="M0 0L-7-29 1-42 13-33 15-1Z"/>
        <path fill="#beeeff" d="M0 0L-7-29 1-42 6-27 5 0Z"/>
        <path fill="#8cc5ed" d="M6-27L13-33 15-1 5 0Z"/>
        <path fill="#e6ffff" d="M-7-29L1-42 13-33 6-27Z"/>
      </g>
    </defs>
    <rect width="640" height="138" fill="url(#alpine-sky)"/>
    <circle cx="258" cy="54" r="21" fill="#fff3ce"/>
    <path d="M0 128V53L66 83 137 39 203 90 247 71 300 93 384 45 417 62 464 27 581 86 640 61V128Z" fill="#626fa0"/>
    <path d="M87 71L137 39 192 82 154 64 136 80 136 58ZM326 79L384 45 421 72 380 60 366 73 368 65ZM416 65L464 27 541 67 482 50 463 64 462 43Z" fill="#d9dff6"/>
    <path d="M0 134V89L130 66 207 112 340 94 500 79 640 45V134Z" fill="#344e76"/>
    <path d="M0 132V100L124 79 238 120 305 106 408 98 473 101 640 70V132Z" fill="#91b9d9"/>
    <g opacity=".65">${trees(45, 116, 0.45)}</g>
    <path fill="#cde7fc" d="M0 140V121L111 110 275 122 470 112 640 115V140Z"/>
    <path fill="#4d3644" d="M310 115V91L334 73 365 91V115Z"/>
    <path fill="#a65141" d="M300 94L333 69 373 94Z"/>
    <path stroke="white" stroke-width="5" fill="none" d="M300 92L333 68 373 92"/>
    <path d="M315 102H327 M344 102H358" stroke="#ffd07b" stroke-width="10"/>
    <rect y="122" width="640" height="50" fill="url(#alpine-ice)"/>
    <path d="M8 133H228 M269 142H370 M336 149H390 M385 128H595" stroke="#dcefff" stroke-dasharray="24 7 4 9"/>
    ${trees(16, 129, 0.74)}
    <path fill="url(#alpine-snow)" d="M0 360V120L72 133 180 145 300 156 410 148 566 125 640 121V360Z"/>
    <path d="M0 176L119 162 181 178 278 169 197 189 59 188ZM640 179L596 166 559 177 431 183 495 174 460 173 538 154 640 151Z" fill="#85a7ca" opacity=".45"/>
    <path d="M0 211L105 193 208 216 311 212 251 227 117 210 0 235ZM640 223L514 196 380 224 509 212 640 246Z" fill="#d8edff" opacity=".58"/>
    ${
      b.id === 'raid17' || b.id === 'stand17' ? signalPosts(b.id === 'stand17')
        : b.id === 'raid16' ? roost : b.id === 'stand16' ? tuningRack()
        : b.id === 'raid15' || b.id === 'stand15' ? clothesline(b.id === 'raid15', b.state.flags.includes('first15'))
        : b.id === 'frost'
        ? '<use href="#salt-spire" transform="translate(54 148) scale(1.4)"/><use href="#salt-spire" transform="translate(29 155) rotate(-24)"/><use href="#salt-spire" transform="translate(581 156) scale(1.7)"/><use href="#salt-spire" transform="translate(605 157) rotate(20)"/>'
        : '<path d="M0 163L6 132 M19 167L15 115 M38 165L46 128 M55 167L51 124 M587 167L577 136 M603 165L610 122 M622 166L620 130" stroke="#8c5d43" stroke-width="3"/><path d="M15 109V123 M47 123L44 137 M51 119V134 M610 118L609 132 M620 127V143" stroke="#ebac60" stroke-width="6"/>'
    }
    <use href="#snow-fir" transform="translate(0 173) scale(2.2)"/><use href="#snow-fir" transform="translate(640 172) scale(2.7)"/>
  </svg>`;
}
