import { useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { z } from "zod";
import { copy } from "@/data/mock";
import { useSession } from "@/lib/session";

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

/** Mounts whichever access modal the mock session asks for. */
export function Modals() {
  const { modal, openModal, signIn } = useSession();
  const navigate = useNavigate();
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
        <button
          type="button"
          onClick={() => {
            signIn();
            navigate({ to: "/app" });
          }}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-[4px] bg-ink px-4 py-3 text-sm font-semibold text-ground transition-opacity hover:opacity-90"
        >
          <span className="font-serif text-base font-bold">G</span> Sign in with Google
        </button>
      </Shell>
    );

  if (modal === "limit")
    return (
      <Shell onClose={close}>
        <p className="font-serif text-2xl text-ink">{copy.limit.title}</p>
        <p className="mt-2 text-sm text-ink-secondary">{copy.limit.body}</p>
        <ul className="mt-5 space-y-2">
          {copy.limit.pro.map((p) => (
            <li key={p} className="flex items-center gap-2 text-sm text-ink"><Check className="h-4 w-4 text-gold" />{p}</li>
          ))}
        </ul>
        {joined ? (
          <p className="mt-6 text-sm text-gold">{copy.limit.thanks}</p>
        ) : showEmail ? (
          <form
            className="mt-6 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.safeParse(value).success) return setError("Please enter a valid email address.");
              setJoined(true);
            }}
          >
            <div className="flex gap-2">
              <input
                type="email"
                autoFocus
                value={value}
                maxLength={255}
                onChange={(e) => (setValue(e.target.value), setError(""))}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-[4px] border border-hairline bg-well px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
              />
              <button type="submit" className="rounded-[4px] bg-terracotta px-4 text-xs font-semibold uppercase tracking-[0.06em] text-on-terracotta">Join</button>
            </div>
            {error && <p className="text-xs text-terracotta-light">{error}</p>}
          </form>
        ) : (
          <button type="button" onClick={() => setShowEmail(true)} className="mt-6 w-full rounded-[4px] bg-terracotta px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-on-terracotta hover:bg-terracotta-light">
            Join the Pro waitlist
          </button>
        )}
      </Shell>
    );

  return null;
}
