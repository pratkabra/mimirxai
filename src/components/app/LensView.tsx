import { useState } from "react";
import { ChevronDown, Loader2, ShieldAlert } from "lucide-react";
import { authorById, lastName } from "@/lib/content";
import { useSession } from "@/lib/session";
import type { AnswerResponse, AuthorId, HistoryEntry } from "@/lib/types";
import { Monogram } from "@/components/landing/Monogram";
import { Prose } from "./Prose";

function AuthorHead({ entry }: { entry: HistoryEntry }) {
  const a = authorById(entry.authors[0]!)!;
  const many = entry.authors.length > 1;
  return (
    <>
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {entry.authors.map((id) => <Monogram key={id} initials={authorById(id)!.monogram} active />)}
        </div>
        <div className="min-w-0">
          <p className="font-serif text-lg">{entry.authors.map((id) => authorById(id)!.name).join(" & ")}</p>
          <p className="text-xs text-gold">{many ? `${entry.authors.length} thinkers` : a.corpus}</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{entry.question}</h1>
    </>
  );
}

/** "What X wrote" + "Mímir's application" — the principles lens body. */
export function LensBody({ response, author, prefix }: { response: AnswerResponse; author: AuthorId; prefix: string }) {
  const last = lastName(author);
  return (
    <div className="mt-6 animate-fade-in space-y-8">
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">Part I · What {last} wrote</p>
        <ol className="mt-4 space-y-4">
          {(response.wrote ?? []).map((p, i) => (
            <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] font-serif text-lg leading-relaxed text-ink-secondary">
              <span className="pt-1.5 font-sans text-xs text-ink-muted">0{i + 1}</span>
              <span><Prose fragments={p} prefix={prefix} /></span>
            </li>
          ))}
        </ol>
      </section>
      {(response.application?.length ?? 0) > 0 && (
        <section className="rounded-[8px] border border-gold/40 bg-gold/10 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">Part II · Mímir's application — not {last}'s opinion</p>
          <ul className="mt-4 space-y-4">
            {response.application!.map((x, i) => (
              <li key={i} className="text-base leading-relaxed text-ink-secondary">
                <span className="font-semibold text-ink">{x.principle}. </span>
                {x.text}
              </li>
            ))}
          </ul>
          {response.tension && <p className="mt-4 border-t border-gold/30 pt-4 text-sm leading-relaxed text-ink-secondary"><span className="font-semibold text-ink">Tension. </span>{response.tension}</p>}
        </section>
      )}
    </div>
  );
}

/** not_addressed answer: plain refusal, the closest thing they wrote, and an optional principles lens. */
export function RefusalView({ entry }: { entry: HistoryEntry }) {
  const { applyLens } = useSession();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const headline = entry.response.paragraphs?.[0] ?? [];
  const closest = entry.response.closest;
  const single = entry.authors.length === 1;
  const last = single ? lastName(entry.authors[0]!) : "";

  const onApply = async () => {
    if (entry.lens) return setOpen(!open);
    setBusy(true);
    setError(null);
    const err = await applyLens(entry.id);
    setBusy(false);
    if (err) setError(err);
  };

  return (
    <>
      <AuthorHead entry={entry} />
      <div className="mt-8 flex gap-3 rounded-[8px] border border-terracotta/60 bg-panel p-5">
        <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
        <div className="space-y-3">
          <p className="font-serif text-lg leading-relaxed text-ink"><Prose fragments={headline} /></p>
          {closest && closest.length > 0 && <p className="font-serif text-base leading-relaxed text-ink-secondary"><Prose fragments={closest} /></p>}
        </div>
      </div>

      {single && (
        <button
          type="button"
          aria-expanded={!!entry.lens && open}
          disabled={busy}
          onClick={onApply}
          className="mt-6 flex min-h-11 w-full items-center justify-between rounded-[4px] border border-hairline px-4 py-3 text-left text-sm font-medium text-ink transition-colors hover:border-ink-muted disabled:opacity-60"
        >
          {busy ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Reading {last}'s letters and essays…</span> : <>Apply {last}'s principles{entry.lens ? "" : " (uses 1 question)"}</>}
          <ChevronDown className={`h-4 w-4 transition-transform ${entry.lens && open ? "rotate-180" : ""}`} />
        </button>
      )}
      {error && <p className="mt-3 text-sm text-terracotta-light">{error}</p>}
      {entry.lens && open && <LensBody response={entry.lens.response} author={entry.authors[0]!} prefix="lsrc" />}
    </>
  );
}

/** A stored lens row from history (kind "lens"). */
export function LensView({ entry }: { entry: HistoryEntry }) {
  return (
    <>
      <AuthorHead entry={entry} />
      <LensBody response={entry.response} author={entry.authors[0]!} prefix="src" />
    </>
  );
}
