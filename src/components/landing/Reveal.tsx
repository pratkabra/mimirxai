import type { ReactNode } from "react";
import { useInView } from "@/hooks/use-motion";

type Props = {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
};

/** Fades and rises its children once, the first time they scroll into view. */
export function Reveal({ children, delay = 0, className = "", as = "div" }: Props) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      className={`mimir-reveal ${inView ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
