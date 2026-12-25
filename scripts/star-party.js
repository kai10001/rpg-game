// Exercise six slots with four active actors in wide/short and narrow/tall layouts.
async (browserPage) => {
  const ctx = await browserPage.context().browser().newContext({ hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(),
    errors = [],
    results = [];
  const engine = ctx.browser().browserType().name();
  page.on('pageerror', (e) => errors.push(e.message));
  const tap = (k) =>
    page
      .locator('[data-action="' + k + '"]:visible')
      .last()
      .tap({ timeout: 6000 });
  const shot = (k) => page.screenshot({ path: 'output/playwright/party-' + engine + '-' + k + '.png' });
  const sizes = [
    [320, 568],
    [390, 844],
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 768],
    [1280, 720],
  ];
  async function test(mode) {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(260);
      const issues = await page.evaluate((mode) => {
        const boxes =
          mode === 'hud'
            ? ['.party-row', '.radar', '.shortcuts', '.top-place', '.prompt button']
            : ['.fighters', '.commandbox', '.threats', '.auto', 'header', '.notice'];
        const errors = [],
          list = boxes.map((sel) => document.querySelector(sel));
        list.forEach((el, i) => {
          if (!el) {
            errors.push('missing ' + boxes[i]);
            return;
          }
          const r = el.getBoundingClientRect();
          if (
            r.top < -1 ||
            r.bottom > innerHeight + 1 ||
            r.left < -1 ||
            r.right > innerWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1 ||
            el.scrollWidth > el.clientWidth + 1
          )
            errors.push('overflow ' + boxes[i]);
          for (let j = i + 1; j < list.length; j++) {
            const b = list[j]?.getBoundingClientRect();
            if (
              b &&
              Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 1 &&
              Math.min(b.right, r.right) - Math.max(b.left, r.left) > 1
            )
              errors.push(boxes[i] + ' vs ' + boxes[j]);
          }
        });
        for (const el of document.querySelectorAll('.traveler,.meters')) {
          if (el.scrollWidth > el.clientWidth + 1) errors.push('card ' + el.innerText.slice(0, 5));
        }
        return errors;
      }, mode);
      results.push({ width, mode, issues });
      if (issues.length || width === 320 || width === 568) await shot(mode + width);
    }
  }
  try {
    await page.goto('http://localhost:5173/');
    await tap('new');
    await tap('skip');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.visited.push('train');
      s.location = { map: 'train', layer: 0, x: 4, z: 1 };
      s.settings.still = true;
      s.settings.large = true;
      s.flags.push(
        'elder',
        'mira',
        'bell',
        'guardian',
        'ending',
        'hunt',
        'bardReturn',
        'tuner',
        'scholar',
        'porter',
        'ticket',
        'stay',
        'lunch',
      );
      for (const id of ['keel', 'sefi', 'ido', 'frey'])
        s.roster.push({ id, hp: 180, mp: 28, learned: [0, 1], equipment: [-1, -1, -1, -1, -1] });
      s.active.push('sefi', 'keel');
      s.xp = 890;
      localStorage.setItem('starlight:v3:2', JSON.stringify(s));
    });
    await page.reload();
    await tap('menu:saves');
    await tap('load:2');
    await page.locator('.prompt button').waitFor();
    await test('hud');
    await tap('interact');
    await tap('skip');
    await page.locator('.boost').waitFor();
    await test('battle');
    await tap('actions:skills');
    await tap('skill:1');
    await tap('aim:sefi');
    await page.waitForSelector('[data-unit=sefi].turn');
    if (errors.length || results.some((r) => r.issues.length))
      throw Error(JSON.stringify({ errors, results }));
    return { checks: results.length, engine };
  } finally {
    await ctx.close();
  }
}
