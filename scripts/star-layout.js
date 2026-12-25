async (browserPage) => {
  const context = await browserPage.context().browser().newContext();
  const page = await context.newPage();
  try {
    const errors = [],
      tested = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    const check = (v, n) => {
      if (!v) throw Error(n);
      tested.push(n);
    };
    const click = (k) =>
      page
        .locator('[data-action="' + k + '"]:visible')
        .last()
        .click({ timeout: 10000 });
    const key = (k) => page.keyboard.press(k);
    const fit = (selectors) =>
      page.evaluate(
        (list) =>
          list.every((sel) => {
            const r = document.querySelector(sel)?.getBoundingClientRect();
            return (
              r &&
              r.width > 0 &&
              r.height > 0 &&
              r.left >= -1 &&
              r.top >= -1 &&
              r.right <= innerWidth + 1 &&
              r.bottom <= innerHeight + 1
            );
          }),
        selectors,
      );
    const shot = (name) =>
      page.screenshot({
        path: 'output/playwright/star-' + context.browser().browserType().name() + '-' + name + '.png',
      });
    const walk = async (id) => {
      await key('m');
      await click('walk:' + id);
    };
    const wait = (sel) => page.locator(sel).first().waitFor({ timeout: 12500 });
    const url = 'http://localhost:5173/';
    await page.goto(url);
    await wait('.title-actions');
    await page.setViewportSize({ width: 390, height: 844 });
    await click('new');
    await wait('.words');
    await key('e');
    await page.waitForFunction(() => {
      const world = document.querySelector('#world');
      return (
        world.width === 390 * devicePixelRatio &&
        world.height === 844 * devicePixelRatio &&
        getComputedStyle(document.querySelector('.words')).opacity === '1'
      );
    });
    check(await fit(['.words', '.words footer', '#world']), 'dialog mobile');
    await shot('dialog-mobile');
    await key('Escape');
    await wait('.task');
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1280, 720],
      [1920, 1080],
      [2560, 720],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      check(await fit(['#world', '.top-place', '.shortcuts', '.party-row', '.radar']), 'HUD ' + width);
      await key('c');
      check(await fit(['.book', '.paper', '.book header']), 'Party ' + width);
      await key('Escape');
      if (width === 1280 || width === 390) await shot('town-' + width);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await walk('weir');
    await wait('.words');
    await key('Escape');
    await wait('.device');
    await click('dial:3');
    await click('dial:5');
    await click('solve');
    await walk('bank');
    await page.waitForFunction(() =>
      JSON.parse(localStorage.getItem('starlight:v3:auto')).flags.includes('bank'),
    );
    await key('c');
    await click('menu:gear');
    await click('slot:3');
    await click('equip:13');
    await click('menu:skills');
    await click('learn:2');
    await key('Escape');
    const get = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
    const old = await get();
    check(old.roster[0].equipment[3] === 13 && old.roster[0].learned.includes(2), 'gear and skill');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.visited.push('arch', 'glen', 'trail');
      s.location = { map: 'arch', x: 0, z: -5, layer: 0 };
      s.flags.push('elder', 'mira', 'tap', 'seal');
      s.settings.still = true;
      localStorage.setItem('starlight:v3:3', JSON.stringify(s));
    });
    await page.reload();
    await click('menu:saves');
    await click('load:3');
    await wait('.words');
    await key('Escape');
    await wait('.duel');
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1280, 720],
      [1920, 1080],
      [2560, 720],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      check(await fit(['.duel header', '.threats', '.commandbox', '.fighters']), 'fight ' + width);
      if (width !== 1920) await shot('fight-' + width);
    }
    await click('actions:echo');
    await click('echo:0');
    await wait('.boost');
    check(await page.locator('[data-action="actions:echo"]').isDisabled(), 'echo spent');
    await page.goto(url + '?atlas');
    await wait('#point');
    await click('map:glen');
    await click('apply');
    check((await page.locator('.paper [role=status]').innerText()).includes('通過'), 'map editor');
    await page.goto(url + '?legacy');
    await wait('.title-actions');
    check((await page.locator('a[href="?editor"]').count()) === 1, 'legacy isolated');
    check(errors.length === 0, errors.join(';') || 'no browser errors');
    return tested;
  } finally {
    await context.close();
  }
}
