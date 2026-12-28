import { intent, type Battle } from './battle';

export function capeArena(b: Battle) {
  const boss = b.enemies[0],
    dais = b.id === 'gale';
  const charge = dais && !b.result && intent(b, boss) === '橫掃';
  const beam = charge
    ? '#ff673a'
    : boss.broken || b.result
      ? '#65718b'
      : b.phase === 2
        ? '#e2acff'
        : '#8cffff';
  const ranks = Array.from({ length: dais ? 7 : 3 }, (_, i) => {
    const x = 10 + i * 17,
      y = (dais ? 15 : 48) + i * 9 + Math.sin(i * 3.7) * 12;
    return `<g transform="translate(${x} ${y})">
    <rect width="16" height="${157 - y}" fill="url(#pipeMetal)" stroke="#462841"/>
    <path d="M-1 0H17M-1 18H17" stroke="#ffe2ae" stroke-width="4"/>
    <path d="M-1 4H17M-1 22H17" stroke="#334968" stroke-width="4"/>
    <rect x="2" y="8" width="12" height="7" fill="${beam}"/>
    <path d="M4 26V${152 - y}" stroke="#ffdb8d" stroke-width="1.2"/>
   </g>`;
  }).join('');
  return `<svg class="cape-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
 <defs>
  <linearGradient id="capeSky" x2="0" y2="1">
   <stop stop-color="${b.phase === 2 ? '#291c54' : '#172e55'}"/><stop offset=".65" stop-color="${b.phase === 2 ? '#985799' : '#52889e'}"/><stop offset="1" stop-color="#ffceaa"/>
  </linearGradient>
  <linearGradient id="slate" x2="0" y2="1">
   <stop stop-color="#c4e3f5"/><stop offset=".4" stop-color="#708caa"/><stop offset="1" stop-color="#1e2b51"/>
  </linearGradient>
  <linearGradient id="pipeMetal"><stop stop-color="#753f42"/><stop offset=".34" stop-color="#e7a457"/><stop offset=".65" stop-color="#a26440"/><stop offset="1" stop-color="#442f46"/></linearGradient>
  <g id="rank">${ranks}</g>
  <g id="spire">
   <path fill="#405076" d="M0 0L81-77 140-9 186 12Z"/>
   <path fill="#6e8eb0" d="M81-77L154 0 110-9 92-25 85-18 68-52Z"/>
   <path fill="#dffaff" d="M38-36L81-77 125-31 106-42 108-33 82-56 87-42 68-51 53-36 57-46Z"/>
  </g>
 </defs>
 <rect width="640" height="152" fill="url(#capeSky)"/>
 <circle cx="286" cy="51" r="27" fill="#fff6ca"/>
 <path d="M0 49Q140 92 319 47T640 21L640 50Q476 23 326 68T0 68Z" fill="${beam}" opacity=".23"/>
 <use href="#spire" transform="translate(49 154) scale(1.55)"/><use href="#spire" transform="translate(563 154) scale(-1.55 1.3)"/>
 <use href="#spire" x="269" y="163"/>
 <path fill="#b8d4ee" d="M0 109L223 130 304 108 411 121 640 82V185H0Z"/>
 <path d="M0 131L171 144 319 128 459 144 640 118V161H0Z" fill="#e3f8ff"/>
 <use href="#rank"/><use href="#rank" transform="translate(640) scale(-1 1)"/>
 <path d="M0 155L137 140H503L640 155V360H0Z" fill="url(#slate)"/>
 <path d="M0 155L137 140H503L640 155" stroke="#ffe3a9" stroke-width="4" fill="none"/>
 ${
   dais
     ? `<g fill="none" stroke="${beam}">
 <ellipse cx="320" cy="206" rx="277" ry="59" stroke-width="3"/>
 <ellipse cx="320" cy="206" rx="268" ry="55" stroke="#426480" stroke-width="2"/>
 ${Array.from({ length: 12 }, (_, i) => {
   const a = (i * Math.PI) / 6;
   return `<path fill="${beam}" d="M-7 0L0-3 7 0 0 3Z" transform="translate(${320 + 259 * Math.cos(a)} ${206 + 51 * Math.sin(a)})"/>`;
 }).join('')}
 <path d="M320 155L334 201 495 206 334 211 320 257 306 211 145 206 306 201Z" stroke="#ecd09c" fill="#53728c"/>
 <ellipse cx="422" cy="202" rx="50" ry="10" stroke-width="2"/>
 ${charge ? `<g fill="#ffe4a3" stroke-width="1.3">
   <path d="M101 87C190 35 319 128 397 137C296 132 205 42 101 87Z"/>
   <path d="M540 87Q520 127 455 147Q525 137 540 87Z"/>
   <path d="M364 145C282 123 296 184 464 156C280 196 267 111 364 145Z"/>
 </g>
 <ellipse cx="422" cy="202" rx="67" ry="15" stroke-width="3"/>` : ''}
 </g>`
     : `<path d="M87 157V69H173V77H97V156Z" fill="#71453a"/><path d="M147 77V137M85 100L118 75" stroke="#a17242" stroke-width="4"/><path d="M134 67l26-7 12 5 14-3-9 11h-45Z" fill="#71453a"/><path d="M0 176H640M0 216H640" stroke="#ae754a" stroke-width="3"/>`
 }
 </svg>`;
}
