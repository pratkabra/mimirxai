import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { answersByAuthor, authorById, sourcesFor } from "@/data/mock";
import { useSession } from "@/lib/session";
import { AskBox } from "@/components/app/AskBox";
import { CompareView } from "@/components/app/CompareView";
import { LensView } from "@/components/app/LensView";
import { Prose } from "@/components/app/Prose";
import { Monogram } from "@/components/landing/Monogram";

export const Route = createFileRoute("/app/q/$id")({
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
  const { history } = useSession();
  const entry = history.find((h) => h.id === id);
  if (!entry) return <Missing />;
  const sources = sourcesFor(entry);

  return (
    <article key={id} className="mx-auto max-w-[72ch] animate-fade-in px-4 pt-8 sm:px-6 sm:py-12 lg:py-16">
      {entry.kind === "compare" ? (
        <CompareView entry={entry} />
      ) : entry.kind === "lens" ? (
        <LensView entry={entry} />
      ) : (
        <SingleAnswer authorId={entry.authors[0]!} question={entry.question} />
      )}
      <section className="mt-10 border-t border-hairline pt-6 xl:hidden">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources</p>
        <ul className="mt-3 space-y-3">
          {sources.map((s) => (
            <li key={`${s.author}-${s.n}`} id={`src-${s.n}`} className="scroll-mt-20">
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-3 rounded-[8px] border border-hairline bg-panel p-4 transition-colors hover:border-terracotta active:border-terracotta"
              >
                <span className="min-w-0">
                  <span className="text-xs text-gold">[{s.n}] {authorById(s.author)!.name} · {s.year}</span>
                  <span className="mt-1 block font-serif text-base leading-snug text-ink">{s.title}</span>
                </span>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="sticky bottom-0 -mx-4 mt-8 border-t border-hairline bg-ground px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:mt-12 sm:border-0 sm:bg-transparent sm:p-0">
        <AskBox key={id} defaultAuthors={entry.authors} placeholder="Ask another question" compact />
      </div>
    </article>
  );
}

function SingleAnswer({ authorId, question }: { authorId: keyof typeof answersByAuthor; question: string }) {
  const author = authorById(authorId)!;
  const answer = answersByAuthor[authorId];
  return (
    <>
      <div className="flex items-center gap-3">
        <Monogram initials={author.monogram} active />
        <div className="min-w-0">
          <p className="font-serif text-lg">{author.name}</p>
          <p className="text-xs text-gold">{author.corpus}</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{question}</h1>
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
        <BadgeCheck className="h-4 w-4 text-gold" /> Built from {answer.sources.length} published source{answer.sources.length > 1 ? "s" : ""}
      </p>
      <div className="mt-8 space-y-6 font-serif text-lg leading-relaxed text-ink-secondary">
        {answer.paragraphs.map((p, i) => <p key={i}><Prose fragments={p} /></p>)}
      </div>
    </>
  );
}
