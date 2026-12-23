type Mystery = {
  n: string;
  title: string;
  status: string;
  tone: "open" | "predicted" | "expected";
  body: string;
  settle: string;
};

const MYSTERIES: Mystery[] = [
  {
    n: "01",
    title: "The information paradox",
    status: "Open problem",
    tone: "open",
    body: "Quantum mechanics says information is never destroyed. Hawking's calculation says a black hole evaporates into perfectly thermal radiation — which carries no record of what fell in. Both cannot be right. This clash sits at the joint between general relativity and quantum theory, unresolved since 1975.",
    settle: "Would be settled by: a derivation showing where the information is encoded — or proof that unitarity fails.",
  },
  {
    n: "02",
    title: "Hawking radiation",
    status: "Predicted · never observed",
    tone: "predicted",
    body: "In 1974 Stephen Hawking showed that quantum fields near the horizon produce thermal radiation at T = ħc³/8πGMk_B. For a stellar-mass hole that is about 60 nanokelvin — colder than the cosmic microwave background. The prediction is near-universal in theoretical physics; the signal has never been detected.",
    settle: "Would be settled by: any direct detection, or an analogue laboratory measurement that isolates the same mechanism.",
  },
  {
    n: "03",
    title: "Singularities",
    status: "Expected to be resolved",
    tone: "expected",
    body: "General relativity predicts its own collapse: a point of infinite density where geodesics end and time stops. Almost no physicist believes infinity is physical. It is read as a signal that the theory has been pushed past its domain — but nothing yet replaces it.",
    settle: "Would be settled by: a theory that resolves the core into a finite, well-defined state.",
  },
  {
    n: "04",
    title: "Quantum gravity",
    status: "No confirmed theory",
    tone: "open",
    body: "General relativity and quantum mechanics are each spectacularly successful and mutually incompatible at the Planck scale (10⁻³⁵ m). String theory, loop quantum gravity and other programmes offer mathematical frameworks — none has produced a testable, confirmed prediction about black-hole interiors.",
    settle: "Would be settled by: a single experiment or observation that only one candidate theory can explain.",
  },
  {
    n: "05",
    title: "The fate of information",
    status: "Active research frontier",
    tone: "open",
    body: "If information escapes, how? Possibilities proposed over five decades: encoded on the horizon, leaked in subtle correlations across the radiation, carried by remnants, or exported in soft hair. Calculations of the Page curve using 'island' surfaces (2019–2020) suggest information does leave — the mechanism and its observable consequences remain contested.",
    settle: "Would be settled by: computing the exact evaporation endpoint from first principles — and knowing what to look for.",
  },
];

const TONE: Record<Mystery["tone"], string> = {
  open: "border-ice/35 text-ice/80",
  predicted: "border-gold/35 text-gold/85",
  expected: "border-plasma/35 text-plasma/85",
};

export default function Mysteries() {
  return (
    <section
      id="mysteries"
      data-section="mysteries"
      className="relative flex min-h-screen items-center py-32 md:py-44"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_100%,rgba(0,0,0,0.92),rgba(0,0,0,0.6)_55%,transparent_85%)]" />

      <div className="relative mx-auto w-full max-w-[1500px] px-6 md:px-14">
        <div className="max-w-[760px]">
          <p className="label reveal">08 — Unknowns</p>
          <h2 className="display reveal mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-bone">
            The unsolved <span className="italic text-plasma">mysteries</span>
          </h2>
          <p className="prose-space reveal mt-6">
            Black holes are where our two best theories of nature refuse to
            agree. Everything in this section is unresolved — presented as
            open questions, not settled facts.
          </p>
        </div>

        <ol className="mt-16 border-t border-bone/12">
          {MYSTERIES.map((m) => (
            <li
              key={m.n}
              className="reveal group border-b border-bone/12 py-8 md:py-10"
            >
              <div className="grid gap-5 md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
                <span className="font-mono text-[0.62rem] tracking-[0.24em] text-bone/30">
                  {m.n}
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-2xl font-light text-bone transition-colors duration-500 group-hover:text-gold md:text-[1.9rem]">
                      {m.title}
                    </h3>
                    <span
                      className={`border px-2.5 py-1 font-mono text-[0.52rem] tracking-[0.16em] uppercase ${TONE[m.tone]}`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-4 max-w-[52ch] text-[0.92rem] leading-relaxed font-light text-bone/65">
                    {m.body}
                  </p>
                </div>

                <p className="border-l border-bone/12 pl-5 font-display text-[1.05rem] leading-relaxed font-light italic text-bone/55 md:text-[1.15rem]">
                  {m.settle}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="reveal mt-10 max-w-[74ch] text-[0.78rem] leading-relaxed font-light text-bone/40">
          Sources for these statements — Hawking (1974,1975), Penrose's
          singularity theorems, AMPS (2012), the Page curve and island
          calculations (2019–2020) — are listed in REFERENCES.md. No claim
          here is presented as established fact unless it is.
        </p>
      </div>
    </section>
  );
}
