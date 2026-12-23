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
  if (m.type() === "error") console.log("[error]", m.text());
});

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });

for (let i = 0; i < 15; i++) {
  const s = await page.evaluate(() => {
    const d = window.__bteh;
    const u = d?.debugUniforms ?? {};
    const flat = {};
    for (const k of Object.keys(u)) {
      const v = u[k].value;
      flat[k] =
        v && typeof v === "object"
          ? `${(v.x ?? "").toFixed?.(2) ?? v.x},${(v.y ?? "").toFixed?.(2) ?? v.y}`
          : typeof v === "number"
            ? +v.toFixed(3)
            : v;
    }
    return {
      t: Math.round(performance.now() / 1000),
      level: d?.debugScene?.level,
      view: JSON.stringify(d?.currentView),
      u: flat,
    };
  });
  await page.screenshot({ path: `test/shots/tl-${String(i).padStart(2, "0")}.png` });
  console.log(JSON.stringify(s));
  await sleep(2000);
}

await browser.close();
