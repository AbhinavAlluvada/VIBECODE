import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
});

const cases = [
  ["L2-bloom", "?pdb&level=2"],
  ["L2-nobloom", "?pdb&level=2&nobloom"],
  ["L0", "?pdb&level=0"],
  ["L2-lo", "?pdb&level=2&steps=130&dpr=0.65"],
];

for (const [tag, query] of cases) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on("pageerror", (e) => console.log(`${tag} PAGEERROR:`, e.message));
  await page.goto(BASE + "/" + query, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(10000);
  const dataUrl = await page.evaluate(() =>
    document.querySelector("canvas").toDataURL("image/png"),
  );
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  fs.writeFileSync(`test/shots/cap-${tag}.png`, buf);
  const info = await page.evaluate(() => ({
    level: window.__bteh?.debugScene?.level,
    steps: window.__bteh?.debugScene?.steps,
    res: window.__bteh?.debugUniforms?.uResolution?.value,
  }));
  console.log(`${tag}: ${buf.length} bytes ${JSON.stringify(info)}`);
  await page.close();
}

await browser.close();
