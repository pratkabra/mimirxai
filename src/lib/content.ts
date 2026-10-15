// Static app content: author roster, modal copy and starter questions. No answers live here.
import type { Author, AuthorId } from "./types";

export const authors: Author[] = [
  { id: "wb", monogram: "WB", name: "Warren Buffett", topics: "capital allocation, inflation, durable businesses", corpus: "21 shareholder letters, 1977–1997", categories: ["investing"] },
  { id: "pg", monogram: "PG", name: "Paul Graham", topics: "startups, ideas, founders, fundraising", corpus: "200+ essays", categories: ["building"] },
  { id: "sa", monogram: "SA", name: "Sam Altman", topics: "ambition, scaling, building companies", corpus: "100+ posts", categories: ["building"] },
  { id: "ma", monogram: "MA", name: "Marc Andreessen", topics: "markets, product/market fit, startup strategy", corpus: "40+ essays", categories: ["building", "investing"] },
  { id: "nr", monogram: "NR", name: "Naval Ravikant", topics: "leverage, wealth, judgement", corpus: "essays and transcripts", categories: ["investing", "building"] },
];

export const authorById = (id: string) => authors.find((a) => a.id === id);
export const authorByName = (name: string) => authors.find((a) => a.name === name);
export const lastName = (id: AuthorId) => authorById(id)!.name.split(" ").pop()!;

export const copy = {
  signIn: {
    title: "Sign in with Google to keep asking — 5 free questions a day.",
    body: "Your first question was free. Sign in to keep your history and ask again.",
  },
  limit: {
    title: "You've used today's 5 free questions",
    body: "They reset tomorrow. Mímir Pro ($9/month), with unlimited questions, is coming soon — leave your email and we'll tell you when it's ready.",
    pro: ["Unlimited questions", "Compare several thinkers at once", "Saved answers"],
    thanks: "Thank you — you’re on the Pro waitlist.",
  },
  errors: {
    busy: "Mímir is busy right now — try again in a few minutes.",
    generation: "Mímir couldn't produce a properly sourced answer to that. Try rephrasing it.",
    generic: "Something went wrong. Please try again.",
  },
};

export const starterQuestions: { author: AuthorId; question: string }[] = [
  { author: "wb", question: "How does inflation act as a tax on capital?" },
  { author: "pg", question: "Is my startup idea too small to matter?" },
  { author: "ma", question: "What does product/market fit actually feel like?" },
  { author: "nr", question: "Why is trading time for money a ceiling?" },
];

export const DAILY_LIMIT = 5;
