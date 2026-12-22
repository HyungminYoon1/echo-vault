// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R07(page) {
    await page.locator("#intro").click();
    await page.locator('#board').first().focus();
    await page.evaluate(() => {
      window.consumed = [];
      window.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.code === "KeyR") window.consumed.push(event.defaultPrevented);
      });
    });
    await page.keyboard.press("Alt+ArrowLeft");
    await page.keyboard.press("Control+ArrowLeft");
    await page.keyboard.press("Meta+ArrowLeft");
    await page.keyboard.press("Control+r");
    await page.keyboard.press("ArrowLeft");
    assert.deepEqual(await page.evaluate(() => window.consumed), [false, false, false, false, true]);
  },
};
