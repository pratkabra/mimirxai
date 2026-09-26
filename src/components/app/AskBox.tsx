import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { authors, type AuthorId } from "@/data/mock";
import { useSession } from "@/lib/session";
import { Monogram } from "@/components/landing/Monogram";

/** Question input. Every submission starts a new, independent entry — no follow-ups. */
export function AskBox({ defaultAuthor, placeholder }: { defaultAuthor?: AuthorId; placeholder: string }) {
  const { selected, ask, left } = useSession();
  const order = [...authors].sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)));
  const [author, setAuthor] = useState<AuthorId>(defaultAuthor ?? selected[0] ?? "wb");
  const [text, setText] = useState("");
  const navigate = useNavigate();

  const submit = () => {
    const q = text.trim().slice(0, 500);
    if (!q || left === 0) return;
    const id = ask(author, q);
    setText("");
    navigate({ to: "/app/q/$id", params: { id } });
  };

  return (
    <div className="rounded-[8px] border border-hairline bg-panel p-4">
      <div className="flex flex-wrap gap-2">
        {order.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={author === a.id}
            onClick={() => setAuthor(a.id)}
            className={`flex items-center gap-2 rounded-[4px] border px-2 py-1 text-xs transition-colors ${
              author === a.id ? "border-terracotta text-ink" : "border-hairline text-ink-muted hover:text-ink"
            }`}
          >
            <Monogram initials={a.monogram} size="sm" active={author === a.id} />
            {a.name}
          </button>
        ))}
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
          disabled={!text.trim() || left === 0}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-terracotta text-on-terracotta transition-opacity disabled:opacity-40"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
