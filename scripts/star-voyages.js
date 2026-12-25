// Browser checks use isolated V3 records and the local dev build for fixture creation.
async (browserPage) => {
  const ctx = await browserPage
    .context()
    .browser()
    .newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(),
    errors = [],
    seen = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const click = (k) =>
    page
      .locator('[data-action="' + k + '"]:visible')
      .last()
      .click({ timeout: 6000 });
  const key = (k) => page.keyboard.press(k);
  const shot = async (k) => {
    await page.waitForTimeout(380);
    await page.screenshot({
      path:
        'output/playwright/voyage-' +
        (ctx.browser().browserType().name() === 'webkit' ? 'webkit-' : '') +
        k +
        '.png',
    });
    seen.push(k);
  };
  const walk = async (id) => {
    await key('m');
    await click('walk:' + id);
  };
  const wait = (css) => page.locator(css).first().waitFor({ timeout: 28000 });
  const load = async (slot = 'auto') => {
    await page.reload();
    await click('menu:saves');
    await click('load:' + slot);
    await wait('.task');
  };
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
  const check = (b, msg) => {
    if (!b) throw Error(msg);
  };
  const fixture = async (id) => {
    await page.evaluate(async (id) => {
      const { restore, fresh, write, reward } = await import('/src/star/state.ts');
      const { objectives, complete } = await import('/src/star/campaign.ts');
      const { pos, maps, ids } = await import('/src/star/maps.ts');
      const { cases } = await import('/src/star/inquiry.ts');
      const { spoils, encounters } = await import('/src/star/battle.ts');
      const s = fresh();
      s.flags = ['intro', 'mira', 'tap', 'bell', 'guardian', 'ending', 'seal'];
      s.xp = 210;
      s.settings.still = true;
      for (const [name] of objectives) {
        if (name === id) break;
        if (encounters[name]) reward(s, name, spoils(name).xp);
        else if (!complete(s, name, name.startsWith('deduce') ? cases[+name.slice(6)].solution : 0))
          throw Error(name);
      }
      restore(s);
      const m = ids.find((m) => maps[m].sites.some((p) => p.id === id));
      s.visited.push(m);
      s.location = pos(
        m,
        maps[m].sites.find((p) => p.id === id),
      );
      if (!write(s, '2')) throw Error('fixture could not be written');
    }, id);
    await load('2');
  };
  const solve = async (id) => {
    await wait('.engraving');
    await click('guidance');
    await click('guidance');
    for (let t = 0; t < 200; t++) {
      if ((await saved()).flags.includes(id)) break;
      const b = page.locator('.beckon');
      await b.click({ timeout: 2500 });
    }
    check((await saved()).flags.includes(id), 'unsolved ' + id);
  };
  try {
    await page.goto('http://127.0.0.1:5173/');
    await wait('[data-action=new]');
    await fixture('hunt');
    await key('e');
    await wait('.words');
    await key('Escape');
    await walk('embark0');
    await wait('[data-site=see0]');
    await shot('entry');
    await walk('see0');
    await wait('.words');
    await key('e');
    await wait('.cut-in');
    await shot('portrait');
    await key('Escape');
    await walk('first0');
    await wait('.engraving');
    await click('press:1');
    await click('undo');
    await click('press:2');
    await click('close');
    await load();
    check((await saved()).runes.first0[2] === 1, 'reload');
    await walk('first0');
    await wait('.engraving');
    await shot('lights');
    await solve('first0');
    await walk('raid0');
    await wait('.words');
    await key('Escape');
    await wait('.duel');
    await shot('fight');
    await click('auto');
    await wait('[data-action=finish]');
    await click('finish');
    await walk('middle0');
    await wait('.engraving');
    await shot('pipes');
    await solve('middle0');
    await walk('last0');
    await wait('.engraving');
    await shot('mosaic');
    await solve('last0');
    await shot('bridge');
    await fixture('tell2');
    await key('e');
    await wait('.words');
    await key('Escape');
    await wait('.promise');
    await shot('vow');
    await key('Escape');
    check(!(await saved()).flags.includes('tell2'), 'silent choice');
    await page.setViewportSize({ width: 390, height: 844 });
    await shot('vow-mobile');
    await click('vow1');
    await load();
    check((await saved()).flags.includes('vow0-1'), 'vow save');
    await key('j');
    await shot('journal');
    await key('Escape');
    await fixture('traceA1');
    await key('e');
    await wait('.words');
    await key('Escape');
    await walk('traceC1');
    await wait('.words');
    await key('Escape');
    await walk('traceB1');
    await wait('.words');
    await key('Escape');
    await walk('deduce1');
    await wait('.inquiry');
    await shot('case');
    await click('deduce:0');
    await wait('.inquiry [role=status]');
    await click('deduce:1');
    await wait('.words');
    await key('Escape');
    await wait('.task');
    check((await saved()).flags.includes('deduce1'), 'case');
    for (const [i, id] of ['first1', 'middle1', 'last1'].entries()) {
      await fixture(id);
      await key('e');
      await wait('.engraving');
      if (i === 0) {
        const b = page.locator('.weave button:enabled').first();
        await click('digit:4');
        await b.click();
        check((await b.innerText()) === '4', 'number palette');
        await b.focus();
        await key('2');
        check((await b.innerText()) === '2', 'direct entry');
        await click('undo');
        check((await b.innerText()) === '4', 'undo digit');
        await click('clearRune');
      }
      await shot('puzzle' + i);
      await solve(id);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await fixture('see27');
    await key('c');
    await shot('cast');
    await click('train:sefi');
    await click('mastery:1');
    await click('mastery:1');
    await shot('mastery');
    await key('Escape');
    check((await saved()).roster.find((h) => h.id === 'sefi').mastery.rank === 2, 'mastery save');
    await key('e');
    await wait('.words');
    await key('e');
    await key('e');
    await shot('loren');
    await fixture('tell29');
    await key('e');
    await wait('.words');
    await key('Escape');
    await page.locator('[data-site=remnant]').waitFor({ state: 'attached' });
    check((await saved()).location.map === 'dial', 'return');
    await fixture('sunrise');
    await key('e');
    await wait('.words');
    await key('Escape');
    await wait('.words');
    const lines = [];
    for (let i = 0; i < 30 && (await page.locator('.words').count()); i++) {
      lines.push(await page.locator('.words p').innerText());
      await key('e');
    }
    await wait('.finale');
    check(lines.some((l) => l.includes('鞦韆')) && lines.some((l) => l.includes('爪印')), 'missing branches');
    check(!errors.length, errors.join());
    return { seen, lines: lines.length, errors };
  } catch (e) {
    await shot('error');
    throw Error(
      seen.join() +
        ' | ' +
        e +
        ' | ' +
        errors.join() +
        ' | ' +
        (await page.locator('#ui').innerText()).slice(0, 440),
    );
  } finally {
    await ctx.close();
  }
}
