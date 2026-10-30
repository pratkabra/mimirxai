import { Link } from "@tanstack/react-router";

type Column = {
  title: string;
  items: { label: string; to?: "/privacy" | "/terms" | "/blog" }[];
};

const columns: Column[] = [
  {
    title: "Published Sources",
    items: [
      { label: "Berkshire Letters (1977–present)" },
      { label: "Paul Graham Essays" },
      { label: "Naval Transcripts & The Almanack" },
      { label: "Marc Andreessen Software Essays" },
      { label: "Historical Monographs" },
    ],
  },
  {
    title: "About Mímir",
    items: [
      { label: "Blog", to: "/blog" },
      { label: "How It Works" },
      { label: "Why Verifiable Citations Matter" },
      { label: "Citation Integrity" },
      { label: "Frequently Asked Questions" },
    ],
  },
  {
    title: "Legal & Access",
    items: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
      { label: "Academic Access" },
      { label: "Contact" },
    ],
  },
];

export function Footer() {
  return (
    <>
      <section className="w-full border-b border-hairline bg-well py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row lg:px-12">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <Link to="/" className="font-serif text-lg font-medium tracking-tight text-terracotta">
              MÍMIR
            </Link>
            <span className="hidden text-hairline md:inline">•</span>
            <span className="text-center font-serif text-sm italic text-ink-muted md:text-left">
              Answers drawn strictly from verified published texts. Every source links directly
              to the original work.
            </span>
          </div>
        </div>
      </section>

      <footer className="w-full bg-well">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-16 md:grid-cols-4 lg:px-12">
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="block font-serif text-2xl font-medium tracking-tight text-ink">
              MÍMIR
            </Link>
            <p className="font-serif text-sm leading-relaxed text-ink-secondary">
              The quiet search engine for intellectual history. No hallucinations, no generated
              opinion — only what authors actually committed to the page.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.05em] text-gold">
                {col.title}
              </h4>
              <ul className="space-y-2.5 font-serif text-xs text-ink-secondary">
                {col.items.map((item) => (
                  <li
                    key={item.label}
                    className="inline-block transition-[color,transform] duration-200 hover:translate-x-0.5 hover:text-terracotta"
                  >
                    {item.to ? (
                      <Link to={item.to}>{item.label}</Link>
                    ) : (
                      item.label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-hairline py-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-xs text-ink-muted sm:flex-row lg:px-12">
            <p>© Mímir — Answers drawn strictly from verified published texts.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="transition-colors hover:text-terracotta">
                Privacy
              </Link>
              <Link to="/terms" className="transition-colors hover:text-terracotta">
                Terms
              </Link>
              <span>Citation Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
