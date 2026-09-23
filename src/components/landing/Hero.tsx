import { Monogram } from "./Monogram";

const satellites = [
  { initials: "PG", name: "P. Graham", position: "top-6 left-6" },
  { initials: "MA", name: "M. Andreessen", position: "top-6 right-8" },
  { initials: "SA", name: "S. Altman", position: "bottom-6 left-8" },
  { initials: "NR", name: "N. Ravikant", position: "bottom-6 right-8" },
];

export function Hero() {
  return (
    <section id="top" className="w-full border-b border-hairline">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-28">
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-terracotta" />
            <span className="text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
              Primary Literature Search
            </span>
          </div>
          <h1 className="mb-8 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Ask Buffett
            <br />
            <span className="text-ink-secondary">about inflation.</span>
            <br />
            <span className="italic text-terracotta">Get the 1979 letter.</span>
          </h1>
          <p className="max-w-[38rem] font-serif text-xl font-normal leading-relaxed text-ink-secondary">
            Real questions answered directly from what thinkers actually wrote. Every claim
            links to the verified page, paragraph, and archival source.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-[0.04em] text-ink-muted">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              <span className="text-ink-secondary">785 Published Works Indexed</span>
            </div>
            <span className="text-hairline">/</span>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink-muted" />
              <span>No Hallucinations or Synthetic Voices</span>
            </div>
          </div>
        </div>

        <div className="relative flex min-h-[420px] items-center justify-center lg:col-span-5">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-[360px] w-[360px] rounded-full border border-hairline/60" />
            <div className="absolute h-[260px] w-[260px] rounded-full border border-hairline/80" />
            <div className="absolute h-[160px] w-[160px] rounded-full border border-hairline" />
          </div>
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full stroke-hairline"
            strokeWidth={1}
          >
            <line strokeDasharray="3 3" x1="22%" x2="50%" y1="26%" y2="50%" />
            <line strokeDasharray="3 3" x1="78%" x2="50%" y1="24%" y2="50%" />
            <line strokeDasharray="3 3" x1="50%" x2="24%" y1="50%" y2="78%" />
            <line strokeDasharray="3 3" x1="50%" x2="76%" y1="50%" y2="76%" />
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <Monogram initials="WB" size="lg" active />
            <span className="mt-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink">
              Warren Buffett
            </span>
            <span className="font-serif text-[11px] italic text-ink-muted">
              Shareholder Letters 1977–2023
            </span>
          </div>

          {satellites.map((s) => (
            <div
              key={s.initials}
              className={`absolute z-10 flex flex-col items-center ${s.position}`}
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-panel font-serif text-sm font-medium text-ink-secondary">
                {s.initials}
              </span>
              <span className="mt-1 text-[10px] uppercase tracking-[0.05em] text-ink-muted">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
