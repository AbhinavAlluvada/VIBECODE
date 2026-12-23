# BEYOND THE EVENT HORIZON — Project Progress

**Last updated:** 2026-12-23  
**Status:** Core implementation complete; final verification and documentation remain.  
**Purpose:** Handoff context for OpenCode. Continue from this state; do not rebuild or redo completed work unless verification reveals a regression.

## 1. Project overview

An interactive, cinematic black-hole experience built as a multi-section web application.

### Completed sections

| # | Section | Status |
|---|---|---|
| 01 | Hero / Void | Complete — crisp black-hole render, lensed disk, inky shadow, starfield |
| 02 | What Is a Black Hole? | Complete |
| 03 | Anatomy | Complete — interactive/selectable parts |
| 04 | Physics | Complete — equations and interactive demonstrations |
| 05 | Real Monsters | Complete — real objects versus estimates |
| 06 | Falling In | Complete — cinematic scroll sequence |
| 07 | Simulator | Complete — mass, inclination, disk, intensity, and particle-density controls |
| 08 | Unsolved Mysteries | Complete |
| 09 | Final Transmission | Complete |

## 2. Work completed

### Rendering and shader fixes

- Fixed the black hero render caused by React Three Fiber (`R3F`) `applyProps` cloning the JSX `uniforms` object.
- Per-frame uniform updates now write to the live material uniforms (`matRef.current.uniforms`) in:
  - `BlackHoleQuad`
  - `DiskParticles`
  - `Jets`
- This resolved frozen values such as `uTime`, `uIntro`, and `uOpacity`.
- Fixed jets remaining invisible because `uOpacity` was frozen at `0`.
- Fixed `computeTarget` early-return paths by ensuring `applyOverrides(out)` is applied on both paths.
- Fixed `bloom is not defined` by passing the prop into `Scene`.
- Photon-sphere glow now emits only for rays that escape to the observer. Captured/run-out rays do not emit glow, preserving the clean, inky shadow rather than filling it with a brown disc.

### Hero appearance and motion

- Locked the preferred crisp, magnificent black-hole appearance.
- Bloom settings: intensity `0.55`, threshold `0.93`, smoothing `0.1`, radius `0.25`.
- A no-bloom render was also verified and preferred as the visual reference.
- Added opening dolly using `introClock` and `easeOutCubic` distance pull.
- Added drag-to-orbit:
  - Mouse drag adjusts elevation and azimuth.
  - Elevation is clamped to approximately ±42° so the disk does not flip.
  - `R` resets the view.
- Added an accretion-disk flare using a time-driven sinusoidal pulse and hotspot boost (approximately every 20 seconds).
- Re-anchored the hero scroll cue to the section so it no longer overlaps the title.
- Clamped hero exit opacity with `Math.max(0, ...)` and added a hidden state after scrolling past the hero.

### Layout and polish

- Added `lg:pr-32` to the simulator layout to clear the fixed right-side navigation rail.
- Added an inline SVG data-URI favicon.
- Fixed the hero layout from debug to production presentation.
- Reduced-motion support is implemented:
  - No Lenis smooth scrolling.
  - Instant intro behavior.
  - Shader time scaled down (`×0.15`).

### Visual testing

- All 10 visual-test screenshots were captured across sections and responsive/accessibility cases.
- One warning was observed: `THREE.Clock` deprecation originating from `@react-three/fiber` internals. It is not currently a project-level blocker.
- Key visual reference: hero should retain a deep black shadow, bright and defined lensed accretion disk, and visible starfield.

## 3. Remaining work

Complete these tasks in order. Avoid changing the established hero look unless a regression is found.

### Task 1 — Final visual sanity check

- [ ] Re-run the visual test suite.
- [ ] Review the key screenshots, especially:
  - Hero
  - Falling-in/descent sequence
  - Final section
  - Mobile layout
  - Reduced-motion output
- [ ] Confirm the 10 expected shots are present and no new console errors or visual regressions appeared.
- [ ] Treat the `THREE.Clock` deprecation warning as informational unless it causes a real failure.

**Windows shell note:** The environment is Windows. Do not use Unix-only commands such as `tail`. For example, use:

```powershell
node test/visual-test.mjs
```

To filter output in PowerShell:

```powershell
node test/visual-test.mjs 2>&1 | Select-String 'RESULT|shots|issues'
```

Or use CMD:

```cmd
node test\visual-test.mjs
```

Avoid complicated background/wait shell commands. Run the test directly and inspect its exit code/output.

### Task 2 — Documentation

- [ ] Write `README.md` with:
  - Project overview and experience/sections
  - Tech stack
  - Installation and local development commands
  - Build and type-check commands
  - Interaction controls (drag-to-orbit and `R` reset, plus simulator controls)
  - Key rendering/design decisions and reduced-motion support
- [ ] Write `REFERENCES.md` with credible references relevant to the scientific content. Verify bibliographic details and links rather than inventing them. Include, where applicable:
  - Event Horizon Telescope 2019 and 2022 black-hole imaging
  - GRAVITY collaboration 2022 results
  - LIGO observations GW150914 and GW190521
  - Hawking's 1974/1975 black-hole radiation work
  - AMPS 2012 firewall paper
  - Page curve and island-formula developments (2019–2020)
- [ ] Copy both files into `public/` so the website's footer links resolve:
  - `public/README.md`
  - `public/REFERENCES.md`
- [ ] Verify the footer links work in the running site.

### Task 3 — Progress record and cleanup

- [ ] Update `PROJECT_PROGRESS.md` to reflect the verified final state.
- [ ] Add notes identifying temporary debug hooks/logging and whether each was removed or intentionally retained.
- [ ] Remove only confirmed temporary debug code. Do not remove useful diagnostics or alter functioning behavior without checking call sites.

### Task 4 — Final verification

- [ ] Run the TypeScript build/check (the project's existing `tsc` command, typically `tsc -b`).
- [ ] Run the production build (typically `vite build` or the package script).
- [ ] Confirm both exit successfully.
- [ ] Confirm there are no missing assets, broken footer links, or new console errors.
- [ ] Report the exact commands run and their results.

## 4. Known issues / cautions

1. **R3F deprecation warning:** `THREE.Clock` is deprecated. The warning appears to originate inside `@react-three/fiber`; do not patch dependency internals just to silence it.
2. **Windows shell:** Previous attempts failed because Unix `tail` was used in PowerShell, and an unnecessarily complex CMD background command was invalid. Use native PowerShell/CMD commands.
3. **Uniforms:** Do not revert to writing only into a separate memoized uniforms object. R3F clones/merges the JSX uniforms; live updates must target `matRef.current.uniforms`.
4. **Hero visual tuning:** Preserve the current crisp, magnificent reference. Do not increase bloom or alter the photon-sphere gating without a clear visual reason and screenshot comparison.
5. **Scientific references:** Verify titles, authors, dates, and URLs before adding them. Do not fabricate citations.

## 5. Environment and performance context

- OS: Windows 11
- CPU: AMD Ryzen 7 7435HS
- GPU: NVIDIA RTX 2050, 4 GB VRAM
- RAM: 16 GB
- Headless visual-test FPS previously reported around 86.
- Real-browser rendering was reported smooth.

## 6. Definition of done

- [x] All 9 sections implemented and interactive.
- [x] Hero black-hole render restored and visually approved.
- [x] Live shader uniform updates fixed in the quad, disk particles, and jets.
- [x] Photon-sphere glow correctly gated to escaping rays.
- [x] Drag-to-orbit and `R` reset implemented.
- [x] Opening dolly implemented.
- [x] Accretion flare implemented.
- [x] Simulator navigation-rail spacing fixed.
- [x] Favicon added.
- [x] Reduced-motion behavior implemented.
- [x] 10 visual-test screenshots captured at least once.
- [ ] Final visual-test rerun and screenshot review.
- [ ] `README.md` written and copied to `public/`.
- [ ] `REFERENCES.md` written and copied to `public/`.
- [ ] Footer links verified.
- [ ] `PROJECT_PROGRESS.md` updated with final verified status and debug-hook cleanup notes.
- [ ] Final TypeScript check passes.
- [ ] Final production build passes.

## 7. OpenCode handoff instructions

Continue with **Remaining work**, starting at Task 1. The core application is already implemented. This is a finishing pass, not a redesign.

Before editing:
1. Inspect the repository and current `PROJECT_PROGRESS.md`, package scripts, footer links, and visual-test setup.
2. Compare the repository against this handoff; the status above is based on the latest reported session and must be verified against actual files.
3. Keep changes small and focused. Do not overwrite newer repository information with this handoff.

After each task:
1. Run the relevant check.
2. Record actual results, not assumed success.
3. If a test fails, diagnose and fix the underlying issue before proceeding.
4. Stop and report clearly if a change risks the approved hero render or requires a decision.

**Expected final report:** visual-test result and screenshot count, documentation files created and footer links verified, debug cleanup performed, TypeScript result, production build result, and any remaining warnings.
