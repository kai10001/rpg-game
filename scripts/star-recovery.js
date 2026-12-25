async (browserPage) => {
  const context = await browserPage
    .context()
    .browser()
    .newContext({ hasTouch: true, viewport: { width: 844, height: 390 } });
  const checks = [],
    errors = [];
  const check = (ok, text) => {
    if (!ok) throw Error(text);
    checks.push(text);
  };
  try {
    const page = await context.newPage();
    const locator = (k) => page.locator('[data-action="' + k + '"]:visible').last();
    const tap = (k) => locator(k).tap({ timeout: 12000 });
    const wait = async (sel) => {
      try {
        await page.locator(sel).first().waitFor({ timeout: 16000 });
      } catch (e) {
        throw Error(
          [
            String(e),
            checks,
            errors,
            (await page.locator('#ui').innerText()).slice(0, 280),
            await page.locator('#toast').innerText(),
          ].join(' / '),
        );
      }
    };
    const url = 'http://localhost:4173/';
    const skip = async () => {
      await wait('.words');
      await tap('skip');
    };
    const travel = async (id) => {
      await tap('menu:map');
      await tap('walk:' + id);
    };
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await tap('new');
    await skip();
    await wait('.task');
    await travel('elder');
    await skip();
    const load = async () => {
      await page.reload();
      await tap('menu:saves');
      check(await page.locator('[data-action="load:auto"]').isDisabled(), 'corrupt auto isolated');
      await tap('load:1');
    };
    const prepare = async (map, x, z, low = false) => {
      await page.goto(url);
      await wait('.title-actions');
      await page.evaluate(
        ({ map, x, z, low }) => {
          const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
          s.visited = ['square', 'trail', 'glen', 'arch'];
          s.location = { map, x, z, layer: 0 };
          s.checkpoint = { map: 'square', x: 0, z: 5, layer: 0 };
          s.flags = ['intro', 'elder', 'mira', 'tap', 'seal', 'weir'];
          s.settings.still = true;
          s.settings.safe = false;
          if (low) s.roster.forEach((a) => (a.hp = 1));
          localStorage.setItem('starlight:v3:1', JSON.stringify(s));
          localStorage.setItem('starlight:v3:auto', '{oops');
        },
        { map, x, z, low },
      );
      await load();
    };
    const flag = (id) =>
      page.waitForFunction(
        (id) => JSON.parse(localStorage.getItem('starlight:v3:auto')).flags.includes(id),
        id,
        { timeout: 13000 },
      );
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
    await prepare('arch', 0, -5, true);
    await skip();
    await tap('auto');
    await wait('[data-action=retry]');
    await tap('retry');
    await wait('.boost');
    check((await locator('auto').innerText()).includes('自動攻擊'), 'manual after retry');
    await tap('auto');
    await wait('[data-action=revive]');
    await tap('revive');
    await wait('.task');
    const s = await saved();
    check(s.journey.losses === 2, 'two defeats recorded across retry');
    check(
      s.location.map === 'square' && s.flags.includes('weir') && s.roster.every((a) => a.hp > 1),
      'defeat returns to checkpoint',
    );
    await prepare('trail', 0, 8);
    await skip();
    await tap('auto');
    await wait('[data-action=finish]');
    await tap('finish');
    await flag('lesson');
    check((await saved()).bag[0] === 4, 'auto without consumables');
    await travel('herb1');
    await flag('herb1');
    await travel('herb2');
    await flag('herb2');
    await tap('menu:map');
    await tap('travel:glen');
    await travel('herb3');
    await flag('herb3');
    await tap('menu:map');
    await tap('travel:square');
    await travel('herbs');
    await skip();
    await flag('cure');
    check((await saved()).inventory.includes(10), 'herb quest');
    await page.reload();
    await tap('menu:saves');
    await tap('load:auto');
    await tap('menu:map');
    await tap('travel:glen');
    await wait('.task');
    check(!(await page.locator('[data-site=herb3]').count()), 'pickup stays gone');
    await prepare('glen', -9, -5);
    await tap('act:escape');
    await tap('finish');
    await wait('.task');
    await page.waitForTimeout(3600);
    check(await page.locator('.task').isVisible(), 'escape stays safe while stationary');
    await travel('giant');
    await wait('.boost');
    check(await locator('act:escape').isEnabled(), 'can deliberately reengage');
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('blocked');
        },
      }),
    );
    await page.reload();
    await tap('new');
    await skip();
    await wait('.no-save');
    check(await page.locator('.task').isVisible(), 'storage blocked but playable');
    check(!errors.length, errors.join(';') || 'no browser errors');
    return checks;
  } finally {
    await context.close();
  }
}
