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

await page.goto(BASE + "/?pdb&level=0", { waitUntil: "networkidle", timeout: 60000 });
await sleep(9000);

const report = await page.evaluate(() => {
  const d = window.__bteh;
  const ds = d.debugScene;
  const gl = ds.gl;
  const renderer = ds.renderer;
  const mat = ds.quad;
  const out = { hasGL: !!gl, hasMat: !!mat };
  if (!gl || !mat || !renderer) return out;
  out.contextLost = gl.isContextLost();
  out.glError = gl.getError();
  out.programsInCache = renderer.info.programs?.length ?? -1;
  out.renderCalls = renderer.info.render.calls;
  out.renderTris = renderer.info.render.triangles;

  const props = renderer.properties.get(mat);
  const prog = props.currentProgram;
  out.hasProgram = !!prog;
  if (prog) {
    const p = prog.program;
    out.linkStatus = !!gl.getProgramParameter(p, gl.LINK_STATUS);
    const shaders = gl.getAttachedShaders(p) || [];
    out.shaders = shaders.map((s) => ({
      type: gl.getShaderParameter(s, gl.COMPILE_STATUS),
      len: (gl.getShaderSource(s) || "").length,
    }));
    out.programLog = gl.getProgramInfoLog(p) || "";
    out.shaderLogs = shaders.map((s) => gl.getShaderInfoLog(s) || "");
    // validate draw state
    out.boundToProgram = gl.getParameter(gl.CURRENT_PROGRAM) === p;
    out.viewport = gl.getParameter(gl.VIEWPORT);
    out.drawingBufferSize = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    out.uRes = JSON.stringify(d.debugUniforms.uResolution.value);
    out.sameObject = mat.uniforms === ds.ourUniforms;
    out.matUTime = mat.uniforms?.uTime?.value;
    out.matUIntro = mat.uniforms?.uIntro?.value;
    out.ourUTime = ds.ourUniforms?.uTime?.value;
    out.ourUIntro = ds.ourUniforms?.uIntro?.value;
    out.uniformKeys = Object.keys(mat.uniforms || {}).length;
    out.matUniformsIsOurEntry = mat.uniforms?.uTime === ds.ourUniforms?.uTime;
  }
  return out;
});
console.log(JSON.stringify(report, null, 2));

await browser.close();
