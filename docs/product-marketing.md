# Product Marketing Context — Mímir

**Document version:** v1
**Last updated:** 2026-10-29

## Product Overview
**One-liner:** Ask Buffett, Paul Graham, Sam Altman, Marc Andreessen or Naval a question and get an answer built only from what they actually wrote, with every claim cited to the original letter or essay.
**What it does:** Mímir searches 3,349 passages from five thinkers' published writing (hybrid meaning + keyword search), writes an answer in the third person using only those passages, and links every claim to its source. It checks that every quote matches the source word for word, labels answers drawn from related writing as "inferred", and says plainly when an author never addressed a topic.
**Product category:** Primary-source research tool / AI search over a fixed library ("Primary Literature Search" on the site). Customers would search for things like "what did Buffett say about X", "Paul Graham essay on Y", "Buffett letters search".
**Product type:** B2C web app (SaaS), askmimir.in. Google sign-in.
**Business model:** Freemium. Free: 1 question as a guest, then 5 questions/day with Google sign-in, saved history. Pro: $9/month, unlimited questions, compare several thinkers, saved answers. Pro is "coming soon" with a waitlist.

## Target Audience
- Primary: Indian finance and MBA students and young analysts, roughly 21–30, who quote Buffett and read Paul Graham, and use them in case prep, investment-club pitches, interviews and LinkedIn posts.
- Secondary: early-stage founders and builders who read Paul Graham, Naval and Sam Altman (Hacker News, Reddit, Product Hunt, X).
**Primary use case:** Finding what a specific thinker actually said about a topic, with the source, in seconds instead of hours of reading.
**Jobs to be done:**
- "Give me the exact source so I can cite it": in a pitch, essay, post or interview answer.
- "Tell me what this thinker would say about my situation, without making it up": the "Apply X's principles" lens, clearly labelled as Mímir's analysis.
- "Help me compare how two thinkers see the same question": comparison view.

## Problems & Pain Points
**Core problem:** The writing is long and scattered (21 Buffett letters, 200+ Paul Graham essays, hundreds of posts and transcripts). Finding what someone actually said means hours of reading or Ctrl-F guessing.
**Why alternatives fall short:** General chatbots answer from memory, blend sources, and invent or misattribute quotes. "Buffett persona" bots speak in the first person and make up opinions. Reading the originals is reliable but slow.
**What it costs them:** Time, and credibility when a quote turns out to be wrong.

## Competitive Landscape
**Direct:** Persona-style "talk to Buffett / Naval" chatbots and custom GPTs: speak as the person, invent views, rarely cite a checkable source.
**Secondary:** General AI assistants and AI search (ChatGPT, Perplexity, NotebookLM): blend authors, don't refuse when the author never addressed a topic.
**Indirect:** Reading the letters and essays directly, or compiled books: accurate but slow, not searchable by question.

## Differentiation
- Answers come only from the author's own published writing, never from the model's memory.
- Every claim has a numbered citation that opens the original passage, with year and title.
- Quotes are checked word for word against the source before an answer is shown.
- An honest "no": when the author never addressed something, Mímir says so instead of guessing.
- Third person always: it reports what they wrote and never pretends to be them.
- Compare several thinkers side by side.

## Objections
| Objection | Response |
|-----------|----------|
| "I can just ask ChatGPT." | ChatGPT answers from memory and can invent quotes. Mímir only uses the original text and links every claim. |
| "Only five thinkers, and Buffett only to 1997?" | Depth over breadth: the full letters 1977–1997 and 200+ Paul Graham essays. Say the coverage upfront. |
| "Can AI be trusted with quotes at all?" | Every quote is checked against the source word for word, and it says "he never wrote about this" rather than guess. |

**Anti-persona:** Professional fund managers needing live market data; people wanting a chatty persona or personal financial advice; anyone wanting opinions on recent events (Buffett letters stop at 1997).

## Customer Language
**Words to use:** cited, sourced, the original letter, what he actually wrote, verified, check every claim, in seconds, honest.
**Words to avoid:**
- "Chat with Buffett", "talk to Naval", "AI Buffett", any first-person framing: Mímir never speaks as the author.
- "Advice" / "investment advice": it reports what authors wrote, it doesn't advise.
- "Hallucination-free" or "100% accurate" as absolute guarantees: say what is checked instead.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Scholarly | Precise, respects the source | Academic jargon or stiffness | "Real questions answered directly from what thinkers actually wrote." |
| Honest | States limits and refusals plainly | Hedging everything | "When an author never addressed a topic, Mímir says so." |
| Specific | Names the letter, the year, the essay | Vague claims like "powerful insights" | "Ask Buffett about inflation. Get the 1981 letter." |
| Calm | Quiet confidence, no hype | Exclamation marks, "revolutionary" | "Simple, honest pricing." |

**Never use (and why):** First-person author voice (impersonation); "investment advice" (it isn't); fabricated or uncheckable quotes (the whole promise is verifiability).

## Proof Points
- 3,349 passages across five authors; Buffett shareholder letters 1977–1997; 200+ Paul Graham essays.
- Retrieval test: the right source came back for 28 of 28 test questions that have one (33-question test set, 15 Oct 2026).
- Typical answer in 6–9 seconds.
- No customers or testimonials yet (launched October 2026). Never invent any.

## Goals
**Conversion action:** Ask a first question (no account needed), then sign in with Google for 5 a day; secondary: join the Pro waitlist.

## Changelog
- v1 (2026-10-29) — Initial context, drafted from the live site copy and product decisions.