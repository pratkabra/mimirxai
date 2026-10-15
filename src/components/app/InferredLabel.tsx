import { authorById } from "@/lib/content";
import type { HistoryEntry } from "@/lib/types";

/** Quiet one-line note shown above answers drawn from related writing. */
export function InferredLabel({ entry }: { entry: HistoryEntry }) {
  if (entry.response.framing !== "inferred") return null;
  const topic = entry.response.topic || "related writing";
  const text = entry.authors.length > 1
    ? `Drawn from what they wrote about ${topic}.`
    : `${authorById(entry.authors[0]!)?.name ?? "The author"} didn't address this directly — drawn from what he wrote about ${topic}.`;
  return <p className="mt-4 text-xs text-ink-muted">{text}</p>;
}
