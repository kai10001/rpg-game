async (browserPage) => {
  const c = await browserPage
    .context()
    .browser()
    .newContext({ hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await c.newPage();
  const errors = [],
    checks = [];
  await page.addInitScript(() => {
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const song = Reflect.construct(target, args);
        window.testMusic = song;
        return song;
      },
    });
  });
  const visibility = (hidden) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  page.on('pageerror', (e) => errors.push(e.message));
  const wait = (sel) => page.locator(sel).first().waitFor({ timeout: 8000 });
  const tap = (key) =>
    page
      .locator('[data-action="' + key + '"]:visible')
      .last()
      .tap({ timeout: 7000 });
  const check = (ok, name) => {
    if (!ok) throw Error(name);
    checks.push(name);
  };
  const shot = (key) => page.screenshot({ path: 'output/playwright/star-mobile-' + key + '.png' });
  try {
    await page.goto('http://localhost:5173/');
    await tap('new');
    await tap('skip');
    await wait('.task');
    await page.waitForFunction(() => window.testMusic?.currentTime > 0, null, { timeout: 6000 });
    await visibility(true);
    check(await page.evaluate(() => window.testMusic.paused), 'music paused');
    await visibility(false);
    await page.waitForFunction(() => !window.testMusic.paused, null, { timeout: 6000 });
    checks.push('music resumed');
    await tap('menu:settings');
    await tap('setting:large');
    await tap('setting:still');
    await tap('close');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.visited.push('trail', 'glen', 'arch');
      s.location = { map: 'arch', x: 0, z: -5, layer: 0 };
      s.flags.push('elder', 'mira', 'tap', 'lesson', 'lunch', 'seal');
      s.xp = 150;
      s.roster[0].hp = 125;
      s.roster[1].hp = 157;
      localStorage.setItem('starlight:v3:2', JSON.stringify(s));
    });
    await page.reload();
    await tap('menu:saves');
    await tap('load:2');
    await tap('skip');
    const before = await page.evaluate(() => localStorage.getItem('starlight:v3:auto'));
    await tap('auto');
    await visibility(true);
    await page.waitForTimeout(550);
    await visibility(false);
    await wait('.boost');
    check((await page.locator('.auto').innerText()).includes('自動攻擊'), 'auto paused');
    check(
      (await page.evaluate(() => localStorage.getItem('starlight:v3:auto'))) === before,
      'no save mid-battle',
    );
    for (let i = 0; i < 12; i++) {
      await wait('.boost');
      if ((await page.locator('.threats section').count()) === 3) break;
      if (await page.locator('[data-action=plus]').isEnabled()) await tap('plus');
      await tap('actions:skills');
      await tap('skill:0');
      await tap('aim:e0');
    }
    check((await page.locator('.threats section').count()) === 3, 'three enemies');
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [667, 375],
      [568, 320],
      [1024, 768],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(360);
      await shot(width);
      const bounds = await page.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const t = rect('.threats'),
          header = rect('.duel header'),
          auto = rect('.auto'),
          box = rect('.commandbox');
        const issues = [];
        if (t.left < 0 || t.right > innerWidth || header.right > auto.left) issues.push('header');
        if (t.top < auto.bottom || t.bottom > rect('[data-unit=e2]').top + 10) issues.push('enemy');
        const note = rect('.notice');
        if (note.bottom > box.top) issues.push('notice covers commands');
        for (const img of document.querySelectorAll('.actor img')) {
          if (img.getBoundingClientRect().bottom > note.top + 2) issues.push(img.alt + ' behind notice');
        }
        if (box.bottom > innerHeight + 1 || box.left < 0) issues.push('commands');
        for (const selector of ['.fighters', '.commandbox']) {
          const panel = document.querySelector(selector);
          if (panel.scrollHeight > panel.clientHeight + 1)
            issues.push(selector + ' needs scroll ' + (panel.scrollHeight - panel.clientHeight));
        }
        return issues;
      });
      check(!bounds.length, (width + ' × ' + height + ' ' + bounds.join(',')).trim());
    }
    const turn = await page.locator('.actor.turn').getAttribute('data-unit');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await wait('.boost');
    check((await page.locator('.actor.turn').getAttribute('data-unit')) !== turn, 'keyboard attack');
    check(errors.length === 0, errors.join(',') || 'no browser errors');
    return checks;
  } finally {
    await c.close();
  }
}
