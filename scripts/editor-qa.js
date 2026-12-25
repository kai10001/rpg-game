async page => {
  const base = 'http://localhost:5173/?legacy', key = 'starlight-map-layout-v1';
  const checks = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const check = (ok, label) => { if (!ok) throw new Error(label); checks.push(label); };
  const status = () => page.locator('#status').innerText();
  const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), key);
  const pick = id => page.locator(`[data-select="${id}"]`).click();
  const field = name => page.locator(`#fields [name="${name}"]`);
  const setField = async (name, value) => { await field(name).fill(String(value)); await field(name).blur(); };
  const coords = async () => [Number(await field('x').inputValue()), Number(await field('z').inputValue())];
  const selectedId = () => page.locator('.inspector code').innerText();
  const importText = async text => {
    await page.locator('#file').setInputFiles({ name: 'map-layout.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    await page.waitForFunction(() => /匯入/.test(document.querySelector('#status').textContent));
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + '&editor');
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + '&editor');
  check(await page.locator('#list button').count() > 20 && await page.locator('#map [data-point]').count() > 20, 'The editor lists and draws the village');
  check(await page.locator('.blocked:not([hidden])').count() === 0, 'The built-in village has no reachability warnings');

  // Coordinates, undo and redo
  await pick('elder');
  check(String(await coords()) === '-3,2', 'Selecting the elder shows her built-in coordinates');
  await setField('x', 1);
  check((await status()).includes('未儲存') && (await coords())[0] === 1, 'Typing X moves the object and marks unsaved work');
  await page.locator('#undo').click();
  check((await coords())[0] === -3, 'Undo restores the position');
  await page.locator('#redo').click();
  check((await coords())[0] === 1, 'Redo reapplies the position');
  check(await page.locator('#delete').isDisabled(), 'Story characters cannot be deleted');

  // Drag with half-cell snapping, then keyboard nudges
  const box = await page.locator('[data-point="elder"]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 61, box.y + box.height / 2 + 37, { steps: 6 });
  await page.mouse.up();
  const dragged = await coords();
  check(await selectedId() === 'elder' && dragged[0] > 1 && dragged[1] > 2 && dragged.every(v => Number.isInteger(v * 2)), 'Dragging moves the object on the half-cell grid');
  await page.locator('#map').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Shift+ArrowUp');
  const nudged = await coords();
  check(nudged[0] === dragged[0] - .5 && nudged[1] === dragged[1] - 1, 'Arrow keys nudge half a cell and Shift moves one cell');
  await setField('x', 4); await setField('z', 5);

  // Rename, transform, add and delete
  await setField('label', '村中守燈人');
  check((await page.locator('[data-select="elder"]').innerText()).includes('村中守燈人'), 'Renaming updates the list');
  await pick('west-house');
  await setField('scale', 1.2);
  await field('angle').selectOption('90');
  check(await page.locator('[data-point="west-house"] > g').getAttribute('transform') === 'rotate(90) scale(1.2)', 'Buildings scale and rotate');
  await setField('scale', 9);
  check(await field('scale').inputValue() === '1.2', 'An out-of-range scale is rejected');
  await page.locator('#newkind').selectOption('npc');
  await page.locator('#add').click();
  const npc = await selectedId();
  check(/^map-[0-9a-f]{32}$/.test(npc), 'A new character receives a map ID');
  await field('actor').selectOption('merchant');
  await setField('text', '歡迎來到試玩。\n第二頁。');
  await setField('label', '試玩嚮導');
  await setField('x', 1); await setField('z', 7);
  await page.locator('#copy').click();
  const copy = await selectedId();
  check(copy !== npc && (await field('label').inputValue()).endsWith('副本'), 'Copying creates a separate object');
  await page.locator('#delete').click();
  check(await page.locator(`[data-select="${copy}"]`).count() === 0, 'Deleting removes the copy');
  await page.locator('#search').fill('旅人的補給');
  check(await page.locator('#list button').count() === 1, 'Search narrows the list');
  await pick('village-chest');
  await page.locator('#delete').click();
  await page.locator('#search').fill('');
  check(await page.locator('[data-select="village-chest"]').count() === 0, 'Built-in chests can be removed');

  // Reachability is a warning only
  await pick('child');
  await setField('x', -7.5); await setField('z', 0);
  check(await page.locator('[data-select="child"] .blocked').count() === 1 && await page.locator('#warning:not([hidden])').count() === 1 && await page.locator('[data-point="child"] circle.blocked').count() === 1, 'An object inside a house is flagged in the list, map and inspector');
  await page.locator('#save').click();
  check((await status()).includes('已儲存') && (await status()).includes('1 個物件可能無法抵達'), 'Saving still succeeds and reports the warning');
  await setField('x', -7); await setField('z', 7);
  check(await page.locator('.blocked:not([hidden])').count() === 0, 'Moving the object back clears the warning');

  // Another zone: encounters
  await page.locator('#zone').selectOption('forest');
  await pick('forest-elite');
  check(await field('enemy').first().isDisabled() && await page.locator('#delete').isDisabled() && await page.locator('#more').count() === 0, 'Required encounters keep their squad');
  await pick('f2');
  await page.locator('#less').click();
  await field('enemy').first().selectOption('slime');
  check(await field('enemy').count() === 1, 'Optional encounters can change their squad');
  await page.locator('#zone').selectOption('village');

  // Save, export, restore and import
  await page.locator('#save').click();
  const saved = await stored();
  check(saved.items.find(p => p.id === 'elder').x === 4 && saved.items.find(p => p.id === 'village-chest').removed && saved.items.find(p => p.id === 'f2').enemies.join() === 'slime', 'Saving writes every edit to this browser');
  await page.evaluate(() => { const create = URL.createObjectURL; URL.createObjectURL = blob => { blob.text().then(text => { window.__exported = text; }); return create.call(URL, blob); }; });
  const download = page.waitForEvent('download');
  await page.locator('#export').click();
  check((await download).suggestedFilename() === 'map-layout.json', 'Export downloads map-layout.json');
  await page.waitForFunction(() => window.__exported);
  const exported = await page.evaluate(() => window.__exported);
  check(JSON.stringify(JSON.parse(exported)) === JSON.stringify(saved), 'The exported file matches the saved layout');
  await page.locator('#restore').click();
  check(await page.locator('[data-select="village-chest"]').count() === 1 && (await status()).includes('未儲存'), 'Restoring the zone brings back built-in objects');
  await importText(exported);
  check((await status()).includes('已匯入') && await page.locator('[data-select="village-chest"]').count() === 0 && await page.locator(`[data-select="${npc}"]`).count() === 1, 'Importing the export restores the edits');
  await page.locator('#undo').click();
  check(await page.locator('[data-select="village-chest"]').count() === 1, 'An import can be undone');
  await page.locator('#redo').click();
  for (const [text, label] of [['{', 'broken JSON'], [JSON.stringify({ version: 1, items: [{ ...saved.items.find(p => p.id === 'elder'), x: 99 }] }), 'out-of-range coordinates'], [JSON.stringify({ version: 1, items: [{ zone: 'forest', kind: 'enemy', id: 'forest-elite', label: '古橋守木', x: 0, z: -8, enemies: ['guardian'], removed: true }] }), 'a removed story encounter']]) {
    await page.evaluate(() => { document.querySelector('#status').textContent = ''; });
    await importText(text);
    check((await status()).includes('匯入失敗') && await page.locator(`[data-select="${npc}"]`).count() === 1, 'Import rejects ' + label + ' and keeps the current layout');
  }

  // A save from another tab is not overwritten
  await page.locator('#save').click();
  await page.evaluate(key => localStorage.setItem(key, '{"version":1,"items":[]}'), key);
  await pick('merchant'); await setField('x', 6);
  await page.locator('#save').click();
  check((await status()).includes('另一分頁已儲存') && (await stored()).items.length === 0, 'A newer save from another tab is not overwritten');
  // Leave no unsaved change behind: the leave-page prompt would stop the script.
  await page.locator('#undo').click();
  check((await status()) === '已儲存', 'Undoing the last change clears the unsaved state');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, JSON.stringify(saved)]);
  await page.goto(base + '&editor');
  await page.screenshot({ path: 'output/playwright/editor-village.png' });

  // Save and playtest with separate progress
  const autoBefore = await page.evaluate(() => localStorage.getItem('starlight:auto'));
  await page.locator('#preview').click();
  await page.waitForFunction(() => window.__starlight?.getMode() === 'explore');
  check(new URL(page.url()).searchParams.get('preview') === 'village', 'Save and playtest opens the selected zone');
  const game = await page.evaluate(async id => {
    const starlight = window.__starlight;
    const result = { zone: starlight.getState().zone };
    starlight.interact('elder');
    result.elder = starlight.getState().position;
    starlight.advanceDialogue();
    starlight.interact(id);
    result.mode = starlight.getMode();
    result.speaker = document.querySelector('.dialogue-heading h2')?.textContent;
    result.pages = document.querySelector('.dialogue-heading span')?.textContent;
    result.line = document.querySelector('.dialogue-body p')?.textContent;
    result.portrait = Boolean(document.querySelector('.dialogue-art img'));
    starlight.advanceDialogue();
    return result;
  }, npc);
  check(game.zone === 'village' && Math.abs(game.elder.x - 4.4) < .01 && Math.abs(game.elder.z - 5.6) < .01, 'The playtest uses the edited elder position');
  check(game.speaker === '試玩嚮導' && game.line === '歡迎來到試玩。' && game.pages.replace(/\s/g, '') === '1/2' && game.portrait, 'A custom character speaks page by page with the chosen look');
  check(await page.evaluate(() => localStorage.getItem('starlight:auto')) === autoBefore, 'Playtest progress stays out of the save slots');
  await page.screenshot({ path: 'output/playwright/editor-playtest.png' });

  // The editor's collision footprints equal the scene's, with edits applied and with the project layout
  const compare = () => page.evaluate(async key => {
    const { footprints, parseLayout, unreachable } = await import('/src/map-layout.ts');
    const layout = parseLayout(localStorage.getItem(key) ?? '{"version":1,"items":[]}');
    const order = list => list.map(o => [o.x, o.z, o.w, o.d].map(v => v.toFixed(3)).join()).sort().join('|');
    const differing = [], blockedButWalkable = [];
    for (const zone of ['village', 'forest', 'waterway', 'station', 'highland', 'archive', 'corridor', 'tower']) {
      window.__starlight.fixture(zone);
      if (order(window.__starlight.obstacles()) !== order(footprints(layout, zone))) differing.push(zone);
      if (!window.__starlight.canWalk(0, 8.5)) blockedButWalkable.push(zone);
    }
    return { differing, blockedButWalkable, warnings: unreachable(layout, 'village') };
  }, key);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, JSON.stringify({ version: 1, items: [...saved.items,
    { zone: 'waterway', kind: 'bridge', id: 'crossing--4-0', label: '西渠橋 0', x: -4, z: 0, removed: true },
    { zone: 'station', kind: 'feature', id: 'platform-car', label: '月台車廂', x: 9, z: -3, scale: 1.5, angle: 90 },
    { zone: 'archive', kind: 'feature', id: 'shelf-10.6-3', label: '檔案書櫃', x: 8, z: 3, angle: 270 },
    { zone: 'forest', kind: 'tree', id: 'forest-tree-0', label: '松樹 1', x: -4, z: -4, scale: 2 }] })]);
  await page.reload();
  await page.waitForFunction(() => window.__starlight);
  let scene = await compare();
  check(!scene.differing.length && !scene.blockedButWalkable.length, 'Edited scenery has the same collision in the editor check and the scene');
  await page.evaluate(key => localStorage.removeItem(key), key);
  await page.goto(base);
  await page.waitForFunction(() => window.__starlight);
  scene = await compare();
  check(!scene.differing.length && !scene.warnings.length, 'The project layout has the same collision in all eight zones');

  // A corrupted browser layout falls back to the project layout
  await page.evaluate(key => localStorage.setItem(key, '{"version":1,"items":[{"id":"elder"'), key);
  await page.goto(base);
  await page.getByRole('button', { name: '啟程 BEGIN YOUR JOURNEY' }).waitFor();
  check(await page.getByRole('link', { name: '地圖編輯器' }).count() === 1, 'The game still starts with a corrupted layout and links to the editor');
  await page.getByRole('link', { name: '地圖編輯器' }).click();
  await page.locator('#list button').first().waitFor();
  check((await status()).includes('已載入專案配置'), 'The editor opens the project layout when the saved one is corrupted');
  await page.evaluate(() => localStorage.clear());
  if (errors.length) throw new Error(errors.join('; '));
  return { checks, errors };
}
