import { chromium } from "playwright-core";
const BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
});

const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log("console.error:", m.text());
});

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
await sleep(7000);

for (const lv of [2, 1, 0]) {
  await page.evaluate((n) => window.__bteh.setSceneLevel?.(n), lv);
  await sleep(3000);
  const u = await page.evaluate(() => ({
    res: window.__bteh.debugUniforms.uResolution?.value,
    steps: window.__bteh.debugScene?.steps,
    level: window.__bteh.debugScene?.level,
  }));
  await page.screenshot({ path: `test/shots/lvl-${lv}.png` });
  console.log(`level ${lv}:`, JSON.stringify(u));
}

await browser.close();
