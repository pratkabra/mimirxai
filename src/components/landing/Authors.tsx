import { ChevronRight } from "lucide-react";
import { authors } from "./data";
import { Reveal } from "./Reveal";

export function Authors() {
  return (
    <section id="authors" className="w-full border-b border-hairline">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <Reveal className="mb-16 flex flex-col justify-between border-b border-hairline pb-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
              Indexed Thinkers
            </span>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
              Who you can ask
            </h2>
          </div>
          <div className="mt-4 text-xs font-medium uppercase tracking-[0.05em] text-ink-muted md:mt-0">
            5 Authors · 785 Published Works
          </div>
        </Reveal>

        <div className="divide-y divide-hairline border-b border-t border-hairline">
          {authors.map((a, i) => (
            <Reveal
              key={a.monogram}
              delay={i * 70}
              className="group flex flex-col justify-between gap-4 px-4 py-7 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-panel md:flex-row md:items-center"
            >

              <div className="flex items-center gap-5 md:w-1/3">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-ground font-serif text-sm font-medium transition-colors ${
                    a.primary
                      ? "border-terracotta text-terracotta"
                      : "border-hairline text-ink-secondary group-hover:border-terracotta group-hover:text-terracotta"
                  }`}
                >
                  {a.monogram}
                </span>
                <div>
                  <h3 className="font-serif text-xl font-normal text-ink">{a.name}</h3>
                  <span className="text-xs uppercase tracking-[0.04em] text-ink-muted">
                    {a.house}
                  </span>
                </div>
              </div>
              <div className="font-serif text-sm text-ink-secondary md:w-1/3">{a.topics}</div>
              <div className="flex items-center justify-between gap-6 text-xs text-ink-muted md:w-1/3 md:justify-end">
                <span className="tracking-[0.04em]">{a.corpus}</span>
                <ChevronRight className="h-5 w-5 transition-colors group-hover:text-terracotta" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
