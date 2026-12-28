import { intent, type Battle } from './battle';

export function vaultArena(b: Battle) {
  const sweep = !b.result && intent(b, b.enemies[0]) === '橫掃',
    reverse = b.phase === 2,
    light = sweep ? '#ff583c' : reverse ? '#90faff' : '#ffce7c';
  const hours = Array.from(
    { length: 12 },
    (_, i) => `<path transform="rotate(${30 * i})" d="M0-57V-46" stroke-width="${i % 3 ? 2 : 5}"/>`,
  ).join('');
  // Both margins lose their gold lettering as the keeper erases resonance.
  const lines = Array.from(
    { length: 10 },
    (_, i) =>
      `<path d="M314 ${154 + i * 9}h-${166 + i * 6}" stroke="${b.meter > 10 * i ? light : reverse ? '#64708e' : '#b18668'}" stroke-width="2.8" stroke-dasharray="9 4 20 5 7 3 15 6 12 4" opacity="${b.meter > 10 * i ? 0.75 : 0.42}"/>`,
  ).join('');
  return `<svg class="ink-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
  <defs>
    <linearGradient id="vellum" x2="0" y2="1">
      <stop stop-color="${reverse ? '#41406a' : '#ffe5b1'}"/><stop offset=".42" stop-color="${reverse ? '#202344' : '#c89371'}"/><stop offset="1" stop-color="#231932"/>
    </linearGradient>
    <radialGradient id="dialLight"><stop stop-color="${light}" stop-opacity=".8"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
    <pattern id="cardFiles" width="38" height="22" patternUnits="userSpaceOnUse">
      <path fill="#593748" stroke="#2b1d33" stroke-width="3" d="M0 0H38V22H0Z"/>
      <path stroke="#c98052" d="M3 3H35"/><path stroke="#ecc68a" stroke-width="4" d="M12 9H26"/><path stroke="#c48648" stroke-width="2" d="M15 15H23"/>
    </pattern>
    <g id="leaf">
      <path fill="url(#cardFiles)" d="M0 0H239V146H0Z"/>
      <path fill="#241a30" stroke="#b57753" stroke-width="3" d="M13 0H33V133H13ZM175 0H195V139H175ZM230 0H246V144H230Z"/>
      <path stroke="#dc985b" stroke-width="3" d="M0 122H239M0 126H239M0 132H239M0 36H231M0 39H231"/>
      ${[23, 185, 238].map((x) => `<g transform="translate(${x} 70)"><ellipse rx="41" ry="65" fill="url(#dialLight)"/><path fill="${light}" stroke="#583349" stroke-width="3" d="M-8-17L0-26 8-17V17L0 26-8 17Z"/><path stroke="#fff5d2" stroke-width="4" d="M0-13V13"/></g>`).join('')}
      <path fill="#372031" stroke="#c18856" stroke-width="3" d="M320 145Q212 102 67 134L-70 322Q158 283 320 335Z"/>
      <path fill="url(#vellum)" stroke="#ffdc97" stroke-width="2.4" d="M320 146Q220 112 75 139L-45 304Q140 268 320 321Z"/>
      <path fill="none" stroke="#993b45" stroke-width="1.8" d="M312 151Q232 127 88 145L15 275Q154 253 312 290Z"/>
      ${lines}
    </g>
  </defs>
  <rect width="640" height="360" fill="#16152a"/>
  <use href="#leaf"/><use href="#leaf" transform="translate(640 0) scale(-1 1)"/>
  <g transform="translate(320 68)" stroke="${light}">
    <circle r="105" fill="url(#dialLight)" stroke="none"/>
    <circle r="66" fill="#231d34" stroke-width="4"/><circle r="61" fill="none"/><circle r="41" fill="url(#dialLight)"/>
    ${hours}
    <path d="M0 0V-51M0 0L${reverse ? 18 : -4} -33" stroke-width="4"/>
    <path fill="${light}" d="M0-9L6 0 0 9-6 0Z"/>
  </g>
  <path d="M316 144H324L333 328 320 317 307 328Z" fill="${sweep ? light : '#a32640'}" stroke="#fdc271"/>
  ${sweep ? '<path d="M28 247Q320 214 612 247M52 237Q320 207 588 237" fill="none" stroke="#ff583c" stroke-width="3"/>' : ''}
  </svg>`;
}
