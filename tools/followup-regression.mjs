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
  async F02(page) {
    const sync = p => p.evaluate(() => navigator.locks?.request("echo-vault-save-v1", () => {}));
    await page.locator("#intro").click();
    await page.locator("#board").press("ArrowUp");
    await sync(page);
    const peer = await page.context().newPage();
    await peer.goto(page.url());
    await peer.locator("#resume").click();
    await page.locator("#clear").click();
    await peer.locator("#advanced").click();
    for (let n = 0; n < 5; n++) await peer.locator("#board").press("Space");
    await sync(peer);
    await page.locator("#clear-confirm").click();
    await sync(page);
    await peer.reload();
    assert.ok(await peer.locator("#resume").isVisible(), "preserve newer save after stale confirmation");
    await peer.locator("#resume").click();
    assert.match(await peer.locator("#beat-count").textContent(), /^5 /);
    assert.match(await page.locator("#clear-error").textContent(), /변경|바뀌/);
    await page.locator("#clear-dialog").press("Escape");
    await page.locator("#clear").click();
    await page.locator("#clear-confirm").click();
    await page.locator("#clear-dialog").waitFor({state:"hidden"});
    await peer.reload();
    assert.ok(await peer.locator("#resume").isHidden());
  },
};
