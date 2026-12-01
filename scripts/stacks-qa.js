async page => {
  const base = 'http://localhost:5173/';
  const checks = [], errors = [], warnings = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'warning') warnings.push(message.text()); });
  const check = (ok, label) => { if (!ok) throw new Error(label); checks.push(label); };
  const start = async () => {
    await page.getByRole('button', { name: '啟程 BEGIN YOUR JOURNEY' }).click();
    await page.getByRole('button', { name: '略過對話' }).click();
    await page.waitForFunction(() => window.__starlight.getMode() === 'explore');
  };
  const heading = id => page.evaluate(id => window.__starlight.heading(id), id);
  const turnsTo = (id, x, z) => page.waitForFunction(([id, x, z]) => {
    const game = window.__starlight, point = game.getState().position, heading = game.heading(id);
    if (point.x !== x || point.z !== z) { game.moveTo(x, z); return false; }
    const error = Math.atan2(point.x - window.__where[id][0], point.z - window.__where[id][1]) - heading;
    return Math.abs(Math.atan2(Math.sin(error), Math.cos(error))) < .05;
  }, [id, x, z], { timeout: 5000 }).then(() => true, () => false);

  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.goto(base);
  await start();
  check(await page.evaluate(async () => (await import('/src/npc-stacks.ts')).npcStacks.size) === 25, 'All 25 character slice strips load');
  await page.evaluate(() => { window.__where = { elder: [-3, 2] }; });

  // Residents turn toward the party
  check(await turnsTo('elder', -1, 2), 'The elder faces a traveler standing to her east');
  const east = await heading('elder');
  check(await turnsTo('elder', -3, 4), 'The elder turns when the traveler walks to her south');
  check(Math.abs(east - await heading('elder')) > 1.4, 'Her heading changes by about a quarter turn');
  await page.screenshot({ path: 'output/playwright/stacks-village.png' });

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
  const held = await heading('elder');
  await page.evaluate(() => window.__starlight.moveTo(-1, 2));
  await page.waitForTimeout(900);
  check(await heading('elder') === held, 'Reduced motion keeps residents from turning');
  await page.keyboard.press('Escape');
  await page.locator('[data-action="motion"]').click();
  await page.keyboard.press('Escape');

  // Dialogue portrait turns in eight steps without advancing the page
  await page.evaluate(() => window.__starlight.interact('elder'));
  const portrait = page.locator('.turn-portrait');
  await page.locator('.dialogue-panel').waitFor();
  for (let i = 0; i < 12 && !await portrait.count(); i++) await page.keyboard.press('e'); // Page forward to a resident's line.
  await portrait.waitFor({ timeout: 3000 });
  const page1 = await page.locator('.dialogue-heading span').innerText();
  const views = [await portrait.locator('img').getAttribute('src')];
  for (let i = 0; i < 8; i++) { await portrait.click(); views.push(await portrait.locator('img').getAttribute('src')); }
  check(new Set(views.slice(0, 8)).size === 8 && views[8] === views[0], 'Clicking the portrait shows eight distinct views and returns to the front');
  await portrait.focus();
  await page.keyboard.press('Enter');
  check(await page.locator('.dialogue-heading span').innerText() === page1 && await portrait.locator('img').getAttribute('src') === views[1], 'Enter on the portrait turns it instead of advancing the dialogue');
  await page.screenshot({ path: 'output/playwright/stacks-portrait.png' });
  await page.evaluate(() => window.__starlight.advanceDialogue());

  // Every encounter shows sliced enemies that face the party
  const kinds = new Set();
  for (const zone of ['forest', 'waterway', 'station', 'highland', 'archive', 'corridor', 'tower']) {
    const ids = await page.evaluate(async zone => (await import('/src/data.ts')).ALL_ZONES[zone].encounters.map(e => e.id), zone);
    for (const id of ids) {
      await page.evaluate(([zone, id]) => { window.__starlight.fixture(zone, { ready: true, strong: true }); window.__starlight.encounter(id); }, [zone, id]);
      for (let i = 0; i < 6 && await page.evaluate(() => window.__starlight.getMode() === 'dialogue'); i++) await page.evaluate(() => window.__starlight.advanceDialogue());
      await page.waitForFunction(() => window.__starlight.getBattle()?.enemies.every((_, i) => Number.isFinite(window.__starlight.heading('enemy-' + i))), null, { timeout: 5000 }).catch(() => { throw new Error('Enemies in ' + id + ' have no slice heading'); });
      for (const enemy of await page.evaluate(() => window.__starlight.getBattle().enemies.map(e => e.template))) kinds.add(enemy);
      if (['forest-elite', 'eclipse'].includes(id)) await page.screenshot({ path: 'output/playwright/stacks-' + id + '.png' });
    }
  }
  check(kinds.size === 13, 'All 13 enemy and boss kinds appear as slices in battle: ' + [...kinds].join(', '));

  // An attack plays through with slices and returns control
  await page.evaluate(() => { window.__starlight.fixture('forest', { ready: true, strong: true }); window.__starlight.encounter('f2'); });
  const hp = await page.evaluate(() => window.__starlight.getBattle().enemies.map(e => e.hp).join());
  await page.evaluate(() => { void window.__starlight.action({ kind: 'attack' }); });
  await page.waitForFunction(hp => !document.querySelector('.battle-thinking') && window.__starlight.getBattle().enemies.map(e => e.hp).join() !== hp, hp, { timeout: 15000 });
  checks.push('An attack and the enemy response finish with sliced sprites');

  // A missing strip falls back to the flat pixel art
  await page.route('**/npc-stacks/elder*.png', route => route.abort());
  await page.goto(base);
  await start();
  await page.unroute('**/npc-stacks/elder*.png');
  check(await page.evaluate(async () => { const { npcStacks } = await import('/src/npc-stacks.ts'); return npcStacks.size === 24 && !npcStacks.has('elder'); }), 'A strip that fails to load is skipped');
  check(warnings.some(text => text.includes('無法載入 NPC 切片') && text.includes('elder')), 'The failure is reported in the console');
  await page.evaluate(() => window.__starlight.interact('elder'));
  await page.locator('.dialogue-art img').waitFor();
  check(await page.locator('.turn-portrait').count() === 0 && await heading('elder') === undefined, 'The elder still appears with her flat portrait and no turning');
  await page.screenshot({ path: 'output/playwright/stacks-fallback.png' });
  await page.evaluate(() => { window.__starlight.advanceDialogue(); localStorage.clear(); });
  if (errors.length) throw new Error(errors.join('; '));
  return { checks, errors, performance };
}
