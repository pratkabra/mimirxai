import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function Refusal() {
  return (
    <section className="w-full border-b border-hairline bg-well">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="border-l-2 border-hairline py-2 pl-6 transition-colors hover:border-terracotta lg:col-span-5">
            <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
              Where Most AI Fails
            </span>
            <p className="font-serif text-2xl leading-snug text-ink-muted line-through sm:text-3xl">
              “How would Warren Buffett rate my seed-stage AI startup?”
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-[4px] border border-hairline bg-panel-high px-2.5 py-1 text-[11px] text-ink-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-ink-muted" />
              <span>Never discussed by the author</span>
            </div>
          </Reveal>

          <div className="hidden justify-center lg:col-span-1 lg:flex">
            <div className="h-28 w-px bg-hairline" />
          </div>

          <Reveal delay={120} className="flex flex-col justify-center lg:col-span-6">
            <span className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
              Honest Retrieval
            </span>
            <p className="mb-6 font-serif text-xl font-normal leading-relaxed text-ink sm:text-2xl">
              Warren Buffett has never written about AI startups. Rather than guessing or
              hallucinating on his behalf, Mímir gives you what he actually said about
              investing in technologies he doesn’t understand — with his 1996 letter on staying inside a circle of competence linked directly.
            </p>
            <button
              type="button"
              className="group inline-flex items-center gap-2 self-start text-xs font-semibold uppercase tracking-[0.05em] text-terracotta transition-colors hover:text-ink"
            >
              <span className="border-b border-terracotta/50 pb-0.5 group-hover:border-ink">
                Read: 1996 letter on the circle of competence
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="mt-8 border-t border-hairline pt-6">
              <p className="font-serif text-sm italic text-ink-muted">
                When an author never addressed a topic, Mímir says so. No synthetic opinions,
                no manufactured quotes.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
