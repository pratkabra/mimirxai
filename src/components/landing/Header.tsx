import { Link } from "@tanstack/react-router";
import { useSession } from "@/lib/session";

export function Header() {
  const { signedIn, openModal } = useSession();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-ground/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-12">
        <a
          href="#top"
          className="font-serif text-2xl font-medium tracking-tight text-ink transition-colors hover:text-terracotta"
        >
          MÍMIR
        </a>
        <nav className="hidden items-center gap-8 text-sm font-medium tracking-wide md:flex">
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
        <div className="flex items-center gap-4">
          {signedIn ? (
            <Link to="/app" className="px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink">
              Open workspace
            </Link>
          ) : (
            <button type="button" onClick={() => openModal("signin")} className="px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink">
              Sign in
            </button>
          )}
          <Link
            to="/onboarding"
            className="rounded-[4px] border border-terracotta px-4 py-2 text-xs font-semibold uppercase tracking-[0.05em] text-terracotta transition-colors hover:bg-terracotta hover:text-on-terracotta"
          >
            Try an inquiry
          </Link>
        </div>
      </div>
    </header>
  );
}
