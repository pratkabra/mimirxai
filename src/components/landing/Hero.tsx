import { AuthorOrbit } from "./AuthorOrbit";
import { Reveal } from "./Reveal";
import { useCountUp, useInView } from "@/hooks/use-motion";

export function Hero() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const works = useCountUp(785, inView);

  return (
    <section id="top" className="w-full border-b border-hairline">
      <div
        ref={ref}
        className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-28"
      >
        <div className="flex flex-col justify-center lg:col-span-7">
          <Reveal className="mb-6 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-terracotta" />
            <span className="text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
              Primary Literature Search
            </span>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mb-8 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Ask Buffett
              <br />
              <span className="text-ink-secondary">about inflation.</span>
              <br />
              <span className="italic text-terracotta">Get the 1979 letter.</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="max-w-[38rem] font-serif text-xl font-normal leading-relaxed text-ink-secondary">
              Real questions answered directly from what thinkers actually wrote. Every claim
              links to the verified page, paragraph, and archival source.
            </p>
          </Reveal>
          <Reveal
            delay={240}
            className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-[0.04em] text-ink-muted"
          >
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              <span className="text-ink-secondary tabular-nums">
                {works} Published Works Indexed
              </span>
            </div>
            <span className="hidden text-hairline sm:inline">/</span>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink-muted" />
              <span>No Hallucinations or Synthetic Voices</span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120} className="flex justify-center lg:col-span-5">
          <AuthorOrbit />
        </Reveal>
      </div>
    </section>
  );
}
