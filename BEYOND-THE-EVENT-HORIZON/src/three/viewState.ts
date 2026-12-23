// ---------------------------------------------------------------
// Shared, mutable view state. Updated every frame by the scroll
// choreography, consumed (with damping) by the 3D scene.
// Kept outside React on purpose: it is written at 60 Hz.
// ---------------------------------------------------------------

export type ViewParams = {
  /** camera distance from the origin, in Schwarzschild radii */
  distance: number;
  /** elevation above the accretion plane, degrees */
  elevation: number;
  /** azimuth around the hole, degrees */
  azimuth: number;
  /** screen-space offset of the hole, -1..1 (aspect-corrected x) */
  offsetX: number;
  offsetY: number;
  /** vertical field of view, degrees */
  fov: number;
  /** accretion disk emission multiplier */
  diskIntensity: number;
  /** background exposure */
  exposure: number;
  /** star field brightness */
  stars: number;
  /** photon-sphere glow strength */
  glow: number;
  /** relativistic jet visibility 0..1 */
  jets: number;
  /** disk colour-temperature shift (mass driven) */
  tempShift: number;
  /** particle brightness */
  particleIntensity: number;
  /** particle density 0..1 */
  particleDensity: number;
};

export const defaultView: ViewParams = {
  distance: 16,
  elevation: 11,
  azimuth: 0,
  offsetX: 0,
  offsetY: 0,
  fov: 42,
  diskIntensity: 1,
  exposure: 1,
  stars: 1,
  glow: 1,
  jets: 0,
  tempShift: 1,
  particleIntensity: 1,
  particleDensity: 0.75,
};

/** Damped current values (what the renderer reads). */
export const currentView: ViewParams = { ...defaultView };

/** Damped camera basis for subtle life (parallax / drift). */
export const cameraDrift = {
  yaw: 0,
  pitch: 0,
  mouse: { x: 0, y: 0 },
};

/** Drag-to-orbit offsets (degrees). Written by pointer input in App,
 *  damped and consumed by the camera rig. */
export const orbit = {
  az: 0,
  el: 0,
  targetAz: 0,
  targetEl: 0,
  dragging: false,
};

/** Opening dolly: seconds since the reveal began (0 until first frame). */
export const introClock = { t: -1 };

export const simulatorControls = {
  /** black hole mass, solar masses (log slider) */
  massSolar: 1e6,
  /** disk viewing inclination, degrees from face-on */
  inclination: 72,
  /** accretion disk intensity 0..2 */
  diskIntensity: 1,
  /** particle density 0..1 */
  particleDensity: 0.75,
};

export const quality = {
  /** 0 = low, 1 = medium, 2 = high */
  level: 2,
  steps: 240,
  pixelRatio: 1,
  bloom: true,
};

/** Transient overrides applied on top of the scroll choreography
 *  (e.g. the anatomy exploration switching the relativistic jets on). */
export const viewOverrides: Partial<ViewParams> = {};

const DEG = Math.PI / 180;

export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function dampView(target: ViewParams, dt: number, lambda = 3.2) {
  for (const key of Object.keys(defaultView) as (keyof ViewParams)[]) {
    currentView[key] = damp(currentView[key], target[key], lambda, dt);
  }
}

/** Camera position in world space for the current view. */
export function cameraPosition(v: ViewParams): [number, number, number] {
  const el = Math.max(-80, Math.min(80, v.elevation)) * DEG;
  const az = v.azimuth * DEG;
  const r = v.distance;
  const x = r * Math.cos(el) * Math.cos(az);
  const y = r * Math.sin(el);
  const z = r * Math.cos(el) * Math.sin(az);
  return [x, y, z];
}

/** Map a solar-mass value to a disk colour-temperature factor.
 *  T_max of a thin disk scales as M^-1/4 (same Eddington ratio),
 *  normalised so Sagittarius A* (4.3e6 Msun) = 1.0. */
export function tempShiftForMass(massSolar: number): number {
  const ref = 4.3e6;
  const raw = Math.pow(ref / Math.max(massSolar, 1), 0.06); // softened, illustrative
  return Math.max(0.62, Math.min(1.9, raw));
}
