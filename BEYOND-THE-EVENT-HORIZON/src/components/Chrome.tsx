import { SECTION_IDS, type SectionId } from "../three/choreography";
import { scrollToId } from "../lib/scroll";

const LABELS: Record<SectionId, string> = {
  void: "The Void",
  genesis: "Genesis",
  anatomy: "Anatomy",
  physics: "Physics",
  monsters: "The Monsters",
  descent: "The Descent",
  simulator: "Simulator",
  mysteries: "Mysteries",
  finale: "Transmission",
};

export function SiteHeader({ active }: { active: number }) {
  const id = SECTION_IDS[active] ?? SECTION_IDS[0];
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between px-5 py-5 md:px-9 md:py-7">
      <button
        onClick={() => scrollToId("void")}
        className="pointer-events-auto cursor-pointer text-left"
        aria-label="Back to the beginning"
      >
        <span className="label !tracking-[0.34em] !text-[0.6rem] text-bone/70 transition-colors hover:text-bone md:!text-[0.66rem]">
          Beyond the Event Horizon
        </span>
      </button>

      <div className="flex items-center gap-4">
        <span
          className="label !tracking-[0.28em] text-bone/55"
          aria-live="polite"
        >
          {LABELS[id]}
        </span>
        <span className="font-mono text-[0.62rem] tracking-[0.2em] text-bone/40">
          {String(active + 1).padStart(2, "0")}
          <span className="text-bone/25"> / 09</span>
        </span>
      </div>
    </header>
  );
}

export function ProgressRail({
  active,
  onJump,
}: {
  active: number;
  onJump: (id: string) => void;
}) {
  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex"
    >
      {SECTION_IDS.map((id, i) => {
        const isActive = i === active;
        return (
          <button
            key={id}
            onClick={() => onJump(id)}
            aria-label={`Go to ${LABELS[id]}`}
            aria-current={isActive ? "true" : undefined}
            className="group flex cursor-pointer items-center gap-3 outline-none"
          >
            <span
              className={`font-mono text-[0.55rem] tracking-[0.22em] uppercase transition-all duration-500 ${
                isActive
                  ? "translate-x-0 text-bone/85 opacity-100"
                  : "translate-x-2 text-bone/50 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              }`}
            >
              {LABELS[id]}
            </span>
            <span
              className={`block h-px transition-all duration-500 ${
                isActive
                  ? "w-8 bg-plasma"
                  : "w-4 bg-bone/30 group-hover:w-6 group-hover:bg-bone/70 group-focus-visible:w-6 group-focus-visible:bg-bone/70"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
