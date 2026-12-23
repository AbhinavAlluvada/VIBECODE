import { scrollToId } from "../lib/scroll";

export default function Finale() {
  return (
    <section
      id="finale"
      data-section="finale"
      className="relative flex min-h-[150vh] flex-col justify-center"
    >
      <div className="sticky top-0 flex min-h-screen flex-col items-center justify-center px-6 py-32 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_55%,rgba(0,0,0,0.72),transparent_78%)]" />

        <div className="relative z-10 flex flex-col items-center">
          <p className="label reveal">09 — The final transmission</p>

          <h2 className="display mt-10 text-bone">
            <span
              className="reveal block text-[clamp(1.9rem,5vw,4.2rem)] leading-[1.15] tracking-[0.04em]"
              style={{ transitionDelay: "0.15s" }}
            >
              WE ARE MADE OF QUESTIONS.
            </span>
            <span
              className="reveal mt-4 block max-w-[22ch] text-[clamp(1.5rem,3.6vw,3rem)] leading-[1.25] font-light italic md:max-w-none"
              style={{ transitionDelay: "0.55s" }}
            >
              The universe is made of answers we have not found.
            </span>
          </h2>

          <div
            className="reveal mt-10 h-px w-[min(70vw,480px)] bg-gradient-to-r from-transparent via-bone/40 to-transparent"
            style={{ transitionDelay: "0.9s" }}
          />

          <p
            className="reveal mt-8 max-w-[54ch] text-[0.95rem] leading-relaxed font-light text-bone/60"
            style={{ transitionDelay: "1.05s" }}
          >
            Somewhere past this boundary, our equations end and the questions
            begin. Keep looking.
          </p>

          <button
            onClick={() => scrollToId("void")}
            className="reveal mt-12 cursor-pointer border border-bone/25 px-8 py-3.5 font-mono text-[0.6rem] tracking-[0.34em] uppercase text-bone/75 transition-all duration-500 hover:border-plasma hover:text-gold focus-visible:ring-1 focus-visible:ring-plasma focus-visible:outline-none"
            style={{ transitionDelay: "1.25s" }}
          >
            Begin again
          </button>
        </div>

        {/* footer */}
        <footer className="absolute inset-x-0 bottom-0 z-10 px-6 pb-7 md:px-12">
          <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-4 border-t border-bone/10 pt-6 md:flex-row">
            <p className="font-mono text-[0.55rem] tracking-[0.2em] text-bone/35 uppercase">
              Beyond the event horizon · real-time geodesic raymarcher ·
              WebGL2
            </p>
            <nav className="flex gap-6" aria-label="Documentation">
              <a
                href="./REFERENCES.md"
                className="font-mono text-[0.55rem] tracking-[0.2em] text-bone/45 uppercase transition-colors hover:text-gold"
              >
                References
              </a>
              <a
                href="./README.md"
                className="font-mono text-[0.55rem] tracking-[0.2em] text-bone/45 uppercase transition-colors hover:text-gold"
              >
                About
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </section>
  );
}
