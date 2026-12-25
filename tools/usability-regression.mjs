// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H01(page) {
    const read = () => page.locator("#echo-count,#beat-count,#player-location").allTextContents();
    await page.click("#advanced");
    await page.focus("#board");
    for (const key of ["Space", "Space", "r", "ArrowRight", "Space", "Space"]) await page.keyboard.press(key);
    const expected = await read();
    assert.equal(await page.textContent("#echo-count").then(x => parseInt(x)), 1);
    await page.reload();
    await page.click("#resume");
    assert.deepEqual(await read(), expected);
    await page.click("#campaign");
    await page.click('[data-level="13"]');
    assert.deepEqual(await read(), expected);
    await page.reload();
    await page.click("#resume");
    assert.deepEqual(await read(), expected);
    await page.click("#campaign");
    await page.click('[data-level="14"]');
    assert.equal(await page.textContent("#sector"), "14");
  },

  async H09(page) {
    await page.setViewportSize({width:667,height:375});
    await page.focus("#board");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    const beats = await page.textContent("#beat-count");
    await page.evaluate(() => scrollTo({top:0,behavior:"instant"}));
    for (const id of ["fullscreen", "zoom"]) {
      await page.keyboard.press("Shift+Tab");
      await page.waitForTimeout(360);
      const target = await page.evaluate(() => {
        const r = document.activeElement.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button")?.id;
      });
      assert.equal(target, id);
    }
    await page.keyboard.press("Enter");
    assert.equal(await page.getAttribute("#zoom","aria-pressed"), "true");
    assert.equal(await page.textContent("#beat-count"), beats);
  },
};
