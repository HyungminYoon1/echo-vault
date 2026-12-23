// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N02(page) {
    const key = async (p, command) => {
      await p.locator("#board").press(command);
      await p.evaluate(() => navigator.locks.request("echo-vault-save-v1", () => {}));
    };
    await page.locator("#intro").click();
    for (const command of ["ArrowUp", "ArrowUp", "r"]) await key(page, command);
    const peer = await page.context().newPage();
    await peer.goto(page.url());
    await peer.locator("#resume").click();
    await peer.locator("#advanced").click();
    for (let i = 0; i < 4; i++) await key(peer, "Space");
    await key(page, "ArrowRight");
    await peer.reload();
    await peer.locator("#resume").click();
    assert.match(await peer.locator("#chapter-label").textContent(), /시간 회로/);
    assert.match(await peer.locator("#beat-count").textContent(), /^4 /);
    await page.reload();
    await page.locator("#resume").click();
    await peer.locator("#clear").click();
    await peer.locator("#clear-confirm").click();
    await peer.locator("#clear-dialog").waitFor({state:"hidden"});
    await key(page, "ArrowUp");
    await peer.reload();
    assert.ok(await peer.locator("#resume").isHidden());
    await page.locator("#save-current").click();
    await peer.reload();
    assert.ok(await peer.locator("#resume").isVisible());
  },
};
