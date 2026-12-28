// The blot is fought between the damaged shelves and the bundles waiting to dry.
export function inkArena() {
  return `<svg class="ink-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
 <defs>
 <linearGradient id="archiveFloor" x2="0" y2="1">
  <stop stop-color="#cc8a5a"/><stop offset=".36" stop-color="#975c47"/><stop offset="1" stop-color="#261b36"/>
 </linearGradient>
 <radialGradient id="inkGlow"><stop stop-color="#fff7ad"/><stop offset="1" stop-color="#ffa14c" stop-opacity="0"/></radialGradient>
 <pattern id="folio" width="86" height="36" patternUnits="userSpaceOnUse">
  <path fill="#301e2c" d="M0 0H86V36H0Z"/>
  <path fill="#76354a" d="M1 8H12V32H1ZM24 4H30V32H24ZM68 31L58 10 65 7 76 31Z"/>
  <path fill="#376064" d="M13 4H22V32H13ZM46 12H57V32H46ZM76 10H84V32H76Z"/>
  <path fill="#a66246" d="M32 7H44V32H32ZM0 32H86V36H0Z"/>
  <path stroke="#dfaa72" stroke-width="1.6" d="M2 12H11M14 25H21M33 12H43M48 28H56M77 15H84M0 32H86"/>
 </pattern>
 <g id="archLamp">
  <path fill="#4b2931" stroke="#a9683e" stroke-width="3" d="M-8 0H8V142H-8Z"/>
  <circle cy="74" r="45" fill="url(#inkGlow)"/>
  <path fill="#fff3b9" stroke="#b37038" stroke-width="3" d="M-7 60H7V84H-7Z"/>
  <path fill="#482538" d="M-11 60L0 50 11 60ZM-10 84H10L0 94Z"/>
 </g>
 <g id="parcel">
   <path fill="#c79063" d="M0 0H36V17H0Z"/><path fill="#ffe5b5" d="M2 4H34V15H2Z"/>
   <path stroke="#803344" stroke-width="5" d="M17 0V17"/>
 </g>
 </defs>
 <rect width="640" height="144" fill="url(#folio)"/>
 <path fill="#1e1930" stroke="#a85d38" stroke-width="5" d="M267 143V67Q320-13 373 67V143Z"/>
 <path fill="#473662" d="M284 143V78Q320 16 356 78V143Z"/>
 <path fill="#70568c" d="M297 143V90Q320 35 343 90V143Z"/>
 <path stroke="#a178b3" d="M290 119H350M298 110H342M302 102H338"/>
 <use href="#archLamp" x="68"/><use href="#archLamp" x="255"/><use href="#archLamp" x="385"/><use href="#archLamp" x="574"/>
 <path fill="url(#archiveFloor)" d="M0 142H640V360H0Z"/>
 <g stroke="#452238" opacity=".45">
 ${Array.from({ length: 19 }, (_, i) => `<path d="M${32 + i * 32} 142L${(i - 9) * 93 + 320} 360"/>`).join('')}
 <path d="M0 156H640M0 174H640M0 202H640M0 244H640M0 305H640"/>
 </g>
 <path fill="#302246" d="M464 103L478 126 480 89 494 134 532 128 540 97 547 142 600 157 548 163 626 194 581 214 455 205 331 220 357 188 300 176 408 164 368 147 462 137Z"/>
 <path fill="#644387" d="M475 150L517 141 503 155 547 160 530 165 572 184 493 195 402 186 388 203 374 200 386 176 333 175Z"/>
 <use href="#parcel" x="13" y="128"/><use href="#parcel" x="22" y="110"/>
 <use href="#parcel" x="46" y="134"/><use href="#parcel" x="588" y="134"/>
 <path fill="#f2d2a0" d="M55 219L94 215 102 230 69 235ZM545 88L561 75 576 93 560 103ZM309 137L332 132 341 142 316 148Z"/>
 </svg>`;
}
