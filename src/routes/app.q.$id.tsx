import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck } from "lucide-react";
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
    <article key={id} className="mx-auto max-w-[72ch] animate-fade-in px-6 py-12 lg:py-16">
      {entry.kind === "compare" ? (
        <CompareView entry={entry} />
      ) : entry.kind === "lens" ? (
        <LensView entry={entry} />
      ) : (
        <SingleAnswer authorId={entry.authors[0]!} question={entry.question} />
      )}
      <ol className="mt-10 space-y-2 border-t border-hairline pt-6 text-sm xl:hidden">
        {sources.map((s) => (
          <li key={`${s.author}-${s.n}`} className="text-ink-muted">
            <span className="text-gold">[{s.n}]</span> {authorById(s.author)!.name}, {s.title}, {s.year} ·{" "}
            <a href={s.url} target="_blank" rel="noreferrer" className="text-ink-secondary hover:text-terracotta">Read original ↗</a>
          </li>
        ))}
      </ol>
      <div className="mt-12">
        <AskBox key={id} defaultAuthors={entry.authors} placeholder="Ask another question" />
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
