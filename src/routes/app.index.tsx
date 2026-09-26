import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { authorById, starterQuestions } from "@/data/mock";
import { useSession } from "@/lib/session";
import { AskBox } from "@/components/app/AskBox";
import { Monogram } from "@/components/landing/Monogram";

const title = "Workspace — Mímir";
const description = "Ask a founder or investor a question and get an answer built only from what they published.";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmptyState,
});

function EmptyState() {
  const { ask } = useSession();
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 lg:py-24">
      <h1 className="font-serif text-4xl font-medium tracking-tight md:text-5xl">What would you like to ask?</h1>
      <p className="mt-3 font-serif text-lg text-ink-secondary">Each answer is built only from what the author published, with every claim linked to its source.</p>
      <div className="mt-10">
        <AskBox placeholder="Ask a question…" />
      </div>
      <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Start with one of these</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {starterQuestions.map((s) => (
          <li key={s.question}>
            <button
              type="button"
              onClick={() => {
                const id = ask([s.author], s.question);
                if (id) navigate({ to: "/app/q/$id", params: { id } });
              }}
              className="flex h-full w-full items-start gap-3 rounded-[8px] border border-hairline bg-panel p-4 text-left transition-colors hover:border-ink-muted"
            >
              <Monogram initials={authorById(s.author)!.monogram} size="sm" />
              <span className="font-serif text-base leading-snug text-ink-secondary">{s.question}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
