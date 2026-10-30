import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check } from "lucide-react";
import { authors } from "@/lib/content";
import type { Category } from "@/lib/types";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";

const title = "Choose your thinkers — Mímir";
const description = "Pick the founders and investors you want to ask. Mímir answers only from what they published.";

export const Route = createFileRoute("/onboarding")({
  staticData: { sitemap: false },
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
  component: Onboarding,
});

const filters: { id: Category | "all"; label: string }[] = [
  { id: "investing", label: "Investing" },
  { id: "building", label: "Building a company" },
  { id: "all", label: "Everyone" },
];

function Onboarding() {
  const { selected, setSelected, authReady, signedIn } = useSession();
  const navigate = useNavigate();
  // Signed-in users skip onboarding.
  useEffect(() => {
    if (authReady && signedIn) navigate({ to: "/app", replace: true });
  }, [authReady, signedIn]);
  const [filter, setFilter] = useState<Category | "all">("all");
  const visible = authors.filter((a) => filter === "all" || a.categories.includes(filter));
  const toggle = (id: (typeof authors)[number]["id"]) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="flex min-h-screen flex-col bg-ground font-sans text-ink antialiased">
      <header className="border-b border-hairline">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link to="/" className="font-serif text-2xl font-medium tracking-tight">MÍMIR</Link>
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted">Mímir / Onboarding</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Step I of II</p>
        <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight md:text-5xl">Who do you want to ask?</h1>
        <p className="mt-3 font-serif text-lg text-ink-secondary">Pick the thinkers relevant to you. You can change this anytime.</p>

        <div className="mt-10 flex gap-6 border-b border-hairline text-sm">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`-mb-px border-b pb-3 transition-colors ${
                filter === f.id ? "border-terracotta text-ink" : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="mt-6 space-y-3">
          {visible.map((a) => {
            const on = selected.includes(a.id);
            return (
              <li key={a.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(a.id)}
                  className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-[8px] border p-5 text-left transition-colors ${
                    on ? "border-terracotta bg-panel-high" : "border-hairline bg-panel hover:border-ink-muted"
                  }`}
                >
                  <Monogram initials={a.monogram} active={on} />
                  <span className="min-w-0">
                    <span className="block font-serif text-xl">{a.name}</span>
                    <span className="block text-sm text-ink-secondary">{a.topics}</span>
                    <span className="mt-1 block text-xs text-gold">{a.corpus}</span>
                  </span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-[4px] border ${
                      on ? "border-terracotta bg-terracotta text-on-terracotta" : "border-hairline"
                    }`}
                  >
                    {on && <Check className="h-4 w-4" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sticky bottom-0 -mx-6 mt-10 flex flex-col gap-3 border-t border-hairline bg-ground px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:border-0 sm:bg-transparent sm:p-0">
          <p className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
            <BookOpen className="h-4 w-4 shrink-0" /> Answers come only from what each author published.
          </p>
          <Link
            to="/app"
            disabled={selected.length === 0}
            className={`inline-flex items-center justify-center gap-2 rounded-[4px] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
              selected.length ? "bg-terracotta text-on-terracotta hover:bg-terracotta-light" : "pointer-events-none bg-panel-high text-ink-muted"
            }`}
          >
            Start asking <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
