import { useEffect, useRef, useState } from "react";
import { viewOverrides } from "../three/viewState";

type Part = {
  key: string;
  name: string;
  angle: number; // math convention, degrees, y-up
  body: string;
  stat: string;
};

const PARTS: Part[] = [
  {
    key: "jets",
    name: "Relativistic jets",
    angle: 90,
    body: "Some accreting systems launch collimated beams of plasma along the spin axis at speeds approaching light speed, carrying enough energy to reshape entire galaxies far beyond the black hole itself.",
    stat: "v ≈ 0.99 c",
  },
  {
    key: "disk",
    name: "Accretion disk",
    angle: 30,
    body: "Gas stolen from a companion star spirals inward, shearing against itself and heating to millions of kelvin through friction and magnetic turbulence. The disk — not the hole — is what we actually see.",
    stat: "T ~ 10⁵ – 10⁷ K",
  },
  {
    key: "lensing",
    name: "Gravitational lensing",
    angle: -30,
    body: "The hole's curvature bends the paths of passing photons. The far side of the accretion disk is lifted into view above and below the shadow — light from behind the hole, arriving from above it.",
    stat: "b_crit = 2.598 r_s",
  },
  {
    key: "photon",
    name: "Photon sphere",
    angle: -90,
    body: "At 1.5 Schwarzschild radii gravity is exactly strong enough to bend light into closed orbits. Photons trapped here circle the hole before escaping — the origin of the razor-thin bright ring.",
    stat: "r = 1.5 r_s",
  },
  {
    key: "horizon",
    name: "Event horizon",
    angle: -150,
    body: "Not a surface of matter but a causal boundary: the last region from which any signal can ever reach the outside universe. Cross it, and every future leads inward.",
    stat: "r = r_s · v_escape = c",
  },
  {
    key: "singularity",
    name: "Singularity",
    angle: 150,
    body: "The classical core, where density and spacetime curvature diverge and general relativity ceases to yield predictions. What replaces it is a question for quantum gravity.",
    stat: "ρ → ∞ (classically)",
  },
];

export default function Anatomy() {
  const [selected, setSelected] = useState(0);
  const [pinned, setPinned] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const part = PARTS[selected];

  /* light up the 3D jets when that part is selected, only while pinned */
  useEffect(() => {
    viewOverrides.jets = pinned && part.key === "jets" ? 1 : 0;
    return () => {
      viewOverrides.jets = 0;
    };
  }, [selected, pinned, part.key]);

  /* gate the overlay to the pinned (sticky) phase */
  useEffect(() => {
    let raf = 0;
    const check = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setPinned(r.top <= vh * 0.12 && r.bottom >= vh * 0.92);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    check();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const R = 26; // label radius, vh

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      data-section="anatomy"
      className="relative h-[220vh]"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pb-8 pt-24 md:pt-28">
        {/* ---------- header ---------- */}
        <div className="relative z-20 mx-auto w-full max-w-[1500px] px-6 md:px-14">
          <p className="label reveal">03 — Anatomy</p>
          <h2 className="display reveal mt-4 max-w-[16ch] text-[clamp(2rem,4.6vw,3.8rem)] text-bone">
            Anatomy of a <span className="italic text-plasma">black hole</span>
          </h2>
          <p className="reveal mt-4 max-w-[52ch] text-sm leading-relaxed font-light text-bone/60">
            Select a structure to explore it. The live simulation behind this
            diagram is ray-traced in real time — light bending, Doppler
            beaming and lensing are computed per pixel.
          </p>
        </div>

        {/* ---------- desktop callout overlay ---------- */}
        <div
          className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 lg:block ${
            pinned ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={!pinned}
        >
          {/* shadow-edge ring */}
          <div className="absolute left-1/2 top-1/2 h-[20vh] w-[20vh] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-bone/25" />
          <div className="absolute left-1/2 top-1/2 h-[2.5vh] w-[2.5vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-plasma/70 shadow-[0_0_18px_6px_rgba(255,138,61,0.5)]" />

          {PARTS.map((p, i) => {
            const rad = (p.angle * Math.PI) / 180;
            const x = Math.cos(rad) * R;
            const y = -Math.sin(rad) * R;
            const rightSide = Math.cos(rad) >= -0.05;
            const isSel = i === selected;
            return (
              <div key={p.key}>
                {/* leader line */}
                <div
                  className="absolute left-1/2 top-1/2 h-px w-[26vh] origin-left"
                  style={{
                    transform: `rotate(${-p.angle}deg)`,
                    background: isSel
                      ? "linear-gradient(90deg, rgba(255,138,61,0) 0%, rgba(255,138,61,0.75) 55%, rgba(255,138,61,0.55) 100%)"
                      : "linear-gradient(90deg, rgba(232,230,225,0) 0%, rgba(232,230,225,0.34) 55%, rgba(232,230,225,0.2) 100%)",
                  }}
                />
                {/* label */}
                <button
                  onClick={() => setSelected(i)}
                  className="pointer-events-auto absolute left-1/2 top-1/2 cursor-pointer whitespace-nowrap text-left outline-none"
                  style={{
                    transform: `translate(${x}vh, ${y}vh) translate(${
                      rightSide ? "0" : "-100%"
                    }, -50%)`,
                    paddingLeft: rightSide ? "1.1vh" : 0,
                    paddingRight: rightSide ? 0 : "1.1vh",
                    textAlign: rightSide ? "left" : "right",
                  }}
                  aria-pressed={isSel}
                >
                  <span
                    className={`block font-mono text-[0.62rem] tracking-[0.26em] uppercase transition-colors duration-400 ${
                      isSel
                        ? "text-gold"
                        : "text-bone/55 hover:text-bone group-hover:text-bone"
                    }`}
                  >
                    <span
                      className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle transition-all ${
                        isSel ? "bg-plasma shadow-[0_0_10px_3px_rgba(255,138,61,0.6)]" : "bg-bone/40"
                      }`}
                    />
                    {p.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* ---------- selection panel ---------- */}
        <div className="relative z-20 mx-auto w-full max-w-[1500px] px-6 md:px-14">
          {/* chips (all sizes — keyboard & touch access) */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Black hole structures">
            {PARTS.map((p, i) => (
              <button
                key={p.key}
                onClick={() => setSelected(i)}
                aria-pressed={i === selected}
                className={`cursor-pointer border px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.18em] uppercase transition-all duration-300 outline-none focus-visible:ring-1 focus-visible:ring-plasma ${
                  i === selected
                    ? "border-plasma/70 bg-plasma/10 text-gold"
                    : "border-bone/15 text-bone/45 hover:border-bone/40 hover:text-bone/85"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div
            key={part.key}
            className="mt-5 max-w-[620px] border-l border-plasma/40 pl-5"
            style={{
              animation: "none",
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-display text-2xl font-light text-bone md:text-3xl">
                {part.name}
              </h3>
              <span className="font-mono text-[0.64rem] tracking-[0.18em] text-ice/75">
                {part.stat}
              </span>
            </div>
            <p className="mt-3 text-[0.95rem] leading-relaxed font-light text-bone/72">
              {part.body}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
