import { chromium } from "playwright-core";
import fs from "node:fs";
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
  if (m.type() === "error" || m.type() === "warning") console.log(`[${m.type()}]`, m.text());
});

const grab = async (tag) => {
  const dataUrl = await page.evaluate(() =>
    document.querySelector("canvas").toDataURL("image/png"),
  );
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  fs.writeFileSync(`test/shots/rm-${tag}.png`, buf);
  const info = await page.evaluate(() => ({
    level: window.__bteh?.debugScene?.level,
    steps: window.__bteh?.debugScene?.steps,
    intro: window.__bteh?.debugUniforms?.uIntro?.value,
    cam: window.__bteh?.debugUniforms?.uCamPos?.value,
    res: window.__bteh?.debugUniforms?.uResolution?.value,
  }));
  console.log(`${tag}: ${buf.length} bytes ${JSON.stringify(info)}`);
};

await page.goto(`${BASE}/?pdb&level=0`, { waitUntil: "networkidle", timeout: 60000 });
await sleep(6000);
await grab("t06");
await sleep(6000);
await grab("t12");

// force material remount: 0 -> 2 -> 0
await page.evaluate(() => window.__bteh.setSceneLevel(2));
await sleep(4000);
await grab("lv2");
await page.evaluate(() => window.__bteh.setSceneLevel(0));
await sleep(4000);
await grab("back0");

await browser.close();
