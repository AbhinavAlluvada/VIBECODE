import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const query = process.argv[2] ?? "?pdb&level=0";
const tag = process.argv[3] ?? "one";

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

await page.goto(BASE + "/" + query, { waitUntil: "networkidle", timeout: 60000 });
await sleep(9000);

const dataUrl = await page.evaluate(() =>
  document.querySelector("canvas").toDataURL("image/png"),
);
const buf = Buffer.from(dataUrl.split(",")[1], "base64");
fs.writeFileSync(`test/shots/one-${tag}.png`, buf);
const info = await page.evaluate(() => ({
  level: window.__bteh?.debugScene?.level,
  steps: window.__bteh?.debugScene?.steps,
  intro: window.__bteh?.debugUniforms?.uIntro?.value,
  res: window.__bteh?.debugUniforms?.uResolution?.value,
}));
console.log(`${tag}: ${buf.length} bytes ${JSON.stringify(info)}`);
await browser.close();
