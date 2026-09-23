# Mímir — Landing Page

Build the landing page from the first shared screen, as a static page. No accounts, no database, no AI, no backend. The archive/reading screen comes later.

## What ships

A single page at `/` with these sections, matching the shared design exactly:

1. **Header** — MÍMIR wordmark, links to How it works / Authors / Pricing, "Sign in" and "Try an inquiry" (both inert).
2. **Hero** — "Ask Buffett about inflation. Get the 1979 letter." with the supporting line, two trust markers, and the author monogram cluster (Buffett centre, Graham / Andreessen / Altman / Ravikant around him, with the hairline rings and dotted connecting lines). On mobile the cluster stacks below the headline.
3. **Live inquiry bar** — pre-filled question, author monogram, submit button, and the five author chips. Chips highlight on click; nothing is sent anywhere.
4. **Proof / verified answer demo** — three tabs switching between three pre-written answers. Each answer shows the question, the prose with real quoted phrases highlighted in terracotta, and numbered footnotes tied to the verified source cards below. Source strip becomes a vertical stack on mobile.
5. **Refusal section** — "where most AI fails": the unanswerable prompt beside Mímir's honest stance. Kept full-width and prominent.
6. **Authors** — five editorial rows, monogram badge plus corpus description. No photographs.
7. **Pricing** — Free and Pro columns separated by a hairline; stacks on mobile.
8. **Footer** — editorial strip plus the three-column footer (Published sources / About Mímir / Legal & access).

## Rules being followed

- Colours, fonts and spacing come from the shared screens as-is.
- Terracotta only on real quoted words and active states; sand gold only on citation anchors and metadata labels.
- Newsreader for headings, quotes and prose; Plus Jakarta Sans for interface labels; uppercase labels keep their wide letter-spacing.
- 4px radii on controls, 8px on panels, no pills, no gradients, no shadows, no emoji, no photos.
- Third-person prose only; every quote, year and title copied verbatim from the shared screen — nothing invented or reworded.
- Reading column held at roughly 72–78 characters on desktop.
- All buttons visually complete but inert.

## Technical notes

- Rewrite `src/routes/index.tsx` as the landing page, with its own page title, description and social preview tags.
- Section components under `src/components/landing/` (Header, Hero, InquiryBar, ProofDemo, Refusal, Authors, Pricing, Footer); demo answer/citation content in a plain data file.
- Map the screen's palette into `src/styles.css` as semantic tokens (ground, panel, hairline, ink levels, terracotta, sand gold) so components use token classes rather than raw hex.
- Load Newsreader, Plus Jakarta Sans and Material Symbols via `<link>` tags in `src/routes/__root.tsx`; register the families in the Tailwind theme block.
- Tab switching is local React state; no router or network involvement.
