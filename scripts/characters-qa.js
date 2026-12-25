async page => {
  const base = 'http://localhost:5173/?legacy';
  const checks = [], errors = [], warnings = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'warning') warnings.push(message.text()); });
  const check = (ok, label) => { if (!ok) throw new Error(label); checks.push(label); };
  const start = async () => {
    await page.getByRole('button', { name: '啟程 BEGIN YOUR JOURNEY' }).click();
    await page.getByRole('button', { name: '略過對話' }).click();
    await page.waitForFunction(() => window.__starlight.getMode() === 'explore');
  };
  const facing = id => page.evaluate(id => window.__starlight.facing(id), id);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await start();
  const walkTo = async (x, z) => {
    await page.evaluate(([x, z]) => window.__starlight.moveTo(x, z), [x, z]);
    await page.waitForFunction(([x, z]) => {
      const point = window.__starlight.getState().position;
      return Math.hypot(point.x - x, point.z - z) < .15;
    }, [x, z]);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  await walkTo(-1, 2);
  const east = await facing('elder');
  await walkTo(-3, 4);
  const south = await facing('elder');
  check([0, 1, 2, 3].includes(east) && east !== south, 'The elder switches to a different directional frame (' + east + ' → ' + south + ')');
  await page.screenshot({ path: 'output/playwright/characters-village.png' });

  // Frame rate in the busiest town view at 1080p, fine quality
  const performance = await page.evaluate(async () => {
    const gl = document.querySelector('canvas').getContext('webgl2'), info = gl.getExtension('WEBGL_debug_renderer_info');
    const began = window.performance.now(); let frames = 0;
    await new Promise(done => { const tick = () => { frames++; if (window.performance.now() - began < 2500) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
    return { fps: Math.round(frames * 1000 / (window.performance.now() - began)), quality: window.__starlight.getState().settings.quality, gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'not exposed' };
  });

  // Reduced motion holds the heading
  await page.keyboard.press('Escape');
  await page.locator('[data-action="motion"]').click();
  await page.keyboard.press('Escape');
  check(await page.evaluate(() => window.__starlight.getState().settings.reducedMotion), 'Reduced motion is on');
  const held = await facing('elder');
  await page.evaluate(() => window.__starlight.moveTo(-1, 2));
  await page.waitForTimeout(900);
  check(await facing('elder') === held, 'Reduced motion keeps residents from turning');
  await page.keyboard.press('Escape');
  await page.locator('[data-action="motion"]').click();
  await page.keyboard.press('Escape');

  await page.evaluate(() => window.__starlight.interact('elder'));
  await page.locator('.dialogue-panel').waitFor();
  for (let i = 0; i < 12 && !await page.getByRole('heading', { name: '守燈婆婆', exact: true }).count(); i++) await page.keyboard.press('e');
  const portrait = page.locator('.dialogue-art img');
  await portrait.waitFor({ timeout: 3000 });
  check(await portrait.evaluate(img => img.naturalWidth === 52 && !img.closest('button')), 'Dialogue uses the same flat portrait format as the heroes');
  await page.screenshot({ path: 'output/playwright/characters-portrait.png' });
  await page.evaluate(() => window.__starlight.advanceDialogue());

  const kinds = new Set();
  for (const zone of ['forest', 'waterway', 'station', 'highland', 'archive', 'corridor', 'tower']) {
    const ids = await page.evaluate(async zone => (await import('/src/data.ts')).ALL_ZONES[zone].encounters.map(e => e.id), zone);
    for (const id of ids) {
      await page.evaluate(([zone, id]) => { window.__starlight.fixture(zone, { ready: true, strong: true }); window.__starlight.encounter(id); }, [zone, id]);
      for (let i = 0; i < 6 && await page.evaluate(() => window.__starlight.getMode() === 'dialogue'); i++) await page.evaluate(() => window.__starlight.advanceDialogue());
      await page.waitForFunction(() => window.__starlight.getBattle()?.enemies.every((_, i) => [0, 1, 2, 3].includes(window.__starlight.facing('enemy-' + i))), null, { timeout: 5000 }).catch(() => { throw new Error('Enemies in ' + id + ' have no directional frame'); });
      for (const enemy of await page.evaluate(() => window.__starlight.getBattle().enemies.map(e => e.template))) kinds.add(enemy);
      if (['forest-elite', 'eclipse'].includes(id)) await page.screenshot({ path: 'output/playwright/characters-' + id + '.png' });
    }
  }
  check(kinds.size === 13, 'All 13 enemy and boss kinds have directional frames in battle: ' + [...kinds].join(', '));

  // An attack plays through with slices and returns control
  await page.evaluate(() => { window.__starlight.fixture('forest', { ready: true, strong: true }); window.__starlight.encounter('f2'); });
  const hp = await page.evaluate(() => window.__starlight.getBattle().enemies.map(e => e.hp).join());
  await page.evaluate(() => { void window.__starlight.action({ kind: 'attack' }); });
  await page.waitForFunction(hp => !document.querySelector('.battle-thinking') && window.__starlight.getBattle().enemies.map(e => e.hp).join() !== hp, hp, { timeout: 15000 });
  checks.push('An attack and the enemy response finish with flat sprites');

  await page.route('**/characters/elder*.png', route => route.abort());
  await page.goto(base);
  await start();
  await page.unroute('**/characters/elder*.png');
  check(warnings.some(text => text.includes('無法載入角色圖集') && text.includes('elder')), 'An atlas load failure is reported');
  await page.evaluate(() => window.__starlight.interact('elder'));
  await page.locator('.dialogue-art img').waitFor();
  check(await page.locator('.dialogue-art img').evaluate(img => img.naturalWidth > 0), 'The elder remains visible using fallback pixel art');
  await page.evaluate(() => { window.__starlight.advanceDialogue(); localStorage.clear(); });
  if (errors.length) throw new Error(errors.join('; '));
  return { checks, errors, performance };
}
