async (browserPage) => {
  const context = await browserPage.context().browser().newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  try {
    await page.goto('http://localhost:4173');
    await page.locator('[data-action=new]').click();
    await page.keyboard.press('Escape');
    const rows = [];
    for (const [w, h, low] of [
      [1280, 720, false],
      [1920, 1080, false],
      [1920, 1080, true],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      if (low) {
        await page.keyboard.press('Escape');
        await page.locator('[data-action="setting:low"]').click();
        await page.keyboard.press('Escape');
      }
      await page.waitForTimeout(1200);
      const sample = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const start = performance.now(),
              gaps = [];
            let last = start;
            function frame(n) {
              if (n > last) gaps.push(n - last);
              last = n;
              if (n - start < 5200) requestAnimationFrame(frame);
              else {
                gaps.sort((a, b) => a - b);
                resolve({
                  fps: +((1000 * gaps.length) / (n - start)).toFixed(1),
                  p95: +gaps[Math.floor(gaps.length * 0.95)].toFixed(2),
                });
              }
            }
            requestAnimationFrame(frame);
          }),
      );
      rows.push({ w, h, low, ...sample });
    }
    return { rows, agent: await page.evaluate(() => navigator.userAgent) };
  } finally {
    await context.close();
  }
}
