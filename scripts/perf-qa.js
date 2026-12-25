async page => {
  // Samples script time per frame and draw work in every zone. Compare runs before and after a rendering change.
  const base = 'http://localhost:5173/?legacy';
  const errors = [], rows = [];
  page.on('pageerror', error => errors.push(error.message));
  const cdp = await page.context().newCDPSession(page);
  const screen = async ratio => {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: ratio, mobile: false });
    await page.waitForTimeout(400); // The drawing buffer resizes 150 ms after the size settles.
  };
  const enter = async (zone, quality) => {
    await page.evaluate(zone => window.__starlight.fixture(zone, { ready: true, strong: true }), zone);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: quality === 'low' ? '輕盈' : '細緻', exact: true }).click();
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__starlight.getMode() === 'explore');
  };
  const sample = async (label, during = () => page.waitForTimeout(3000)) => {
    await page.waitForTimeout(600);
    await page.evaluate(() => window.__starlight.perf(true));
    await during();
    const result = await page.evaluate(() => window.__starlight.perf());
    rows.push({ label, scriptMean: result.script.mean, scriptP95: result.script.p95, gapMean: result.gap.mean, gapP95: result.gap.p95, calls: result.calls, triangles: result.triangles, geometries: result.geometries, textures: result.textures });
  };
  const walk = async () => {
    for (const key of ['d', 'a', 'd', 'a']) { await page.keyboard.down(key); await page.waitForTimeout(750); await page.keyboard.up(key); }
  };

  await screen(1);
  await page.goto(base);
  await page.getByRole('button', { name: '啟程 BEGIN YOUR JOURNEY' }).click();
  await page.getByRole('button', { name: '略過對話' }).click();
  const zones = ['village', 'forest', 'waterway', 'station', 'highland', 'archive', 'corridor', 'tower'];
  for (const quality of ['high', 'low']) for (const zone of zones) {
    await enter(zone, quality);
    await sample(`${zone} ${quality} 1x`);
  }
  await enter('village', 'high');
  await sample('village high 1x walking', walk);
  await page.evaluate(() => { window.__starlight.fixture('forest', { ready: true, strong: true }); window.__starlight.encounter('f2'); });
  await sample('forest battle high 1x');
  for (const [ratio, quality] of [[2, 'high'], [3, 'high'], [3, 'low']]) {
    await screen(ratio);
    await enter('village', quality);
    await sample(`village ${quality} ${ratio}x`);
    rows.at(-1).buffer = await page.evaluate(() => { const canvas = document.querySelector('#world'); return canvas.width + '×' + canvas.height; });
  }
  await screen(1);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await enter('village', 'high');
  await sample('village high 1x, CPU 4x slower');
  await sample('village high 1x walking, CPU 4x slower', walk);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await cdp.detach();
  await page.evaluate(() => localStorage.clear());
  if (errors.length) throw new Error(errors.join('; '));
  return rows;
}
