import { useEffect, useMemo, useState } from "react";
import Lenis from "lenis";
import BlackHoleScene, { debugScene, debugUniforms } from "./three/BlackHoleScene";
import CssStarfield from "./components/CssStarfield";
import { ProgressRail, SiteHeader } from "./components/Chrome";
import { useReducedMotion } from "./hooks/useReducedMotion";
import {
  collectSections,
  computeTarget,
  measureSections,
  type SectionBox,
} from "./three/choreography";
import {
  cameraDrift,
  currentView,
  dampView,
  defaultView,
  introClock,
  orbit,
  viewOverrides,
  type ViewParams,
} from "./three/viewState";
import { scrollToId, setLenis } from "./lib/scroll";

import Hero from "./sections/Hero";
import Genesis from "./sections/Genesis";
import Anatomy from "./sections/Anatomy";
import Physics from "./sections/Physics";
import Monsters from "./sections/Monsters";
import Descent from "./sections/Descent";
import Simulator from "./sections/Simulator";
import Mysteries from "./sections/Mysteries";
import Finale from "./sections/Finale";

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!window.WebGL2RenderingContext && !!canvas.getContext("webgl2");
  } catch {
    return false;
  }
}

export default function App() {
  const reduced = useReducedMotion();
  const webgl = useMemo(hasWebGL2, []);
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(false);

  /* ---------- reveal-on-scroll ---------- */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* ---------- loading veil ---------- */
  useEffect(() => {
    const t = window.setTimeout(() => setLoaded(true), 900);
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(() => setLoaded(true)).catch(() => {});
    return () => window.clearTimeout(t);
  }, []);

  /* ---------- pointer parallax + drag-to-orbit ---------- */
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      cameraDrift.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      cameraDrift.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // mouse drag anywhere (except UI controls) orbits the camera; R resets
    let dragId: number | null = null;
    let lx = 0;
    let ly = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("a,button,input,textarea,select,label,[data-ui]")) return;
      dragId = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      orbit.dragging = true;
      document.body.style.cursor = "grabbing";
    };
    const onDragMove = (e: PointerEvent) => {
      if (dragId !== e.pointerId) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      let a = (orbit.targetAz + dx * 0.13) % 360;
      if (a > 180) a -= 360;
      if (a < -180) a += 360;
      orbit.targetAz = a;
      orbit.targetEl = Math.max(
        -42,
        Math.min(42, orbit.targetEl - dy * 0.11),
      );
    };
    const onUp = (e: PointerEvent) => {
      if (dragId !== e.pointerId) return;
      dragId = null;
      orbit.dragging = false;
      document.body.style.cursor = "";
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "r" || e.key === "R") {
        orbit.targetAz = 0;
        orbit.targetEl = 0;
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      document.body.style.cursor = "";
    };
  }, [reduced]);

  /* ---------- smooth scroll + view choreography ---------- */
  useEffect(() => {
    const sections: SectionBox[] = collectSections();
    measureSections(sections);

    let lenis: Lenis | null = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      setLenis(lenis);
    }

    const target: ViewParams = { ...defaultView };
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    let activeIdx = -1;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      lenis?.raf(now);

      const centerY = window.scrollY + window.innerHeight * 0.5;
      computeTarget(sections, centerY, target);

      // opening dolly: sweep in from deep space on first load
      introClock.t = (now - t0) / 1000;
      if (!reduced) {
        const p = Math.min(1, Math.max(0, (introClock.t - 1.1) / 4.4));
        const e = 1 - Math.pow(1 - p, 3);
        target.distance *= 1 + 2.6 * (1 - e);
      }

      dampView(target, dt, 3.0);

      let idx = 0;
      for (let i = 0; i < sections.length; i++) {
        if (centerY >= sections[i].top) idx = i;
      }
      if (idx !== activeIdx) {
        activeIdx = idx;
        setActive(idx);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => measureSections(sections);
    window.addEventListener("resize", onResize);
    const onFonts = () => measureSections(sections);
    document.fonts?.addEventListener?.("loadingdone", onFonts);

    // debug hook (harmless in production; used by the visual test harness)
    (window as unknown as { __bteh?: unknown }).__bteh = {
      sections,
      currentView,
      viewOverrides,
      debugUniforms,
      debugScene,
      setSceneLevel: debugScene.setLevel,
      get scrollY() {
        return window.scrollY;
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
      setLenis(null);
      lenis?.destroy();
      delete (window as unknown as { __bteh?: unknown }).__bteh;
    };
  }, [reduced]);

  return (
    <div className="relative bg-black text-bone">
      {webgl ? (
        <BlackHoleScene reduced={reduced} />
      ) : (
        <CssStarfield />
      )}

      <SiteHeader active={Math.max(0, active)} />
      <ProgressRail active={Math.max(0, active)} onJump={scrollToId} />

      <main className="relative z-10">
        <Hero />
        <Genesis />
        <Anatomy />
        <Physics />
        <Monsters />
        <Descent />
        <Simulator />
        <Mysteries />
        <Finale />
      </main>

      {/* loading veil */}
      <div
        aria-hidden={loaded}
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-[1200ms] ${
          loaded ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="text-center">
          <p className="label">Beyond the event horizon</p>
          <div className="mx-auto mt-6 h-px w-56 overflow-hidden bg-bone/15">
            <div className="loadbar h-full w-full bg-plasma" />
          </div>
        </div>
      </div>
    </div>
  );
}
