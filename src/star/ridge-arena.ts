// The shore looks across the ice to the patrol cabin. The salt ledge looks down over the lake.
export function ridgeArena(east: boolean) {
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
      east
        ? '<use href="#salt-spire" transform="translate(54 148) scale(1.4)"/><use href="#salt-spire" transform="translate(29 155) rotate(-24)"/><use href="#salt-spire" transform="translate(581 156) scale(1.7)"/><use href="#salt-spire" transform="translate(605 157) rotate(20)"/>'
        : '<path d="M0 163L6 132 M19 167L15 115 M38 165L46 128 M55 167L51 124 M587 167L577 136 M603 165L610 122 M622 166L620 130" stroke="#8c5d43" stroke-width="3"/><path d="M15 109V123 M47 123L44 137 M51 119V134 M610 118L609 132 M620 127V143" stroke="#ebac60" stroke-width="6"/>'
    }
    <use href="#snow-fir" transform="translate(0 173) scale(2.2)"/><use href="#snow-fir" transform="translate(640 172) scale(2.7)"/>
  </svg>`;
}
