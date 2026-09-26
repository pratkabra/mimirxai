# Mímir app — Phase 2: remaining states

Mock data only, no backend. The same palette, fonts and accuracy rules apply as in Phase 1.

## What gets built
1. **Compare**: choose two or more authors in the question box to get a comparison answer. The first mock is Paul Graham and Marc Andreessen on "Should a startup raise money early, and how much?". It shows a joint header, "Where they agree" (paraphrase with two checkpoints), and "Where they diverge" as side-by-side cards, one per author. Each card has a stance label and a cited paraphrase. Sources for both authors appear in the right-hand panel.
2. **Honest no + lens**: the mock is "How would Warren Buffett evaluate my AI startup?". A clear notice reads "Buffett never wrote about AI startups. Mímir will not invent his opinion." Below it sits an expandable "Apply Buffett's principles to this" section with two parts:
   - "What Buffett wrote": three cited points, with "circle of competence" as the only quoted phrase (1996 letter).
   - "Mímir's application — not Buffett's opinion": a gold label, a tinted background and no quotation marks.
3. **Limit reached modal**: it opens when the allowance hits 0 and you try to ask. The title is "You've used today's 5 questions". It describes Pro as unlimited questions, comparing several thinkers at once, and saved answers. "Join the Pro waitlist" reveals an email field, and submitting it shows a thank-you note. It also says questions renew tomorrow. Follow-ups are never mentioned.
4. **Sign-in modal and access rules**:
   - Logged-out visitors can ask one question from the landing page's inquiry area, which leads to that answer.
   - Trying to ask again shows "Sign in with Google to keep asking — 5 free questions a day." with a mock Google button. It signs you in and sets 5 questions left.
   - The landing page's "Sign in" opens the same modal.
   - The workspace sidebar shows a signed-in state and a sign-out button.
5. The history list gets seed entries for the compare and honest-no examples, so every state can be reviewed.

## Technical details
- In `mock.ts`, history entries gain `kind: "answer" | "compare" | "lens"` and `authors: AuthorId[]`. New `compareAnswers` and `lensAnswers` records are added, keyed by entry id. New questions whose text mentions AI or crypto together with Buffett route to the lens template, and questions to several authors use the compare template. The honest-no, compare and waitlist copy also lives in `mock.ts`.
- The session store gains `signedIn`, `guestUsed` and a `modal: null | "signin" | "limit"` field. `ask()` checks access and opens the right modal instead of asking.
- The question box becomes multi-select, but only for signed-in users; guests can pick one author only.
- New components: `CompareView`, `LensView`, `SignInModal` and `LimitModal` in `src/components/app/`. The modals are mounted in the workspace layout and on the landing page.
- The landing page inquiry area gets a real input that calls `ask()` and navigates to the answer.
