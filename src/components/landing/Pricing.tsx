import { Check, Minus } from "lucide-react";
import { Reveal } from "./Reveal";

export function Pricing() {
  return (
    <section id="pricing" className="w-full border-b border-hairline">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <Reveal className="mx-auto mb-16 max-w-xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
            Access Plans
          </span>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Simple, honest pricing
          </h2>
          <p className="mt-3 font-serif text-sm text-ink-muted">
            Free forever for daily reading. No credit card required.
          </p>
        </Reveal>

        <div className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-hairline rounded-[8px] border border-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
          <Reveal className="flex flex-col justify-between bg-ground p-8 transition-colors hover:bg-panel lg:p-12">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
                  Standard
                </span>
                <span className="rounded-[4px] border border-hairline px-2.5 py-0.5 text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                  Free forever
                </span>
              </div>
              <h3 className="mb-2 font-serif text-3xl font-normal text-ink">Free</h3>
              <p className="mb-8 font-serif text-sm text-ink-muted">
                Thoughtful search for readers, students, and independent thinkers.
              </p>
              <div className="mb-8 font-serif text-4xl text-ink">
                $0{" "}
                <span className="font-sans text-xs uppercase tracking-[0.05em] text-ink-muted">
                  / month
                </span>
              </div>
              <div className="space-y-3.5 border-t border-hairline pt-6">
                {[
                  "5 verified inquiries per day",
                  "Verbatim citations with exact folio & page links",
                  "Full access to all 5 core authors",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <Check className="h-4 w-4 shrink-0 text-ink-muted" />
                    <span className="text-sm text-ink">{item}</span>
                  </div>
                ))}
                <div className="flex items-center gap-3 text-ink-muted">
                  <Minus className="h-4 w-4 shrink-0" />
                  <span className="text-sm">Personal inquiry notebook</span>
                </div>
              </div>
            </div>
            <div className="mt-10">
              <button
                type="button"
                className="w-full rounded-[4px] border border-ink-muted py-3 text-xs font-semibold uppercase tracking-[0.05em] text-ink transition-colors hover:border-ink"
              >
                Continue Free
              </button>
            </div>
          </Reveal>

          <Reveal delay={120} className="flex flex-col justify-between bg-panel p-8 lg:p-12">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
                  Unlimited
                </span>
                <span className="rounded-[4px] border border-terracotta px-2.5 py-0.5 text-[11px] uppercase tracking-[0.04em] text-terracotta">
                  Recommended
                </span>
              </div>
              <h3 className="mb-2 font-serif text-3xl font-normal text-ink">Pro</h3>
              <p className="mb-8 font-serif text-sm text-ink-muted">
                Unbounded inquiries with personal notebook and dossier exports.
              </p>
              <div className="mb-8 font-serif text-4xl text-terracotta">
                $9{" "}
                <span className="font-sans text-xs uppercase tracking-[0.05em] text-ink-muted">
                  / month
                </span>
              </div>
              <div className="space-y-3.5 border-t border-hairline pt-6">
                {[
                  "Unlimited verified inquiries",
                  "Personal inquiry notebook & saved citations",
                  "Cross-author comparative dialectics",
                  "Export to Markdown, BibTeX, and PDF",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <Check className="h-4 w-4 shrink-0 text-terracotta" />
                    <span className="text-sm text-ink">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-10">
              <button
                type="button"
                className="w-full rounded-[4px] bg-terracotta py-3 text-xs font-semibold uppercase tracking-[0.05em] text-on-terracotta transition-colors hover:bg-terracotta-deep"
              >
                Start Free Trial
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
