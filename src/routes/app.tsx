import { createFileRoute, Link, Outlet, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Plus, X, BookOpen, PanelLeftClose, PanelLeftOpen, LogOut, Home } from "lucide-react";
import { authorById, DAILY_LIMIT, sourcesFor } from "@/data/mock";
import { Modals } from "@/components/app/Modals";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const COLLAPSE_KEY = "mimir-rail-collapsed";

function AppLayout() {
  const [railOpen, setRailOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  const toggleCollapsed = () =>
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-[100dvh] bg-ground font-sans text-ink antialiased">
      <aside
        onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
        onTouchEnd={(e) => {
          if (touchX.current !== null && touchX.current - e.changedTouches[0]!.clientX > 60) setRailOpen(false);
          touchX.current = null;
        }}
        className={`fixed inset-y-0 left-0 z-40 w-[85vw] max-w-72 shrink-0 border-r border-hairline bg-well transition-[transform,width] duration-300 lg:static lg:translate-x-0 ${
          collapsed ? "lg:w-14" : "lg:w-72"
        } ${railOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {collapsed && (
          <div className="hidden h-full flex-col items-center gap-2 py-3 lg:flex">
            <button type="button" aria-label="Show history" title="Show history (Ctrl/Cmd + B)" onClick={toggleCollapsed} className="flex h-10 w-10 items-center justify-center rounded-[4px] text-ink-secondary hover:bg-panel hover:text-ink">
              <PanelLeftOpen className="h-4 w-4" />
            </button>
            <Link to="/app" aria-label="New question" title="New question" className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-terracotta text-terracotta hover:bg-terracotta hover:text-on-terracotta">
              <Plus className="h-4 w-4" />
            </Link>
          </div>
        )}
        <div className={collapsed ? "h-full lg:hidden" : "h-full"}>
          <HistoryRail onNavigate={() => setRailOpen(false)} onCollapse={toggleCollapsed} />
        </div>
      </aside>
      {railOpen && <button aria-label="Close history" className="fixed inset-0 z-30 bg-ground/70 lg:hidden" onClick={() => setRailOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1 border-b border-hairline px-2 lg:gap-3 lg:px-8">
          <button type="button" aria-label="Open history" className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-secondary active:text-terracotta lg:hidden" onClick={() => setRailOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <HeaderTitle />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Link to="/app" aria-label="New question" className="flex h-11 w-11 items-center justify-center text-terracotta active:opacity-70 lg:hidden">
              <Plus className="h-5 w-5" />
            </Link>
            <AccountMenu />
          </div>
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

function HeaderTitle() {
  const params = useParams({ strict: false });
  const { history } = useSession();
  const entry = history.find((h) => h.id === params.id);
  const label = entry ? entry.authors.map((a) => authorById(a)!.name).join(" & ") : "New question";
  return (
    <span className="min-w-0 truncate text-xs uppercase tracking-[0.12em] text-ink-muted">
      <span className="hidden lg:inline">Mímir / Workspace</span>
      <span className="lg:hidden">{label}</span>
    </span>
  );
}

function AccountMenu() {
  const { signedIn, left, signOut, openModal } = useSession();
  if (!signedIn)
    return (
      <button type="button" onClick={() => openModal("signin")} className="h-9 whitespace-nowrap rounded-[4px] border border-terracotta px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-terracotta hover:bg-terracotta hover:text-on-terracotta active:bg-terracotta active:text-on-terracotta">
        Sign in
      </button>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="Account" className="flex h-11 w-11 items-center justify-center">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-panel font-serif text-sm text-ink-secondary transition-colors hover:border-terracotta hover:text-terracotta">
            Y
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-[8px] border-hairline bg-panel text-ink">
        <DropdownMenuLabel className="font-normal">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Daily allowance</p>
          <p className="mt-1 font-serif text-base">{left} of {DAILY_LIMIT} left today</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-hairline" />
        <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
          <Link to="/"><Home className="mr-2 h-4 w-4" /> Back to homepage</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={signOut} className="min-h-10 cursor-pointer text-terracotta focus:text-terracotta">
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HistoryRail({ onNavigate, onCollapse }: { onNavigate: () => void; onCollapse: () => void }) {
  const { history, left, signedIn, signOut, openModal } = useSession();
  const groups = (["Today", "Yesterday"] as const).map((d) => [d, history.filter((h) => h.day === d)] as const);
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-hairline px-5">
        <Link to="/" className="font-serif text-xl font-medium tracking-tight">MÍMIR</Link>
        <button type="button" aria-label="Close" className="flex h-11 w-11 items-center justify-center text-ink-muted lg:hidden" onClick={onNavigate}><X className="h-4 w-4" /></button>
        <button type="button" aria-label="Hide history" title="Hide history (Ctrl/Cmd + B)" className="hidden h-8 w-8 items-center justify-center rounded-[4px] text-ink-muted hover:bg-panel hover:text-ink lg:flex" onClick={onCollapse}><PanelLeftClose className="h-4 w-4" /></button>
      </div>
      <div className="p-4">
        <Link
          to="/app"
          onClick={onNavigate}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-terracotta px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-terracotta transition-colors hover:bg-terracotta hover:text-on-terracotta active:bg-terracotta active:text-on-terracotta lg:min-h-0"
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
                  className="flex min-h-11 items-start gap-2 rounded-[4px] px-3 py-2 text-sm text-ink-secondary transition-colors hover:bg-panel hover:text-ink active:bg-panel"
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
      <div className="border-t border-hairline p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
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
