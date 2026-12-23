// Browser verification pass: console audit + screenshots + interaction tests.
// Run: node test/visual-test.mjs
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:4173";
const OUT = "test/shots";
mkdirSync(OUT, { recursive: true });

const SECTIONS = [
  "void",
  "genesis",
  "anatomy",
  "physics",
  "monsters",
  "descent",
  "simulator",
  "mysteries",
  "finale",
];

const issues = [];
const logs = [];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function shoot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`  shot: ${name}`);
}

async function run() {
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--use-angle=d3d11",
      "--ignore-gpu-blocklist",
    ],
  });

  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1,
  });

  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    logs.push(`[${type}] ${text}`);
    if (type === "error" || type === "warning") {
      // three.js performance advisories are noise for this test
      if (text.includes("THREE.WebGLRenderer") && type === "warning") return;
      issues.push(`console.${type}: ${text}`);
    }
  });
  page.on("pageerror", (err) => issues.push(`pageerror: ${err.message}`));
  page.on("requestfailed", (req) =>
    issues.push(`requestfailed: ${req.url()} — ${req.failure()?.errorText}`),
  );

  console.log("→ loading", BASE);
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(6500); // intro sequence

  const webgl = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    if (!c) return { canvas: false };
    const gl = c.getContext("webgl2");
    return {
      canvas: true,
      webgl2: !!gl,
      size: [c.width, c.height],
      fallback: !!document.querySelector('[aria-hidden="true"].fixed > div'),
    };
  });
  console.log("webgl:", JSON.stringify(webgl));
  if (!webgl.webgl2) issues.push("WebGL2 context not available on canvas");

  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const t0 = performance.now();
        function tick() {
          frames++;
          const dt = performance.now() - t0;
          if (dt >= 1500) resolve(Math.round((frames / dt) * 1000));
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }),
  );
  console.log("fps (headless, indicative):", fps);

  await shoot(page, "01-hero");

  // ---------- walk the sections via the nav rail ----------
  for (let i = 0; i < SECTIONS.length; i++) {
    const id = SECTIONS[i];
    await page.evaluate((sid) => {
      const btns = Array.from(
        document.querySelectorAll('[aria-label^="Go to"]'),
      );
      const idx = [
        "void",
        "genesis",
        "anatomy",
        "physics",
        "monsters",
        "descent",
        "simulator",
        "mysteries",
        "finale",
      ].indexOf(sid);
      const btn = btns[idx];
      if (btn) btn.click();
    }, id);
    await sleep(3200);
    await shoot(page, `${String(i + 1).padStart(2, "0")}-${id}`);
  }

  // ---------- interactions ----------
  console.log("→ interactions");

  // Genesis: formation tabs + mass slider
  await page.evaluate(() => {
    document.getElementById("genesis")?.scrollIntoView();
  });
  await sleep(1500);
  const tabs = page.locator('#genesis [role="tab"]');
  if ((await tabs.count()) >= 5) {
    await tabs.nth(4).click();
    await sleep(400);
    const text = await page.locator("#genesis h3").last().innerText();
    if (!text.toLowerCase().includes("black hole"))
      issues.push(`genesis tab did not switch (got: ${text})`);
  } else issues.push("genesis: formation tabs not found");

  const massSlider = page.locator('#genesis input[type="range"]');
  await massSlider.fill("0.85");
  await sleep(300);
  await shoot(page, "int-genesis");

  // Anatomy: select a chip, verify panel + jets toggle
  await page.evaluate(() => document.getElementById("anatomy")?.scrollIntoView());
  await sleep(2000);
  const chips = page.locator('#anatomy [role="group"] button');
  const chipCount = await chips.count();
  if (chipCount !== 6) issues.push(`anatomy: expected 6 chips, got ${chipCount}`);
  await chips.nth(0).click(); // relativistic jets
  await sleep(2500);
  await shoot(page, "int-anatomy-jets");
  await chips.nth(3).click();
  await sleep(600);

  // Physics: slider
  await page.evaluate(() => document.getElementById("physics")?.scrollIntoView());
  await sleep(1800);
  const pSlider = page.locator('#physics input[type="range"]');
  await pSlider.fill("0.05");
  await sleep(400);
  const rate = await page.locator("#physics dd").first().innerText();
  if (!(parseFloat(rate) > 0 && parseFloat(rate) <= 1))
    issues.push(`physics: time-rate out of range: ${rate}`);
  await shoot(page, "int-physics");

  // Monsters: accordion
  await page.evaluate(() => document.getElementById("monsters")?.scrollIntoView());
  await sleep(1500);
  const rows = page.locator('#monsters button[aria-expanded]');
  await rows.nth(0).click();
  await sleep(700);
  const expanded = await rows.nth(0).getAttribute("aria-expanded");
  if (expanded !== "true") issues.push("monsters: accordion did not expand");
  await shoot(page, "int-monsters");

  // Descent: mid-plunge capture
  await page.evaluate(() => {
    const el = document.getElementById("descent");
    if (el) window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.46);
  });
  await sleep(3500);
  const hud = await page.locator("#descent span").nth(1).innerText();
  console.log("descent HUD:", hud);
  await shoot(page, "int-descent-mid");

  // Simulator: move every control, confirm readouts change
  await page.evaluate(() => document.getElementById("simulator")?.scrollIntoView());
  await sleep(3500);
  const before = await page.locator("#simulator dd").first().innerText();
  const sliders = page.locator('#simulator input[type="range"]');
  const sCount = await sliders.count();
  if (sCount !== 4) issues.push(`simulator: expected 4 sliders, got ${sCount}`);
  await sliders.nth(0).fill("0.15");
  await sliders.nth(1).fill("30");
  await sliders.nth(2).fill("1.6");
  await sliders.nth(3).fill("0.95");
  await sleep(3500);
  const after = await page.locator("#simulator dd").first().innerText();
  if (before === after) issues.push("simulator: readouts did not change");
  console.log("simulator r_s:", before, "→", after);
  await shoot(page, "int-simulator");

  // nav rail keyboard focus
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  // ---------- finale ----------
  await page.evaluate(() => document.getElementById("finale")?.scrollIntoView());
  await sleep(3000);
  await shoot(page, "int-finale");

  // ---------- mobile viewport ----------
  console.log("→ mobile 390×844");
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  mobile.on("pageerror", (err) => issues.push(`mobile pageerror: ${err.message}`));
  mobile.on("console", (m) => {
    if (m.type() === "error")
      issues.push(`mobile console.error: ${m.text()}`);
  });
  await mobile.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(5500);
  await mobile.screenshot({ path: `${OUT}/mobile-hero.png` });
  await mobile.evaluate(() => document.getElementById("simulator")?.scrollIntoView());
  await sleep(2500);
  await mobile.screenshot({ path: `${OUT}/mobile-simulator.png` });
  const hOverflow = await mobile.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (hOverflow > 2) issues.push(`mobile: horizontal overflow of ${hOverflow}px`);

  // ---------- reduced motion ----------
  console.log("→ reduced motion");
  const rm = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  rm.on("pageerror", (err) => issues.push(`reduced pageerror: ${err.message}`));
  await rm.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await sleep(3500);
  await rm.screenshot({ path: `${OUT}/reduced-hero.png` });
  const heroVisible = await rm.evaluate(() => {
    const el = document.querySelector(".hero-line");
    if (!el) return false;
    return parseFloat(getComputedStyle(el).opacity) > 0.9;
  });
  if (!heroVisible)
    issues.push("reduced-motion: hero title not visible after intro");

  await browser.close();

  console.log("\n================ RESULT ================");
  if (issues.length === 0) console.log("✅ no issues found");
  else {
    console.log(`⚠ ${issues.length} issue(s):`);
    issues.forEach((i) => console.log("  -", i));
  }
  console.log("\n--- console log tail ---");
  console.log(logs.slice(-25).join("\n"));
}

run().catch((e) => {
  console.error("TEST CRASHED:", e);
  process.exit(1);
});
