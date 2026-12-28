import type { Battle } from './battle';

export function trainArena(b: Battle) {
  const engine = b.id === 'railkeeper';
  const boss = b.enemies[0];
  const alert = boss.charge && !boss.status.沉默 && !b.result;
  const light = alert ? '#ff5738' : b.phase === 2 ? '#6de2ff' : '#ffd471';
  const wall = engine ? '#304351' : b.id === 'porter' ? '#245056' : '#4b3f56';
  // Each insulated lead starts directly below its target, including at phone aspect ratios.
  const contacts = engine
    ? b.enemies
        .slice(1)
        .map((t, i) => {
          const x = i ? 538 : 333,
            on = !!t.hp;
          const wire = 'M' + x + ' 194 Q' + x + ' 214 435 194';
          return `<path d="${wire}" fill="none" stroke="#130f1e" stroke-width="7"/>
      <ellipse cx="${x}" cy="194" rx="22" ry="5" fill="#231b28" stroke="#bc804a" stroke-width="2"/>
      ${
        on
          ? `<path data-feed="${t.id}" d="${wire}" fill="none" stroke="${light}" stroke-dasharray="7 2" stroke-width="2"/>
      <ellipse cx="${x}" cy="194" rx="17" ry="3" fill="${light}"/>`
          : ''
      }`;
        })
        .join('')
    : '';
  return `<svg class="train-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs>
      <linearGradient id="cab-steel" x2="0" y2="1">
        <stop stop-color="#182234"/><stop offset=".15" stop-color="#876353"/><stop offset=".6" stop-color="#342938"/><stop offset="1" stop-color="#121829"/>
      </linearGradient>
      <linearGradient id="cab-night" x2="0" y2="1"><stop stop-color="#0b142c"/><stop offset="1" stop-color="#438ca1"/></linearGradient>
      <radialGradient id="cab-lamp"><stop stop-color="${light}" stop-opacity=".63"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
      <pattern id="cab-window" width="106" height="140" patternUnits="userSpaceOnUse">
        <rect width="106" height="140" fill="${wall}"/>
        <rect x="9" y="24" width="88" height="92" rx="12" fill="#111727" stroke="#bb8353" stroke-width="3"/>
        <rect x="14" y="29" width="78" height="82" rx="9" fill="url(#cab-night)"/>
        <path fill="#19263b" d="M14 107V95H23V81H31V95H48V77H55V85H65V96H76V72H81V89H92V107Z"/>
        <path stroke="#ffcb79" stroke-width="2" stroke-dasharray="2 5" d="M16 98H90 M20 103H88 M76 82H82"/>
        <path stroke="#132238" stroke-width="3" d="M53 28V111 M12 63H94"/>
        <path stroke="#96c8d5" opacity=".2" stroke-width="6" d="M35 68L18 92 M88 61L61 99"/>
        <path stroke="#141a28" stroke-width="9" d="M2 0V140 M0 127H106"/>
        <path stroke="#be7d47" stroke-width="2" d="M4 0V140 M0 125H106"/>
        <path d="M7 21V124M99 21V124" stroke="#c59b6e" stroke-width="2" stroke-linecap="round" stroke-dasharray=".5 14"/>
        <rect x="34" y="16" width="38" height="5" rx="2" fill="${light}"/>
        <circle cx="53" cy="19" r="33" fill="url(#cab-lamp)"/>
      </pattern>
    </defs>
    <rect width="640" height="140" fill="url(#cab-window)"/>
    <rect y="137" width="640" height="223" fill="url(#cab-steel)"/>
    <path stroke="#181526" opacity=".6" stroke-width="1.6" d="${Array.from({ length: 21 }, (_, i) => 'M' + i * 32 + ' 137l' + (i - 10) * 41 + ' 223').join('')} M0 149H640 M0 165H640 M0 186H640 M0 216H640 M0 258H640"/>
    <path stroke="#bc844b" stroke-width="2" d="M0 139H640 M0 227H640"/>
    <path stroke="#261c26" stroke-width="8" d="M0 11H640 M0 4H640"/>
    <path stroke="#ad6841" stroke-width="3" d="M0 9H640 M0 2H640"/>
    ${
      engine
        ? `<g fill="#1e2330" stroke="#b67a45" stroke-width="3">
      <path d="M372 137V76Q372 22 435 22T498 76V137Z"/>
      <circle cx="435" cy="89" r="53" stroke-width="6"/><circle cx="435" cy="89" r="44" stroke="${light}"/>
      <circle cx="435" cy="89" r="53" stroke="#261e28" stroke-width="3" stroke-dasharray="2 11"/>
      <circle cx="435" cy="89" r="42" fill="url(#cab-lamp)" stroke="#362739"/>
      ${[-1, 1]
        .map(
          (sign) => `<g transform="translate(435 0) scale(${sign} 1)">
        <path fill="none" stroke="#161725" stroke-width="15" d="M57 101H90V54H143V138"/>
        <path fill="none" stroke-width="8" d="M57 101H90V54H143V138"/>
        <circle cx="90" cy="81" r="19"/><circle cx="90" cy="81" r="14" stroke="#272334" fill="#e1c599"/>
        <path d="M90 83l${alert ? 10 : b.phase === 2 ? 5 : -6} -9" stroke="#a13028"/>
      </g>`,
        )
        .join('')}
      <ellipse cx="435" cy="190" rx="59" ry="12" stroke="${light}"/>
      <ellipse cx="435" cy="190" rx="50" ry="9" stroke-dasharray="3 6"/>
    </g>${contacts}`
        : `<path fill="#602d2d" stroke="#c58d55" stroke-width="2" d="M0 157H640V211H0Z"/>
     <path fill="#3d2331" stroke="#bd894d" stroke-width="3" d="M0 84H51V152H0 M640 84H589V152H640 M5 102H50 M590 102H640"/>`
    }
  </svg>`;
}
