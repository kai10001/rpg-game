import type { Battle } from './battle';

// The water rises at the weakness change. The same shield count drives the four lit inlays.
export function lockArena(b: Battle) {
  const { phase } = b;
  const boss = b.enemies[0],
    shield = boss.shield;
  const charging = !!boss.charge && !boss.status.沉默 && !b.result;
  const y = phase === 1 && b.state.flags.includes('sluice') ? 152 : 116;
  const glow = charging ? '#ff8154' : phase === 1 ? '#73eae6' : '#c9adff';
  return `<svg class="weighing-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs>
      <linearGradient id="lock-depth" x2="0" y2="1">
        <stop stop-color="${phase === 1 ? '#227787' : '#51518d'}"/><stop offset=".8" stop-color="#092139"/>
      </linearGradient>
      <linearGradient id="lock-stone" x2="0" y2="1">
        <stop stop-color="#61888e"/><stop offset="1" stop-color="#13233a"/>
      </linearGradient>
      <radialGradient id="lock-shade" r=".64">
        <stop offset=".35" stop-color="#060e21" stop-opacity="0"/>
        <stop offset="1" stop-color="#060e21" stop-opacity=".85"/>
      </radialGradient>
      <radialGradient id="lock-light">
        <stop stop-color="${glow}" stop-opacity=".5"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="courses" width="34" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 0H34M0 8H34M7 0v8m17 0v8" stroke="#0b1832" opacity=".47"/>
      </pattern>
      <pattern id="ripples" width="109" height="28" patternUnits="userSpaceOnUse">
        <path d="M5 0h26m7 2h11m19 6h31M57 10h28M13 14h8m22 11h33m-30-3h14M0 17h46m38 0h25" stroke="${glow}" stroke-opacity=".42"/>
      </pattern>
      <g id="spillway">
        <path fill="#09162a" stroke="#354960" stroke-width="10" d="M-46 175V85Q0 21 46 85V175"/>
        <path stroke="#415666" stroke-width="5" d="M-32 84v88M-16 70v102M0 62v110M16 70v102M32 84v88"/>
        <path fill="#203249" d="M-72 0H72v36H-72zM-72 40H72v8H-72z"/>
        <path fill="url(#lock-stone)" d="M-70 42h17v130h-17zM53 42h17v130H53z"/>
        <path fill="#b08250" d="M-73 42h23v8h-23zM50 42h23v8H50zM-72 100h22v4h-22zM50 100h22v4H50z"/>
        <path fill="#65c9dc" opacity=".55" d="M-24 115h9l6 52h-22zM0 101h6l3 61H-7zM15 126h10l4 40H14z"/>
      </g>
      <g id="pulley" fill="none">
        <path d="M-32 88V0M32 88V0" stroke="#16152a" stroke-width="6"/>
        <path d="M-32 88V0M32 88V0" stroke="#cb984c" stroke-width="3" stroke-dasharray="6 3"/>
        <circle r="31" stroke="#5b3f35" stroke-width="13"/>
        <circle r="32" stroke="#d39a56" stroke-width="7" stroke-dasharray="7 3"/>
        <path d="M-26 0H26M0-26V26M-19-19L19 19M-19 19L19-19" stroke="#a16e45" stroke-width="5"/>
        <circle r="39" fill="url(#lock-light)"/>
        <circle r="9" fill="${glow}" stroke="#573c40" stroke-width="4"/>
      </g>
    </defs>
    <path fill="#172a40" d="M0 0H640V181H0z"/>
    <path fill="url(#courses)" d="M0 0H640V181H0z"/>
    ${[43, 180, 460, 597].map((x) => `<use href="#spillway" x="${x}"/>`).join('')}
    <path fill="#0c1c2e" stroke="#42586b" stroke-width="9" d="M254 168V44L320 4L386 44V168"/>
    <path stroke="#4d5561" stroke-width="6" d="M270 43v120m20-131v131m20-143v143m20-143v143m20-131v131m20-120v120"/>
    <path fill="#172337" stroke="#ae8558" stroke-width="3" d="M274 43h92v45h-92z"/>
    <path stroke="#ffdc93" stroke-width="4" fill="none" d="M292 54l9 23 9-23m11 0v23m11-23v23m11-23v23"/>
    <use href="#pulley" x="117" y="66"/><use href="#pulley" x="523" y="66"/>
    <rect y="${y}" width="640" height="245" fill="url(#lock-depth)"/>
    <rect y="${y}" width="640" height="245" fill="url(#ripples)"/>
    <path d="M0 ${y}h640" stroke="${glow}" stroke-width="2"/>
    ${
      b.id === 'silt'
        ? `
    <path fill="#493534" d="M0 144H640V269H0z"/>
    <path fill="#68513e" stroke="#a47a50" stroke-width="3" d="M0 145H640V247H0z"/>
    <path d="M0 155h640M0 168h640M0 184h640M0 202h640M0 223h640" stroke="#342d2a" stroke-width="3"/>
    <path d="M0 145H640V247H0z" fill="url(#courses)" opacity=".24"/>
    <path d="M0 178l122 8 55 29-140 19H0zM640 148l-128 18-98-18-58 13 34 40 200 32H640Z" fill="#4d543a" opacity=".8"/>
    ${[25, 150, 256, 354, 483, 610]
      .map(
        (x) => `<g transform="translate(${x} 148)">
      <path d="M-6 0v-40h12V0" fill="#543e35" stroke="#211d2d" stroke-width="3"/>
      <path stroke="#daa452" stroke-width="4" d="M-7-32H7M-7-25H7"/>
      <path d="M-12 0l-13-24m10 24 2-20m2 20 19-18" stroke="#939950" stroke-width="3"/>
      <path d="M-27-28l4 7m9 6 2-9" stroke="#cca35c" stroke-width="4"/>
    </g>`,
      )
      .join('')}`
        : `
    <path fill="#0d1b2b" stroke="#91754b" stroke-width="4" d="M9 205L125 134H515L631 205V245L492 302H148L9 245Z"/>
    <path fill="url(#lock-stone)" stroke="#8aa3a1" stroke-width="3" d="M9 205L125 134H515L631 205L492 263H148Z"/>
    <path fill="none" stroke="#314359" stroke-width="2" d="M47 182H593M82 161H558M9 205H631M77 234H563M320 134V263M220 134L164 263M420 134L476 263"/>
    <path fill="none" stroke="#d2a860" stroke-width="2" d="M35 204L137 142H503L605 204L485 254H155Z"/>
    <path d="M9 204L125 134H515L631 204L492 263H148Z" fill="url(#courses)" opacity=".32"/>
    <path d="M120 176l14 4-5 3 13 5m-24-12-8 5m408 57-18-5-2-6-9-1m18 9-4 6" stroke="#182740" fill="none"/>
    <ellipse cx="422" cy="191" rx="91" ry="24" fill="#163144" stroke="#c19b6a" stroke-width="3"/>
    <ellipse cx="422" cy="191" rx="82" ry="19" fill="none" stroke="${glow}" stroke-width="${charging ? 4 : 2}" stroke-dasharray="${charging ? '0' : '7 4'}"/>
    ${[0, 1, 2, 3].map((i) => `<path transform="translate(${386 + 24 * i} 214)" d="M-9 0L0-5L9 0L0 5Z" fill="${i < shield ? glow : '#20344c'}" stroke="#ffd08a"/>`).join('')}
    <ellipse cx="422" cy="186" rx="106" ry="33" fill="url(#lock-light)" opacity="${charging ? 1 : 0.34}"/>`
    }
    <path fill="url(#lock-shade)" d="M0 0H640V360H0z"/>
  </svg>`;
}
