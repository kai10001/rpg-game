// Touch and large type. Each save starts beside one device in an isolated browser.
async (browserPage) => {
  const c = await browserPage.context().browser().newContext({ hasTouch: true, deviceScaleFactor: 2 });
  const page = await c.newPage();
  const errors = [],
    tested = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const tap = (key) =>
    page
      .locator('[data-action="' + key + '"]:visible')
      .last()
      .tap({ timeout: 5000 });
  const puzzles = [
    ['sluice', 'locks', -5, 3, 'ferry', [0, 3, 4, 3, 0, 3, 4]],
    ['shunt', 'station', 0, -2, 'teller', [0, 2, 1]],
    ['organ', 'pipes', -3, 4, 'windNote', [0, 2, 1, 3, 2]],
    ['catalog', 'stacks', 0, -4, 'borrower', [2, 0, 3, 1]],
    ['orrery', 'dial', 0, -3, 'remnant', [0, 4, 2]],
  ];
  try {
    await page.goto('http://localhost:5173/');
    await tap('new');
    await tap('skip');
    const initial = await page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
    for (const [id, map, x, z, flag, solution] of puzzles) {
      await page.evaluate(
        ({ initial, map, x, z, flag }) => {
          initial.location = { map, x, z, layer: 0 };
          initial.visited.push(map);
          initial.flags.push('ending', flag);
          initial.settings.large = true;
          initial.settings.still = true;
          localStorage.setItem('starlight:v3:3', JSON.stringify(initial));
        },
        { initial, map, x, z, flag },
      );
      await page.reload();
      await tap('menu:saves');
      await tap('load:3');
      await tap('interact');
      await page.locator('.device').waitFor({ timeout: 3500 });
      for (const [width, height] of [
        [320, 568],
        [568, 320],
      ]) {
        await page.setViewportSize({ width, height });
        await tap('hint');
        const fits = await page
          .locator('.device')
          .evaluate(
            (e, w) =>
              e.scrollWidth <= e.clientWidth + 1 && (w !== 320 || e.scrollHeight <= e.clientHeight + 1),
            width,
          );
        if (!fits) errors.push(id + ' width ' + width);
        if (width === 320) await page.screenshot({ path: 'output/playwright/device-' + id + '.png' });
      }
      for (const n of solution) await tap('board:' + n);
      await tap('solve');
      if (
        !(await page.evaluate(
          (id) => JSON.parse(localStorage.getItem('starlight:v3:auto')).flags.includes(id),
          id,
        ))
      )
        errors.push(id);
      tested.push(id);
    }
    if (errors.length) throw Error(errors.join());
    return tested;
  } finally {
    await c.close();
  }
}
