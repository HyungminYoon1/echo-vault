// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async M03(page) {
    for (const id of ["help","campaign","clear"]) {
      const trigger = page.locator("#" + id);
      await trigger.waitFor({state:"visible"});
      // WebKit touch activation does not necessarily focus the tapped button.
      await trigger.evaluate(button => { document.activeElement.blur(); button.click(); });
      await page.locator("dialog[open]").waitFor({state:"visible"});
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({state:"detached"});
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
    }
  },
  async J04(page) {
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => { prompts.push(d.message()); return d.dismiss(); });
    await page.click("#intro");
    for (const key of ["ArrowUp","ArrowUp","r","ArrowRight"]) await page.locator("#board").press(key);
    assert.equal(await page.innerText("#echo-count"), "1/3");
    await page.click("#advanced");
    assert.equal(prompts.length, 1);
    assert.equal(await page.innerText("#echo-count"), "1/3");
    await page.reload();
    await page.click("#resume");
    assert.equal(await page.innerText("#echo-count"), "1/3");
    await page.click("#intro");
    assert.equal(prompts.length, 1);
    page.removeAllListeners("dialog");
    page.on("dialog", d => d.accept());
    await page.click("#advanced");
    await page.reload();
    await page.click("#resume");
    assert.equal(await page.innerText("#level-title"), "해제와 재방문");
  },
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
    page.removeAllListeners("dialog");
    page.once("dialog", d => d.accept());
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
