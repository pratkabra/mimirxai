import { authorById, authorByName } from "@/lib/content";
import type { HistoryEntry } from "@/lib/types";
import { Monogram } from "@/components/landing/Monogram";
import { Prose } from "./Prose";
import { InferredLabel } from "./InferredLabel";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");
const initials = (name: string) => authorByName(name)?.monogram ?? name.split(" ").map((w) => w[0]).join("").slice(0, 2);

export function CompareView({ entry }: { entry: HistoryEntry }) {
  const { agree, diverge } = entry.response;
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
      <InferredLabel entry={entry} />

      {agree && agree.length > 0 && (
        <section className="mt-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Where they agree</p>
          <p className="mt-3 font-serif text-lg leading-relaxed text-ink-secondary"><Prose fragments={agree} /></p>
        </section>
      )}

      {diverge && diverge.length > 0 && (
        <section className="mt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Where they diverge</p>
          <div className="sticky top-0 z-10 -mx-4 mt-3 flex gap-2 overflow-x-auto border-b border-hairline bg-ground px-4 py-2 md:hidden">
            {diverge.map((d) => (
              <a
                key={d.author}
                href={`#cmp-${slug(d.author)}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(`cmp-${slug(d.author)}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border border-hairline px-2 text-xs text-ink-secondary active:border-terracotta"
              >
                <Monogram initials={initials(d.author)} size="sm" />
                {d.author}
              </a>
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {diverge.map((d) => (
              <div key={d.author} id={`cmp-${slug(d.author)}`} className="scroll-mt-16 rounded-[8px] border border-hairline bg-panel p-5">
                <div className="flex items-center gap-3">
                  <Monogram initials={initials(d.author)} size="sm" />
                  <p className="min-w-0 font-serif text-base">{d.author}</p>
                </div>
                {d.stance && <p className="mt-4 text-sm font-medium leading-relaxed text-gold">{d.stance}</p>}
                {d.body.length > 0 ? (
                  <p className="mt-2 font-serif text-base leading-relaxed text-ink-secondary"><Prose fragments={d.body} /></p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
