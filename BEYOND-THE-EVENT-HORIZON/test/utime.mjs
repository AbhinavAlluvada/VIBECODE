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

await page.goto(BASE + "/?pdb&level=0", { waitUntil: "networkidle", timeout: 60000 });

const grab = async (tag) => {
  const dataUrl = await page.evaluate(() =>
    document.querySelector("canvas").toDataURL("image/png"),
  );
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  fs.writeFileSync(`test/shots/ut-${tag}.png`, buf);
  const u = await page.evaluate(() => window.__bteh.debugUniforms);
  // sample top-left pixel of the canvas buffer (only quad covers it)
  const px = await page.evaluate(async () => {
    const c = document.querySelector("canvas");
    const img = new Image();
    img.src = c.toDataURL("image/png");
    await img.decode();
    const off = document.createElement("canvas");
    off.width = 4;
    off.height = 4;
    const ctx = off.getContext("2d");
    ctx.drawImage(img, 0, 0, 4, 4);
    return Array.from(ctx.getImageData(1, 1, 1, 1).data);
  });
  console.log(`${tag}: bytes=${buf.length} uTime=${u.uTime.value?.toFixed?.(2)} uIntro=${u.uIntro.value} px=${px}`);
};

await sleep(6000);
await grab("a");
await sleep(6000);
await grab("b");
await sleep(6000);
await grab("c");

await browser.close();
