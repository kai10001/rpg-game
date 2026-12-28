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
    const inspect = async (id) => {
      await walk(id);
      await wait('.words');
      await key('Escape');
      await wait('.task');
    };
    await inspect('fishCat');
    check(!(await saved()).flags.includes('fedCat'), 'cat needs a fish');
    await walk('enter-room-reach0-10-4');
    await page.locator('[data-site=inspect-room-reach0-10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach0-10-4');
    await walk('leave-room-reach0-10-4');
    await page.locator('[data-site=fishCat]').waitFor({ state: 'attached' });
    const water = (await saved()).bag[1];
    await inspect('fishCat');
    await load();
    await inspect('fishCat');
    check((await saved()).bag[1] === water + 1 && (await saved()).flags.includes('fedCat'), 'feed once');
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
    await fixture('see2');
    await inspect('seedKeeper');
    await walk('enter-room-reach2-10-4');
    await page.locator('[data-site=inspect-room-reach2-10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach2-10-4');
    await walk('leave-room-reach2-10-4');
    await page.locator('[data-site=seedKeeper]').waitFor({ state: 'attached' });
    const dew = (await saved()).bag[1];
    await inspect('seedKeeper');
    await load();
    await inspect('seedKeeper');
    check((await saved()).bag[1] === dew + 1 && (await saved()).flags.includes('seedDew'), 'nursery dew once');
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
    await fixture('see3');
    await inspect('rainChild');
    await walk('enter-room-reach3--10--5');
    await page.locator('[data-site=inspect-room-reach3--10--5]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach3--10--5');
    await walk('leave-room-reach3--10--5');
    await page.locator('[data-site=rainChild]').waitFor({ state: 'attached' });
    await inspect('rainChild');
    check(!(await saved()).flags.includes('fittedCoat'), 'keep twelve coats for the opening');
    await inspect('see3');
    const medicine = (await saved()).bag[0];
    await inspect('rainChild');
    await load();
    await inspect('rainChild');
    check((await saved()).bag[0] === medicine + 1 && (await saved()).flags.includes('fittedCoat'), 'blue cuff once');
    await shot('rain');
    await fixture('first4');
    await walk('enter-room-reach4-6-3');
    await page.locator('[data-site=inspect-room-reach4-6-3]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach4-6-3');
    await walk('leave-room-reach4-6-3');
    await page.locator('[data-site=fishCounter]').waitFor({ state: 'attached' });
    await inspect('fishCounter');
    check(!(await saved()).flags.includes('lateSalmon'), 'wait for the fishway');
    await walk('first4');
    await solve('first4');
    const beforeSalmon = (await saved()).bag[2];
    await inspect('fishCounter');
    await load();
    await inspect('fishCounter');
    check((await saved()).bag[2] === beforeSalmon + 1 && (await saved()).flags.includes('lateSalmon'), 'salmon once');
    await shot('salmon');
    await fixture('middle5');
    await walk('enter-room-reach5-10-4');
    await page.locator('[data-site=inspect-room-reach5-10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach5-10-4');
    await walk('leave-room-reach5-10-4');
    await page.locator('[data-site=knotBoy]').waitFor({ state: 'attached' });
    await inspect('knotBoy');
    check(!(await saved()).flags.includes('rescueKnot'), 'wait for the cable bridge');
    await walk('middle5');
    await solve('middle5');
    const beforeKnot = (await saved()).bag[1];
    await inspect('knotBoy');
    await load();
    await inspect('knotBoy');
    check((await saved()).bag[1] === beforeKnot + 1 && (await saved()).flags.includes('rescueKnot'), 'knot once');
    await shot('dyke');
    await fixture('see6');
    await inspect('see6');
    check(!(await page.locator('[data-site=wetStar]').count()), 'ticket submerged');
    await walk('first6');
    await solve('first6');
    await inspect('wetStar');
    await inspect('paperKid');
    check(!(await saved()).flags.includes('paperLantern'), 'need glove pattern');
    await walk('enter-room-reach6--10-4');
    await page.locator('[data-site=inspect-room-reach6--10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach6--10-4');
    await walk('leave-room-reach6--10-4');
    await page.locator('[data-site=paperKid]').waitFor({ state: 'attached' });
    const beforeLamp = (await saved()).bag[0];
    await inspect('paperKid');
    await load();
    await inspect('paperKid');
    check((await saved()).bag[0] === beforeLamp + 1 && (await saved()).flags.includes('paperLantern'), 'lantern once');
    await shot('coal');
    await fixture('see7');
    await inspect('see7');
    await inspect('bellCart');
    await inspect('bellGran');
    check(!(await saved()).flags.includes('bellsHome'), 'need the suitcase chime');
    await walk('enter-room-reach7-10--5');
    await page.locator('[data-site=inspect-room-reach7-10--5]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach7-10--5');
    await walk('leave-room-reach7-10--5');
    await page.locator('[data-site=bellGran]').waitFor({ state: 'attached' });
    const beforeChimes = (await saved()).bag[2];
    await inspect('bellGran');
    await load();
    await inspect('bellGran');
    check((await saved()).bag[2] === beforeChimes + 1 && (await saved()).flags.includes('bellsHome'), 'chimes once');
    await shot('baggage');
    await fixture('see8');
    await inspect('see8');
    await inspect('mintBaker');
    check(!(await saved()).flags.includes('mintRefund'), 'need the matching slip');
    await walk('enter-room-reach8--10-4');
    await page.locator('[data-site=inspect-room-reach8--10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach8--10-4');
    await walk('leave-room-reach8--10-4');
    await page.locator('[data-site=mintBaker]').waitFor({ state: 'attached' });
    const beforeRefund = (await saved()).bag[1];
    await inspect('mintBaker');
    await load();
    await inspect('mintBaker');
    check((await saved()).bag[1] === beforeRefund + 1 && (await saved()).flags.includes('mintRefund'), 'refund once');
    await shot('mint');
    await fixture('see9');
    await inspect('see9');
    await inspect('signalTwo');
    check(!(await saved()).flags.includes('flagStopped'), 'inspect the fabric first');
    await walk('enter-room-reach9-10--5');
    await page.locator('[data-site=inspect-room-reach9-10--5]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach9-10--5');
    await walk('leave-room-reach9-10--5');
    await page.locator('[data-site=signalPupil]').waitFor({ state: 'attached' });
    await inspect('signalOne');
    check(!(await saved()).flags.includes('flagStopped'), 'green must not stop the cart');
    await inspect('signalTwo');
    await load();
    check((await saved()).flags.includes('flagStopped'), 'red signal survives reload');
    const beforeSignal = (await saved()).bag[0];
    await inspect('signalPupil');
    await load();
    await inspect('signalPupil');
    check((await saved()).bag[0] === beforeSignal + 1 && (await saved()).flags.includes('signalLesson'), 'signal once');
    await shot('switchyard');
    await fixture('see10');
    await inspect('see10');
    await inspect('warmShoes');
    check(!(await saved()).flags.includes('warmPair'), 'find the owner before taking the shoes');
    await inspect('slipperKid');
    await inspect('warmShoes');
    await load();
    check((await saved()).flags.includes('warmPair'), 'dry shoes survive reload');
    const beforeShoes = (await saved()).bag[2];
    await inspect('slipperKid');
    await load();
    await inspect('slipperKid');
    check((await saved()).bag[2] === beforeShoes + 1 && (await saved()).flags.includes('shoesHome'), 'shoes once');
    await shot('waiting');
    await fixture('see11');
    await inspect('see11');
    await inspect('peachBay');
    check(!(await saved()).flags.includes('peachesLoaded'), 'check the manifest first');
    await walk('enter-room-reach11--10-4');
    await page.locator('[data-site=inspect-room-reach11--10-4]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach11--10-4');
    await walk('leave-room-reach11--10-4');
    await page.locator('[data-site=peachGrower]').waitFor({ state: 'attached' });
    await inspect('peachBay');
    check(!(await saved()).flags.includes('peachesLoaded'), 'wrap the peaches first');
    await inspect('peachGrower');
    await load();
    const beforePeaches = (await saved()).bag[1];
    await inspect('peachBay');
    await load();
    await inspect('peachBay');
    check((await saved()).flags.includes('peachesLoaded') && (await saved()).bag[1] === beforePeaches + 1, 'peaches once');
    await shot('freight');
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
    await fixture('first1');
    await walk('enter-room-reach1--10--5');
    await page.locator('[data-site=inspect-room-reach1--10--5]').waitFor({ state: 'attached' });
    await inspect('inspect-room-reach1--10--5');
    await walk('leave-room-reach1--10--5');
    await page.locator('[data-site=shellChild]').waitFor({ state: 'attached' });
    const flowers = (await saved()).bag[2];
    await inspect('shellChild');
    await load();
    await inspect('shellChild');
    check((await saved()).bag[2] === flowers + 1 && (await saved()).flags.includes('hornReply'), 'horn reply once');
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
