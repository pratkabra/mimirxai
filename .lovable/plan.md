# Move the MÍMIR name onto the main chat page

- Put the serif "MÍMIR" name in the top-left of the main chat header, always visible on desktop and phone, whether the history list is open or hidden. Tapping it goes to the homepage.
- Remove it from the top of the history list. That spot keeps only the hide/close button.
- Next to the name, a thin divider and the current author's name (or "New question") replace the small "Mímir / Workspace" text.

## Technical notes
- `src/routes/app.tsx`: `HeaderTitle` renders `<Link to="/">MÍMIR</Link>` (font-serif text-xl) + separator + label for all breakpoints; drop the "Mímir / Workspace" span. In `HistoryRail`, remove the logo link and right-align the hide/close buttons (`justify-end`).
