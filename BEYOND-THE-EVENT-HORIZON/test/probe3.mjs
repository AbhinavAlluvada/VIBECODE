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
  if (m.type() === "error" || m.type() === "warning") console.log(`[${m.type()}]`, m.text());
});

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
await sleep(7000);

// A: baseline hero
await page.screenshot({ path: "test/shots/dbg-A-baseline.png" });

// B: force exposure x10 — is col nonzero at all?
await page.evaluate(() => Object.assign(window.__bteh.viewOverrides, { exposure: 10 }));
await sleep(2500);
await page.screenshot({ path: "test/shots/dbg-D-exposure10.png" });
console.log("B uniforms:", JSON.stringify(await page.evaluate(() => window.__bteh.debugUniforms)));

// C: force genesis-like params at scroll 0
await page.evaluate(() => {
  const d = window.__bteh;
  for (const k of Object.keys(d.viewOverrides)) delete d.viewOverrides[k];
  Object.assign(d.viewOverrides, {
    distance: 27, elevation: 21, offsetX: 0.52, offsetY: 0.05, fov: 38,
  });
});
await sleep(3000);
await page.screenshot({ path: "test/shots/dbg-C-genesis-params.png" });
console.log("C uniforms:", JSON.stringify(await page.evaluate(() => window.__bteh.debugUniforms)));

// D: hide DOM hard (with !important) — isolate canvas
await page.evaluate(() => {
  const s = document.createElement("style");
  s.textContent = "main,header,nav{display:none !important}";
  document.head.appendChild(s);
});
await sleep(1200);
await page.screenshot({ path: "test/shots/dbg-B-canvas-only.png" });
const hidden = await page.evaluate(() => {
  const m = document.querySelector("main");
  return { exists: !!m, display: m ? getComputedStyle(m).display : null };
});
console.log("hidden check:", JSON.stringify(hidden));

await browser.close();
