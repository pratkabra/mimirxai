# Mímir

Ask Warren Buffett, Paul Graham, Sam Altman, Marc Andreessen or Naval Ravikant a question, and get an answer built from what they published, with links to the originals.

**Live:** [askmimir.in](https://askmimir.in)

## Why I built it

Ask a chatbot what Buffett thinks and you often get no source, and sometimes a quote he never wrote. Mímir searches a fixed library of 563 letters, essays and posts. If an author never wrote about something, it says so.

## How it works

1. **Rewrite.** The question is restated as the ideas behind it. "Should I buy Nvidia?" becomes "price versus value; circle of competence; speculation".
2. **Search.** Both versions are searched by meaning and by keyword. One author returns up to 10 passages. Several authors return up to 3 each, so nobody drowns out the others.
3. **Answer.** Gemini is told to use only those passages and cite them.
4. **Check.** Code compares every quote with the retrieved passages. If the words don't match, the quotation marks come off.
5. **Label.** If Mímir is drawing a conclusion the author didn't state, the answer says so.

The main logic is in [`src/lib/ask.server.ts`](src/lib/ask.server.ts).

## Choices and trade-offs

| Choice | Why | Cost |
|---|---|---|
| Five authors, chosen by hand | I could check every source | Narrow coverage |
| No long podcasts with guests | A guest's words could be credited to Naval | Some of his ideas are missing |
| Buffett's letters stop at 1997 | Later ones are PDFs, which I left for a later version | It can't answer on recent Buffett |
| Code checks quotes, not the AI | The AI shouldn't mark its own work | More steps and stricter answers |
| Test search before writing answers | If the right passage isn't found, no prompt can fix it | The first answer came later |
| Fewer refusals, clearly labelled | The first version refused questions the letters could answer | More room for interpretation |

## Testing

I wrote 33 questions, including misspelled ones, comparisons and topics the authors never covered.

- **Search:** all 28 questions with an expected source found it, and it was the top result for 23 of them. See [`retrieval_results.csv`](pipeline/retrieval_results.csv).
- **Code:** 39 automated tests cover the answer logic and blog content.

**What this doesn't show:** the 28 out of 28 measures search, not the quality of the final answers. I ran it on 15 October 2026, before adding the rewrite step, and I haven't repeated it since.

## Known limits

- The quote check covers exact words. It can't tell whether a paraphrase is fair.
- Citations link to the whole letter or essay, not the exact paragraph.
- Few people have used it so far. Finding out who comes back is the next step.

## What's in this repo

- `src/`: the web app and answer engine
- `pipeline/`: the scripts that collect, split and index the writing, plus the test questions and results
- `supabase/`: part of the database setup

The essays aren't included, because their authors own them. The database tables and search function that hold them aren't scripted here either, so the app won't run from a fresh copy without that setup.

To run the tests:

```sh
npm install
npx vitest run
```

## Built with

React, TypeScript, Supabase (Postgres), Gemini and Python. I used [Lovable](https://lovable.dev), an AI coding tool, to write most of the app. I chose the sources, set the rules for answers and quotes, and designed the tests.

Made by [Prateek Kabra](https://prateekkabra.com). Mímir is not affiliated with any of the authors.
