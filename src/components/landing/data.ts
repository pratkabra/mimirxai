export type Fragment =
  | { kind: "text"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "cite"; n: number };

export type SourceCard = {
  ref: string;
  monogram: string;
  title: string;
  meta: string;
  tag: string;
};

export type ProofTab = {
  id: string;
  monogram: string;
  label: string;
  status: string;
  author: string;
  corpus: string;
  query: string;
  heading: string;
  paragraphs: Fragment[][];
  sources: SourceCard[];
};

export const proofTabs: ProofTab[] = [
  {
    id: "wb",
    monogram: "WB",
    label: "Inflation as a tax",
    status: "Letters · 1977–1981",
    author: "Warren Buffett",
    corpus: "Berkshire Shareholder Letters & Fortune",
    query: "How does inflation act as a tax on capital investment?",
    heading: "“How does inflation act as a tax on capital investment?”",
    paragraphs: [
      [
        {
          kind: "text",
          text: "Buffett treats inflation not merely as a rising price index, but as a ",
        },
        { kind: "quote", text: "“gigantic corporate tapeworm”" },
        { kind: "cite", n: 1 },
        {
          kind: "text",
          text: " that consumes investment capital regardless of reported earnings. He demonstrates that capital-heavy enterprises cannot generate genuine economic gains under sustained monetary depreciation because standard depreciation allowances perpetually lag real replacement costs.",
        },
      ],
      [
        {
          kind: "text",
          text: "Four years earlier, in Fortune, he had already framed inflation as a tax — one that consumes capital outright, forcing a business to reinvest ever-larger sums simply to stand still.",
        },
        { kind: "cite", n: 2 },
        {
          kind: "text",
          text: " As a result, only businesses commanding pricing flexibility and modest capital needs survive without devouring their own balance sheets.",
        },
        { kind: "cite", n: 3 },
      ],
    ],
    sources: [
      { ref: "[1]", monogram: "WB", title: "Berkshire Hathaway Shareholder Letter, 1981", meta: "Chairman's letter", tag: "On inflation" },
      { ref: "[2]", monogram: "WB", title: "Fortune: How Inflation Swindles the Equity Investor", meta: "Fortune · May 1977", tag: "The inflation tax" },
      { ref: "[3]", monogram: "WB", title: "Berkshire Hathaway Shareholder Letter, 1980", meta: "Chairman's letter", tag: "Capital and pricing power" },
    ],
  },
  {
    id: "pg",
    monogram: "PG",
    label: "Ideas that seem small",
    status: "Essay · 2012",
    author: "Paul Graham",
    corpus: "Y Combinator Essays",
    query: "Is my startup idea too small to matter?",
    heading: "“Is my startup idea too small to matter?”",
    paragraphs: [
      [
        {
          kind: "text",
          text: "Graham argues that promising startup ideas often look small or even unappealing at first, which is partly why established companies leave them alone.",
        },
        { kind: "cite", n: 1 },
      ],
      [
        {
          kind: "text",
          text: "He advises founders to judge an idea by whether a small group of people urgently want it, rather than by how large the market appears on day one.",
        },
        { kind: "cite", n: 1 },
      ],
    ],
    sources: [
      { ref: "[1]", monogram: "PG", title: "How to Get Startup Ideas", meta: "Essay · 2012", tag: "Startup ideas" },
    ],
  },
  {
    id: "nr",
    monogram: "NR",
    label: "The case for equity",
    status: "Essay · 2018",
    author: "Naval Ravikant",
    corpus: "Transcripts & The Almanack",
    query: "What is the case against trading time for wages?",
    heading: "“What is the case against trading time for wages?”",
    paragraphs: [
      [
        {
          kind: "text",
          text: "Ravikant argues that renting out your time puts a ceiling on what you can earn, and that financial freedom comes from owning equity — a piece of a business that keeps producing value without you.",
        },
        { kind: "cite", n: 1 },
      ],
      [
        {
          kind: "text",
          text: "Without ownership, your financial return remains strictly proportional to physical hours, and you bear replacement risk without capturing asymmetric upside.",
        },
      ],
    ],
    sources: [
      { ref: "[1]", monogram: "NR", title: "How to Get Rich (without getting lucky)", meta: "Essay · 2018", tag: "Equity and leverage" },
    ],
  },
];

export const authors = [
  {
    monogram: "WB",
    name: "Warren Buffett",
    house: "Berkshire Hathaway",
    topics:
      "Capital allocation, economic moats, monetary inflation, long-term compounding.",
    corpus: "21 Letters (1977–1997)",
    primary: true,
  },
  {
    monogram: "PG",
    name: "Paul Graham",
    house: "Y Combinator Essays",
    topics:
      "Early-stage startups, independent thought, taste, essay craft, founder psychology.",
    corpus: "214 Essays (1993–2024)",
    primary: false,
  },
  {
    monogram: "SA",
    name: "Sam Altman",
    house: "OpenAI · Personal Blog",
    topics:
      "Technology scaling, ambitious execution, compute clusters, energy abundance.",
    corpus: "148 Memos & Notes",
    primary: false,
  },
  {
    monogram: "MA",
    name: "Marc Andreessen",
    house: "Andreessen Horowitz",
    topics:
      "Software cycles, techno-optimism, market transformation, institutional sclerosis.",
    corpus: "82 Manifestos & Articles",
    primary: false,
  },
  {
    monogram: "NR",
    name: "Naval Ravikant",
    house: "Speck · The Almanack",
    topics:
      "Specific knowledge, permissionless leverage, probabilistic decision-making.",
    corpus: "320 Transcripts & Essays",
    primary: false,
  },
];

export const authorChips = [
  { monogram: "WB", name: "Buffett" },
  { monogram: "PG", name: "Graham" },
  { monogram: "SA", name: "Altman" },
  { monogram: "MA", name: "Andreessen" },
  { monogram: "NR", name: "Ravikant" },
];
