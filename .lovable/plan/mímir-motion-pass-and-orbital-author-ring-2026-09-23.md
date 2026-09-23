# Mímir — Motion pass and orbital author ring

Adds movement to the landing page and replaces the static author cluster in the hero with a slowly rotating ring of authors. Still a static page: no accounts, no data, no backend.

## Hero: rotating author ring

- The five author circles become one ring that rotates slowly and continuously around Warren Buffett at the centre.
- Hovering pauses the rotation. Clicking an author stops it and opens a small editorial card beneath that circle with the author's name, the corpus and the number of indexed works.
- The dotted lines from the centre now connect to whichever author is selected, drawing themselves in.
- Circles nearer the front sit slightly larger and brighter; those at the back dim — depth without any glow, blur or shadow.
- Clicking empty space closes the card and resumes rotation.
- On small screens the ring shrinks and the card opens below the ring rather than over it, so nothing is clipped.

## Motion across the rest of the page

- Sections fade and rise gently as they scroll into view, once each, with their internal items staggered.
- The trust markers "785 Published Works Indexed" count up when the hero is first seen.
- The live inquiry question types itself in, character by character, with a blinking cursor, then rests.
- Switching a proof tab cross-fades the answer, and the terracotta quoted phrases and gold footnote numbers arrive a beat after the surrounding prose.
- Source cards and author rows lift slightly and their hairline turns terracotta on hover.
- The pricing columns and footer links get the same hairline hover treatment.

## Kept as agreed

- No glows, gradients, blurs, drop shadows, emoji or photographs.
- Terracotta stays on real quoted words and active states only; gold on citations and metadata only.
- Newsreader for prose, Plus Jakarta Sans for interface. 4px control and 8px panel radii.
- Every button remains visually complete but inert.
- All motion respects the visitor's reduced-motion setting: with it on, everything renders in its final state immediately and the ring does not rotate.

## Technical notes

- The pasted `radial-orbital-timeline` is used as the structural reference only; a Mímir-specific `AuthorOrbit` component is written under `src/components/landing/` against existing tokens, dropping the Badge/Card/Zap/energy-bar and glow parts.
- Rotation runs on `requestAnimationFrame` with a transform on the ring wrapper; per-node counter-rotation keeps monograms upright. Cleanup on unmount.
- Scroll reveals use a small `useInView` hook over `IntersectionObserver` plus the existing `animate-fade-in` utility with per-item delays — no new animation dependency.
- `prefers-reduced-motion` is checked once in a hook and short-circuits the rAF loop, typing effect and counters.
- Typing and counter effects start in `useEffect` so server render and first paint match; no hydration mismatch.
- Hero, Demo, Authors, Pricing and Footer get class and wrapper changes only; `data.ts` gains per-author corpus counts for the ring cards. No copy, quote, year or citation is changed.
