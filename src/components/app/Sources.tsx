import { ArrowUpRight } from "lucide-react";
import type { Source } from "@/lib/types";

/** Source cards: author, title, year (when known) and a link to the original. Never page numbers. */
export function SourceList({ sources, prefix = "src", variant }: { sources: Source[]; prefix?: string; variant: "panel" | "inline" }) {
  return (
    <ul className={variant === "panel" ? "mt-4 space-y-3" : "mt-3 space-y-3"}>
      {sources.map((s) => (
        <li
          key={`${prefix}-${s.n}`}
          id={variant === "inline" ? `${prefix}-${s.n}` : undefined}
          data-src={`${prefix}-${s.n}`}
          className="scroll-mt-20 rounded-[8px] border border-hairline bg-panel p-4 transition-colors"
        >
          <span className="text-xs text-gold">
            [{s.n}] {s.author}
            {s.year != null ? ` · ${s.year}` : ""}
          </span>
          <p className="mt-1 font-serif text-base leading-snug text-ink">{s.title}</p>
          <a href={s.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-6 items-center gap-1 text-xs font-medium text-ink-secondary transition-colors hover:text-terracotta">
            Read original <ArrowUpRight className="h-3 w-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}
