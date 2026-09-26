import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck } from "lucide-react";
import { answersByAuthor, authorById } from "@/data/mock";
import { useSession } from "@/lib/session";
import { AskBox } from "@/components/app/AskBox";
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
  const author = authorById(entry.author)!;
  const answer = answersByAuthor[entry.author];

  return (
    <article key={id} className="mx-auto max-w-[72ch] animate-fade-in px-6 py-12 lg:py-16">
      <div className="flex items-center gap-3">
        <Monogram initials={author.monogram} active />
        <div className="min-w-0">
          <p className="font-serif text-lg">{author.name}</p>
          <p className="text-xs text-gold">{author.corpus}</p>
        </div>
      </div>
      <h1 className="mt-8 font-serif text-3xl font-medium leading-tight tracking-tight md:text-4xl">{entry.question}</h1>
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
        <BadgeCheck className="h-4 w-4 text-gold" /> Built from {answer.sources.length} published source{answer.sources.length > 1 ? "s" : ""}
      </p>
      <div className="mt-8 space-y-6 font-serif text-lg leading-relaxed text-ink-secondary">
        {answer.paragraphs.map((p, i) => (
          <p key={i}>
            {p.map((f, j) =>
              f.kind === "text" ? (
                <span key={j}>{f.text}</span>
              ) : f.kind === "quote" ? (
                <span key={j} className="text-terracotta">{f.text}</span>
              ) : (
                <sup key={j} className="ml-0.5 font-sans text-xs text-gold">[{f.n}]</sup>
              ),
            )}
          </p>
        ))}
      </div>
      <ol className="mt-10 space-y-2 border-t border-hairline pt-6 text-sm xl:hidden">
        {answer.sources.map((s) => (
          <li key={s.n} className="text-ink-muted">
            <span className="text-gold">[{s.n}]</span> {s.title}, {s.year} ·{" "}
            <a href={s.url} target="_blank" rel="noreferrer" className="text-ink-secondary hover:text-terracotta">Read original ↗</a>
          </li>
        ))}
      </ol>
      <div className="mt-12">
        <AskBox key={id} defaultAuthor={entry.author} placeholder="Ask another question" />
      </div>
    </article>
  );
}
