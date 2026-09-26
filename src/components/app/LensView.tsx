import { useState } from "react";
import { ChevronDown, ShieldAlert } from "lucide-react";
import { authorById, lensAiStartup, type HistoryEntry } from "@/data/mock";
import { Monogram } from "@/components/landing/Monogram";
import { Prose } from "./Prose";

export function LensView({ entry }: { entry: HistoryEntry }) {
  const [open, setOpen] = useState(false);
  const a = authorById(entry.authors[0]!)!;
  const lens = lensAiStartup;
  const last = a.name.split(" ").pop();
  return (
    <>
      <div className="flex items-center gap-3">
        <Monogram initials={a.monogram} active />
        <div className="min-w-0">
          <p className="font-serif text-lg">{a.name}</p>
          <p className="text-xs text-gold">{a.corpus}</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{entry.question}</h1>

      <div className="mt-8 flex gap-3 rounded-[8px] border border-terracotta/60 bg-panel p-5">
        <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
        <p className="font-serif text-lg leading-relaxed text-ink">{lens.refusal}</p>
      </div>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-6 flex w-full items-center justify-between rounded-[4px] border border-hairline px-4 py-3 text-left text-sm font-medium text-ink transition-colors hover:border-ink-muted"
      >
        Apply {last}'s principles to this
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-6 animate-fade-in space-y-8">
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Part I · What {last} wrote</p>
            <ol className="mt-4 space-y-4">
              {lens.wrote.map((p, i) => (
                <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] font-serif text-lg leading-relaxed text-ink-secondary">
                  <span className="font-sans text-xs text-ink-muted pt-1.5">0{i + 1}</span>
                  <span><Prose fragments={p} /></span>
                </li>
              ))}
            </ol>
          </section>
          <section className="rounded-[8px] border border-gold/40 bg-gold/10 p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">Part II · Mímir's application — not {last}'s opinion</p>
            <ul className="mt-4 space-y-4">
              {lens.application.map((x) => (
                <li key={x.principle} className="text-base leading-relaxed text-ink-secondary">
                  <span className="font-semibold text-ink">{x.principle}. </span>{x.text}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
