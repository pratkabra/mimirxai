import { CheckCircle2 } from "lucide-react";
import { answersByAuthor, authorById, compareRaiseEarly, type CompareAnswer, type HistoryEntry } from "@/data/mock";
import { Monogram } from "@/components/landing/Monogram";
import { Prose } from "./Prose";

function resolve(e: HistoryEntry): CompareAnswer {
  if (e.id === "raise-early") return compareRaiseEarly;
  // Mock fallback: build divergence cards from each author's stock answer.
  return {
    agree: [{ kind: "text", text: "Where their published writing overlaps on this question, Mímir will set out the common ground here, with each point linked to both sources." }],
    points: [],
    diverge: e.authors.map((a) => ({ author: a, stance: authorById(a)!.topics, label: authorById(a)!.name, body: answersByAuthor[a].paragraphs[0]! })),
    sources: e.authors.flatMap((a) => answersByAuthor[a].sources),
  };
}

export function CompareView({ entry }: { entry: HistoryEntry }) {
  const c = resolve(entry);
  const names = entry.authors.map((a) => authorById(a)!.name).join(" & ");
  return (
    <>
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {entry.authors.map((a) => <Monogram key={a} initials={authorById(a)!.monogram} active />)}
        </div>
        <div className="min-w-0">
          <p className="font-serif text-lg">{names}</p>
          <p className="text-xs text-gold">Comparison · {entry.authors.length} thinkers</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{entry.question}</h1>

      <section className="mt-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Where they agree</p>
        <p className="mt-3 font-serif text-lg leading-relaxed text-ink-secondary"><Prose fragments={c.agree} /></p>
        {c.points.length > 0 && (
          <ul className="mt-4 space-y-2">
            {c.points.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-ink"><CheckCircle2 className="h-4 w-4 text-gold" />{p}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Where they diverge</p>
        <div className="sticky top-0 z-10 -mx-4 mt-3 flex gap-2 overflow-x-auto border-b border-hairline bg-ground px-4 py-2 md:hidden">
          {c.diverge.map((d) => (
            <a
              key={d.author}
              href={`#cmp-${d.author}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`cmp-${d.author}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border border-hairline px-2 text-xs text-ink-secondary active:border-terracotta"
            >
              <Monogram initials={authorById(d.author)!.monogram} size="sm" />
              {authorById(d.author)!.name}
            </a>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {c.diverge.map((d) => {
            const a = authorById(d.author)!;
            return (
              <div key={d.author} id={`cmp-${d.author}`} className="scroll-mt-16 rounded-[8px] border border-hairline bg-panel p-5">
                <div className="flex items-center gap-3">
                  <Monogram initials={a.monogram} size="sm" />
                  <div className="min-w-0">
                    <p className="font-serif text-base">{a.name}</p>
                    <p className="truncate text-xs text-gold">{d.stance}</p>
                  </div>
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{d.label}</p>
                <p className="mt-2 font-serif text-base leading-relaxed text-ink-secondary"><Prose fragments={d.body} /></p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
