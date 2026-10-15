import type { Fragment } from "@/lib/types";

/** Renders fragments: plain paraphrase, terracotta verified quotes, gold footnotes linked to sources. */
export function Prose({ fragments, prefix = "src" }: { fragments: Fragment[]; prefix?: string }) {
  return (
    <>
      {fragments.map((f, j) =>
        f.kind === "text" ? (
          <span key={j}>{f.text}</span>
        ) : f.kind === "quote" ? (
          <span key={j} className="text-terracotta">“{f.text}”</span>
        ) : (
          <sup key={j} className="ml-0.5 font-sans text-xs text-gold">
            <a
              href={`#${prefix}-${f.n}`}
              onClick={(e) => {
                const els = document.querySelectorAll<HTMLElement>(`[data-src="${prefix}-${f.n}"]`);
                const el = [...els].find((x) => x.offsetParent !== null);
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                  el.classList.add("border-terracotta");
                  setTimeout(() => el.classList.remove("border-terracotta"), 1200);
                }
              }}
              className="px-0.5 hover:underline"
            >
              [{f.n}]
            </a>
          </sup>
        ),
      )}
    </>
  );
}
