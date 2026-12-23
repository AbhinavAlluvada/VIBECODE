import { useMemo, useState } from "react";

const EQUATIONS = [
  {
    id: "rs",
    title: "Schwarzschild radius",
    eq: (
      <>
        r<sub>s</sub> = 2GM / c²
      </>
    ),
    note: "Every mass has one. Cross this radius and no signal — no light, no radio, no scream — can climb back out.",
    value: "2.95 km × (M / M☉)",
  },
  {
    id: "ve",
    title: "Escape velocity",
    eq: (
      <>
        v = √( 2GM / r )
      </>
    ),
    note: "At the horizon the escape velocity reaches c itself. Nothing travels faster — so nothing escapes.",
    value: "v_escape = c at r = r_s",
  },
  {
    id: "td",
    title: "Gravitational time dilation",
    eq: (
      <>
        dτ = dt · √( 1 − r<sub>s</sub>/r )
      </>
    ),
    note: "Clocks deeper in the potential well tick slower relative to distant observers. Verified with atomic clocks on aircraft and GPS satellites.",
    value: "ratio → 0 at the horizon",
  },
  {
    id: "ph",
    title: "Photon sphere & ISCO",
    eq: (
      <>
        r<sub>ph</sub> = 1.5 r<sub>s</sub> · r<sub>ISCO</sub> = 3 r<sub>s</sub>
      </>
    ),
    note: "Light can orbit here; stable circular orbits of matter cannot exist below the innermost stable circular orbit.",
    value: "b_crit = 3√3 GM/c²",
  },
];

export default function Physics() {
  // r in Schwarzschild radii, from just outside the horizon to 10 r_s
  const [t, setT] = useState(0.42);
  const r = 1.004 + t * t * 8.996;

  const { dilation, escape, ratio } = useMemo(() => {
    const dilation = Math.sqrt(Math.max(0, 1 - 1 / r)); // dτ/dt
    const escape = Math.sqrt(1 / r); // v/c
    const ratio = dilation > 1e-4 ? 1 / dilation : Infinity;
    return { dilation, escape, ratio };
  }, [r]);

  const farDuration = 6; // seconds per full turn for the distant clock
  const nearDuration = dilation > 0.05 ? farDuration / dilation : 120;

  return (
    <section
      id="physics"
      data-section="physics"
      className="relative flex min-h-screen items-center py-32 md:py-40"
    >
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full bg-[radial-gradient(ellipse_78%_68%_at_82%_50%,rgba(0,0,0,0.93),rgba(0,0,0,0.55)_55%,transparent_80%)] md:w-[76%]" />

      <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-14">
        <div className="ml-auto max-w-[680px]">
          <p className="label reveal">04 — Physics</p>
          <h2 className="display reveal mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-bone">
            The physics of the
            <span className="italic text-plasma"> impossible</span>
          </h2>
          <p className="prose-space reveal mt-6">
            Black holes are not magic. They are the extreme but lawful
            consequence of general relativity — Einstein's 1915 theory that
            mass and energy tell spacetime how to curve. Everything below is
            derived, tested, and used daily.
          </p>

          {/* equations */}
          <div className="mt-10 grid gap-px overflow-hidden border border-bone/10 bg-bone/10 sm:grid-cols-2">
            {EQUATIONS.map((e) => (
              <div
                key={e.id}
                className="reveal group bg-black/72 p-6 transition-colors duration-500 hover:bg-black/90"
              >
                <p className="label !tracking-[0.22em]">{e.title}</p>
                <p className="mt-4 font-mono text-[1.05rem] leading-relaxed text-gold transition-colors duration-500 group-hover:text-plasma">
                  {e.eq}
                </p>
                <p className="mt-4 text-[0.85rem] leading-relaxed font-light text-bone/60">
                  {e.note}
                </p>
                <p className="mt-3 font-mono text-[0.62rem] tracking-[0.14em] text-ice/65">
                  {e.value}
                </p>
              </div>
            ))}
          </div>

          {/* interactive time-dilation explorer */}
          <div className="reveal mt-12 border-t border-bone/10 pt-8">
            <p className="label mb-5">
              Interactive — sit a clock just outside the horizon
            </p>

            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={t}
              onChange={(ev) => setT(parseFloat(ev.target.value))}
              aria-label="Distance from the event horizon"
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-bone/15 accent-plasma outline-none"
            />

            <div className="mt-4 flex items-center justify-between font-mono text-[0.6rem] tracking-[0.18em] text-bone/45">
              <span>r = 1.004 r_s</span>
              <span className="text-bone/70">r = {r.toFixed(2)} r_s</span>
              <span>r = 10 r_s</span>
            </div>

            {/* twin clocks */}
            <div className="mt-8 flex flex-wrap items-center gap-10">
              <figure className="text-center">
                <div
                  className="relative mx-auto h-24 w-24 rounded-full border border-bone/25"
                  aria-hidden="true"
                >
                  <span
                    className="absolute left-1/2 block h-px w-9 origin-left bg-bone/80"
                    style={{
                      top: "calc(50% - 0.5px)",
                      animation: `spin ${farDuration}s linear infinite`,
                    }}
                  />
                  <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone" />
                </div>
                <figcaption className="mt-3 font-mono text-[0.6rem] tracking-[0.2em] text-bone/50">
                  FAR AWAY
                </figcaption>
              </figure>

              <figure className="text-center">
                <div
                  className="relative mx-auto h-24 w-24 rounded-full border border-gold/40"
                  aria-hidden="true"
                >
                  <span
                    className="absolute left-1/2 block h-px w-9 origin-left bg-gold"
                    style={{
                      top: "calc(50% - 0.5px)",
                      animation: `spin ${nearDuration}s linear infinite`,
                    }}
                  />
                  <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
                </div>
                <figcaption className="mt-3 font-mono text-[0.6rem] tracking-[0.2em] text-gold/70">
                  NEAR THE HORIZON
                </figcaption>
              </figure>

              <dl className="min-w-[220px] flex-1 space-y-3">
                <div className="flex items-baseline justify-between gap-4 border-b border-bone/8 pb-2">
                  <dt className="font-mono text-[0.62rem] tracking-[0.16em] text-bone/50">
                    TIME RATE dτ/dt
                  </dt>
                  <dd className="font-mono text-base text-bone">
                    {dilation.toFixed(4)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-bone/8 pb-2">
                  <dt className="font-mono text-[0.62rem] tracking-[0.16em] text-bone/50">
                    1 s HERE = 1 s FAR AWAY ×
                  </dt>
                  <dd className="font-mono text-base text-gold">
                    {ratio === Infinity ? "∞" : ratio.toFixed(2)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-mono text-[0.62rem] tracking-[0.16em] text-bone/50">
                    ESCAPE VELOCITY v/c
                  </dt>
                  <dd className="font-mono text-base text-ice/85">
                    {escape.toFixed(3)}
                  </dd>
                </div>
              </dl>
            </div>

            <p className="mt-6 max-w-[58ch] text-[0.82rem] leading-relaxed font-light text-bone/45">
              This is the coordinate behaviour of a distant observer watching a
              static clock. A freely falling observer crosses the horizon in
              finite proper time and notices nothing special at the boundary —
              see section 06.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
