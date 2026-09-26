import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { authors, type AuthorId } from "@/data/mock";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";

/** Question input. Every submission starts a new, independent entry — no follow-ups. */
export function AskBox({ defaultAuthors, placeholder }: { defaultAuthors?: AuthorId[]; placeholder: string }) {
  const { selected, ask, signedIn } = useSession();
  const order = [...authors].sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)));
  const [picked, setPicked] = useState<AuthorId[]>(defaultAuthors ?? [selected[0] ?? "wb"]);
  const [text, setText] = useState("");
  const navigate = useNavigate();

  const toggle = (id: AuthorId) => {
    if (!signedIn) return setPicked([id]);
    const next = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
    setPicked(next.length ? next : [id]);
  };

  const submit = () => {
    const q = text.trim().slice(0, 500);
    if (!q) return;
    const id = ask(picked, q);
    if (!id) return;
    setText("");
    navigate({ to: "/app/q/$id", params: { id } });
  };

  return (
    <div className="rounded-[8px] border border-hairline bg-panel p-4">
      <div className="flex flex-wrap items-center gap-2">
        {order.map((a) => {
          const on = picked.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(a.id)}
              className={`flex items-center gap-2 rounded-[4px] border px-2 py-1 text-xs transition-colors ${
                on ? "border-terracotta text-ink" : "border-hairline text-ink-muted hover:text-ink"
              }`}
            >
              <Monogram initials={a.monogram} size="sm" active={on} />
              {a.name}
            </button>
          );
        })}
        {signedIn && <span className="text-xs text-ink-muted">Pick two or more to compare</span>}
      </div>
      <form
        className="mt-4 flex items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent font-serif text-lg text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={!text.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-terracotta text-on-terracotta transition-opacity disabled:opacity-40"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
