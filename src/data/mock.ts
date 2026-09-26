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

export type HistoryEntry = { id: string; author: AuthorId; question: string; day: "Today" | "Yesterday" };

export const seedHistory: HistoryEntry[] = [
  { id: "inflation-tax", author: "wb", question: "How does inflation act as a tax on capital, even when earnings look robust?", day: "Today" },
  { id: "small-ideas", author: "pg", question: "Is my startup idea too small to matter?", day: "Yesterday" },
];

export const starterQuestions: { author: AuthorId; question: string }[] = [
  { author: "wb", question: "How does inflation act as a tax on capital?" },
  { author: "pg", question: "Is my startup idea too small to matter?" },
  { author: "ma", question: "What does product/market fit actually feel like?" },
  { author: "nr", question: "Why is trading time for money a ceiling?" },
];

export const DAILY_LIMIT = 5;
export const INITIAL_LEFT = 3;
