// Run against a production build with Playwright CLI in Chromium.
async (browserPage) => {
  const context = await browserPage
    .context()
    .browser()
    .newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [],
    samples = [];
  const started = Date.now();
  const saved = (slot) =>
    page.evaluate((key) => JSON.parse(localStorage.getItem('starlight:v3:' + key)), slot);
  const click = (key) =>
    page
      .locator('[data-action="' + key + '"]:visible')
      .last()
      .click({ timeout: 8000 });
  try {
    const client = await context.newCDPSession(page);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('crash', () => errors.push('crash'));
    await page.goto('http://localhost:4173/');
    await click('new');
    await click('skip');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.visited = ['square', 'home', 'inn', 'trail', 'glen', 'arch'];
      s.flags.push('elder', 'mira', 'boat', 'bell', 'weir');
      s.settings.still = true;
      s.location = { map: 'trail', x: 0, z: 8, layer: 0 };
      localStorage.setItem('starlight:v3:1', JSON.stringify(s));
    });
    const before = await saved('1');
    const sample = async (cycle) => {
      await page.waitForTimeout(1300);
      await client.send('HeapProfiler.collectGarbage');
      const { usedSize } = await client.send('Runtime.getHeapUsage');
      const { nodes, jsEventListeners } = await client.send('Memory.getDOMCounters');
      samples.push({ cycle, heapMiB: +(usedSize / 1048576).toFixed(2), nodes, jsEventListeners });
    };
    for (let cycle = 1; cycle <= 20; cycle++) {
      await page.keyboard.press('Escape');
      await click('menu:saves');
      await click('load:1');
      await page.keyboard.press('e');
      await click('skip');
      await click('auto');
      await click('finish');
      for (const id of ['glen', 'arch', 'home', 'inn', 'trail', 'square']) {
        await page.keyboard.press('m');
        await click('travel:' + id);
        const state = await saved('auto');
        if (state.location.map !== id || !state.flags.includes('lesson') || state.bag[0] !== 4)
          throw Error('route ' + id);
      }
      if (cycle === 1 || cycle % 5 === 0) await sample(cycle);
    }
    if (JSON.stringify(before) !== JSON.stringify(await saved('1'))) throw Error('manual save overwritten');
    if (errors.length) throw Error(errors.join(', '));
    return { seconds: (Date.now() - started) / 1000, samples, errors };
  } finally {
    await context.close();
  }
}
