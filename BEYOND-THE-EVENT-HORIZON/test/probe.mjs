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
await sleep(8000);

const state = await page.evaluate(() => {
  const d = window.__bteh;
  if (!d) return { hook: false };
  return {
    hook: true,
    scrollY: d.scrollY,
    currentView: { ...d.currentView },
    uniforms: d.debugUniforms,
    sections: d.sections.map((s) => ({ id: s.id, top: s.top, height: s.height })),
  };
});
console.log(JSON.stringify(state, null, 2));

// sample canvas brightness in a grid
const samples = await page.evaluate(() => {
  const c = document.querySelector("canvas");
  if (!c) return null;
  const off = document.createElement("canvas");
  off.width = 8;
  off.height = 8;
  const ctx = off.getContext("2d");
  ctx.drawImage(c, 0, 0, 8, 8);
  const d = ctx.getImageData(0, 0, 8, 8).data;
  const out = [];
  for (let i = 0; i < 64; i++) {
    out.push(`${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]}`);
  }
  return out;
});
console.log("canvas 8x8 samples:", samples);

// what is actually painted: check the WebGL canvas via toDataURL length
const shot = await page.screenshot({ path: "test/shots/probe-hero.png" });
console.log("probe shot bytes:", shot.length);

// scroll to anatomy and dump
await page.evaluate(() => document.getElementById("anatomy")?.scrollIntoView());
await sleep(3000);
const s2 = await page.evaluate(() => {
  const d = window.__bteh;
  return { scrollY: d.scrollY, view: { ...d.currentView }, uniforms: d.debugUniforms };
});
console.log("at anatomy:", JSON.stringify(s2, null, 2));

await browser.close();
