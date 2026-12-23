import { useState } from "react";
import {
  fmtLength,
  hawkingTemp,
  logInverse,
  logScale,
  sci,
} from "../lib/format";
import { simulatorControls } from "../three/viewState";

const MIN_MASS = 1;
const MAX_MASS = 1e10;

const PRESETS = [
  { label: "Cygnus X-1", mass: 21.2 },
  { label: "GW150914", mass: 62 },
  { label: "Sgr A*", mass: 4.3e6 },
  { label: "M87*", mass: 6.5e9 },
];

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="label !tracking-[0.2em]">{label}</span>
        <span className="font-mono text-[0.72rem] text-gold">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-bone/15 accent-plasma outline-none"
      />
    </label>
  );
}

function Readout({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-bone/8 pb-2">
      <dt className="font-mono text-[0.58rem] tracking-[0.16em] text-bone/45 uppercase">
        {label}
      </dt>
      <dd className="font-mono text-[0.8rem] text-bone/90">
        {value}
        {unit && <span className="ml-1 text-bone/45">{unit}</span>}
      </dd>
    </div>
  );
}

export default function Simulator() {
  const [mass, setMass] = useState(4.3e6);
  const [inclination, setInclination] = useState(72);
  const [intensity, setIntensity] = useState(1);
  const [density, setDensity] = useState(0.75);

  const setMassBoth = (v: number) => {
    const m = logScale(v, MIN_MASS, MAX_MASS);
    setMass(m);
    simulatorControls.massSolar = m;
  };
  const setPreset = (m: number) => {
    setMass(m);
    simulatorControls.massSolar = m;
  };

  const rsKm = 2.9532500771 * mass;
  const shadow = 5.1961524227 * rsKm;
  const hawking = hawkingTemp(mass);
  const lEdd = 3.29e4 * mass; // in solar luminosities

  return (
    <section
      id="simulator"
      data-section="simulator"
      className="relative flex min-h-screen items-center py-28 md:py-32"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[radial-gradient(ellipse_62%_80%_at_8%_50%,rgba(0,0,0,0.94),rgba(0,0,0,0.6)_52%,transparent_78%)] md:w-[58%]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] bg-[radial-gradient(ellipse_70%_80%_at_100%_50%,rgba(0,0,0,0.9),transparent_72%)] md:block" />

      <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-14 lg:pr-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label reveal">07 — Instrument</p>
            <h2 className="display reveal mt-4 text-[clamp(2.1rem,5vw,4rem)] text-bone">
              Black hole <span className="italic text-plasma">simulator</span>
            </h2>
          </div>
          <p className="reveal max-w-[42ch] text-sm leading-relaxed font-light text-bone/55">
            Every control drives the real-time render. Physical quantities are
            computed exactly; disk colours are illustrative.
          </p>
        </div>

        <div className="reveal mt-10 grid gap-10 lg:grid-cols-[minmax(280px,360px)_1fr_minmax(260px,320px)]">
          {/* ---------------- controls ---------------- */}
          <div className="space-y-7 border-t border-bone/15 pt-6">
            <div>
              <Slider
                label="Black hole mass"
                value={logInverse(mass, MIN_MASS, MAX_MASS)}
                min={0}
                max={1}
                step={0.001}
                onChange={setMassBoth}
                display={`${sci(mass, 2)} M☉`}
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setPreset(p.mass)}
                    className={`cursor-pointer border px-2.5 py-1 font-mono text-[0.52rem] tracking-[0.14em] uppercase transition-colors outline-none focus-visible:ring-1 focus-visible:ring-plasma ${
                      Math.abs(mass - p.mass) < 1e-9
                        ? "border-plasma/70 bg-plasma/10 text-gold"
                        : "border-bone/15 text-bone/45 hover:border-bone/40 hover:text-bone/85"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <Slider
              label="Viewing inclination"
              value={inclination}
              min={5}
              max={85}
              step={1}
              onChange={(v) => {
                setInclination(v);
                simulatorControls.inclination = v;
              }}
              display={`${inclination}° ${inclination > 60 ? "(near edge-on)" : inclination < 25 ? "(near face-on)" : ""}`}
            />

            <Slider
              label="Accretion intensity"
              value={intensity}
              min={0}
              max={2}
              step={0.01}
              onChange={(v) => {
                setIntensity(v);
                simulatorControls.diskIntensity = v;
              }}
              display={`${(intensity * 100).toFixed(0)}%`}
            />

            <Slider
              label="Particle density"
              value={density}
              min={0}
              max={1}
              step={0.01}
              onChange={(v) => {
                setDensity(v);
                simulatorControls.particleDensity = v;
              }}
              display={`${(density * 100).toFixed(0)}%`}
            />

            <button
              onClick={() => {
                setPreset(4.3e6);
                setInclination(72);
                setIntensity(1);
                setDensity(0.75);
                simulatorControls.inclination = 72;
                simulatorControls.diskIntensity = 1;
                simulatorControls.particleDensity = 0.75;
              }}
              className="w-full cursor-pointer border border-bone/20 py-2.5 font-mono text-[0.58rem] tracking-[0.26em] uppercase text-bone/60 transition-colors hover:border-bone/50 hover:text-bone focus-visible:ring-1 focus-visible:ring-plasma focus-visible:outline-none"
            >
              Reset instrument
            </button>
          </div>

          {/* ---------------- spacer (the hole lives here) ---------------- */}
          <div className="hidden lg:block" aria-hidden="true" />

          {/* ---------------- readouts ---------------- */}
          <div className="border-t border-bone/15 pt-6">
            <p className="label mb-4">Derived quantities</p>
            <dl className="space-y-3">
              <Readout label="Schwarzschild radius" value={fmtLength(rsKm)} />
              <Readout label="Photon sphere" value={fmtLength(1.5 * rsKm)} />
              <Readout label="ISCO (inner disk edge)" value={fmtLength(3 * rsKm)} />
              <Readout label="Shadow diameter" value={fmtLength(shadow)} />
              <Readout label="Hawking temperature" value={sci(hawking, 2)} unit="K" />
              <Readout label="Eddington luminosity" value={sci(lEdd, 2)} unit="L☉" />
              <Readout
                label="Horizon crossing (light)"
                value={`${((rsKm * 1000) / 299792458).toPrecision(3)}`}
                unit="s"
              />
            </dl>

            <p className="mt-5 text-[0.72rem] leading-relaxed font-light text-bone/45">
              Black-hole geometry is scale-invariant: in units of r_s every
              hole looks identical. Mass sets the{" "}
              <span className="text-bone/70">physical size</span>, the{" "}
              <span className="text-bone/70">Hawking temperature</span> and the{" "}
              <span className="text-bone/70">disk colour temperature</span>{" "}
              (T ∝ M<sup>−1/4</sup> at fixed Eddington ratio — applied here as
              an illustrative shift). Disk structure is a simplified Keplerian
              model, not a general-relativistic magnetohydrodynamic
              simulation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
