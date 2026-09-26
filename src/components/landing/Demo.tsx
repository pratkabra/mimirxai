import { useNavigate } from "@tanstack/react-router";
import { useSession } from "@/lib/session";
import type { AuthorId } from "@/data/mock";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck } from "lucide-react";
import { authorChips, proofTabs, type Fragment } from "./data";
import { Reveal } from "./Reveal";
import { useInView, useTypewriter } from "@/hooks/use-motion";

function Prose({ paragraphs }: { paragraphs: Fragment[][] }) {
  return (
    <div className="mb-12 max-w-[72ch] space-y-4 font-serif text-lg leading-relaxed text-ink sm:text-xl">
      {paragraphs.map((fragments, i) => (
        <p
          key={i}
          className="animate-fade-in"
          style={{ animationDelay: `${i * 120}ms`, animationFillMode: "both" }}
        >
          {fragments.map((f, j) => {
            if (f.kind === "quote")
              return (
                <span
                  key={j}
                  className="animate-fade-in font-normal italic text-terracotta"
                  style={{ animationDelay: `${i * 120 + 260}ms`, animationFillMode: "both" }}
                >
                  {f.text}
                </span>
              );
            if (f.kind === "cite")
              return (
                <sup
                  key={j}
                  className="ml-0.5 animate-fade-in text-xs text-gold"
                  style={{ animationDelay: `${i * 120 + 380}ms`, animationFillMode: "both" }}
                >
                  [{f.n}]
                </sup>
              );
            return <span key={j}>{f.text}</span>;
          })}
        </p>
      ))}
    </div>
  );
}

export function Demo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeChip, setActiveChip] = useState("WB");
  const active = proofTabs[activeIndex]!;
  const activeId = active.id;
  const setActiveId = (id: string) => {
    const next = proofTabs.findIndex((t) => t.id === id);
    if (next >= 0) setActiveIndex(next);
  };

  const { ref: askRef, inView: askInView } = useInView<HTMLDivElement>();
  const { typed, done } = useTypewriter(active.query, askInView);
  const [draft, setDraft] = useState("");
  const { ask } = useSession();
  const navigate = useNavigate();
  const submit = () => {
    const q = (draft.trim() || active.query).slice(0, 500);
    const id = ask([activeChip.toLowerCase() as AuthorId], q);
    if (id) navigate({ to: "/app/q/$id", params: { id } });
  };

  return (
    <>
      <section id="ask" className="w-full border-b border-hairline bg-well">
        <div ref={askRef} className="mx-auto max-w-5xl px-6 py-16 lg:px-12">
          <Reveal className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
              Live Inquiry
            </span>
            <span className="font-serif text-xs italic text-ink-muted">
              Search across verified writings
            </span>
          </Reveal>

          <div className="flex items-center gap-4 border-b-2 border-hairline pb-4 transition-colors hover:border-terracotta">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-terracotta bg-ground font-serif text-xs font-medium text-terracotta">
              {active.monogram}
            </span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              maxLength={500}
              aria-label="Your question"
              placeholder={typed + (done ? "" : "|")}
              className="min-w-0 w-full bg-transparent font-serif text-xl italic tracking-tight text-ink placeholder:text-ink-secondary focus:outline-none sm:text-2xl"
            />
            <button
              type="button"
              onClick={submit}
              aria-label="Submit inquiry"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracotta text-on-terracotta transition-colors hover:bg-terracotta-deep"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs font-medium uppercase tracking-[0.04em] text-ink-muted">
                Author:
              </span>
              {authorChips.map((chip) => {
                const isActive = chip.monogram === activeChip;
                return (
                  <button
                    key={chip.monogram}
                    type="button"
                    onClick={() => setActiveChip(chip.monogram)}
                    className={`flex items-center gap-1.5 rounded-[4px] border px-3 py-1 text-xs uppercase tracking-[0.04em] transition-colors ${
                      isActive
                        ? "border-terracotta bg-panel-high text-terracotta"
                        : "border-hairline text-ink-secondary hover:border-ink-muted"
                    }`}
                  >
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />}
                    {chip.monogram} · {chip.name}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-xs tracking-[0.04em] text-ink-muted">
              <span>5 free questions daily</span>
              <span className="h-1 w-1 rounded-full bg-ink-muted" />
              <span>Verbatim citations guaranteed</span>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="w-full border-b border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:px-12">
          <Reveal className="mb-10 flex flex-col justify-between border-b border-hairline pb-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.05em] text-terracotta">
                Citation Demonstration
              </span>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
                Reading with direct attribution
              </h2>
            </div>
            <div className="mt-3 text-xs font-medium uppercase tracking-[0.05em] text-ink-muted md:mt-0">
              Every sentence linked to published work
            </div>
          </Reveal>

          <div className="grid grid-cols-1 border-l border-r border-t border-hairline md:grid-cols-3">
            {proofTabs.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className={`flex items-center justify-between p-4 text-left transition-colors ${
                    isActive
                      ? "border-b-2 border-terracotta bg-panel-high text-ink"
                      : "border-b border-hairline text-ink-secondary hover:bg-panel"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`font-serif text-xs font-semibold ${
                        isActive ? "text-terracotta" : "text-ink-muted"
                      }`}
                    >
                      [{tab.monogram}]
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.04em]">
                      {tab.label}
                    </span>
                  </span>
                  <span
                    className={`text-[11px] ${
                      isActive ? "font-medium text-terracotta" : "text-ink-muted"
                    }`}
                  >
                    {isActive ? "• Selected" : tab.status}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-b-[8px] border-b border-l border-r border-hairline bg-panel p-8 lg:p-12">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6 text-xs text-ink-muted">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold uppercase tracking-[0.05em] text-ink">
                  Question
                </span>
                <span>•</span>
                <span>Author: {active.author}</span>
                <span>•</span>
                <span>Source: {active.corpus}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-gold">
                <BadgeCheck className="h-4 w-4" />
                <span>Verified Primary Citations</span>
              </div>
            </div>

            <div key={activeId}>
              <div className="mb-8">
                <h3 className="animate-fade-in font-serif text-2xl font-normal italic tracking-tight text-ink sm:text-3xl">
                  {active.heading}
                </h3>
              </div>

              <Prose paragraphs={active.paragraphs} />
            </div>

            <div className="border-t border-hairline pt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.05em] text-gold">
                  Published Sources Cited
                </span>
                <span className="font-serif text-xs italic text-ink-muted">
                  Click any card to read original source
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {active.sources.map((s, i) => (
                  <button
                    key={`${activeId}-${s.ref}`}
                    type="button"
                    style={{ animationDelay: `${i * 90}ms`, animationFillMode: "both" }}
                    className="group flex animate-fade-in flex-col justify-between rounded-[8px] border border-hairline bg-ground p-4 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta"
                  >
                    <span className="block">
                      <span className="mb-2 flex items-center justify-between">
                        <span className="font-serif text-xs font-semibold text-gold">
                          {s.ref} {s.monogram}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-ink-muted transition-colors group-hover:text-terracotta" />
                      </span>
                      <span className="block text-sm font-medium leading-snug text-ink">
                        {s.title}
                      </span>
                    </span>
                    <span className="mt-4 flex items-center justify-between border-t border-hairline pt-2 text-[11px] text-ink-muted">
                      <span>{s.meta}</span>
                      <span className="italic text-ink-secondary">{s.tag}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
