# Beyond the Event Horizon

An interactive, cinematic black-hole experience for the web. A real-time
WebGL2 geodesic raymarcher renders a black hole — bent starlight, a lensed
accretion disk, an inky photon shadow — behind nine scroll-driven sections
that move from formation, through anatomy and physics, to a live simulator
and the open questions at the edge of known science.

The render is not a video or a texture. Every frame, a full-screen fragment
shader integrates light rays through curved spacetime around the hole, so
the image responds live to the camera, the scroll choreography, and the
simulator controls.

## The experience

| # | Section | What happens |
|---|---------|--------------|
| 01 | Hero / Void | Crisp black-hole render with an opening dolly-in from deep space, lensed disk, inky shadow, and starfield. Drag to orbit. |
| 02 | Genesis | What a black hole is, a five-stage formation stepper (molecular cloud → core collapse → black hole), and a mass → Schwarzschild-radius slider. |
| 03 | Anatomy | Selectable parts of the system — selecting a part (e.g. relativistic jets) drives the live 3D scene. |
| 04 | Physics | Equations with interactive demonstrations (orbital/time-rate sliders, real-time readouts). |
| 05 | Real Monsters | A census of real objects — Cygnus X-1, GW150914, HLX-1, GW190521, Sgr A*, M87* — with badges separating direct measurements from estimates. |
| 06 | Falling In | A 520vh cinematic scroll sequence through the plunge: tidal forces, the frozen image, horizon crossing — with a live radial-distance HUD. |
| 07 | Simulator | Four controls (mass, inclination, accretion intensity, particle density) that drive the real-time render, plus exact derived quantities. |
| 08 | Unsolved Mysteries | The information paradox, Hawking radiation, singularities, quantum gravity — presented as open questions, not settled facts. |
| 09 | Final Transmission | Closing statement and site footer. |

## Tech stack

- **React 19 + TypeScript** — UI and section components
- **Three.js + React Three Fiber** — WebGL2 canvas and scene graph
- **Custom GLSL** — the geodesic raymarcher (`blackhole.frag.glsl`),
  accretion-disk particles, and polar jets
- **@react-three/postprocessing** — bloom (with capability probe fallback)
- **Tailwind CSS 4** — styling
- **Lenis** — smooth scrolling (disabled under reduced motion)
- **GSAP** — timeline choreography
- **Vite 8** — dev server and production build
- **Playwright (playwright-core)** — headless visual/interaction test harness

## Getting started

```powershell
npm install
npm run dev        # dev server (Vite)
```

### Build and type-check

```powershell
npm run build      # tsc -b && vite build
npm run preview    # serve the production build at http://localhost:4173
```

`npm run build` runs the TypeScript project check first, then the production
bundle. Both must exit clean.

### Visual test suite

With the production preview server running (`npm run preview` in one
terminal):

```powershell
node test/visual-test.mjs
```

The harness walks all nine sections via the nav rail, exercises every
interactive control (formation tabs, anatomy chips, physics/monsters/
simulator widgets), captures desktop, mobile (390×844) and reduced-motion
screenshots into `test/shots/`, and audits the console for errors. It
expects exactly zero issues apart from the known `THREE.Clock`
deprecation warning that originates inside `@react-three/fiber`.

> **Windows note:** the environment is PowerShell/CMD — avoid Unix-only
> commands such as `tail`.

## Interaction controls

**Global (mouse):**

- **Drag anywhere** (outside UI controls) to orbit the camera — azimuth is
  free, elevation is clamped to ±42° so the disk never flips.
- **`R`** resets the orbit to the default view.
- Pointer position also adds a subtle parallax drift to the camera.

**Section controls:**

- **Genesis** — formation-stage tabs; a logarithmic mass slider (Earth →
  M87*) with presets; live mass / Schwarzschild-radius readouts.
- **Anatomy** — six selectable chips; selecting one (e.g. *relativistic
  jets*) reveals it in the live scene.
- **Physics** — interactive sliders tied to real-time derived readouts.
- **Real Monsters** — expandable rows; each entry shows its measurement
  method, Schwarzschild radius, and shadow diameter.
- **Simulator** —
  - *Black hole mass* (1 – 10¹⁰ M☉, log scale) with presets
    Cygnus X-1 / GW150914 / Sgr A* / M87*
  - *Viewing inclination* (5° – 85°)
  - *Accretion intensity* (0 – 200%)
  - *Particle density* (0 – 100%)
  - *Reset instrument* restores defaults
  - Derived readouts: Schwarzschild radius, photon sphere, ISCO, shadow
    diameter, Hawking temperature, Eddington luminosity, horizon-crossing
    light-travel time.
- **Keyboard** — the right-hand nav rail is tabbable/focusable; sections
  announce themselves to assistive tech (`aria-label`, `aria-expanded`,
  `aria-selected`, `aria-live`).

## Key rendering and design decisions

- **Geodesic raymarcher.** A full-screen quad integrates null geodesics
  around a Schwarzschild black hole in the fragment shader (130–260 steps
  by quality level). Light that escapes to the observer is shaded;
  captured rays stay black — which is why the shadow reads as *inky* rather
  than as a brown disc. The photon-sphere glow is emitted only for rays
  that actually escape.
- **Live uniforms.** R3F clones/merges the JSX `uniforms` prop into
  `material.uniforms`, so all per-frame values (`uTime`, `uIntro`,
  camera position, disk/star intensity…) are written into
  `matRef.current.uniforms` — never into a separate memoized object, which
  would freeze at a mount-time snapshot.
- **Adaptive quality.** A `PerformanceMonitor` picks one of three levels
  (steps 130/190/260, particles 4k/8k/14k, DPR scale 0.65/0.85/1) based on
  measured frame rate and device heuristics (mobile starts low, low-memory
  devices start mid). URL overrides exist for testing:
  `?level=0|1|2`, `?steps=N`, `?dpr=X`, `?nobloom`, `?pdb`.
- **Bloom with a graceful fallback.** Bloom is tuned conservatively
  (intensity 0.55, threshold 0.93, smoothing 0.1, radius 0.25) so the
  render stays crisp. Before enabling it, the app probes
  `EXT_color_buffer_float` / `EXT_color_buffer_half_float`; if the GPU
  can't render to float targets, the postprocessing chain is skipped and
  the in-shader glow carries the look instead.
- **Scroll choreography.** Section scroll position maps to damped camera
  parameters (distance, elevation, azimuth, FOV, disk/star intensity,
  screen offset), shared between the Lenis scroll loop and the R3F frame
  loop through a single `viewState` module.
- **Opening dolly + accretion flare.** The intro eases the camera in from
  deep space (`easeOutCubic` over ~4.4 s), and a time-driven hotspot
  pulses the disk roughly every 20 seconds.
- **Reduced motion.** When `prefers-reduced-motion: reduce` is set: no
  Lenis smooth scrolling, no pointer parallax or drag inertia, the intro
  resolves instantly, and shader time advances at ×0.15.
- **No-WebGL2 fallback.** If WebGL2 is unavailable, a CSS starfield
  (`CssStarfield`) replaces the canvas so the content remains readable.

## Project structure

```
src/
  App.tsx                 # section composition, scroll loop, orbit + intro
  sections/               # the nine sections (Hero … Finale)
  three/
    BlackHoleScene.tsx    # R3F canvas, raymarcher quad, particles, jets
    choreography.ts       # scroll → camera target mapping
    viewState.ts          # damped shared view/simulator state
    shaders/              # GLSL (raymarcher, particles, jets)
  components/             # header, nav rail, CSS starfield
  lib/                    # formatting, scroll helpers
  hooks/useReducedMotion.ts
test/
  visual-test.mjs         # console audit + screenshots + interaction tests
  shots/                  # captured screenshots
```

## Scientific honesty

Physical quantities in the UI (Schwarzschild radius, Hawking temperature,
Eddington luminosity, shadow diameter 5.196 r_s, etc.) are computed exactly
from the formulas shown. Disk colours and structure are illustrative — a
simplified Keplerian model, not a GRMHD simulation. Measurements vs.
estimates are labelled as such throughout, and sources for the scientific
claims are listed in [REFERENCES.md](./REFERENCES.md).
