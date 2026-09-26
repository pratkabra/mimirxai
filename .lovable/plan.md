# Mímir app — Phase 1: onboarding + workspace

Everything uses mock data only, with no backend, AI or accounts. It reuses the landing palette, fonts and 4px/8px radii. The Stitch screens are followed for layout. Their placeholder archive copy ("Codex Regius", "Folio 12r", Icelandic manuscripts) is swapped for Mímir content.

## What gets built
1. **/onboarding** — "Who do you want to ask?" (Step I of II). Filter tabs: Investing / Building a company / Everyone. Five author cards (monogram, name, topics, corpus line, check state) that can be multi-selected. The "Start asking" button goes to /app. The chosen authors are saved in local state.
2. **/app workspace** — three columns:
   - Left rail: "New question", history grouped Today / Yesterday, and the allowance "3 of 5 questions left today". A note says questions renew daily.
   - Main pane, empty state: "What would you like to ask?", an author picker (your onboarding picks come first), a question box and four starter questions.
   - Main pane, answer state (/app/q/:id): the author header, the question, prose with gold footnote numbers, and the "Ask another question" box with the same author already chosen. Asking adds a new history entry and does not continue the previous answer.
   - Right sources panel: author, title, year and "Read original ↗" only. No page or paragraph numbers.
3. **/app/q/:id** shows one mock answer (the Buffett inflation answer) and links from the history rail.
4. The landing page "Try an inquiry" and "Sign in" buttons link into the app. The Google sign-in modal and the one-free-question rule for visitors come in the next phase.

## Accuracy
- Only "gigantic corporate tapeworm" (1981) and "circle of competence" (1996) appear in quotation marks. Everything else is paraphrase in the third person.
- The screen's quoted Fortune passage and its § references are left out.

## Deferred to the next phase (after your review)
Compare, Honest no + lens, the limit modal with the Pro waitlist, and the sign-in modal and access rules.

## Technical details
- `src/data/mock.ts`: authors, history, answers (fragment model like the landing's), sources and starter questions. Components read only from here.
- Routes: `onboarding.tsx`, `app.tsx` (layout with rail and sources, `<Outlet />`), `app.index.tsx` (empty), `app.q.$id.tsx` (answer, with notFoundComponent). Each route gets its own head().
- Mock session in a small React context with localStorage (hydrated in useEffect): selected authors, history, questionsLeft.
- Components go under `src/components/app/`. They reuse Monogram and Reveal.
- On narrow screens the rail and sources panel collapse into a drawer and a toggle.
