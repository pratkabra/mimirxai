import { useEffect, useRef, useState } from "react";
import { authors } from "./data";
import { useReducedMotion } from "@/hooks/use-motion";

const TRAVEL_MS = 450;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function AuthorOrbit() {
  const reduced = useReducedMotion();
  const [angle, setAngle] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [size, setSize] = useState(320);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const progressRef = useRef<Record<string, number>>({});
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

  // steady rotation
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

  // travel between ring and centre
  useEffect(() => {
    if (reduced) {
      setProgress(
        Object.fromEntries(authors.map((a) => [a.monogram, a.monogram === selected ? 1 : 0])),
      );
      return;
    }
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / TRAVEL_MS;
      last = now;
      let moving = false;
      const next: Record<string, number> = {};
      for (const a of authors) {
        const target = a.monogram === selected ? 1 : 0;
        const current = progressRef.current[a.monogram] ?? 0;
        const diff = target - current;
        if (Math.abs(diff) < 0.001) {
          next[a.monogram] = target;
        } else {
          moving = true;
          next[a.monogram] = current + Math.sign(diff) * Math.min(Math.abs(diff), delta);
        }
      }
      progressRef.current = next;
      setProgress(next);
      if (moving) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [selected, reduced]);

  const active = authors.find((a) => a.monogram === selected) ?? null;
  const rx = size * (size < 360 ? 0.3 : 0.36);
  const ry = size * 0.27;

  const nodes = authors.map((a, i) => {
    const theta = ((angle + i * (360 / authors.length)) * Math.PI) / 180;
    const depth = Math.sin(theta); // -1 behind, 1 in front
    const p = ease(Math.min(1, Math.max(0, progress[a.monogram] ?? 0)));
    const ringX = Math.cos(theta) * rx;
    const ringY = Math.sin(theta) * ry;
    const ringScale = 0.88 + (depth + 1) * 0.08;
    const ringOpacity = 0.55 + (depth + 1) * 0.225;
    const dimmed = selected ? 0.75 : 1;
    const r2 = (v: number) => Math.round(v * 100) / 100;
    return {
      author: a,
      p,
      x: r2(ringX * (1 - p)),
      y: r2(ringY * (1 - p)),
      lineX: r2(ringX),
      lineY: r2(ringY),
      scale: r2(ringScale * (1 - p) + 1.34 * p),
      opacity: r2(ringOpacity * dimmed * (1 - p) + 1 * p),
      z: p > 0 ? 30 : depth > 0 ? 20 : 5,
    };
  });

  return (
    <div className="flex flex-col items-center">
      <div
        ref={boxRef}
        className="relative h-[320px] w-[320px] select-none sm:h-[400px] sm:w-[400px]"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHovered(false);
        }}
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
          {nodes
            .filter((n) => n.p < 0.05)
            .map((n) => (
              <line
                key={n.author.monogram}
                x1={0}
                y1={0}
                x2={n.lineX}
                y2={n.lineY}
                strokeDasharray="3 3"
                className={
                  selected
                    ? "mimir-orbit-line is-active stroke-hairline"
                    : "mimir-orbit-line stroke-hairline"
                }
              />
            ))}
        </svg>

        {!selected && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 flex w-40 -translate-x-1/2 -translate-y-1/2 justify-center">
            <span className="text-center font-serif text-xs italic leading-snug text-ink-muted">
              Choose an author
            </span>
          </div>
        )}

        {nodes.map((n) => {
          const isCentre = n.author.monogram === selected;
          return (
            <button
              key={n.author.monogram}
              type="button"
              aria-pressed={isCentre}
              onClick={(e) => {
                e.stopPropagation();
                setSelected((prev) => (prev === n.author.monogram ? null : n.author.monogram));
              }}
              className="absolute left-1/2 top-1/2 flex flex-col items-center"
              style={{
                transform: `translate(calc(-50% + ${n.x}px), calc(-50% + ${n.y}px)) scale(${n.scale})`,
                opacity: n.opacity,
                zIndex: n.z,
              }}
            >
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-full border font-serif text-sm font-medium transition-colors ${
                  isCentre
                    ? "border-terracotta bg-panel-high text-terracotta"
                    : "border-hairline bg-panel text-ink-secondary hover:border-terracotta hover:text-terracotta"
                }`}
              >
                {n.author.monogram}
              </span>
              <span
                className={`mt-1 whitespace-nowrap text-[10px] uppercase tracking-[0.05em] ${
                  isCentre ? "text-ink" : "text-ink-muted"
                }`}
              >
                {n.author.name}
              </span>
              {n.p > 0.6 && (
                <span className="whitespace-nowrap font-serif text-[9px] italic text-ink-muted">
                  {n.author.corpus}
                </span>
              )}
            </button>
          );
        })}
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
