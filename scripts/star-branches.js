// Exercise the other ticket, chapter handoff, and four-member combat with normal animation.
async (browserPage) => {
  const c = await browserPage
    .context()
    .browser()
    .newContext({ viewport: { width: 1280, height: 720 } });
  const page = await c.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const click = (k) =>
    page
      .locator('[data-action="' + k + '"]:visible')
      .last()
      .click({ timeout: 8000 });
  const key = (k) => page.keyboard.press(k);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('starlight:v3:auto')));
  const check = (v, k) => {
    if (!v) throw Error(k);
  };
  try {
    await page.goto('http://localhost:4173/');
    await click('new');
    await click('skip');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('starlight:v3:auto'));
      s.flags.push('elder', 'tap', 'mira', 'lesson', 'bell', 'seal', 'guardian', 'lunch');
      s.visited.push('arch');
      s.location = { map: 'arch', layer: 0, x: 0, z: -9 };
      delete s.journey;
      localStorage.setItem('starlight:v3:1', JSON.stringify(s));
      s.flags.push(
        'ending',
        'hunt',
        'chalk',
        'ferry',
        'sluice',
        'warden',
        'roster',
        'bardReturn',
        'teller',
        'shunt',
        'porter',
      );
      s.visited.push('quay', 'locks', 'station', 'train');
      s.location = { map: 'train', layer: 0, x: -2, z: 0 };
      s.xp = 510;
      for (const id of ['sefi', 'keel'])
        s.roster.push({ id, hp: 100, mp: 20, equipment: [-1, -1, -1, -1, -1], learned: [0, 1] });
      s.active.push('sefi', 'keel');
      localStorage.setItem('starlight:v3:2', JSON.stringify(s));
    });
    await page.reload();
    await click('menu:saves');
    await click('load:1');
    await click('interact');
    await click('skip');
    await click('descend');
    check((await saved()).location.map === 'quay', 'chapter handoff');
    await key('m');
    await click('walk:underground');
    await page.locator('#toast').filter({ hasText: '尚未開通' }).waitFor({ timeout: 10000 });
    check((await saved()).location.map === 'quay', 'gate bypass');
    await key('Escape');
    await click('menu:saves');
    await click('load:2');
    await click('interact');
    await key('Escape');
    const route = await saved();
    check(route.flags.includes('stay') && !route.flags.includes('rush'), 'ticket');
    for (const id of ['loren', 'sefi', 'keel', 'lien']) {
      await key('Tab');
      check((await saved()).active[0] === id, 'leader ' + id);
    }
    await key('m');
    await click('walk:railkeeper');
    await click('skip');
    await click('actions:echo');
    await click('echo:1');
    for (let i = 0; i < 5; i++) {
      await click('act:attack');
      await click('aim:e0');
    }
    await click('act:duo');
    const targets = page.locator('[data-action^="aim:"]:enabled');
    check((await targets.count()) === 3, 'missing partners');
    await targets.first().click();
    await page.locator('.comet').first().waitFor({ timeout: 2000 });
    await page.locator('.boost').waitFor();
    check((await page.locator('.ultimate').innerText()).includes('0 / 100'), 'meter');
    check(!errors.length, errors.join());
    return { chapter: 'quay', ticket: 'stay', leaders: 4, partners: 3, errors };
  } finally {
    await c.close();
  }
}
