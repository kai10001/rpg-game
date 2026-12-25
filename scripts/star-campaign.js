// Play from a V3 chapter-one clear without the new optional board fields.
async (browserPage) => {
  const ctx = await browserPage
    .context()
    .browser()
    .newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(),
    errors = [],
    played = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
  const click = (k) =>
    page
      .locator('[data-action="' + k + '"]:visible')
      .last()
      .click({ timeout: 6000 });
  const key = (k) => page.keyboard.press(k);
  const wait = (selector) => page.locator(selector).first().waitFor({ timeout: 14000 });
  const shot = async (k) => {
    await page.waitForTimeout(360);
    await page.screenshot({ path: 'output/playwright/campaign-' + k + '.png' });
  };
  const check = (p, msg) => {
    if (!p) throw Error(msg);
  };
  const walk = async (id) => {
    await wait('.task');
    await key('m');
    await click('walk:' + id);
    await page.locator('.book').waitFor({ state: 'detached', timeout: 3000 });
    played.push(id);
  };
  const visit = async (id) => {
    await walk(id);
    await wait('.words');
    await key('Escape');
    await wait('.task');
  };
  const flag = async (id) =>
    page.waitForFunction(
      (id) => JSON.parse(localStorage.getItem('starlight:v3:auto')).flags.includes(id),
      id,
      { timeout: 12000 },
    );
  const enter = async (id, map) => {
    await walk(id);
    await page.waitForFunction(
      (map) => JSON.parse(localStorage.getItem('starlight:v3:auto')).location.map === map,
      map,
      { timeout: 12000 },
    );
  };
  const puzzle = async (id, sequence) => {
    await walk(id);
    await wait('.device');
    await shot(id);
    for (const n of sequence) await click('board:' + n);
    await click('solve');
    await flag(id);
  };
  const light = async (id) => {
    const previous = (await saved()).seconds;
    await walk(id);
    await page.waitForFunction(
      (previous) => {
        const saved = JSON.parse(localStorage.getItem('starlight:v3:auto'));
        return (
          saved.checkpoint.map === saved.location.map &&
          saved.seconds > previous &&
          saved.roster.every((h) => h.hp > 0)
        );
      },
      previous,
      { timeout: 16000 },
    );
  };
  const fight = async (id) => {
    await walk(id);
    await wait('.words');
    await key('Escape');
    await wait('.duel');
    await shot(id);
    const members = (await saved()).active;
    check((await page.locator('.fighters .traveler').count()) === members.length, 'party');
    for (let i = 0; i < 100; i++) {
      await wait('.commandbox button:enabled');
      if (await page.locator('[data-action=finish]').count()) {
        await click('finish');
        await flag(id);
        return;
      }
      if (await page.locator('[data-action=retry]').count()) throw Error('lost ' + id);
      const info = await page.evaluate(() => ({
        duo: !document.querySelector('[data-action="act:duo"]').disabled,
        plus: !document.querySelector('[data-action=plus]').disabled,
        actor: document.querySelector('.actor.turn').dataset.unit,
      }));
      if (info.duo) {
        await click('act:duo');
        if (id === 'railkeeper') await shot('harmony');
        await page.locator('[data-action^="aim:"]:enabled').first().click();
        continue;
      }
      if (info.plus)
        for (let k = 0; k < 3 && (await page.locator('[data-action=plus]:enabled').count()); k++)
          await click('plus');
      await click('actions:skills');
      if (await page.locator('[data-action="skill:0"]:enabled').count()) await click('skill:0');
      else {
        await click('actions:main');
        await click('act:attack');
      }
      await page.locator('[data-action^="aim:"]:enabled').last().click();
    }
    throw Error('turn limit');
  };
  const voyage = async (arc) => {
    await enter('embark' + arc, 'reach' + arc * 6);
    for (let n = arc * 6; n < arc * 6 + 6; n++) {
      await visit('see' + n);
      const answers = { 1: 1, 4: 0, 7: 2, 10: 1, 13: 0, 16: 2, 19: 1, 22: 2, 25: 0, 28: 1 };
      if (n in answers) {
        for (const k of ['A', 'B', 'C']) await visit('trace' + k + n);
        await walk('deduce' + n);
        await wait('.inquiry');
        await click('deduce:' + answers[n]);
        await wait('.words');
        await key('Escape');
        await flag('deduce' + n);
      }
      for (let j = 0; j < 5; j++) {
        await page.locator('.wanted').first().waitFor({ state: 'attached' });
        const id = await page.locator('.wanted').first().getAttribute('data-site');
        if (/^(stand|raid)/.test(id)) {
          await light('hearth' + n);
          await fight(id);
        } else {
          await walk(id);
          await wait('.engraving');
          await click('guidance');
          await click('guidance');
          for (let i = 0; i < 220 && !(await saved()).flags.includes(id); i++)
            await page.locator('.beckon').click();
          await flag(id);
        }
      }
      await walk('tell' + n);
      await wait('.words');
      await key('Escape');
      if (n % 6 === 2) await click('vow0');
      await flag('tell' + n);
      if (n % 6 !== 5) await enter('ahead' + n, 'reach' + (n + 1));
    }
  };
  try {
    await page.goto('http://localhost:4173/');
    await click('new');
    await click('skip');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.flags.push(
        'elder',
        'mira',
        'boat',
        'roof',
        'flame',
        'stone',
        'bell',
        'lesson',
        'lunch',
        'riddle',
        'mirror1',
        'mirror2',
        'mirror3',
        'mural',
        'lift',
        'seal',
        'guardian',
        'ending',
      );
      s.visited.push('inn', 'home', 'trail', 'glen', 'arch');
      s.xp = 210;
      s.gold = 195;
      s.inventory = [14];
      s.settings.still = true;
      s.location = { map: 'arch', layer: 0, x: 0, z: -9 };
      s.seconds = 1800;
      s.journey = { trail: 480, arch: 1380, ending: 1800, losses: 0, hints: 0 };
      localStorage.setItem('starlight:v3:1', JSON.stringify(s));
    });
    await page.reload();
    await click('menu:saves');
    await click('load:1');
    await enter('memory', 'quay');
    await visit('hunt');
    await voyage(0);
    await shot('quay');
    await visit('chalk');
    await visit('locket');
    await fight('ferry');
    await enter('underground', 'locks');
    await visit('kennel');
    await walk('sluice');
    await wait('.device');
    await click('board:0');
    await click('close');
    await page.reload();
    await click('menu:saves');
    await click('load:auto');
    check((await saved()).boards.sluice.join() === '3,5,0', 'partial board save');
    await puzzle('sluice', [3, 4, 3, 0, 3, 4]);
    await light('locksLight');
    await fight('warden');
    await visit('roster');
    await enter('toStation', 'station');
    await visit('bardReturn');
    await voyage(1);
    await shot('station');
    await visit('teller');
    await visit('stamp');
    await puzzle('shunt', [0, 2, 1]);
    await enter('toTrain', 'train');
    await fight('porter');
    await visit('post');
    await walk('ticket');
    await wait('.words');
    for (let n = 0; n < 4; n++) await key('e');
    await click('rush');
    await key('Escape');
    await flag('rush');
    await light('coachLight');
    await shot('train');
    await fight('railkeeper');
    await visit('whistle');
    await enter('toRidge', 'ridge');
    await visit('tuner');
    await voyage(2);
    await visit('reed');
    await visit('windNote');
    await enter('toPipes', 'pipes');
    await visit('flute');
    await puzzle('organ', [0, 2, 1, 3, 2]);
    await light('galeLight');
    await fight('gale');
    await visit('reply');
    await enter('toStacks', 'stacks');
    await visit('scholar');
    await voyage(3);
    await visit('recipe');
    await key('c');
    await click('select:ido');
    await click('swap:ido,2');
    await click('select:frey');
    await click('swap:frey,3');
    await shot('formation');
    await key('Escape');
    await page.reload();
    await click('menu:saves');
    await click('load:auto');
    check((await saved()).active.join() === 'lien,loren,ido,frey', 'swap save');
    await visit('borrower');
    await puzzle('catalog', [2, 0, 3, 1]);
    await enter('toVault', 'vault');
    await visit('proof');
    await visit('flour');
    await light('vaultLight');
    await fight('pagekeeper');
    await visit('ledger');
    await enter('toDial', 'dial');
    await visit('oath');
    await voyage(4);
    await fight('remnant');
    await puzzle('orrery', [0, 4, 2]);
    await enter('toSpire', 'spire');
    await visit('lastFire');
    await shot('spire');
    await fight('eclipse');
    await walk('sunrise');
    await wait('.words');
    await key('Escape');
    await wait('.words');
    await key('Escape');
    await wait('.finale');
    await shot('home');
    await click('returnHome');
    await wait('.task');
    const s = await saved();
    check(
      s.location.map === 'square' &&
        s.visited.length === 46 &&
        s.roster.length === 6 &&
        s.active.length === 4 &&
        s.flags.includes('sunrise') &&
        Object.keys(s.splitTimes).length === 30 &&
        s.journey.ending === 1800,
      'ending',
    );
    check(
      [20, 21, 22, 23, 31].every((id) => s.inventory.includes(id)),
      'rewards',
    );
    await visit('elder');
    await visit('mira');
    await visit('plaque');
    await enter('door', 'home');
    await visit('letter');
    await enter('outside', 'square');
    await enter('pub', 'inn');
    await visit('host');
    check((await saved()).flags.filter((f) => f.endsWith('Dawn')).length === 5, 'epilogue');
    check(!errors.length, errors.join());
    return { played, team: s.active, flags: s.flags, errors };
  } catch (e) {
    await shot('error');
    throw Error(
      played.slice(-5).join() +
        ' | ' +
        String(e) +
        ' | ' +
        errors.join() +
        ' | ' +
        (await page.locator('#ui').innerText()).slice(0, 350),
    );
  } finally {
    await ctx.close();
  }
}
