import { useEffect, useRef, useState } from "react";
import { authors } from "./data";
import { useReducedMotion } from "@/hooks/use-motion";

const satellites = authors.filter((a) => !a.primary);
const centre = authors.find((a) => a.primary)!;

export function AuthorOrbit() {
  const reduced = useReducedMotion();
  const [angle, setAngle] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [size, setSize] = useState(320);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const paused = reduced || hovered || selected !== null;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setSize(el.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = now - last;
      last = now;
      setAngle((a) => (a + delta * 0.008) % 360);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const active = satellites.find((a) => a.monogram === selected) ?? null;
  const rx = size * (size < 360 ? 0.3 : 0.36);
  const ry = size * 0.27;

  const nodes = satellites.map((a, i) => {
    const theta = ((angle + i * (360 / satellites.length)) * Math.PI) / 180;
    const depth = Math.sin(theta); // -1 behind, 1 in front
    return {
      author: a,
      x: Math.cos(theta) * rx,
      y: Math.sin(theta) * ry,
      scale: 0.88 + (depth + 1) * 0.08,
      opacity: 0.55 + (depth + 1) * 0.225,
      z: depth > 0 ? 20 : 5,
    };
  });

  return (
    <div className="flex flex-col items-center">
      <div
        ref={boxRef}
        className="relative h-[320px] w-[320px] select-none sm:h-[400px] sm:w-[400px]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setSelected(null)}
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="absolute rounded-[50%] border border-hairline/60"
            style={{ width: rx * 2, height: ry * 2 }}
          />
          <div
            className="absolute rounded-[50%] border border-hairline/80"
            style={{ width: rx * 1.4, height: ry * 1.4 }}
          />
          <div
            className="absolute rounded-[50%] border border-hairline"
            style={{ width: rx * 0.8, height: ry * 0.8 }}
          />
        </div>

        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          strokeWidth={1}
          viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
        >
          {nodes.map((n) => {
            const isActive = n.author.monogram === selected;
            return (
              <line
                key={n.author.monogram}
                x1={0}
                y1={0}
                x2={n.x}
                y2={n.y}
                strokeDasharray="3 3"
                className={
                  isActive
                    ? "mimir-orbit-line is-active stroke-terracotta"
                    : "mimir-orbit-line stroke-hairline"
                }
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-terracotta bg-panel-high font-serif text-xl font-medium text-terracotta">
            {centre.monogram}
          </span>
          <span className="mt-2 text-xs font-semibold uppercase tracking-[0.05em] text-ink">
            {centre.name}
          </span>
          <span className="font-serif text-[11px] italic text-ink-muted">
            Shareholder Letters 1977–2023
          </span>
        </div>

        {nodes.map((n) => (
          <button
            key={n.author.monogram}
            type="button"
            aria-pressed={n.author.monogram === selected}
            onClick={(e) => {
              e.stopPropagation();
              setSelected((prev) => (prev === n.author.monogram ? null : n.author.monogram));
            }}
            className="absolute left-1/2 top-1/2 flex flex-col items-center"
            style={{
              transform: `translate(calc(-50% + ${n.x}px), calc(-50% + ${n.y}px)) scale(${n.scale})`,
              opacity: n.author.monogram === selected ? 1 : n.opacity,
              zIndex: n.z,
            }}
          >
            <span
              className={`inline-flex h-12 w-12 items-center justify-center rounded-full border bg-panel font-serif text-sm font-medium transition-colors ${
                n.author.monogram === selected
                  ? "border-terracotta bg-panel-high text-terracotta"
                  : "border-hairline text-ink-secondary hover:border-terracotta hover:text-terracotta"
              }`}
            >
              {n.author.monogram}
            </span>
            <span className="mt-1 whitespace-nowrap text-[10px] uppercase tracking-[0.05em] text-ink-muted">
              {n.author.name}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 min-h-[112px] w-full max-w-sm">
        {active ? (
          <div className="mimir-reveal is-visible rounded-[8px] border border-hairline bg-panel p-5 text-left">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-serif text-lg text-ink">{active.name}</h3>
              <span className="text-[11px] uppercase tracking-[0.05em] text-gold">
                {active.corpus}
              </span>
            </div>
            <span className="mt-1 block text-xs uppercase tracking-[0.04em] text-ink-muted">
              {active.house}
            </span>
            <p className="mt-3 font-serif text-sm leading-relaxed text-ink-secondary">
              {active.topics}
            </p>
          </div>
        ) : (
          <p className="text-center font-serif text-sm italic text-ink-muted">
            Select an author to see the indexed corpus.
          </p>
        )}
      </div>
    </div>
  );
}
