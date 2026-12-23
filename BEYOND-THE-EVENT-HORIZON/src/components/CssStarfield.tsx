import { useEffect, useRef } from "react";

const STAR_COUNT = 140;

/** CSS-only starfield used when WebGL2 is unavailable. */
export default function CssStarfield() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const stars: { x: number; y: number; s: number; o: number; d: number }[] = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        s: Math.random() * 1.6 + 0.4,
        o: Math.random() * 0.6 + 0.25,
        d: Math.random() * 6 + 2,
      });
    }
    host.innerHTML = stars
      .map(
        (s) =>
          `<span style="position:absolute;left:${s.x}%;top:${s.y}%;width:${s.s}px;height:${s.s}px;border-radius:50%;background:#fff;opacity:${s.o};animation:pulse-slow ${s.d}s ease-in-out infinite"></span>`,
      )
      .join("");
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-black" aria-hidden="true">
      <div ref={ref} className="absolute inset-0" />
      <div
        className="absolute left-1/2 top-1/2 h-[42vmin] w-[42vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,140,60,0.35) 0%, rgba(255,90,30,0.12) 42%, rgba(0,0,0,0) 62%)",
          boxShadow: "0 0 12vmin 4vmin rgba(255,120,50,0.12)",
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 h-[13vmin] w-[13vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black"
        style={{ boxShadow: "0 0 0 1px rgba(255,180,120,0.35)" }}
      />
    </div>
  );
}
