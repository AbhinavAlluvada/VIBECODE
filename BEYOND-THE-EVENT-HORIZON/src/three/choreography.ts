// ---------------------------------------------------------------
// Scroll choreography: maps the visitor's position in the document
// to a target camera / scene state. Values are damped in App's rAF
// loop and consumed by the renderer.
// ---------------------------------------------------------------

import {
  type ViewParams,
  defaultView,
  simulatorControls,
  tempShiftForMass,
  viewOverrides,
} from "./viewState";

export const SECTION_IDS = [
  "void",
  "genesis",
  "anatomy",
  "physics",
  "monsters",
  "descent",
  "simulator",
  "mysteries",
  "finale",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

type Keyframe = {
  /** base parameters (used when the section has no dynamic curve) */
  base?: Partial<ViewParams>;
  /** optional scroll-driven curve, p = 0..1 through the section */
  dynamic?: (p: number) => Partial<ViewParams>;
};

const kf: Record<SectionId, Keyframe> = {
  // 01 — the void: the full lensed silhouette, framed slightly low
  void: {
    base: {
      distance: 26,
      elevation: 12,
      azimuth: 0,
      offsetX: 0,
      offsetY: -0.15,
      fov: 38,
      diskIntensity: 1.05,
      exposure: 1.0,
      stars: 1.0,
      glow: 1.15,
      jets: 0,
      particleIntensity: 1.0,
      particleDensity: 0.75,
    },
  },
  // 02 — recedes to the right while the text takes the left
  genesis: {
    base: {
      distance: 27,
      elevation: 21,
      azimuth: 16,
      offsetX: 0.52,
      offsetY: 0.05,
      fov: 38,
      diskIntensity: 0.85,
      exposure: 0.94,
      stars: 1.1,
      glow: 0.9,
      jets: 0,
      particleIntensity: 0.8,
      particleDensity: 0.55,
    },
  },
  // 03 — centred specimen for labelling
  anatomy: {
    base: {
      distance: 34,
      elevation: 13,
      azimuth: -14,
      offsetX: 0,
      offsetY: 0,
      fov: 42,
      diskIntensity: 0.95,
      exposure: 0.96,
      stars: 1.0,
      glow: 1.05,
      jets: 0,
      particleIntensity: 0.9,
      particleDensity: 0.7,
    },
  },
  // 04 — pulled far back and left, sky opens up
  physics: {
    base: {
      distance: 33,
      elevation: 27,
      azimuth: -40,
      offsetX: -0.5,
      offsetY: 0.1,
      fov: 35,
      diskIntensity: 0.72,
      exposure: 0.9,
      stars: 1.18,
      glow: 0.85,
      jets: 0,
      particleIntensity: 0.6,
      particleDensity: 0.4,
    },
  },
  // 05 — a distant specimen high in frame
  monsters: {
    base: {
      distance: 42,
      elevation: 9,
      azimuth: -70,
      offsetX: 0.0,
      offsetY: 0.32,
      fov: 33,
      diskIntensity: 0.6,
      exposure: 0.86,
      stars: 1.28,
      glow: 0.7,
      jets: 0,
      particleIntensity: 0.5,
      particleDensity: 0.35,
    },
  },
  // 06 — the plunge: distance collapses toward r < rs
  descent: {
    base: { distance: 30, elevation: 9, fov: 46 },
    dynamic: (p) => {
      // the full plunge completes in the first half of the section,
      // then holds inside the horizon while the captions play out
      const q = Math.max(0, Math.min(1, p / 0.5));
      const e = Math.pow(q, 1.8);
      return {
        distance: 30 - (30 - 0.42) * e,
        elevation: 9 + 4 * p,
        azimuth: -70 + 55 * Math.min(p, 0.5) * 2,
        offsetX: 0,
        offsetY: 0.04,
        fov: 46 + 16 * e,
        diskIntensity: 1.0 + 0.55 * e,
        exposure: 1.0 - 0.1 * e,
        stars: 1.1,
        glow: 1.0 + 1.6 * e,
        jets: 0,
        particleIntensity: 1.0,
        particleDensity: 0.8,
      };
    },
  },
  // 07 — simulator framing, driven by the control panel
  simulator: {
    dynamic: (p) => {
      const c = simulatorControls;
      const elevation = Math.max(6, Math.min(84, 90 - c.inclination));
      // pull back out of the horizon into the instrument view
      const emerge = smoothstep(0, 0.5, p);
      return {
        distance: 0.42 + (13.5 - 0.42) * emerge,
        elevation,
        azimuth: -12,
        offsetX: 0,
        offsetY: 0.04,
        fov: 46,
        diskIntensity: c.diskIntensity,
        exposure: 1.0,
        stars: 0.8,
        glow: 0.95,
        jets: 0,
        tempShift: tempShiftForMass(c.massSolar),
        particleIntensity: 0.55 + c.diskIntensity * 0.5,
        particleDensity: c.particleDensity,
      };
    },
  },
  // 08 — seen from below, half-swallowed by the frame edge
  mysteries: {
    base: {
      distance: 25,
      elevation: -15,
      azimuth: 30,
      offsetX: 0,
      offsetY: -0.44,
      fov: 40,
      diskIntensity: 0.55,
      exposure: 0.78,
      stars: 1.12,
      glow: 0.7,
      jets: 0,
      particleIntensity: 0.55,
      particleDensity: 0.45,
    },
  },
  // 09 — slow pull-back into the deep field
  finale: {
    base: { distance: 19, elevation: 15, fov: 44 },
    dynamic: (p) => ({
      distance: 19 + 13 * p,
      elevation: 15 + 7 * p,
      azimuth: 30 + 34 * p,
      offsetX: 0,
      offsetY: 0.04,
      fov: 44,
      diskIntensity: 1.05,
      exposure: 1.02,
      stars: 1.35,
      glow: 1.1,
      jets: 0,
      particleIntensity: 1.0,
      particleDensity: 0.7,
    }),
  },
};

function smoothstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export type SectionBox = {
  id: SectionId;
  el: HTMLElement;
  top: number;
  height: number;
};

/** Collect the ordered section elements from the DOM. */
export function collectSections(): SectionBox[] {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>("[data-section]"),
  );
  return nodes
    .map((el) => ({
      id: el.dataset.section as SectionId,
      el,
      top: 0,
      height: 1,
    }))
    .filter((s) => SECTION_IDS.includes(s.id));
}

export function measureSections(sections: SectionBox[]) {
  for (const s of sections) {
    const r = s.el.getBoundingClientRect();
    s.top = r.top + window.scrollY;
    s.height = Math.max(r.height, 1);
  }
}

function keyframeValue(
  id: SectionId,
  p: number,
  out: Partial<ViewParams>,
): Partial<ViewParams> {
  Object.assign(out, defaultView);
  const k = kf[id];
  const v = k.dynamic ? k.dynamic(p) : (k.base ?? {});
  Object.assign(out, v);
  return out;
}

const tmpA: Partial<ViewParams> = {};
const tmpB: Partial<ViewParams> = {};

/**
 * Compute the target view for the current scroll position.
 * `viewportCenter` is an absolute document Y coordinate.
 */
export function computeTarget(
  sections: SectionBox[],
  viewportCenter: number,
  out: ViewParams,
): ViewParams {
  Object.assign(out, defaultView);
  if (sections.length === 0) return out;

  // locate the section containing the viewport centre
  let idx = 0;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    if (viewportCenter >= s.top) idx = i;
  }

  const cur = sections[idx];
  const pCur = Math.max(
    0,
    Math.min(1, (viewportCenter - cur.top) / cur.height),
  );

  // blend toward the next section across the interval between centres
  let t = 0;
  if (idx < sections.length - 1) {
    const next = sections[idx + 1];
    const c0 = cur.top + cur.height * 0.5;
    const c1 = next.top + next.height * 0.5;
    t = smoothstep(c0, c1, viewportCenter);
  }

  const a = keyframeValue(cur.id, pCur, tmpA);
  if (t <= 0) {
    Object.assign(out, a);
    return applyOverrides(out);
  }

  const next = sections[Math.min(idx + 1, sections.length - 1)];
  const pNext = Math.max(
    0,
    Math.min(1, (viewportCenter - next.top) / next.height),
  );
  const b = keyframeValue(next.id, pNext, tmpB);

  for (const key of Object.keys(defaultView) as (keyof ViewParams)[]) {
    const va = a[key] ?? defaultView[key];
    const vb = b[key] ?? defaultView[key];
    out[key] = va + (vb - va) * t;
  }

  return applyOverrides(out);
}

/** Transient overrides (anatomy jets, test harness) win over keyframes. */
function applyOverrides(out: ViewParams): ViewParams {
  for (const key of Object.keys(viewOverrides) as (keyof ViewParams)[]) {
    const v = viewOverrides[key];
    if (v !== undefined) out[key] = v;
  }
  return out;
}

/** Local progress of a single section (0..1) — used by overlays. */
export function sectionProgress(el: HTMLElement): number {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = (vh - r.top) / (r.height + vh);
  return Math.max(0, Math.min(1, p));
}

/** Progress of scroll through a section measured by its own height. */
export function sectionScrollProgress(el: HTMLElement): number {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = (-r.top) / Math.max(r.height - vh, 1);
  return Math.max(0, Math.min(1, p));
}
