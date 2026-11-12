import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { authorById, authors, starterQuestions } from "@/lib/content";
import { useSession } from "@/lib/session";
import type { AuthorId } from "@/lib/types";
import { AskBox } from "@/components/app/AskBox";
import { Monogram } from "@/components/landing/Monogram";

const title = "Workspace — Mímir";
const description = "Ask a founder or investor a question and get an answer built only from what they published.";

type Search = { q?: string | undefined; a?: string | undefined; ref?: string | undefined };

export const Route = createFileRoute("/app/")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 500) : undefined,
    a: typeof s["a"] === "string" ? s["a"] : undefined,
    ref: typeof s["ref"] === "string" ? s["ref"] : undefined,
  }),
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
  const { ask, authReady, canCompare: signedIn } = useSession();
  const navigate = useNavigate();
  const { q, a } = Route.useSearch();
  const fired = useRef(false);

  const go = async (question: string, ids: AuthorId[]) => {
    const id = await ask(question, ids);
    if (id) navigate({ to: "/app/q/$id", params: { id } });
  };

  // Question handed over from the landing page: ask it once, then clear the URL.
  useEffect(() => {
    if (!authReady || fired.current || !q || q.trim().length < 3) return;
    fired.current = true;
    const ids = (a ?? "").split(",").filter((x): x is AuthorId => authors.some((au) => au.id === x));
    const picked = ids.length ? ids : (["wb"] as AuthorId[]);
    navigate({ to: "/app", search: {}, replace: true });
    void go(q.trim(), signedIn ? picked : picked.slice(0, 1));
  }, [authReady, q, a, signedIn]);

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
              onClick={() => void go(s.question, [s.author])}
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
