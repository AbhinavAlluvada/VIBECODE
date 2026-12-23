import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  /* cinematic entrance */
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(".hero-anim", { opacity: 1, y: 0, filter: "blur(0px)" });
        return;
      }
      const tl = gsap.timeline({ delay: 2.1 });
      tl.fromTo(
        ".hero-kicker",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" },
      )
        .fromTo(
          ".hero-line",
          { opacity: 0, y: 54, filter: "blur(12px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.8,
            stagger: 0.26,
            ease: "power3.out",
          },
          "-=1.0",
        )
        .fromTo(
          ".hero-sub",
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" },
          "-=1.0",
        )
        .fromTo(
          ".hero-rule",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, ease: "power3.inOut" },
          "-=1.3",
        )
        .fromTo(
          ".hero-cue",
          { opacity: 0 },
          { opacity: 1, duration: 1.4, ease: "power2.out" },
          "-=0.7",
        );
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  /* scroll-triggered exit */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, window.scrollY / (vh * 0.9)));
        // must stay in [0,1]: an out-of-range value is invalid CSS and would
        // be discarded, leaving the hero stuck on screen after a jump-scroll.
        const o = Math.max(0, 1 - p * 1.15);
        el.style.opacity = String(o);
        el.style.visibility = o <= 0.001 ? "hidden" : "visible";
        el.style.transform = `translateY(${p * -60}px)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={root}
      id="void"
      data-section="void"
      className="relative flex h-screen min-h-[640px] items-center justify-center overflow-hidden"
    >
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <p className="hero-kicker hero-anim label mb-8">
          Deep field observation · log 001
        </p>

        <h1 className="display select-none text-bone">
          <span className="hero-line hero-anim block text-[clamp(2.5rem,8vw,7.2rem)] font-light tracking-[0.06em]">
            BEYOND THE
          </span>
          <span className="hero-line hero-anim mt-1 block text-[clamp(3rem,11.5vw,10.5rem)] italic tracking-[-0.01em] text-transparent [text-shadow:0_0_60px_rgba(255,150,80,0.28)]"
            style={{
              WebkitTextStroke: "1px rgba(232,230,225,0.72)",
            }}
          >
            EVENT HORIZON
          </span>
        </h1>

        <div className="hero-rule hero-anim mt-10 h-px w-[min(78vw,560px)] origin-center bg-gradient-to-r from-transparent via-bone/45 to-transparent" />

        <p className="hero-sub hero-anim mt-7 max-w-[46ch] font-display text-[clamp(1.05rem,1.6vw,1.5rem)] font-light italic leading-relaxed text-bone/75">
          Where space ends, our understanding begins.
        </p>
      </div>

      {/* scroll cue — anchored to the section, never overlaps the title */}
      <div className="hero-cue hero-anim absolute bottom-9 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-4">
        <span className="label !tracking-[0.5em] !text-[0.58rem]">
          Begin the descent
        </span>
        <span className="relative block h-14 w-px overflow-hidden bg-bone/15">
          <span className="cue-drop absolute inset-x-0 top-0 block h-5 bg-gradient-to-b from-transparent to-plasma" />
        </span>
      </div>

      {/* cinematic letterbox */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-black/85 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-black/85 to-transparent" />
    </section>
  );
}
