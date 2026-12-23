# BEYOND THE EVENT HORIZON — Project Progress

**Status:** ✅ Complete and verified. All 9 sections rendered, interactive, and visually verified. Documentation written and shipped; footer links resolve. Final TypeScript check and production build both pass. Visual-test suite passes with only the known `THREE.Clock` deprecation warning.

**Last verified:** 2026-12-23 (final finishing pass — see §"Final verification" below).

## Sections (01–09)

| # | Section | Status |
|---|---------|--------|
| 01 | Hero (void) | ✅ Live — crisp black hole, defined lensed disk, inky shadow, starfield |
| 02 | What is a black hole? | ✅ Formation stepper + mass→radius slider |
| 03 | Anatomy (interactive, selectable parts) | ✅ Chips drive the live scene (incl. jets) |
| 04 | Physics (equations + interactive demos) | ✅ |
| 05 | Real Monsters (real objects vs estimates) | ✅ Measured/estimated badges |
| 06 | Falling In (cinematic scroll sequence) | ✅ 520vh, live radial HUD |
| 07 | Functional Simulator (mass/inclination/disk/particle controls) | ✅ 4 sliders + exact derived readouts |
| 08 | Unsolved Mysteries | ✅ |
| 09 | Final Transmission | ✅ Footer with References/About links |

## Key bugs fixed (earlier sessions)

1. **Hero black-screen root cause** — R3F `applyProps` merges JSX `uniforms` prop into `material.uniforms` as **cloned wrappers**, so per-frame writes to a separate memo object never reach the GPU. Fix: write into `matRef.current.uniforms` in BlackHoleQuad/DiskParticles/Jets.
2. **`uIntro` frozen at 0 → starRamp/diskRamp = 0 → black hole** — same uniform-clone bug; fixed by live uniform writes.
3. **Jets frozen at `uOpacity: 0`** — same class of bug; fixed.
4. **`computeTarget` early-return override bug** — `applyOverrides(out)` missing on one path; fixed.
5. **`bloom is not defined`** — prop not passed into `Scene`; fixed.
6. **Photon-sphere glow overflow** — glow now emitted only for rays that escape to the observer; the shadow stays inky.
7. **Scroll-cue overlap** — re-anchored `.hero-cue` to the section.
8. **Hero exit opacity overflow** — `Math.max(0, 1 - p * 1.15)` + hidden state past the hero.
9. **Drag-to-orbit + opening dolly** — `viewState.ts` + `App.tsx`; orbit clamped ±42° elevation.
10. **Simulator nav-rail collision** — container `lg:pr-32`.
11. **Favicon 404** — inline data-URI SVG in `index.html`.
12. **Accretion flare** — GLSL `sampleDisk` hotspot ~every 20 s.

## Final verification (this pass)

| Check | Command | Result |
|---|---|---|
| TypeScript | `tsc -b` (via `npm run build`) | ✅ exit 0, no errors |
| Production build | `vite build` (via `npm run build`) | ✅ exit 0 — `dist/index.html`, CSS 46.37 kB, JS 1,429.99 kB (gzip 409 kB). One advisory: JS chunk > 1400 kB (informational; single-page app, no code-splitting) |
| Visual test | `node test/visual-test.mjs` (against `npm run preview` on :4173) | ✅ 20/20 shots (10 section + 7 interaction + 2 mobile + 1 reduced-motion); **1 issue: the known `THREE.Clock` deprecation warning** from `@react-three/fiber` internals. Headless FPS 144. No pageerrors, no failed requests. |
| Screenshot review | hero / descent / finale / mobile / reduced-motion | ✅ No regressions — hero retains deep black shadow, brilliant defined lensed disk, visible starfield |
| Footer links | `GET /README.md`, `GET /REFERENCES.md` on :4173 | ✅ HTTP 200, correct byte counts (8425 / 8522) |

Notes on two false alarms during testing:
- `mobile console.error: ERR_NETWORK_CHANGED` appeared once — a transient network blip fetching Google Fonts (`index.html` stylesheet); absent on the re-run. Not a code defect.
- The harness logs an empty "descent HUD" string because it reads `#descent span:nth(1)`, which is a hidden stage-caption tag at that scroll position; the actual HUD (`r = 0.42 r_s · INSIDE THE EVENT HORIZON`) is visible in `int-descent-mid.png` and working.

## Documentation (completed)

- **`README.md`** — overview, section table, tech stack, install/dev/build/test commands, interaction controls (drag-orbit, `R` reset, all simulator controls), key rendering/design decisions (raymarcher, live-uniform rule, adaptive quality, bloom fallback, reduced motion, WebGL2 fallback), project structure, scientific-honesty note.
- **`REFERENCES.md`** — 18 citations, each verified against the publisher/arXiv record before inclusion (no fabricated entries): EHT 2019/2022, GRAVITY 2020/2022, LIGO GW150914 & GW190521, Miller-Jones 2021 (Cygnus X-1), Hawking 1974/1975, Bekenstein 1973, AMPS 2012/2013, Penington 2020, Almheiri et al. 2020 (replica wormholes), Almheiri–Mahajan–Maldacena–Zhao 2020, Page 1993, Schwarzschild 1916, Penrose 1965, Chandrasekhar 1931 — plus a note on which numbers are exact vs illustrative.
- Both copied to **`public/`** so `vite build` ships them to `dist/` and the footer links (`./REFERENCES.md`, `./README.md`) resolve. Verified over HTTP.

## Debug-hook audit

Grep of `src/` found **no** `console.log/warn/error`, `debugger`, `TODO`, or `FIXME` statements. The only debug surface is the intentional, documented test harness below — all **retained** (removing them would break `test/*.mjs` and they are inert in production):

| Hook | Location | Purpose | Decision |
|---|---|---|---|
| `window.__bteh` (sections, currentView, viewOverrides, debugUniforms, debugScene, setSceneLevel, scrollY) | `src/App.tsx` (~line 199) | Read by 11 diagnostic scripts (`probe*.mjs`, `lvl.mjs`, `one.mjs`, `ab*.mjs`, `pdb.mjs`, `glcheck.mjs`, `remount.mjs`, `timeline.mjs`, `utime.mjs`); removed again on effect cleanup | **Retained** — harmless in production, explicitly commented, needed by test tooling |
| `debugUniforms` / `debugScene` exports | `src/three/BlackHoleScene.tsx` | Live uniform/quality introspection for the same scripts | **Retained** |
| URL overrides `?steps=`, `?dpr=`, `?level=`, `?nobloom`, `?pdb` | `src/three/BlackHoleScene.tsx` | Pin shader quality / disable bloom / preserve drawing buffer for A/B shots; `?nobloom` doubles as the capability escape hatch | **Retained** — opt-in only, defaults unchanged |
| `test/*.mjs` one-off probe scripts (12 files) and historical PNGs in `test/shots/` | `test/` | Not part of the shipped bundle; provenance of earlier debugging | **Retained** — diagnostics, per handoff rule "do not remove useful diagnostics" |

No temporary debug code needed removal from the shipped bundle.

## Performance target

AMD Ryzen 7 7435HS / RTX 2050 4GB / 16GB / Win11 — headless FPS 144 (final run; earlier runs ~86). Adaptive quality: steps 130/190/260, particles 4k/8k/14k, DPR ×0.65/0.85/1 by level. Real-browser confirmed smooth.

## Known issues / cautions

1. **`THREE.Clock` deprecation warning** originates inside `@react-three/fiber` — informational; do not patch dependency internals.
2. **Windows shell** — use PowerShell/CMD natively; no Unix `tail`.
3. **Uniforms** — per-frame writes must target `matRef.current.uniforms`, never a separate memo object.
4. **Hero visual tuning** — the current crisp, magnificent reference is locked; do not raise bloom (0.55/0.93/0.1/0.25) or change photon-sphere gating without screenshot comparison.
5. **Google Fonts** — `index.html` loads Cormorant Garamond/Inter/JetBrains Mono from `fonts.googleapis.com`; an offline/flaky network produces a transient `ERR_NETWORK_CHANGED` console error and falls back to system fonts.
6. **JS bundle >1400 kB advisory** — informational from Vite; consider route-level code-splitting only if load time becomes a concern.

## Definition of done

- [x] 9 sections rendered with interactions wired
- [x] Hero black hole: crisp, magnificent, defined lensed disk, inky shadow
- [x] Bloom tuned / no-bloom alternative verified
- [x] Drag-to-orbit (mouse ±42° el/az, `R` resets)
- [x] Opening dolly (introClock, easeOutCubic pull from deep space)
- [x] Accretion flare (hotspot every ~20s)
- [x] Jets visible (polar beams)
- [x] Simulator nav-rail offset (`lg:pr-32`)
- [x] Favicon data-URI
- [x] Reduced-motion support (no Lenis, instant intro, shader time ×0.15)
- [x] Final visual-test rerun: 20/20 shots, only the known THREE.Clock warning
- [x] Key screenshots reviewed (hero, descent, finale, mobile, reduced) — no regressions
- [x] README.md written and copied to `public/`
- [x] REFERENCES.md written (verified citations) and copied to `public/`
- [x] Footer links verified (HTTP 200 on :4173)
- [x] Debug-hook audit documented; no temporary debug code in the bundle
- [x] `tsc -b` passes
- [x] `vite build` passes
