import { chromium } from "playwright-core";
const BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
});

for (const [tag, url] of [
  ["bloom", BASE],
  ["nobloom", BASE + "/?nobloom"],
]) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on("pageerror", (e) => console.log(`${tag} PAGEERROR:`, e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(`${tag} console.error:`, m.text());
  });
  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(7000);
  await page.screenshot({ path: `test/shots/ab-${tag}.png` });
  const u = await page.evaluate(() => window.__bteh?.debugUniforms);
  console.log(tag, "res:", JSON.stringify(u?.uResolution), "intro:", u?.uIntro?.value);
  await page.close();
}

await browser.close();
