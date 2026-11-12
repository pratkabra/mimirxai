import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Loader2, X } from "lucide-react";
import { z } from "zod";
import { copy } from "@/lib/content";
import { renderGoogleButton } from "@/lib/google";
import { signInWithGoogle, useSession } from "@/lib/session";
import { Button } from "@/components/ui/button";

function Shell({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-end justify-center bg-ground/80 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4">
      <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[8px] border border-hairline bg-panel p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-[8px] sm:p-8">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-ink-muted hover:text-ink sm:right-4 sm:top-4 sm:h-auto sm:w-auto">
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

const email = z.string().trim().email().max(255);

/** Official Google button via GSI; falls back to the redirect flow if GSI can't load. */
function GoogleSignIn({ busy, setBusy, setSignInError }: { busy: boolean; setBusy: (b: boolean) => void; setSignInError: (e: string | null) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"loading" | "gsi" | "fallback">("loading");
  useEffect(() => {
    let alive = true;
    if (ref.current)
      void renderGoogleButton(ref.current, (m) => setSignInError(m)).then((ok) => alive && setMode(ok ? "gsi" : "fallback"));
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="mt-6">
      <div ref={ref} className={mode === "fallback" ? "hidden" : "flex min-h-[44px] w-full justify-center"} />
      {mode === "loading" && <div className="-mt-[44px] flex h-[44px] items-center justify-center"><Loader2 className="h-4 w-4 animate-spin text-ink-muted" /></div>}
      {mode === "fallback" && (
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setSignInError(null);
            const err = await signInWithGoogle();
            if (err) {
              setSignInError(err);
              setBusy(false);
            }
          }}
          className="flex disabled:opacity-60 w-full items-center justify-center gap-3 rounded-[4px] bg-ink px-4 py-3 text-sm font-semibold text-ground transition-opacity hover:opacity-90"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="font-serif text-base font-bold">G</span>} Sign in with Google
        </button>
      )}
    </div>
  );
}

/** Mounts whichever access modal the mock session asks for. */
export function Modals() {
  const { modal, openModal, signInError, setSignInError, unlimited } = useSession();
  const [busy, setBusy] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);
  const close = () => openModal(null);

  if (modal === "signin")
    return (
      <Shell onClose={close}>
        <p className="font-serif text-2xl leading-snug text-ink">{copy.signIn.title}</p>
        <p className="mt-3 text-sm text-ink-secondary">{copy.signIn.body}</p>
        <GoogleSignIn busy={busy} setBusy={setBusy} setSignInError={setSignInError} />
        {signInError && <p role="alert" className="mt-3 text-sm text-terracotta-light">{signInError}</p>}
      </Shell>
    );

  if (modal === "limit" && unlimited) return null;
  if (modal === "limit" || modal === "waitlist")
    return (
      <Shell onClose={close}>
        <p className="font-serif text-2xl text-ink">{modal === "limit" ? copy.limit.title : "Mímir Pro is coming soon"}</p>
        <p className="mt-2 text-sm text-ink-secondary">{modal === "limit" ? copy.limit.body : "Leave your email and we'll tell you when it's ready."}</p>
        <ul className="mt-5 space-y-2">
          {copy.limit.pro.map((p) => (
            <li key={p} className="flex items-center gap-2 text-sm text-ink"><Check className="h-4 w-4 text-gold" />{p}</li>
          ))}
        </ul>
        {joined ? (
          <p className="mt-6 text-sm text-gold">{copy.limit.thanks}</p>
        ) : showEmail || modal === "waitlist" ? (
          <form
            className="mt-6 space-y-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!email.safeParse(value).success) return setError("Please enter a valid email address.");
              setBusy(true);
              try {
                const r = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: value.trim() }) });
                if (r.ok) setJoined(true);
                else setError(r.status === 400 ? "Please enter a valid email address." : "Couldn't join the waitlist just now. Please try again.");
              } catch {
                setError("Couldn't join the waitlist just now. Please try again.");
              }
              setBusy(false);
            }}
          >
            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                autoFocus
                value={value}
                maxLength={255}
                onChange={(e) => (setValue(e.target.value), setError(""))}
                placeholder="you@example.com"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded-[4px] border border-hairline bg-well px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
              />
              <Button variant="ghost" type="submit" disabled={busy} className="h-auto rounded-[4px] bg-terracotta px-4 text-xs font-semibold uppercase tracking-[0.06em] text-on-terracotta hover:bg-terracotta-light hover:text-on-terracotta">Notify me</Button>
            </div>
            {error && <p className="text-xs text-terracotta-light">{error}</p>}
          </form>
        ) : (
          <Button variant="ghost" type="button" onClick={() => setShowEmail(true)} className="mt-6 h-auto w-full rounded-[4px] bg-terracotta px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-on-terracotta hover:bg-terracotta-light hover:text-on-terracotta">
            Notify me
          </Button>
        )}
        {modal === "limit" && <Button variant="link" onClick={close} className="mt-3 h-auto px-0 text-xs text-ink-muted hover:text-ink">Come back tomorrow</Button>}
      </Shell>
    );

  return null;
}
