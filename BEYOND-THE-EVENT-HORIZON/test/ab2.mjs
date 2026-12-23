import { chromium } from "playwright-core";
const BASE = "http://localhost:4173";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--use-angle=d3d11", "--ignore-gpu-blocklist"],
});

for (const [steps, dpr] of [[130, 0.65], [260, 0.65], [130, 1], [260, 1]]) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const logs = [];
  page.on("pageerror", (e) => logs.push("PAGEERROR: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") logs.push(`[${m.type()}] ${m.text()}`);
  });

  await page.goto(`${BASE}/?steps=${steps}&dpr=${dpr}`, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(6000);

  const fps = await page.evaluate(() => new Promise((res) => {
    let n = 0;
    const t0 = performance.now();
    const tick = () => {
      n++;
      if (performance.now() - t0 < 2000) requestAnimationFrame(tick);
      else res(Math.round(n / ((performance.now() - t0) / 1000)));
    };
    requestAnimationFrame(tick);
  }));

  const info = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const gl = c.getContext("webgl2");
    const u = window.__bteh?.debugUniforms;
    return {
      buf: `${c.width}x${c.height}`,
      lost: gl ? gl.isContextLost() : "nogl",
      steps: window.__bteh?.debugScene?.steps,
      res: u?.uResolution?.value,
    };
  });

  await page.screenshot({ path: `test/shots/ab2-${steps}-${String(dpr).replace(".", "_")}.png` });
  console.log(`steps=${steps} dpr=${dpr} fps=${fps} info=${JSON.stringify(info)} logs=${JSON.stringify(logs.slice(0, 4))}`);
  await page.close();
}

await browser.close();
