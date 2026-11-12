// Shared types for the logged-in app and the /api/ask response shape.

export type AuthorId = "wb" | "pg" | "sa" | "ma" | "nr";
export type Category = "investing" | "building";

export type Author = {
  id: AuthorId;
  monogram: string;
  name: string;
  topics: string;
  corpus: string;
  categories: Category[];
};

export type Fragment = { kind: "text"; text: string } | { kind: "quote"; text: string } | { kind: "cite"; n: number };

/** A source as returned by /api/ask. `author` is the full author name. */
export type Source = { n: number; author: string; title: string; year: number | null; url: string };

export type AnswerKind = "answer" | "compare" | "not_addressed" | "lens";

export type Divergence = { author: string; stance: string; body: Fragment[] };

export type AnswerResponse = {
  status?: "answered" | "not_addressed";
  paragraphs?: Fragment[][];
  agree?: Fragment[] | null;
  diverge?: Divergence[] | null;
  closest?: Fragment[] | null;
  wrote?: Fragment[][];
  application?: { principle: string; text: string }[];
  tension?: string | null;
  framing?: "direct" | "inferred";
  topic?: string | null;
  unaddressed?: string | null;
  suggest?: string[];
  lens?: LensResult;
};

export type LensResult = { response: AnswerResponse; sources: Source[] };

export type HistoryEntry = {
  id: string;
  question: string;
  authors: AuthorId[];
  kind: AnswerKind;
  response: AnswerResponse;
  sources: Source[];
  createdAt: string;
  starred: boolean;
  /** Principles lens fetched for a not_addressed answer. */
  lens?: LensResult | undefined;
};
