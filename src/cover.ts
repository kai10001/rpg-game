export const esc = (s: string | number) =>
  String(s).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!,
  );
export const icon = (name: string, cls = '') => {
  const paths: Record<string, string> = {
    star: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
    lantern: '<path d="M9 6V5a3 3 0 0 1 6 0v1M5 9l2-3h10l2 3M5 9h14l-2 12H7ZM5 21h14m-7-10v7m-3-3.5h6"/>',
    moon: '<path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z"/>',
    book: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15"/>',
    chat: '<path d="M4 4h16v12H10l-5 4v-4H4zM8 10h.1M12 10h.1M16 10h.1"/>',
    bag: '<path d="M8 7V5a4 4 0 0 1 8 0v2M5 7h14l2 14H3Z"/><path d="M9 12h6m-3-3v6"/>',
    people:
      '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6m1 4a6 6 0 0 1 4 7"/>',
    gear: '<path d="m9 3-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3h6l1-3 3-1-1-3 2-2-2-2 1-3-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
    pin: '<path d="M19 9c0 6-7 12-7 12S5 15 5 9a7 7 0 0 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',
    sword: '<path d="M5 19 19 5l1-3-3 1L3 17m1-5 8 8M2 22l4-4"/>',
    shield: '<path d="M12 2c2.6 2 5.3 3 8 3v7c0 4.2-3.2 7.7-8 10-4.8-2.3-8-5.8-8-10V5c2.7 0 5.4-1 8-3Z"/>',
    fire: '<path d="M13 2c.4 4-2.3 5-2.3 8.1-1.4-.8-2.1-1.8-2.3-3.1-3 2.6-4.4 5-4.4 7.7a8 8 0 0 0 16 0C20 10 16 8 13 2Z"/><path d="M12 13c2 1.6 3 2.9 3 4.5a3 3 0 0 1-6 0c0-1.3 1.2-3 3-4.5Z"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    save: '<path d="M4 3h13l4 4v14H3V3Zm3 0v6h9V3M7 21v-8h10v8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    sound: '<path d="M11 4 6 8H2v8h4l5 4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    leaf: '<path d="M20 3C8 1 1 9 7 17s16-2 13-14ZM5 21 16 9"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>',
  };
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.star}</svg>`;
};
export const button = (label: string, action: string, cls = '', disabled = false) =>
  `<button class="${cls}" data-action="${action}" ${disabled ? 'disabled' : ''}>${label}</button>`;
export function cover(available: boolean, legacy = false) {
  return `<div class="title-shade" aria-hidden="true">
    ${Array.from({ length: 32 }, (_, i) => `<i style="left:${(i * 37) % 100}%;bottom:${(i * 17) % 93}%;animation-delay:-${i * 0.73}s"></i>`).join('')}
  </div>
  <main class="title-content">
    <svg class="crest" viewBox="0 0 420 82" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M4 66H147L166 58H186M416 66H273L254 58H234M67 61H140L160 53H183M353 61H280L260 53H237"/>
      <circle cx="210" cy="48" r="28" stroke-dasharray="1 3"/><circle cx="210" cy="48" r="23"/>
      <path d="M210 3L215 42L248 48L215 54L210 81L205 54L172 48L205 42Z" fill="currentColor"/>
      <path d="M184 22L236 74M184 74L236 22M210 11L247 48L210 79L173 48Z" opacity=".7"/>
      <path d="M210 35L216 48L210 61L204 48Z" fill="#11223c"/>
      <path d="M32 66l6-4 6 4-6 4Z M388 66l-6-4-6 4 6 4Z" fill="currentColor"/>
    </svg>
    <h1>星燈紀行</h1><p class="title-english">STARLIGHT CHRONICLE</p>
    <div class="title-actions${available ? ' has-save' : ''}">
      ${button(`${icon('star')}<span>啟程<span class="button-en">BEGIN YOUR JOURNEY</span></span>${icon('arrow')}`, 'new')}
      ${button(`${icon('star')}繼續旅程${icon('arrow')}`, 'menu:saves', '', !available)}
      ${button(`${icon('star')}遊戲設定${icon('arrow')}`, 'menu:settings')}
      ${button(`${icon('star')}操作指南${icon('arrow')}`, 'menu:help')}
    </div>
  </main>
  <footer class="title-footer"><span>${legacy ? '舊版 · 2026' : '第十三響　／　序章至終章'}</span><nav>${legacy ? '<a href="./">返回重製版</a>' : '<a href="?legacy">舊版續玩</a>'} <a href="${legacy ? '?editor' : '?atlas'}">${icon('map')} 地圖編輯器</a></nav></footer>`;
}
