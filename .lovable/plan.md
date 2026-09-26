# Workspace: easy sign-out, collapsible history, mobile polish

## 1. Signing out

There is a "Sign out" link now, but it is small and sits at the very bottom of the history list, so it's easy to miss (on phones it's hidden inside the drawer).

- Add an account button to the top-right of the workspace header, showing your initial.
- Tapping it opens a small menu with: questions left today, "Back to homepage", and "Sign out".
- Guests see "Sign in with Google" in that spot instead.
- Leave the existing allowance box in the history list as it is.

## 2. Collapsing the history list (desktop)

- Add a collapse button at the top of the history list. It hides the list and gives the answer the full width.
- When the list is hidden, a slim strip stays on the left with two icons: "Show history" and "New question".
- The app remembers your choice the next time you open it.
- Keyboard shortcut: Ctrl/Cmd + B toggles the list.
- Phones keep the slide-in drawer, which is already hidden by default.

## 3. Mobile UX pass (phones only, desktop unchanged)

- **Ask box**: on the answer page it stays pinned to the bottom of the screen above the keyboard, so you never have to scroll down to ask again. Font size is 16px so iPhones don't zoom in on tap.
- **Author picker in the ask box**: authors sit in one row you can swipe sideways, instead of wrapping onto three lines.
- **Workspace header**: shows the current author's name or "New question" instead of "Mímir / Workspace", plus a "New question" button next to the account button.
- **Sources on phones**: become tappable numbered cards under the answer instead of a small list. Tapping a gold footnote number scrolls to its source.
- **Compare view**: a sticky row of author tabs at the top, so you can jump between authors without long scrolling.
- **History drawer**: can also be closed by swiping it left. It closes automatically after you pick a question.
- **Homepage**: the proof tabs scroll sideways in one row, the pricing cards get more space between them, and the footer links become larger tap targets.
- **Tap targets and spacing**: every button and link is at least 44px tall, with consistent 16px side margins.
- **Feedback**: buttons visibly respond when pressed (a subtle terracotta border), since phones have no hover.

## Technical notes

- `src/routes/app.tsx`: add a `collapsed` state (saved to localStorage and read in `useEffect` to avoid a hydration mismatch). On `lg`, the rail animates `w-72` to `w-14`. Add an account `DropdownMenu` built from `useSession`, and a keydown listener for the shortcut.
- `AskBox.tsx`: on the answer route, use `sticky bottom-0` below `sm` with `env(safe-area-inset-bottom)`. Make the chips row `overflow-x-auto flex-nowrap`. Set the input to `text-base`.
- Footnote anchors: add `id="src-n"` on the mobile source cards, and `Prose` footnotes link to `#src-n`.
- Add `active:` classes alongside the existing `hover:` classes. Swipe-to-close uses a simple touch-delta handler on the aside.
- Verify with Playwright at 375px and 1280px: collapse/expand, sign out, sticky ask box, and no sideways scrolling.
