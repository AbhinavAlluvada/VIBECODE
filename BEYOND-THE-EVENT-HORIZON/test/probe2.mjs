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

// B: hide all DOM content — is the canvas itself black?
await page.evaluate(() => {
  document.querySelector("main").style.display = "none";
  document.querySelectorAll("header, nav").forEach((e) => (e.style.display = "none"));
});
await sleep(1200);
await page.screenshot({ path: "test/shots/dbg-B-canvas-only.png" });

// C: force genesis-like camera params at scroll 0
await page.evaluate(() => {
  const d = window.__bteh;
  Object.assign(d.viewOverrides, {
    distance: 27,
    elevation: 21,
    offsetX: 0.52,
    offsetY: 0.05,
    fov: 38,
  });
});
await sleep(2500);
await page.screenshot({ path: "test/shots/dbg-C-genesis-params.png" });
const u1 = await page.evaluate(() => window.__bteh.debugUniforms);
console.log("C uniforms:", JSON.stringify(u1));

// D: restore, but force exposure way up (is col nonzero?)
await page.evaluate(() => {
  const d = window.__bteh;
  for (const k of Object.keys(d.viewOverrides)) delete d.viewOverrides[k];
  Object.assign(d.viewOverrides, { exposure: 12, stars: 4 });
});
await sleep(2500);
await page.screenshot({ path: "test/shots/dbg-D-exposure12.png" });

// E: restore everything, check canvas resolution / size
await page.evaluate(() => {
  const d = window.__bteh;
  for (const k of Object.keys(d.viewOverrides)) delete d.viewOverrides[k];
  document.querySelector("main").style.display = "";
  document.querySelectorAll("header, nav").forEach((e) => (e.style.display = ""));
});
await sleep(1500);
const info = await page.evaluate(() => {
  const c = document.querySelector("canvas");
  const r = c.getBoundingClientRect();
  return {
    bufW: c.width,
    bufH: c.height,
    cssW: r.width,
    cssH: r.height,
    top: r.top,
    z: getComputedStyle(c.parentElement).zIndex,
    pos: getComputedStyle(c.parentElement).position,
  };
});
console.log("canvas:", JSON.stringify(info));
await browser.close();
