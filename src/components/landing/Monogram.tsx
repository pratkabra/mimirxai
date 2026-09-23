type Props = {
  initials: string;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
};

const sizes = {
  sm: "w-6 h-6 text-[10px]",
  md: "w-10 h-10 text-sm",
  lg: "w-16 h-16 text-xl",
};

export function Monogram({ initials, size = "md", active = false, className = "" }: Props) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-serif font-medium ${
        sizes[size]
      } ${
        active
          ? "border-terracotta bg-panel-high text-terracotta"
          : "border-hairline bg-panel text-ink-secondary"
      } ${className}`}
    >
      {initials}
    </span>
  );
}
