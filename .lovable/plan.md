# Mobile fix for the author ring + mobile pass for all screens

## 1. Author ring not resuming on mobile (bug)

Cause: on phones, a tap counts as the finger "hovering" over the ring. Hovering pauses rotation, and the phone only ends that hover when you tap somewhere else. So after you deselect an author, the ring stays paused until your next tap.

Fix: only mouse hovering pauses the ring. Touch taps no longer count as hovering. Deselecting on a phone restarts the rotation right away. Desktop hover-to-pause stays the same.

## 2. Mobile pass for every screen (desktop left untouched)

You don't need to send mobile screens from Stitch. I can adapt the current designs for phones using the same colours, fonts and spacing rules. If you'd rather match exact Stitch mobile screens, send them and I'll follow those.

Screens covered, all at phone widths (about 360–430px):

- **Homepage**: tighter header with a compact menu, smaller headline, the author ring sized to fit the screen, proof tabs that scroll sideways instead of wrapping, source cards and pricing stacked in one column, larger tap targets.
- **Onboarding**: author filters in one scrollable row, author cards in one column, the continue button fixed to the bottom of the screen.
- **Workspace (empty and answer)**: the history list becomes a slide-in drawer opened from a menu button. The ask box stays fixed at the bottom. Sources show below the answer instead of in a side panel.
- **Compare view**: authors stack one after another with a small switcher at the top, instead of side-by-side columns.
- **Principles lens / honest-no**: single column. Citations stay readable and don't overflow.
- **Daily-limit and sign-in popups**: open as bottom sheets that fit small screens, with the email field clear of the keyboard.

Every screen gets checked at 375px and 414px for sideways scrolling, clipped text and tap targets smaller than 44px.

## Technical notes

- `AuthorOrbit.tsx`: replace `onMouseEnter/Leave` with `onPointerEnter/Leave` gated on `e.pointerType === "mouse"`.
- Mobile changes use only default/`max-sm` Tailwind classes, keeping `sm:`/`lg:` desktop output identical. History drawer uses the existing Sheet component. Modals switch to bottom-sheet styling below `sm`.
- Verify with Playwright at 375×812 and 1280 (desktop regression), with screenshots of each route and modal.
