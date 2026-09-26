import { createFileRoute, Link, Outlet, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Menu, Plus, X, BookOpen } from "lucide-react";
import { authorById, DAILY_LIMIT, sourcesFor } from "@/data/mock";
import { Modals } from "@/components/app/Modals";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const [railOpen, setRailOpen] = useState(false);
  return (
    <div className="flex h-[100dvh] bg-ground font-sans text-ink antialiased">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[85vw] max-w-72 border-r border-hairline bg-well transition-transform lg:static lg:w-72 lg:translate-x-0 ${
          railOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <HistoryRail onNavigate={() => setRailOpen(false)} />
      </aside>
      {railOpen && <button aria-label="Close history" className="fixed inset-0 z-30 bg-ground/70 lg:hidden" onClick={() => setRailOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1 border-b border-hairline px-2 lg:gap-3 lg:px-8">
          <button type="button" aria-label="Open history" className="flex h-11 w-11 items-center justify-center text-ink-secondary lg:hidden" onClick={() => setRailOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted">Mímir / Workspace</span>
        </header>
        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-y-auto">
            <Outlet />
          </main>
          <SourcesPanel />
        </div>
      </div>
      <Modals />
    </div>
  );
}

function HistoryRail({ onNavigate }: { onNavigate: () => void }) {
  const { history, left, signedIn, signOut, openModal } = useSession();
  const groups = (["Today", "Yesterday"] as const).map((d) => [d, history.filter((h) => h.day === d)] as const);
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-hairline px-5">
        <Link to="/" className="font-serif text-xl font-medium tracking-tight">MÍMIR</Link>
        <button type="button" aria-label="Close" className="text-ink-muted lg:hidden" onClick={onNavigate}><X className="h-4 w-4" /></button>
      </div>
      <div className="p-4">
        <Link
          to="/app"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded-[4px] border border-terracotta px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-terracotta transition-colors hover:bg-terracotta hover:text-on-terracotta"
        >
          <Plus className="h-4 w-4" /> New question
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2">
        {groups.map(([day, items]) =>
          items.length ? (
            <div key={day} className="mb-4">
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{day}</p>
              {items.map((h) => (
                <Link
                  key={h.id}
                  to="/app/q/$id"
                  params={{ id: h.id }}
                  onClick={onNavigate}
                  className="flex items-start gap-2 rounded-[4px] px-3 py-2 text-sm text-ink-secondary transition-colors hover:bg-panel hover:text-ink"
                  activeProps={{ className: "bg-panel text-ink" }}
                >
                  <Monogram initials={authorById(h.authors[0]!)!.monogram} size="sm" />
                  <span className="line-clamp-2">{h.question}</span>
                </Link>
              ))}
            </div>
          ) : null,
        )}
      </nav>
      <div className="border-t border-hairline p-5">
        {signedIn ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Daily allowance</p>
            <p className="mt-1 font-serif text-lg">{left} of {DAILY_LIMIT} questions left today</p>
            <div className="mt-2 h-1 rounded-[2px] bg-panel-high">
              <div className="h-1 rounded-[2px] bg-terracotta" style={{ width: `${(left / DAILY_LIMIT) * 100}%` }} />
            </div>
            <p className="mt-2 text-xs text-ink-muted">Questions renew each day.</p>
            <button type="button" onClick={signOut} className="mt-4 text-xs text-ink-muted underline-offset-4 hover:text-ink hover:underline">Sign out</button>
          </>
        ) : (
          <>
            <p className="text-sm text-ink-secondary">You're asking as a guest — one free question.</p>
            <button type="button" onClick={() => openModal("signin")} className="mt-3 w-full rounded-[4px] border border-terracotta px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-terracotta hover:bg-terracotta hover:text-on-terracotta">Sign in with Google</button>
          </>
        )}
      </div>
    </div>
  );
}

function SourcesPanel() {
  const params = useParams({ strict: false });
  const { history } = useSession();
  const entry = history.find((h) => h.id === params.id);
  const sources = entry ? sourcesFor(entry) : [];
  return (
    <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-hairline bg-well p-6 xl:block">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources</p>
      {sources.length === 0 ? (
        <p className="mt-4 flex items-start gap-2 text-sm text-ink-muted">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0" /> Every answer lists the original writing it draws on here.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {sources.map((s) => (
            <li key={`${s.author}-${s.n}`} className="rounded-[8px] border border-hairline bg-panel p-4">
              <span className="text-xs text-gold">[{s.n}] {authorById(s.author)!.name} · {s.year}</span>
              <p className="mt-1 font-serif text-base leading-snug">{s.title}</p>
              <a href={s.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-secondary transition-colors hover:text-terracotta">
                Read original <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
