async (browserPage) => {
  const context = await browserPage.context().browser().newContext();
  const page = await context.newPage();
  try {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    const action = (k) => page.locator('[data-action="' + k + '"]:visible').last();
    const click = (k) => action(k).click({ timeout: 12000 });
    const key = (k) => page.keyboard.press(k);
    const text = () => page.locator('#ui').innerText();
    const check = (p, m) => {
      if (!p) throw Error(m);
    };
    const wait = (selector) => page.locator(selector).first().waitFor({ timeout: 18000 });
    const skip = async () => {
      await wait('.words');
      await key('Escape');
    };
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
    const walk = async (id) => {
      await wait('.task');
      await key('m');
      await click('walk:' + id);
      await page.waitForFunction(() => !document.querySelector('.book'), null, { timeout: 2000 });
    };
    const visit = async (id) => {
      await walk(id);
      await skip();
    };
    const change = async (id, name) => {
      await walk(id);
      await page.locator('.top-place h1').filter({ hasText: name }).waitFor({ timeout: 17000 });
    };
    const battle = async (id) => {
      await wait('.duel');
      await page.screenshot({ path: 'output/playwright/star-' + id + '.png' });
      for (let n = 0; n < 110; n++) {
        const op = await page
          .waitForFunction(() => document.querySelector('.commandbox button:enabled')?.dataset.action, null, {
            timeout: 12000,
          })
          .then((h) => h.jsonValue());
        if (op === 'finish') {
          await wait('.prize');
          if (id === 'guardian') {
            check((await page.locator('.prize').innerText()).includes('星火之冠'), 'missing reward');
            await page.waitForTimeout(450);
            await page.screenshot({ path: 'output/playwright/star-win.png' });
          }
          await click('finish');
          break;
        }
        if (op === 'retry') throw Error('defeat ' + id);
        const info = await page.evaluate(() => ({
          hp: [...document.querySelectorAll('.fighters .traveler .meters:first-of-type')].map((e) =>
            Number(e.innerText.match(/\d+/)?.[0]),
          ),
          turn: document.querySelector('.boost')?.textContent,
          duo: !document.querySelector('[data-action="act:duo"]')?.disabled,
        }));
        if (!info.turn) throw Error('Bad turn ' + op);
        if (info.duo) {
          await click('act:duo');
          continue;
        }
        if (await action('plus').isEnabled()) await click('plus');
        const heal = info.hp.findIndex((x) => x > 0 && x < 53);
        if (heal >= 0 && (await action('actions:bag').isEnabled())) {
          await click('actions:bag');
          if (await action('item:0').isEnabled()) {
            await click('item:0');
            await click(heal ? 'aim:loren' : 'aim:lien');
            continue;
          }
          await click('actions:main');
        }
        await click('actions:skills');
        if (await action('skill:0').isEnabled()) await click('skill:0');
        else {
          await click('actions:main');
          await click('act:attack');
        }
        await page.locator('[data-action^="aim:"]:enabled').last().click();
        if (n === 0) {
          await wait('.comet');
          check((await page.locator('.comet').count()) > 0, 'missing magic');
        }
      }
    };
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('http://localhost:4173/');
    await wait('.title-content');
    const old = await page.evaluate(() =>
      ['starlight:auto', 'starlight:manual', 'starlight-map-layout-v1'].map((k) => {
        const value = 'legacy-' + k;
        localStorage.setItem(k, value);
        return value;
      }),
    );
    await click('new');
    await skip();
    await visit('elder');
    await walk('mira');
    await wait('.words');
    for (let i = 0; i < 6; i++) await key('e');
    await click('boat');
    await skip();
    check((await saved()).flags.includes('boat'), 'paper boat');
    await change('door', '守燈人');
    await visit('roof');
    await change('outside', '霧鐘村');
    await change('pub', '風歇酒館');
    await visit('flame');
    await change('street', '霧鐘村');
    await visit('stone');
    await walk('bell');
    await wait('.device');
    await click('hint');
    for (const i of [1, 2, 2]) await click('dial:' + i);
    await click('solve');
    await skip();
    await change('north', '螢光森林');
    await walk('lesson');
    await skip();
    await battle('lesson');
    await visit('lunch');
    await visit('riddle');
    await change('east', '螢光溪谷');
    for (const [i, count] of [1, 0, 3].entries()) {
      await walk('mirror' + (i + 1));
      await wait('.device');
      for (let n = 0; n < count; n++) await click('dial:' + (6 + i));
      if (i === 1) await page.screenshot({ path: 'output/playwright/star-bridge.png' });
      await click('solve');
    }
    await change('ruin', '古橋遺跡');
    await visit('mural');
    await key('Tab');
    await walk('seal');
    await page.waitForFunction(() => document.querySelector('.task')?.textContent.includes('莉恩'));
    await key('Tab');
    await walk('seal');
    await page.waitForFunction(() => document.querySelector('.task')?.textContent.includes('平復'));
    await walk('rest');
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem('starlight:v3:auto')).checkpoint.map === 'arch',
    );
    await walk('guardian');
    await skip();
    await battle('guardian');
    await skip();
    await walk('memory');
    await wait('.words');
    await key('e');
    await key('e');
    check((await text()).includes('紙船'), 'missing boat');
    await key('Escape');
    await wait('.finale');
    const record = (await saved()).journey;
    check(
      record.trail > 0 && record.arch > record.trail && record.ending > record.arch && record.hints === 1,
      'journey',
    );
    check((await page.locator('.footprints .reached').count()) === 3, 'end summary');
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'output/playwright/star-end.png' });
    await click('free');
    await key('Escape');
    await click('menu:saves');
    await click('save:2');
    await page.reload();
    await click('menu:saves');
    await click('load:2');
    await wait('.task');
    check((await text()).includes('水巷'), 'manual reload / chapter two');
    await key('j');
    check((await page.locator('.footprints .reached').count()) === 3, 'journal reload');
    await key('Escape');
    check(
      await page.evaluate(
        (a) =>
          a.every(
            (s, i) =>
              s ===
              localStorage.getItem(['starlight:auto', 'starlight:manual', 'starlight-map-layout-v1'][i]),
          ),
        old,
      ),
      'legacy changed',
    );
    check(!errors.length, errors.join(','));
    return { flags: (await saved()).flags, errors };
  } finally {
    await context.close();
  }
}
