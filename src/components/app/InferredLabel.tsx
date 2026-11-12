import { authorById, lastName } from "@/lib/content";
import type { HistoryEntry } from "@/lib/types";

/** Quiet one-line note shown above answers drawn from related writing. */
export function InferredLabel({ entry }: { entry: HistoryEntry }) {
  if (entry.response.framing !== "inferred") return null;
  const topic = entry.response.topic || "related writing";
  const first = entry.authors[0];
  const unaddressed = entry.response.unaddressed;
  const text = unaddressed
    ? `${entry.authors.length > 1 ? "The selected authors" : first ? lastName(first) : "The author"} never wrote about ${unaddressed} — answer drawn from ${entry.authors.length > 1 ? "their" : "his"} writing on ${topic}.`
    : entry.authors.length > 1
    ? `Drawn from what they wrote about ${topic}.`
    : `${first ? authorById(first)?.name ?? "The author" : "The author"} didn't address this directly — drawn from what he wrote about ${topic}.`;
  return <p className="mt-4 text-xs text-ink-muted">{text}</p>;
}
