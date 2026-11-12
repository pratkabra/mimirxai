import { createFileRoute, Link, Outlet, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Plus, X, BookOpen, PanelLeftClose, PanelLeftOpen, LogOut, Home, Star, Loader2 } from "lucide-react";
import { authorById, DAILY_LIMIT } from "@/lib/content";
import type { HistoryEntry } from "@/lib/types";
import { SourceList } from "@/components/app/Sources";
import { Modals } from "@/components/app/Modals";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/app")({
  staticData: { sitemap: "exclude-subtree" },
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
            <MainPane />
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
      <span className="hidden lg:inline"><Link to="/" className="hover:text-ink">Mímir</Link> / Workspace</span>
      <span className="lg:hidden">{label}</span>
    </span>
  );
}

function AccountMenu() {
  const { signedIn, remaining: left, signOut, openModal, user, demoMode, exitDemo, unlimited } = useSession();
  if (demoMode) return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-ink-muted">Demo mode</span>
      <Button variant="ghost" size="sm" asChild><Link to="/" onClick={exitDemo}>Exit demo</Link></Button>
    </div>
  );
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
            {(user?.email?.[0] ?? "Y").toUpperCase()}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-[8px] border-hairline bg-panel text-ink">
        <DropdownMenuLabel className="font-normal">
          {user?.email && <p className="mb-2 truncate text-xs text-ink-muted">{user.email}</p>}
          {unlimited ? <p className="font-serif text-base">Unlimited access</p> : <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Daily allowance</p>
            <p className="mt-1 font-serif text-base">{left ?? "–"} of {DAILY_LIMIT} free questions left today</p>
          </>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-hairline" />
        <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
          <Link to="/"><Home className="mr-2 h-4 w-4" /> Back to homepage</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void signOut()} className="min-h-10 cursor-pointer text-terracotta focus:text-terracotta">
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HistoryRail({ onNavigate, onCollapse }: { onNavigate: () => void; onCollapse: () => void }) {
  const { history, remaining: left, signedIn, signOut, openModal, toggleStar, demoMode, unlimited } = useSession();
  const groups = (["Today", "Yesterday", "Earlier"] as const).map((d) => [d, history.filter((h) => dayOf(h) === d)] as const);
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
                <div key={h.id} className="group relative">
                  <Link
                    to="/app/q/$id"
                    params={{ id: h.id }}
                    onClick={onNavigate}
                    className="flex min-h-11 items-start gap-2 rounded-[4px] py-2 pl-3 pr-10 text-sm text-ink-secondary transition-colors hover:bg-panel hover:text-ink active:bg-panel"
                    activeProps={{ className: "bg-panel text-ink" }}
                  >
                    <Monogram initials={authorById(h.authors[0] ?? "wb")!.monogram} size="sm" />
                    <span className="line-clamp-2">{h.question}</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={h.starred ? "Unstar" : "Star"}
                    aria-pressed={h.starred}
                    onClick={() => void toggleStar(h.id)}
                    className={`absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-[4px] transition-colors hover:text-gold ${h.starred ? "text-gold" : "text-ink-muted lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"}`}
                  >
                    <Star className={`h-3.5 w-3.5 ${h.starred ? "fill-current" : ""}`} />
                  </button>
                </div>
              ))}
            </div>
          ) : null,
        )}
      </nav>
      <div className="border-t border-hairline p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {demoMode ? null : signedIn && unlimited ? (
          <>
            <p className="font-serif text-lg">Unlimited access</p>
            <Button variant="link" onClick={() => void signOut()} className="mt-4 h-auto px-0 text-xs text-ink-muted">Sign out</Button>
          </>
        ) : signedIn && left !== null ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Daily allowance</p>
            <p className="mt-1 font-serif text-lg">{left} of {DAILY_LIMIT} free questions left today</p>
            <div className="mt-2 h-1 rounded-[2px] bg-panel-high">
              <div className="h-1 rounded-[2px] bg-terracotta" style={{ width: `${(left / DAILY_LIMIT) * 100}%` }} />
            </div>
            <p className="mt-2 text-xs text-ink-muted">Questions renew each day.</p>
            <button type="button" onClick={() => void signOut()} className="mt-4 text-xs text-ink-muted underline-offset-4 hover:text-ink hover:underline">Sign out</button>
          </>
        ) : signedIn ? null : (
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
  const sources = entry?.sources ?? [];
  return (
    <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-hairline bg-well p-6 xl:block">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources</p>
      {sources.length === 0 ? (
        <p className="mt-4 flex items-start gap-2 text-sm text-ink-muted">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0" /> Every answer lists the original writing it draws on here.
        </p>
      ) : (
        <SourceList sources={sources} variant="panel" />
      )}
      {entry?.lens && entry.lens.sources.length > 0 && (
        <>
          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Sources for the principles</p>
          <SourceList sources={entry.lens.sources} prefix="lsrc" variant="panel" />
        </>
      )}
    </aside>
  );
}

function dayOf(h: HistoryEntry): "Today" | "Yesterday" | "Earlier" {
  const d = new Date(h.createdAt);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (d >= start) return "Today";
  start.setDate(start.getDate() - 1);
  return d >= start ? "Yesterday" : "Earlier";
}

/** Answer pane: calm waiting state while Mímir reads, readable errors, otherwise the routed view. */
function MainPane() {
  const { asking, error, clearError } = useSession();
  if (asking)
    return (
      <div className="mx-auto max-w-[72ch] animate-fade-in px-4 pt-8 sm:px-6 sm:py-12 lg:py-16" aria-live="polite">
        <p className="flex items-center gap-2 text-xs text-gold">
          <Loader2 className="h-4 w-4 animate-spin" /> Reading {asking.authors.map((a) => authorById(a)!.name).join(" & ")}…
        </p>
        <h1 className="mt-6 font-serif text-3xl font-medium leading-tight tracking-tight text-ink md:text-4xl">{asking.question}</h1>
        <p className="mt-4 text-sm text-ink-muted">Finding the passages that address this and checking every quote against the source. This usually takes 5–15 seconds.</p>
        <div className="mt-10 space-y-4">
          {[100, 92, 96, 70].map((w, i) => (
            <div key={i} className="h-4 animate-pulse rounded-[2px] bg-panel" style={{ width: `${w}%`, animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </div>
    );
  return (
    <>
      {error && (
        <div role="alert" className="mx-auto mt-6 flex max-w-[72ch] items-start justify-between gap-3 rounded-[8px] border border-terracotta/60 bg-panel px-4 py-3 text-sm text-ink sm:mx-6 lg:mx-auto">
          <span>{error}</span>
          <button type="button" aria-label="Dismiss" onClick={clearError} className="flex h-6 w-6 shrink-0 items-center justify-center text-ink-muted hover:text-ink"><X className="h-4 w-4" /></button>
        </div>
      )}
      <Outlet />
    </>
  );
}
