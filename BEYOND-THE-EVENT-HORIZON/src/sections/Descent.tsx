import { useEffect, useRef } from "react";
import { currentView } from "../three/viewState";

type Stage = {
  tag: string;
  title: string;
  body: string;
  start: number;
  end: number;
};

const STAGES: Stage[] = [
  {
    tag: "T−05",
    title: "Distant approach",
    body: "At thirty Schwarzschild radii the hole is already an absence — a disc of pure shadow ringed with bent starlight. The far side of its accretion disk hangs above the shadow, because light from behind the hole has been lifted over the top.",
    start: -0.1,
    end: 0.21,
  },
  {
    tag: "T−04",
    title: "The tide",
    body: "Gravity weakens with distance, but tidal forces fall off as 1/r³. Your feet, a little closer than your head, are pulled harder. For a stellar-mass hole this stretches you apart long before the horizon; for a supermassive one you would cross without noticing.",
    start: 0.21,
    end: 0.35,
  },
  {
    tag: "T−03",
    title: "The frozen image",
    body: "To a distant observer your clock slows, your light reddens and fades, your motion asymptotes. You never quite appear to cross — you freeze at the edge, smeared into silence. The final photons you emit climb away ever more slowly.",
    start: 0.35,
    end: 0.45,
  },
  {
    tag: "T−02",
    title: "Crossing",
    body: "To you, nothing happens at the boundary. No wall, no signpost — the equivalence principle guarantees that local spacetime feels flat. You cross the event horizon in finite proper time; only later would you learn that no route back exists.",
    start: 0.45,
    end: 0.53,
  },
  {
    tag: "T−01",
    title: "Inside",
    body: "Every future path leads inward. The universe you left compresses into a shrinking window of light behind you — blueshifted, then gone. Ahead lies a question general relativity cannot answer. The interior view shown here is an illustration, not a simulation.",
    start: 0.53,
    end: 0.94,
  },
];

function alpha(p: number, s: Stage) {
  const fade = Math.min(0.05, (s.end - s.start) / 3);
  const inA = smooth(s.start, s.start + fade, p);
  const outA = 1 - smooth(s.end - fade, s.end, p);
  return Math.max(0, Math.min(1, Math.min(inA, outA)));
}

function smooth(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export default function Descent() {
  const sectionRef = useRef<HTMLElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const distanceRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastP = -1;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(r.height - vh, 1)));

      if (Math.abs(p - lastP) > 0.0005) {
        lastP = p;
        for (let i = 0; i < STAGES.length; i++) {
          const node = captionRefs.current[i];
          if (!node) continue;
          const a = alpha(p, STAGES[i]);
          node.style.opacity = String(a);
          node.style.transform = `translateY(${(1 - a) * 26}px)`;
          node.style.visibility = a < 0.01 ? "hidden" : "visible";
        }
        if (barRef.current) barRef.current.style.width = `${p * 100}%`;
      }

      const d = currentView.distance;
      if (distanceRef.current) {
        distanceRef.current.textContent = d >= 10 ? d.toFixed(1) : d.toFixed(2);
      }
      if (stateRef.current) {
        const inside = d < 1;
        stateRef.current.textContent = inside
          ? "INSIDE THE EVENT HORIZON"
          : d < 3
            ? "APPROACHING THE HORIZON"
            : "OUTSIDE THE HORIZON";
        stateRef.current.style.color = inside ? "#ffc46b" : "rgba(232,230,225,0.55)";
      }
      raf = requestAnimationFrame(update);
    };

    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="descent"
      data-section="descent"
      className="relative h-[520vh]"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pb-10 pt-24 md:pt-28">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[radial-gradient(ellipse_70%_70%_at_16%_50%,rgba(0,0,0,0.9),rgba(0,0,0,0.5)_52%,transparent_76%)] md:w-[68%]" />

        {/* header */}
        <div className="relative z-20 mx-auto w-full max-w-[1500px] px-6 md:px-14">
          <p className="label">06 — The Descent</p>
          <h2 className="display mt-4 text-[clamp(2rem,4.6vw,3.8rem)] text-bone">
            Falling into a <span className="italic text-plasma">black hole</span>
          </h2>
        </div>

        {/* stage captions */}
        <div className="relative z-20 mx-auto w-full max-w-[1500px] px-6 md:px-14">
          <div className="relative min-h-[290px] sm:min-h-[250px]">
            {STAGES.map((s, i) => (
              <div
                key={s.tag}
                ref={(el) => {
                  captionRefs.current[i] = el;
                }}
                className="absolute inset-x-0 bottom-0 max-w-[560px] opacity-0"
                style={{ visibility: "hidden" }}
                aria-live="polite"
              >
                <span className="font-mono text-[0.62rem] tracking-[0.3em] text-ice/70">
                  {s.tag}
                </span>
                <h3 className="display mt-2 text-[clamp(1.7rem,3.4vw,2.8rem)] text-bone">
                  {s.title}
                </h3>
                <p className="mt-4 text-[0.95rem] leading-relaxed font-light text-bone/72 md:text-base">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* HUD */}
        <div className="relative z-20 mx-auto w-full max-w-[1500px] px-6 md:px-14">
          <div className="h-px w-full bg-bone/12">
            <div
              ref={barRef}
              className="h-px w-0 bg-gradient-to-r from-plasma to-gold"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-mono text-[0.68rem] tracking-[0.2em] text-bone/45">
              RADIAL DISTANCE
              <span className="ml-3 text-lg text-bone">
                r = <span ref={distanceRef}>30.0</span>{" "}
                <span className="text-bone/50">r_s</span>
              </span>
            </p>
            <span
              ref={stateRef}
              className="font-mono text-[0.62rem] tracking-[0.26em] text-bone/55"
            >
              OUTSIDE THE HORIZON
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
