import { intent, type Battle } from './battle';

export function spireArena(b: Battle) {
  const boss = b.enemies[0],
    sweep = !b.result && intent(b, boss) === '橫掃';
  const split = b.phase === 1 ? 0 : b.phase === 2 ? 12 : 27;
  const rim = sweep
    ? '#ff553c'
    : boss.broken
      ? '#928596'
      : b.phase === 3
        ? '#fff5a9'
        : b.phase === 2
          ? '#94fff3'
          : '#ffc06f';
  const skyline = Array.from({ length: 38 }, (_, i) => {
    const h = 18 + Math.round(30 * Math.sin(i * 4.72) ** 2);
    return `<g transform="translate(${i * 17} ${143 - h})">
    <path d="M0 0L8 -${i % 5 ? 8 : 27} 16 0V${h}H0Z" fill="#252542"/>
    <path d="M4 6h2m5 0h2M4 13h2m5 0h2" stroke="${b.phase === 3 || i % 5 === 0 ? '#ffd092' : '#545077'}" stroke-width="3"/></g>`;
  }).join('');
  const ticks = Array.from(
    { length: 60 },
    (_, i) =>
      `<path d="M0-78V${i % 5 ? -74 : -65}" transform="rotate(${i * 6})" stroke-width="${i % 5 ? 1.2 : 4}"/>`,
  ).join('');
  const marks = Array.from(
    { length: 12 },
    (_, i) => `<path d="M0 -235V-203" transform="rotate(${i * 30})" stroke-width="6"/>`,
  ).join('');
  const seals = Array.from(
    { length: boss.cap },
    (_, i) =>
      `<path d="M0-6L5 0 0 6-5 0Z" fill="${i < boss.shield ? rim : '#2b213b'}" stroke="${rim}" transform="rotate(${(i - (boss.cap - 1) / 2) * 14}) translate(0 -54)"/>`,
  ).join('');
  return `<svg class="ink-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
  <defs>
    <linearGradient id="watchSky" x2="0" y2="1">
      <stop stop-color="#11132d"/><stop offset=".52" stop-color="${b.phase === 1 ? '#3f376c' : b.phase === 2 ? '#236389' : '#a8455f'}"/><stop offset="1" stop-color="${b.phase === 3 ? '#ffb463' : '#ab709a'}"/>
    </linearGradient>
    <linearGradient id="watchFloor" x2="0" y2="1"><stop stop-color="#62516c"/><stop offset=".46" stop-color="#302942"/><stop offset="1" stop-color="#121328"/></linearGradient>
    <linearGradient id="castGold"><stop stop-color="#60323a"/><stop offset=".2" stop-color="#ac6244"/><stop offset=".34" stop-color="#ffcd73"/><stop offset=".58" stop-color="#914439"/><stop offset=".88" stop-color="#42233a"/><stop offset="1" stop-color="#ce804e"/></linearGradient>
    <radialGradient id="strikeGlow"><stop stop-color="${rim}"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient>
    <pattern id="nightStars" width="87" height="47" patternUnits="userSpaceOnUse"><path d="M11 14h1M54 34h1M33 4h1M69 7v6m-3-3h6" stroke="#fff2c9"/></pattern>
    <g id="watchPost">
      <path fill="#24192e" stroke="#aa6944" stroke-width="3" d="M-12-2H12V151H-12Z"/>
      <path fill="none" stroke="#b5744e" stroke-width="4" d="M-16 20H16M-16 25H16M-16 126H16M-16 133H16"/>
      <ellipse cy="84" rx="41" ry="56" fill="url(#strikeGlow)"/>
      <path fill="${rim}" stroke="#45253b" stroke-width="3" d="M-8 67L0 57 8 67V98L0 108-8 98Z"/>
      <path stroke="#fff9db" stroke-width="4" d="M0 71V94"/>
    </g>
    <g id="clockLeaf" stroke="${rim}">
      <circle r="84" fill="#161732" stroke-width="4"/><circle r="80" fill="none"/>
      ${ticks}<circle r="62" fill="#352340" stroke-width="2"/><circle r="45" fill="#16152c"/>
      <path d="M0-62V0L-29-50" fill="none" stroke-width="4"/>
    </g>
    <clipPath id="clockWest"><path d="M-90-90H0L-9-48 5-21-4 7 5 37-6 65 0 90H-90Z"/></clipPath>
    <clipPath id="clockEast"><path d="M90-90H0L-9-48 5-21-4 7 5 37-6 65 0 90H90Z"/></clipPath>
  </defs>
  <rect width="640" height="152" fill="url(#watchSky)"/><rect width="640" height="116" fill="url(#nightStars)"/>
  ${skyline}
  <path stroke="#321d32" stroke-width="16" d="M0 126H640M0 4H640M0 81L80 0M560 0L640 81"/>
  <path stroke="#b6774e" stroke-width="2" d="M0 116H640M0 122H640M0 13H640"/>
  <use href="#watchPost" x="22"/><use href="#watchPost" x="618"/><use href="#watchPost" x="266"/><use href="#watchPost" x="578"/>
  <g transform="translate(148 0)">
    <path d="M-64 0V102 M64 0V102 M0 0V43" stroke="#d79058" stroke-width="4" stroke-dasharray="6 2"/>
    <circle cy="82" r="74" fill="url(#strikeGlow)" opacity=".4"/>
    <circle cy="99" r="9" fill="#f8ac4c" stroke="#52313d" stroke-width="3"/>
    <path d="M-44 93C-15 75-45 29 0 29S15 75 44 93V99H-44Z" fill="url(#castGold)" stroke="#53283b" stroke-width="3"/>
    <path d="M-42 93H42M-32 84H32M-25 50H25" stroke="#ffca78" stroke-width="3"/>
    <path d="M-25 69H25" stroke="${rim}" stroke-width="6" stroke-dasharray="3 4"/>
  </g>
  <g transform="translate(422 97)">
    <circle r="110" fill="url(#strikeGlow)"/>
    <g transform="translate(-${split} 0)" clip-path="url(#clockWest)"><use href="#clockLeaf"/></g>
    <g transform="translate(${split} 0)" clip-path="url(#clockEast)"><use href="#clockLeaf"/></g>
    ${seals}
  </g>
  <path fill="url(#watchFloor)" d="M0 144Q320 121 640 144V360H0Z"/>
  <g transform="translate(320 210) scale(1 .304)" stroke="#ac7758" fill="none">
    <circle r="247" stroke-width="6"/><circle r="237" stroke="${rim}" stroke-width="4"/>
    ${marks}<circle r="196" stroke-width="3"/><circle r="185"/><circle r="42" stroke-width="4"/>
    <path d="M-182 0H-42M42 0H182M0-185V-42M0 42V185" stroke-width="3"/>
    <circle r="12" fill="${rim}"/>
  </g>
  ${sweep ? '<path fill="#ff553c" opacity=".24" d="M0 143L422 213 0 245Z"/><path stroke="#ff553c" stroke-width="4" d="M0 143L422 213 0 245" fill="none"/>' : ''}
  </svg>`;
}
