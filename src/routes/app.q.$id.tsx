import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck } from "lucide-react";
import { authorById } from "@/lib/content";
import { useSession } from "@/lib/session";
import type { HistoryEntry } from "@/lib/types";
import { AskBox } from "@/components/app/AskBox";
import { CompareView } from "@/components/app/CompareView";
import { LensView, RefusalView } from "@/components/app/LensView";
import { Prose } from "@/components/app/Prose";
import { InferredLabel } from "@/components/app/InferredLabel";
import { SourceList } from "@/components/app/Sources";
import { Monogram } from "@/components/landing/Monogram";

export const Route = createFileRoute("/app/q/$id")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Answer — Mímir" },
      { name: "description", content: "A sourced answer built only from what the author published." },
      { property: "og:title", content: "Answer — Mímir" },
      { property: "og:description", content: "A sourced answer built only from what the author published." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnswerView,
  notFoundComponent: Missing,
});

function Missing() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="font-serif text-2xl">This question isn't in your history.</p>
      <Link to="/app" className="mt-4 inline-block text-sm text-terracotta">Ask a new question</Link>
    </div>
  );
}

function AnswerView() {
  const { id } = Route.useParams();
  const { history, authReady } = useSession();
  const entry = history.find((h) => h.id === id);
  if (!entry) return authReady ? <Missing /> : null;

  return (
    <article key={id} className="mx-auto max-w-[72ch] animate-fade-in px-4 pt-8 sm:px-6 sm:py-12 lg:py-16">
      {entry.kind === "compare" ? (
        <CompareView entry={entry} />
      ) : entry.kind === "not_addressed" ? (
        <RefusalView entry={entry} />
      ) : entry.kind === "lens" ? (
        <LensView entry={entry} />
      ) : (
        <SingleAnswer entry={entry} />
      )}
      <section className="mt-10 border-t border-hairline pt-6 xl:hidden">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources</p>
        <SourceList sources={entry.sources} variant="inline" />
        {entry.lens && entry.lens.sources.length > 0 && (
          <>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources for the principles</p>
            <SourceList sources={entry.lens.sources} prefix="lsrc" variant="inline" />
          </>
        )}
      </section>
      <div className="sticky bottom-0 -mx-4 mt-8 border-t border-hairline bg-ground px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:mt-12 sm:border-0 sm:bg-transparent sm:p-0">
        <AskBox key={id} defaultAuthors={entry.authors} placeholder="Ask another question" compact />
      </div>
    </article>
  );
}

function SingleAnswer({ entry }: { entry: HistoryEntry }) {
  const author = authorById(entry.authors[0]!)!;
  const n = entry.sources.length;
  return (
    <>
      <div className="flex items-center gap-3">
        <Monogram initials={author.monogram} active />
        <div className="min-w-0">
          <p className="font-serif text-lg">{author.name}</p>
          <p className="text-xs text-gold">{author.corpus}</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{entry.question}</h1>
      <InferredLabel entry={entry} />
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
        <BadgeCheck className="h-4 w-4 text-gold" /> Drawn from {n} published source{n === 1 ? "" : "s"}
      </p>
      <div className="mt-8 space-y-6 font-serif text-lg leading-relaxed text-ink-secondary">
        {(entry.response.paragraphs ?? []).map((p, i) => <p key={i}><Prose fragments={p} /></p>)}
      </div>
    </>
  );
}
