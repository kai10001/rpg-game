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

// Viewed from the east intake and the last watch on the upper terrace.
export function courtArena(watch: boolean) {
  const mirror = (motif: string) => motif + '<g transform="translate(640 0) scale(-1 1)">' + motif + '</g>';
  return `<svg class="ink-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
  <defs>
    <linearGradient id="courtSky" x2="0" y2="1"><stop stop-color="#1a1635"/><stop offset="1" stop-color="#845170"/></linearGradient>
    <linearGradient id="courtStone" x2="0" y2="1"><stop stop-color="#725c79"/><stop offset="1" stop-color="#191534"/></linearGradient>
    <radialGradient id="paperGlow"><stop stop-color="#ffda82"/><stop offset="1" stop-color="#fa7631" stop-opacity="0"/></radialGradient>
    <pattern id="courtRain" width="59" height="63" patternUnits="userSpaceOnUse">
      <path d="M5 40l-3 14M28 28l-5 22M51 4l-3 13" stroke="#c8b5ec" opacity=".37"/>
    </pattern>
    <pattern id="stonePavers" width="112" height="37" patternUnits="userSpaceOnUse">
      <path d="M0 0H112M0 18H112M41 0V18M92 18V37" fill="none" stroke="#27213e" stroke-width="2"/>
    </pattern>
    <g id="courtLamp">
      <circle r="33" fill="url(#paperGlow)"/><path fill="#ffc064" stroke="#ab563b" stroke-width="3" d="M-7 -12H7V12H-7Z"/>
      <path stroke="#ff9865" d="M0 12V23M0-12V-26M-7 6H7M-7-6H7"/>
    </g>
  </defs>
  <path fill="url(#courtSky)" d="M0 0H640V165H0Z"/>
  <path fill="#24203e" d="M0 91H640V162H0Z"/>
  ${watch ? `<g id="moon-door">
    <circle cx="320" cy="93" r="72" fill="#332444" stroke="#d88a4c" stroke-width="8"/>
    <circle cx="320" cy="93" r="61" fill="url(#courtSky)" stroke="#ffdfa5" stroke-width="3"/>
    <path fill="none" stroke="#ab84a9" stroke-width="4" d="M302 87h36m-43 7h50m-56 8h62m-73 10h84m-90 10h96m-106 11h116"/>
    ${mirror(`<path fill="#482137" stroke="#8d4144" stroke-width="5" d="M0 45H247V136H0Z"/>
      <path stroke="#236067" stroke-width="12" d="M0 34H257"/><path stroke="#df884b" stroke-width="4" d="M0 42H257"/>
      <path stroke="#864750" stroke-width="12" d="M98 43V144M218 43V144"/>
      <use href="#courtLamp" x="74" y="69"/><use href="#courtLamp" x="243" y="69"/>`)}
    </g>` : `<g id="ink-sluice">
    <path d="M277 99L241 47 304 76 320 32 337 76 399 47 365 99Z" fill="#ad4d78"/>
    <path d="M320 101L291 28 320 55 349 28Z" fill="#fff0bc" stroke="#cf9569" stroke-width="4"/>
    <ellipse cx="320" cy="111" rx="92" ry="6" fill="none" stroke="#9277a1" stroke-width="2"/>
    ${mirror(`<path fill="#2d1e36" stroke="#a5593a" stroke-width="4" d="M0 94H220V138H0Z"/>
        ${Array.from({length:12},(_,i)=>`<path d="M${6+18*i} 94l-8 46" stroke="#ce8c4f" stroke-width="5"/>`).join('')}
        <path fill="#5c303e" d="M190 45H202V142H190Z"/><use href="#courtLamp" x="196" y="60"/>`)}
    </g>`}
  <path fill="url(#courtStone)" stroke="#d48a68" stroke-width="4" d="M-4 144H644V366H-4Z"/>
  <path fill="url(#stonePavers)" opacity=".51" d="M0 147H640V360H0Z"/>
  <path fill="url(#courtRain)" d="M0 0H640V257H0Z"/>
  ${mirror('<path d="M12 171l15-7 11 19-16 7ZM73 123l18 7-11 10Z" fill="#ffdfac"/><path d="M20 174l5 9m-1-11 5 9" stroke="#6a3545" stroke-width="2"/>')}
  </svg>`;
}

// The lower lane dries proofs in the light. Upstairs, the beast has torn through the binding cords.
export function alleyArena(binding: boolean) {
  const cabinets = Array.from({length:9},(_,i)=>`<g transform="translate(${(i-4)*77+320} ${i%2?4:15})">
    <path fill="#492437" stroke="#261929" stroke-width="5" d="M-36 0H36V154H-36Z"/>
    <path fill="url(#drawers)" d="M-34 6H34V149H-34Z"/>
    <path stroke="#377071" stroke-width="10" d="M-38 7H38"/>
    <path fill="#24192f" d="M-17 13H17V47H-17Z"/>
    <text y="38" text-anchor="middle" fill="#ffe2a0" font-size="22">${'手人米火麥水金木口'[i]}</text>
  </g>`).join('');
  const ropes = Array.from({length:9},(_,i)=>`<g transform="translate(${i*76+14} 0)">
    <path stroke="#672634" stroke-width="8" d="M0 65V151"/>
    <path fill="#dcaa76" stroke="#442337" stroke-width="3" d="M-21 110H21V145H-21Z"/>
    <path stroke="#ab2943" stroke-width="26" d="M0 112V143"/>
    <path stroke="#ec654f" stroke-width="2" fill="none" d="M-8 118H11M-8 125H11M-8 132H11M-8 137H11"/>
  </g>`).join('');
  const proofs = Array.from({length:12},(_,i)=>`<g transform="translate(${i*54+17} 69) rotate(${i%2?6:-4})">
    <path fill="#fbd8a5" d="M-19 0H19V58L9 51 2 60 -10 53 -19 57Z"/>
    <path stroke="#653142" stroke-width="3" d="M-11 8V34M-5 8V41M2 8V30M9 8V38"/>
    <path stroke="#cd433f" stroke-width="5" d="M0 -5V5"/>
  </g>`).join('');
  return `<svg class="ink-floor" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs>
      <pattern id="drawers" width="24" height="19" patternUnits="userSpaceOnUse">
        <path fill="#8d4939" d="M1 1H23V18H1Z"/><path fill="#da9653" d="M8 6H16V9H8Z"/>
      </pattern>
      <linearGradient id="alleyFloor" x2="0" y2="1">
        <stop stop-color="${binding?'#786181':'#bc7954'}"/><stop offset="1" stop-color="#1f152e"/>
      </linearGradient>
      <radialGradient id="pasteLamp"><stop stop-color="#ffe1a8"/><stop offset="1" stop-color="#ff8f28" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="#231a37" d="M0 0H640V360H0Z"/>${cabinets}
    <path stroke="#412630" stroke-width="10" d="M0 66H640"/>
    ${binding ? `<g id="cord-rack">${ropes}
      <path stroke="#f46143" stroke-width="4" fill="none" d="M0 74Q155 121 281 95L304 103M328 126L351 119Q513 88 640 97"/></g>`
      : `<g id="paste-rack">${proofs}
      ${[86,285,494].map(x=>`<circle cx="${x}" cy="71" r="49" fill="url(#pasteLamp)"/><rect x="${x-8}" y="55" width="16" height="34" fill="#ffde7e" stroke="#983a37" stroke-width="3"/>`).join('')}</g>`}
    <path fill="url(#alleyFloor)" stroke="#b68057" stroke-width="4" d="M-5 146H645V365H-5Z"/>
    <g stroke="#341d30" stroke-width="2" opacity=".4" fill="none">
    ${Array.from({length:15},(_,i)=>`<path d="M${320+(i-7)*46} 146L${320+(i-7)*116} 360"/>`).join('')}
    <path d="M0 165H640M0 198H640M0 247H640M0 310H640"/></g>
    <path fill="#ffe0a8" d="M36 197l34-2 8 17-30 4ZM525 155l21 6-7 12-24-8Z"/>
  </svg>`;
}

export function flourArena(guard:boolean) {
  const backdrop = guard
    ? Array.from({length:6},(_,i)=>`<g transform="translate(${i*108+50} 0)">
        <path d="M-54 0H54V150H-54Z" fill="#22334e" stroke="#78353b" stroke-width="10"/>
        <path d="M-51 12H51M-51 90H51M-51 140H51" stroke="#c28148" stroke-width="6"/>
        <path d="M-43 26H43V85H-43ZM-43 96H43V135H-43Z" fill="#e7b57b"/>
        <path d="M-40 28V84M-33 28V84M40 28V84M33 28V84" stroke="#925234" stroke-width="2"/>
        <path d="M-48 20H48V27H-48Z" fill="#311024" opacity=".65"/>
        <path d="M-22 32H22V77H-22Z" fill="#873337"/>
        <text y="66" text-anchor="middle" fill="#ffecbf" font-size="31">${'一二三四五六'[i]}</text>
        <path stroke="#b16b42" stroke-width="3" d="M-34 104H34M-34 111H34M-34 118H34M-34 125H34"/>
        <path stroke="#b73837" stroke-width="8" d="M0 96V135"/>
      </g>`).join('')
    : Array.from({length:4},(_,i)=>`<g transform="translate(${i*175+58} 0)">
        <path d="M-71 141V84A71 71 0 0 1 71 84V141Z" fill="#2b172a" stroke="#bb5230" stroke-width="14"/>
        <path d="M-72 141V84A72 72 0 0 1 72 84V141" fill="none" stroke="#602332" stroke-dasharray="3 19" stroke-width="17"/>
        <path d="M-55 78L-16 63 -8 76 24 45 51 91 52 143H-52Z" fill="#b6392a"/>
        <path d="M-64 142L-60 78 -43 106 -33 51 -9 99 15 32 26 102 54 67 64 142Z" fill="#ff481e"/>
        <path d="M-52 142L-43 104 -24 117 -10 88 4 107 23 73 35 118 50 93 57 142Z" fill="#ffc044"/>
        <path stroke="#562032" stroke-width="7" d="M-70 138H70M-46 120H46M-29 110V137M29 110V137"/>
      </g>`).join('');
  return `<svg class="ink-floor" data-hall="${guard?'editions':'ovens'}" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs><linearGradient id="pressFloor" x2="0" y2="1">
      <stop stop-color="${guard?'#478083':'#da7033'}"/><stop offset="1" stop-color="#23182e"/>
    </linearGradient>
    <linearGradient id="kilnShade" x2="0" y2="1">
      <stop stop-color="#130e25" stop-opacity=".8"/><stop offset=".55" stop-color="#24142a" stop-opacity=".15"/>
      <stop offset="1" stop-color="#21152c" stop-opacity=".68"/>
    </linearGradient></defs>
    <rect width="640" height="360" fill="#4c2433"/>${backdrop}
    <rect width="640" height="148" fill="url(#kilnShade)"/>
    <path fill="url(#pressFloor)" stroke="#eeaa5c" stroke-width="5" d="M-5 148H645V365H-5Z"/>
    <g opacity=".41" stroke="#32142a" fill="none" stroke-width="3">
      ${Array.from({length:13},(_,i)=>`<path d="M${320+(i-6)*54} 151L${320+(i-6)*135} 360"/>`).join('')}
      <path d="M0 171H640M0 209H640M0 266H640M0 338H640"/>
    </g>
    <path d="M0 181H640M0 186H640" stroke="#f8be65" stroke-width="2"/>
    <path fill="#f3bc81" d="M95 223l28-7 9 17-31 9ZM359 156l17-2 11 10-23 3Z"/>
    <path fill="#30213b" d="M500 208l9-12 7 15 29 6-15 8-54-2-8-8Z"/>
  </svg>`;
}

export function recipeArena(id:string) {
  const n=Number(id.slice(-2)), guard=id.startsWith('stand');
  const repeat=(count:number,make:(i:number)=>string)=>Array.from({length:count},(_,i)=>make(i)).join('');
  const stacks=repeat(10,i=>`<g transform="translate(${i*71-14} ${31+(i%3)*9}) rotate(${i%2?6:-5})">
    <rect width="68" height="134" fill="${['#4c3445','#276567','#513155'][i%3]}" stroke="#291927" stroke-width="6"/>
    <path stroke="#dc9d60" stroke-width="5" d="M4 10H64M4 19H64M4 90H64M4 100H64"/>
    <rect x="18" y="29" width="32" height="42" fill="#ebc389"/>
    <text text-anchor="middle" x="34" y="59" font-size="25" fill="#752c34">${'出門許可縫頁裝訂回家'[i]}</text>
  </g>`);
  const plants=repeat(18,i=>`<g transform="translate(${i*39-10} ${90+i%3*10}) rotate(${Math.sin(i)*14})">
    <path d="M0 66V-6M0 47L-24 6M0 31L21 -1" stroke="#6b9040" stroke-width="7"/>
    <path fill="${guard?'#ede3b0':'#b7dea3'}" d="M-16 -55H16V2L0 17 -16 2Z"/>
    <path d="M-16 -55H16V-38L8 -48 -1 -32 -10 -44 -16 -35Z" fill="#39213c"/>
    <path stroke="#643945" stroke-width="4" d="M-7 -22V1M0 -27V-2M8 -18V4"/>
  </g>`);
  const kitchen=repeat(5,i=>`<g transform="translate(${i*142+35} 0)">
    <path d="M-65 0H65V154H-65Z" fill="#582936" stroke="#271832" stroke-width="7"/>
    ${guard?`<path d="M-55 143V89A55 55 0 0 1 55 89V143Z" fill="#21172c" stroke="#b35639" stroke-width="9"/>
      <path fill="#ec532c" d="M-45 139L-39 91 -23 111 -2 59 18 106 42 77 48 139Z"/>
      <path fill="#ffd76b" d="M-27 139L-8 92 11 126 24 112 29 139Z"/>`:
      `<path d="M-53 12H53V92H-53Z" fill="#df9550"/><path stroke="#753938" stroke-width="7" d="M0 8V96M-55 56H55"/>
      <path d="M-33 146V82H31V146M-33 94H32M-35 127H35" fill="none" stroke="#2d2131" stroke-width="12"/>`}
  </g>`);
  const color=n===21?'#ba856a':n===22?'#60875b':'#b26443';
  return `<svg class="ink-floor" data-kitchen="${id}" aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="none">
    <defs><linearGradient id="recipeTiles" x2="0" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#25172d"/></linearGradient>
    <linearGradient id="roomShade" x2="0" y2="1"><stop stop-color="#160f2a" stop-opacity=".84"/><stop offset=".55" stop-color="#130c25" stop-opacity=".06"/>
    <stop offset="1" stop-color="#20112b" stop-opacity=".64"/></linearGradient></defs>
    <rect width="640" height="360" fill="${n===22?'#305361':'#211933'}"/>
    ${n===21?stacks:n===22?plants:kitchen}
    <rect width="640" height="154" fill="url(#roomShade)"/>
    <path fill="url(#recipeTiles)" stroke="#e1ae66" stroke-width="3" d="M-3 152H643V363H-3Z"/>
    <g stroke="#2b1730" stroke-width="2" fill="none" opacity=".44">
      ${repeat(16,i=>`<path d="M${i*44} 154L${320+(i-7)*124} 360"/>`)}
      <path d="M0 172H640M0 201H640M0 247H640M0 328H640"/>
    </g>
    ${n===21?`<path stroke="#fc4437" stroke-width="5" fill="none" d="M0 62Q189 124 300 73L${guard?'359 84':'326 54M341 88L374 84'}Q488 111 640 48M0 193H640"/>`
      :n===22?'<path fill="#242438" d="M0 191L74 174 130 191 286 175 224 192 317 211 122 193 0 212ZM411 162L458 168 497 154 557 168 640 164V177L550 172 511 183Z"/>'
      :'<path d="M0 42Q320 116 640 42" stroke="#201623" stroke-width="4" fill="none"/>'+repeat(8,i=>`<rect x="${31+i*80}" y="${51+27*Math.sin(i*.45)}" width="17" height="24" rx="5" fill="${i%2?'#ee7144':'#ffd277'}"/>`)}
    <path fill="#ffdda8" d="M54 252l37-9 14 16-37 11ZM382 164l19-4 5 10-16 2Z"/>
  </svg>`;
}
