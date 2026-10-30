import { Link } from "@tanstack/react-router";
import { useSession } from "@/lib/session";

export function Header() {
  const { signedIn, authReady, openModal } = useSession();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-ground/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-12">
        <Link
          to="/"
          className="shrink-0 font-serif text-xl font-medium tracking-tight text-ink transition-colors hover:text-terracotta sm:text-2xl"
        >
          MÍMIR
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium tracking-wide md:flex">
          <Link to="/blog" className="text-ink-secondary transition-colors hover:text-ink">Blog</Link>
          <a
            href="#how-it-works"
            className="text-ink-secondary transition-colors hover:text-ink"
          >
            How it works
          </a>
          <a href="#authors" className="text-ink-secondary transition-colors hover:text-ink">
            Authors
          </a>
          <a href="#pricing" className="text-ink-secondary transition-colors hover:text-ink">
            Pricing
          </a>
        </nav>
        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          {signedIn ? (
            <Link to="/app" className="whitespace-nowrap px-2 py-2 text-xs font-medium text-ink-secondary transition-colors hover:text-ink sm:px-3 sm:py-1.5 sm:text-sm">
              <span className="sm:hidden">Workspace</span>
              <span className="hidden sm:inline">Open workspace</span>
            </Link>
          ) : !authReady ? null : (
            <button type="button" onClick={() => openModal("signin")} className="whitespace-nowrap px-2 py-2 text-xs font-medium text-ink-secondary transition-colors hover:text-ink sm:px-3 sm:py-1.5 sm:text-sm">
              Sign in
            </button>
          )}
          <Link
            to={signedIn ? "/app" : "/onboarding"}
            className="whitespace-nowrap rounded-[4px] border border-terracotta px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-terracotta transition-colors hover:bg-terracotta hover:text-on-terracotta sm:px-4 sm:text-xs"
          >
            <span className="sm:hidden">Ask</span>
            <span className="hidden sm:inline">Try an inquiry</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
