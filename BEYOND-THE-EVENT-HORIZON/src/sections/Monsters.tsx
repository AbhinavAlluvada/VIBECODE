import { useState } from "react";
import { fmtLength, fmtMass, schwarzschildKm } from "../lib/format";

type Monster = {
  name: string;
  mass: number;
  type: "Stellar-mass" | "Intermediate" | "Supermassive";
  confirmed: boolean;
  note: string;
  measure: string;
};

const MONSTERS: Monster[] = [
  {
    name: "Cygnus X-1",
    mass: 21.2,
    type: "Stellar-mass",
    confirmed: true,
    note: "An X-ray binary ~2.2 kpc away: a blue supergiant star feeding a black hole that strips gas into a searing disk. Its mass was pinned down by tracking the companion star's orbit (2021).",
    measure: "21.2 ± 2.2 M☉ — optical spectroscopy",
  },
  {
    name: "GW150914 remnant",
    mass: 62,
    type: "Stellar-mass",
    confirmed: true,
    note: "The first gravitational-wave detection (2015): two black holes of 36 and 29 M☉ merged into a 62 M☉ body, radiating 3 M☉ of energy as spacetime ripples in a fifth of a second.",
    measure: "62 M☉ — LIGO direct waveform",
  },
  {
    name: "HLX-1",
    mass: 1e4,
    type: "Intermediate",
    confirmed: false,
    note: "An ultraluminous X-ray source in the galaxy ESO 243-49. Its luminosity implies a ~10⁴ M☉ body — one of the best intermediate-mass candidates, though the mass comes from scaling relations, not orbits.",
    measure: "~10⁴ M☉ — estimated from X-ray luminosity",
  },
  {
    name: "GW190521",
    mass: 142,
    type: "Intermediate",
    confirmed: true,
    note: "The merger of an 85 M☉ and a 65 M☉ black hole produced a ~142 M☉ remnant — the first unambiguous intermediate-mass black hole, heard by LIGO and Virgo in 2019.",
    measure: "142 (+28/−16) M☉ — LIGO/Virgo waveform",
  },
  {
    name: "Sagittarius A*",
    mass: 4.3e6,
    type: "Supermassive",
    confirmed: true,
    note: "The monster at the centre of our own Milky Way. Decades of tracking stars whipping around an invisible point — most famously the star S2 — yielded its mass; the EHT imaged it in 2022.",
    measure: "4.297 × 10⁶ M☉ — GRAVITY stellar orbits (2022)",
  },
  {
    name: "M87*",
    mass: 6.5e9,
    type: "Supermassive",
    confirmed: true,
    note: "The first black hole ever photographed (Event Horizon Telescope, 2019): a 6.5-billion-solar-mass giant55 million light-years away, anchoring a galaxy and launching a jet thousands of light-years long.",
    measure: "6.5 × 10⁹ M☉ — stellar dynamics + EHT ring",
  },
];

const MAX_LOG = 10.4; // log10(1e10) headroom

function barWidth(mass: number) {
  return Math.max(4, (Math.log10(mass) / MAX_LOG) * 100);
}

const TYPE_STYLE: Record<Monster["type"], string> = {
  "Stellar-mass": "text-ice/80 border-ice/30",
  Intermediate: "text-gold/85 border-gold/35",
  Supermassive: "text-plasma/85 border-plasma/35",
};

export default function Monsters() {
  const [open, setOpen] = useState<number | null>(4); // Sgr A* open by default

  return (
    <section
      id="monsters"
      data-section="monsters"
      className="relative flex min-h-screen items-center py-32 md:py-40"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_75%_at_50%_8%,rgba(0,0,0,0.9),rgba(0,0,0,0.55)_55%,transparent_85%)]" />

      <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label reveal">05 — Census</p>
            <h2 className="display reveal mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-bone">
              The real <span className="italic text-plasma">monsters</span>
            </h2>
          </div>
          <p className="reveal max-w-[46ch] text-sm leading-relaxed font-light text-bone/55">
            Nine orders of magnitude in mass. Every entry below is a real
            object; badges distinguish direct measurements from estimates.
          </p>
        </div>

        {/* ladder */}
        <div className="reveal mt-12 border-t border-bone/12">
          {MONSTERS.map((m, i) => {
            const isOpen = open === i;
            return (
              <div key={m.name} className="border-b border-bone/12">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-5 text-left outline-none focus-visible:bg-bone/5 md:grid-cols-[minmax(200px,1.1fr)_2fr_minmax(120px,auto)]"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[0.6rem] text-bone/35">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`font-display text-xl font-light transition-colors duration-400 md:text-2xl ${
                        isOpen ? "text-gold" : "text-bone group-hover:text-gold"
                      }`}
                    >
                      {m.name}
                    </span>
                  </span>

                  {/* log-scale bar */}
                  <span className="col-span-2 md:col-span-1 md:order-none order-3 flex h-1.5 w-full overflow-hidden rounded-full bg-bone/8">
                    <span
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${barWidth(m.mass)}%`,
                        background: isOpen
                          ? "linear-gradient(90deg, rgba(255,92,26,0.4), #ff8a3d)"
                          : "linear-gradient(90deg, rgba(232,230,225,0.16), rgba(232,230,225,0.42))",
                      }}
                    />
                  </span>

                  <span className="flex items-center justify-end gap-3">
                    <span className="font-mono text-sm text-bone/80 md:text-base">
                      {fmtMass(m.mass)}
                    </span>
                    <span
                      className={`hidden font-mono text-[0.52rem] tracking-[0.14em] uppercase sm:inline ${
                        m.confirmed ? "text-ice/70" : "text-gold/70"
                      }`}
                    >
                      {m.confirmed ? "measured" : "estimated"}
                    </span>
                  </span>
                </button>

                <div
                  className="grid transition-[grid-template-rows] duration-500 ease-out"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-6 pb-6 md:grid-cols-[minmax(200px,1.1fr)_2fr] md:pl-[calc(1.5rem+1.6em)]">
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`border px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.16em] uppercase ${TYPE_STYLE[m.type]}`}
                        >
                          {m.type}
                        </span>
                        <span
                          className={`border px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.16em] uppercase ${
                            m.confirmed
                              ? "border-ice/30 text-ice/75"
                              : "border-gold/35 text-gold/80"
                          }`}
                        >
                          {m.confirmed ? "confirmed" : "estimate"}
                        </span>
                      </div>
                      <div>
                        <p className="max-w-[70ch] text-[0.92rem] leading-relaxed font-light text-bone/70">
                          {m.note}
                        </p>
                        <p className="mt-3 font-mono text-[0.62rem] leading-relaxed tracking-[0.12em] text-ice/65">
                          {m.measure}
                        </p>
                        <p className="mt-2 font-mono text-[0.62rem] tracking-[0.12em] text-bone/45">
                          r_s = {fmtLength(schwarzschildKm(m.mass))} · shadow
                          diameter = 5.196 r_s
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="reveal mt-8 max-w-[70ch] text-[0.78rem] leading-relaxed font-light text-bone/40">
          Intermediate-mass black holes (10²–10⁵ M☉) remain the least
          confirmed class: candidates exist, but most masses are inferred
          rather than measured from dynamical orbits. Masses quoted above
          come from LIGO/Virgo waveform analysis, GRAVITY stellar orbits,
          stellar dynamics and the Event Horizon Telescope.
        </p>
      </div>
    </section>
  );
}
