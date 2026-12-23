import { useState } from "react";
import {
  fmtLength,
  fmtMass,
  logScale,
  schwarzschildKm,
} from "../lib/format";

const STAGES = [
  {
    key: "cloud",
    title: "Molecular cloud",
    years: "−10 Myr",
    body: "A cold cloud of gas and dust — hundreds of times the mass of the Sun — begins to collapse under its own gravity. Turbulence fragments it into knots; each knot becomes a candidate star.",
    stat: "T ≈ 10 K",
  },
  {
    key: "core",
    title: "Collapsing core",
    years: "−100 kyr",
    body: "The densest knot spins faster as it shrinks (conservation of angular momentum) and flattens into a disk. Pressure and temperature climb toward the threshold for fusion.",
    stat: "T ≈ 10⁷ K",
  },
  {
    key: "star",
    title: "Massive star",
    years: "−3 Myr",
    body: "Fusion ignites: hydrogen → helium → carbon → neon → silicon. The star becomes an onion of burning shells, each stage shorter than the last, ending in an iron core that can burn no further.",
    stat: "core: Fe-56",
  },
  {
    key: "collapse",
    title: "Core collapse",
    years: "< 1 s",
    body: "Iron exceeds the Chandrasekhar limit (~1.4 M☉). Electron degeneracy fails, the core implodes at ~25,000 km/s, and the inner core bounces — a supernova shock tears the star apart.",
    stat: "1.4 → 0 M☉ in 0.2 s",
  },
  {
    key: "hole",
    title: "Black hole",
    years: "now",
    body: "If the collapsed remnant exceeds ~2–3 M☉, no known force stops it. Matter falls past its own Schwarzschild radius, and a black hole is left behind — mass, charge and spin, and nothing else.",
    stat: "r_s = 2GM/c²",
  },
];

const PRESETS = [
  { label: "Earth", mass: 3.003e-6 },
  { label: "The Sun", mass: 1 },
  { label: "Cygnus X-1", mass: 21 },
  { label: "Sgr A*", mass: 4.3e6 },
  { label: "M87*", mass: 6.5e9 },
];

const MIN_MASS = 1e-6;
const MAX_MASS = 1e10;

export default function Genesis() {
  const [stage, setStage] = useState(0);
  const [t, setT] = useState(
    () =>
      (Math.log10(1) - Math.log10(MIN_MASS)) /
      (Math.log10(MAX_MASS) - Math.log10(MIN_MASS)),
  );
  const mass = logScale(t, MIN_MASS, MAX_MASS);
  const rs = schwarzschildKm(mass);
  const s = STAGES[stage];

  return (
    <section
      id="genesis"
      data-section="genesis"
      className="relative flex min-h-screen items-center py-32 md:py-40"
    >
      {/* legibility scrim */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[radial-gradient(ellipse_75%_65%_at_18%_50%,rgba(0,0,0,0.92),rgba(0,0,0,0.55)_55%,transparent_78%)] md:w-[72%]" />

      <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-14">
        <div className="max-w-[640px]">
          <p className="label reveal">02 — Genesis</p>
          <h2 className="display reveal mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-bone">
            What is a
            <span className="italic text-plasma"> black hole</span>?
          </h2>

          <div className="prose-space reveal mt-8 space-y-5">
            <p>
              A black hole is not a hole in space. It is a region where matter
              has been crushed so thoroughly that its gravity has become
              inescapable — a boundary drawn through spacetime itself, beyond
              which every possible future points inward.
            </p>
            <p>
              Gravity is not a force that black holes invented. It is the same
              curvature of spacetime that keeps Earth in orbit — pushed to an
              extreme where the escape velocity reaches the speed of light.
              Mass curves spacetime; black holes are what spacetime does when
              mass is packed inside its own Schwarzschild radius.
            </p>
          </div>

          {/* ---------------- formation stepper ---------------- */}
          <div className="reveal mt-12">
            <p className="label mb-4">How one is made</p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Formation stages">
              {STAGES.map((st, i) => (
                <button
                  key={st.key}
                  role="tab"
                  aria-selected={i === stage}
                  onClick={() => setStage(i)}
                  className={`cursor-pointer border px-3.5 py-2 font-mono text-[0.6rem] tracking-[0.2em] uppercase transition-all duration-400 outline-none focus-visible:ring-1 focus-visible:ring-plasma ${
                    i === stage
                      ? "border-plasma/70 bg-plasma/10 text-gold"
                      : "border-bone/15 text-bone/45 hover:border-bone/40 hover:text-bone/80"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")} {st.title}
                </button>
              ))}
            </div>

            <div className="mt-5 border-l border-plasma/40 pl-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-light text-bone md:text-3xl">
                  {s.title}
                </h3>
                <span className="font-mono text-[0.62rem] tracking-[0.2em] text-bone/40">
                  {s.years}
                </span>
              </div>
              <p className="mt-3 max-w-[54ch] text-[0.95rem] leading-relaxed font-light text-bone/70">
                {s.body}
              </p>
              <p className="mt-3 font-mono text-[0.66rem] tracking-[0.18em] text-ice/70">
                {s.stat}
              </p>
            </div>
          </div>

          {/* ---------------- mass → radius ---------------- */}
          <div className="reveal mt-12 border-t border-bone/10 pt-8">
            <p className="label mb-4">
              Mass determines size — r<sub className="text-[0.7em]">s</sub> = 2GM/c²
            </p>

            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={t}
              onChange={(e) => setT(parseFloat(e.target.value))}
              aria-label="Black hole mass"
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-bone/15 accent-plasma outline-none"
            />

            <div className="mt-5 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() =>
                    setT(
                      (Math.log10(p.mass) - Math.log10(MIN_MASS)) /
                        (Math.log10(MAX_MASS) - Math.log10(MIN_MASS)),
                    )
                  }
                  className="cursor-pointer border border-bone/15 px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.16em] uppercase text-bone/50 transition-colors hover:border-bone/45 hover:text-bone/90 focus-visible:ring-1 focus-visible:ring-plasma focus-visible:outline-none"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-6 sm:grid-cols-3">
              <div>
                <dt className="label !tracking-[0.2em]">Mass</dt>
                <dd className="mt-2 font-mono text-lg text-bone">
                  {fmtMass(mass)}
                </dd>
              </div>
              <div>
                <dt className="label !tracking-[0.2em]">
                  Schwarzschild radius
                </dt>
                <dd className="mt-2 font-mono text-lg text-gold">
                  {fmtLength(rs)}
                </dd>
              </div>
              <div>
                <dt className="label !tracking-[0.2em]">If compressed to</dt>
                <dd className="mt-2 font-mono text-lg text-bone/75">
                  {rs < 0.001
                    ? `${(rs * 1e6).toFixed(2)} mm`
                    : rs < 1
                      ? `${(rs * 1000).toFixed(0)} m`
                      : `${(rs / 695_700).toPrecision(3)} R☉`}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
