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
    status: "Letters · 1979–1981",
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
          text: "As he articulated to Berkshire partners, inflation functions as an unavoidable levy on productive enterprise: ",
        },
        {
          kind: "quote",
          text: "“it acts as a tax on capital, taking away dollars that must be reinvested merely to maintain physical volume.”",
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
      {
        ref: "[1]",
        monogram: "WB",
        title: "Berkshire Hathaway Shareholder Letter, 1979",
        meta: "Page 4 · Paragraph 2",
        tag: "“The Tapeworm”",
      },
      {
        ref: "[2]",
        monogram: "WB",
        title: "Fortune: How Inflation Swindles the Equity Investor",
        meta: "May 1977 · Section 3",
        tag: "“Economic Taxation”",
      },
      {
        ref: "[3]",
        monogram: "WB",
        title: "Berkshire Hathaway Shareholder Letter, 1981",
        meta: "Page 7 · Paragraph 5",
        tag: "“Capital Constraints”",
      },
    ],
  },
  {
    id: "pg",
    monogram: "PG",
    label: "Ideas that seem small",
    status: "Essay · 2006",
    author: "Paul Graham",
    corpus: "Y Combinator Essays",
    query: "Is my startup idea too small to matter?",
    heading: "“Is my startup idea too small to matter?”",
    paragraphs: [
      [
        {
          kind: "text",
          text: "Graham writes that transformative ideas often look like harmless toys or odd side-projects at first: ",
        },
        {
          kind: "quote",
          text: "“The best ideas almost have to seem bad, otherwise someone would already be doing them.”",
        },
        { kind: "cite", n: 1 },
      ],
      [
        {
          kind: "text",
          text: "When an undertaking seems small, large incumbents dismiss it, giving founders the quiet runway needed to compound defensibility before anyone notices.",
        },
        { kind: "cite", n: 2 },
      ],
    ],
    sources: [
      {
        ref: "[1]",
        monogram: "PG",
        title: "Paul Graham, published essay",
        meta: "Essay · 2006",
        tag: "“Bad ideas”",
      },
      {
        ref: "[2]",
        monogram: "PG",
        title: "Paul Graham, published essay",
        meta: "Essay · 2006",
        tag: "“Quiet runway”",
      },
    ],
  },
  {
    id: "nr",
    monogram: "NR",
    label: "The case for equity",
    status: "Almanack · 2018",
    author: "Naval Ravikant",
    corpus: "Transcripts & The Almanack",
    query: "What is the case against trading time for wages?",
    heading: "“What is the case against trading time for wages?”",
    paragraphs: [
      [
        {
          kind: "text",
          text: "Ravikant notes that linear work creates an inevitable ceiling on independence: ",
        },
        {
          kind: "quote",
          text: "“You will not get rich renting out your time. You must own equity — a piece of a business — to gain your financial freedom.”",
        },
        { kind: "cite", n: 1 },
      ],
      [
        {
          kind: "text",
          text: "Without ownership, your financial return remains strictly proportional to physical hours, and you bear replacement risk without capturing asymmetric upside.",
        },
        { kind: "cite", n: 2 },
      ],
    ],
    sources: [
      {
        ref: "[1]",
        monogram: "NR",
        title: "The Almanack of Naval Ravikant",
        meta: "Almanack · 2018",
        tag: "“Own equity”",
      },
      {
        ref: "[2]",
        monogram: "NR",
        title: "The Almanack of Naval Ravikant",
        meta: "Almanack · 2018",
        tag: "“Leverage”",
      },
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
