import type { Fragment } from "@/data/mock";

/** Renders fragments: plain paraphrase, terracotta approved quotes, gold footnotes. */
export function Prose({ fragments }: { fragments: Fragment[] }) {
  return (
    <>
      {fragments.map((f, j) =>
        f.kind === "text" ? (
          <span key={j}>{f.text}</span>
        ) : f.kind === "quote" ? (
          <span key={j} className="text-terracotta">{f.text}</span>
        ) : (
          <sup key={j} className="ml-0.5 font-sans text-xs text-gold">
            <a
              href={`#src-${f.n}`}
              onClick={(e) => {
                const el = document.getElementById(`src-${f.n}`);
                if (el && el.offsetParent !== null) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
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
