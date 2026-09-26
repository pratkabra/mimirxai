// All mock content for the logged-in app. Replace with real data later.
// Accuracy rules: only "gigantic corporate tapeworm" and "circle of competence"
// may appear in quotation marks; everything else is third-person paraphrase.
// Sources carry author, title, year and link only — never page or paragraph.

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

export const authors: Author[] = [
  { id: "wb", monogram: "WB", name: "Warren Buffett", topics: "capital allocation, inflation, durable businesses", corpus: "21 shareholder letters, 1977–1997", categories: ["investing"] },
  { id: "pg", monogram: "PG", name: "Paul Graham", topics: "startups, ideas, founders, fundraising", corpus: "200+ essays", categories: ["building"] },
  { id: "sa", monogram: "SA", name: "Sam Altman", topics: "ambition, scaling, building companies", corpus: "100+ posts", categories: ["building"] },
  { id: "ma", monogram: "MA", name: "Marc Andreessen", topics: "markets, product/market fit, startup strategy", corpus: "40+ essays", categories: ["building", "investing"] },
  { id: "nr", monogram: "NR", name: "Naval Ravikant", topics: "leverage, wealth, judgement", corpus: "essays and transcripts", categories: ["investing", "building"] },
];

export const authorById = (id: string) => authors.find((a) => a.id === id);

export type Source = { n: number; author: AuthorId; title: string; year: string; url: string };

export type Fragment =
  | { kind: "text"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "cite"; n: number };

export type Answer = { paragraphs: Fragment[][]; sources: Source[] };

export const answersByAuthor: Record<AuthorId, Answer> = {
  wb: {
    paragraphs: [
      [
        { kind: "text", text: "Buffett describes inflation as something far worse than a rising price index. In his view it behaves like a " },
        { kind: "quote", text: "“gigantic corporate tapeworm”" },
        { kind: "text", text: " that consumes the capital a business must reinvest, whatever its reported earnings suggest." },
        { kind: "cite", n: 1 },
      ],
      [
        { kind: "text", text: "He explains that when a company earns a nominal return close to the rate of currency depreciation, most of that return merely replaces the purchasing power already lost. Retained earnings that look healthy on paper can leave owners no better off in real terms." },
        { kind: "cite", n: 2 },
      ],
      [
        { kind: "text", text: "His conclusion is that businesses needing heavy capital simply to maintain volume suffer most, while those with pricing power and modest capital needs are best placed to withstand it." },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [
      { n: 1, author: "wb", title: "Berkshire Hathaway Shareholder Letter", year: "1981", url: "https://www.berkshirehathaway.com/letters/1981.html" },
      { n: 2, author: "wb", title: "How Inflation Swindles the Equity Investor (Fortune)", year: "1977", url: "https://www.berkshirehathaway.com/letters/letters.html" },
    ],
  },
  pg: {
    paragraphs: [
      [
        { kind: "text", text: "Graham argues that promising startup ideas often look small or even unappealing at first, which is partly why established companies leave them alone." },
        { kind: "cite", n: 1 },
      ],
      [
        { kind: "text", text: "He advises founders to judge an idea by whether a small group of people urgently want it, rather than by how large the market appears on day one." },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [{ n: 1, author: "pg", title: "How to Get Startup Ideas", year: "2012", url: "https://paulgraham.com/startupideas.html" }],
  },
  sa: {
    paragraphs: [
      [
        { kind: "text", text: "Altman writes that compounding applies to careers and companies alike, and that founders should aim for work where small advantages grow over long periods." },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [{ n: 1, author: "sa", title: "How To Be Successful", year: "2019", url: "https://blog.samaltman.com/how-to-be-successful" }],
  },
  ma: {
    paragraphs: [
      [
        { kind: "text", text: "Andreessen holds that market is the most important factor in a startup's outcome, and that finding product/market fit matters more than team or product in isolation." },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [{ n: 1, author: "ma", title: "The Only Thing That Matters", year: "2007", url: "https://pmarchive.com/guide_to_startups_part4.html" }],
  },
  nr: {
    paragraphs: [
      [
        { kind: "text", text: "Ravikant argues that wealth comes from owning equity and applying leverage, rather than from renting out one's time for an hourly return." },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [{ n: 1, author: "nr", title: "How to Get Rich (without getting lucky)", year: "2018", url: "https://nav.al/rich" }],
  },
};

export type Kind = "answer" | "compare" | "lens";
export type HistoryEntry = { id: string; kind: Kind; authors: AuthorId[]; question: string; day: "Today" | "Yesterday" };

export const seedHistory: HistoryEntry[] = [
  { id: "inflation-tax", kind: "answer", authors: ["wb"], question: "How does inflation act as a tax on capital, even when earnings look robust?", day: "Today" },
  { id: "raise-early", kind: "compare", authors: ["pg", "ma"], question: "Should a startup raise money early, and how much?", day: "Today" },
  { id: "ai-startup", kind: "lens", authors: ["wb"], question: "How would Warren Buffett evaluate my AI startup?", day: "Yesterday" },
  { id: "small-ideas", kind: "answer", authors: ["pg"], question: "Is my startup idea too small to matter?", day: "Yesterday" },
];

/** Decides which answer shape a new question gets. */
export function kindFor(ids: AuthorId[], question: string): Kind {
  if (ids.length > 1) return "compare";
  if (ids[0] === "wb" && /\b(ai|crypto|bitcoin|artificial intelligence)\b/i.test(question)) return "lens";
  return "answer";
}

export type Divergence = { author: AuthorId; stance: string; label: string; body: Fragment[] };
export type CompareAnswer = { agree: Fragment[]; points: string[]; diverge: Divergence[]; sources: Source[] };

export const compareRaiseEarly: CompareAnswer = {
  agree: [
    { kind: "text", text: "Both treat fundraising as a means to survival and growth rather than a goal, and both warn that it pulls founder attention away from the product. Neither sees outside capital as proof of product/market fit; it accelerates whatever trajectory the company is already on." },
    { kind: "cite", n: 1 },
    { kind: "cite", n: 2 },
  ],
  points: ["Capital as accelerant, not proof of fit", "Fundraising distracts from building"],
  diverge: [
    {
      author: "pg",
      stance: "Minimalist · Default alive",
      label: "Lean reserves",
      body: [
        { kind: "text", text: "Graham advises founders to raise only what they need to reach profitability on their own terms. He argues excess capital inflates burn and weakens the discipline that keeps a startup alive." },
        { kind: "cite", n: 1 },
      ],
    },
    {
      author: "ma",
      stance: "Maximalist · Buffer against risk",
      label: "Raise more than you think",
      body: [
        { kind: "text", text: "Andreessen argues that startups should raise as much as they reasonably can when money is available, because extra cash buys time to survive setbacks the founders cannot foresee." },
        { kind: "cite", n: 2 },
      ],
    },
  ],
  sources: [
    { n: 1, author: "pg", title: "How to Raise Money", year: "2013", url: "https://paulgraham.com/fr.html" },
    { n: 2, author: "ma", title: "The Pmarca Guide to Startups, part 6: How much funding is too little? Too much?", year: "2007", url: "https://pmarchive.com/guide_to_startups_part6.html" },
  ],
};

export type LensAnswer = {
  topic: string;
  refusal: string;
  wrote: Fragment[][];
  application: { principle: string; text: string }[];
  sources: Source[];
};

export const lensAiStartup: LensAnswer = {
  topic: "AI startups",
  refusal: "Buffett never wrote about AI startups. Mímir will not invent his opinion or extrapolate views he never published.",
  wrote: [
    [
      { kind: "text", text: "He insists an investor must stay inside a " },
      { kind: "quote", text: "“circle of competence”" },
      { kind: "text", text: " and be honest about where its edges lie." },
      { kind: "cite", n: 1 },
    ],
    [
      { kind: "text", text: "He looks for a competitive advantage that lasts decades, rather than a lead that can be copied quickly." },
      { kind: "cite", n: 1 },
    ],
    [
      { kind: "text", text: "He is wary of businesses that must keep pouring in capital simply to maintain their existing position." },
      { kind: "cite", n: 2 },
    ],
  ],
  application: [
    { principle: "Circle of competence", text: "Applied to an AI venture, this means asking whether an investor can truly understand how the product works and where its economics come from, or whether the judgement rests on excitement about the sector." },
    { principle: "Durable advantage", text: "A fast technical lead may not count as a lasting advantage. The question becomes what would still protect the company if a larger rival matched its model within a year." },
    { principle: "Capital needs", text: "If staying competitive requires ever-larger spending on compute simply to keep pace, this principle would treat that as a warning sign rather than a strength." },
  ],
  sources: [
    { n: 1, author: "wb", title: "Berkshire Hathaway Shareholder Letter", year: "1996", url: "https://www.berkshirehathaway.com/letters/1996.html" },
    { n: 2, author: "wb", title: "Berkshire Hathaway Shareholder Letter", year: "1981", url: "https://www.berkshirehathaway.com/letters/1981.html" },
  ],
};

/** Mock resolver: returns the sources shown in the right panel for an entry. */
export function sourcesFor(e: HistoryEntry): Source[] {
  if (e.kind === "lens") return lensAiStartup.sources;
  if (e.kind === "compare") return e.id === "raise-early" ? compareRaiseEarly.sources : e.authors.flatMap((a) => answersByAuthor[a].sources);
  return answersByAuthor[e.authors[0]!].sources;
}

export const copy = {
  signIn: {
    title: "Sign in with Google to keep asking — 5 free questions a day.",
    body: "Your first question was free. Sign in to keep your history and ask again.",
  },
  limit: {
    title: "You’ve used today’s 5 questions",
    body: "Your questions renew tomorrow. Pro is coming soon.",
    pro: ["Unlimited questions", "Compare several thinkers at once", "Saved answers"],
    thanks: "Thank you — you’re on the Pro waitlist.",
  },
};

export const starterQuestions: { author: AuthorId; question: string }[] = [
  { author: "wb", question: "How does inflation act as a tax on capital?" },
  { author: "pg", question: "Is my startup idea too small to matter?" },
  { author: "ma", question: "What does product/market fit actually feel like?" },
  { author: "nr", question: "Why is trading time for money a ceiling?" },
];

export const DAILY_LIMIT = 5;
export const INITIAL_LEFT = 3;
