import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { authors } from "@/lib/content";
import { useSession } from "@/lib/session";
import type { AuthorId } from "@/lib/types";
import { Monogram } from "@/components/landing/Monogram";

/** Question input. Every submission starts a new, independent entry — no follow-ups. */
export function AskBox({ defaultAuthors, placeholder, compact }: { defaultAuthors?: AuthorId[]; placeholder: string; compact?: boolean }) {
  const { selected, setSelected, ask, canCompare: signedIn, asking } = useSession();
  const order = [...authors].sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)));
  // The shared selection (onboarding, landing, earlier asks) drives the chips; guests ask one author.
  const base = selected.length ? selected : (["wb"] as AuthorId[]);
  const picked = signedIn ? base : base.slice(0, 1);
  const setPicked = setSelected;
  // On an answer page, start from that answer's authors.
  useEffect(() => {
    if (defaultAuthors?.length) setSelected(defaultAuthors);
  }, [defaultAuthors?.join(",")]);
  const [text, setText] = useState("");
  const navigate = useNavigate();
  const busy = !!asking;

  const toggle = (id: AuthorId) => {
    if (!signedIn) return setPicked([id]);
    const next = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
    setPicked(next.length ? next : [id]);
  };

  const submit = async () => {
    const q = text.trim().slice(0, 500);
    if (q.length < 3 || busy) return;
    const id = await ask(q, signedIn ? picked : picked.slice(0, 1));
    if (!id) return;
    setText("");
    navigate({ to: "/app/q/$id", params: { id } });
  };

  return (
    <fieldset disabled={busy} className={`rounded-[8px] border border-hairline bg-panel transition-opacity disabled:opacity-60 ${compact ? "p-3 sm:p-4" : "p-4"}`}>
      <div className="-mx-1 flex flex-nowrap items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {order.map((a) => {
          const on = picked.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(a.id)}
              className={`flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border px-2 py-1 text-xs transition-colors ${
                on ? "border-terracotta text-ink" : "border-hairline text-ink-muted hover:text-ink active:border-terracotta"
              }`}
            >
              <Monogram initials={a.monogram} size="sm" active={on} />
              {a.name}
            </button>
          );
        })}
        {signedIn && <span className="hidden text-xs text-ink-muted sm:inline">Pick two or more to compare</span>}
      </div>
      {signedIn && <p className={`mt-2 text-xs text-ink-muted sm:hidden ${compact ? "hidden" : ""}`}>Pick two or more to compare</p>}
      <form
        className={`${compact ? "mt-3" : "mt-4"} flex items-center gap-3 sm:mt-4`}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={placeholder}
          enterKeyHint="send"
          className="min-w-0 flex-1 bg-transparent font-serif text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-lg"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={text.trim().length < 3 || busy}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-terracotta text-on-terracotta transition-opacity active:opacity-80 disabled:opacity-40 sm:h-10 sm:w-10"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </fieldset>
  );
}
