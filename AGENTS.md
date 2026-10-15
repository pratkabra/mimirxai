<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Answer generation and waitlist live in TanStack server routes (/api/ask, /api/waitlist) backed by src/lib/ask.server.ts — Supabase Edge Functions are not used on this stack.
- App state (auth, history, asking) lives in src/lib/session.ts; shared types in src/lib/types.ts and static author/copy content in src/lib/content.ts — no mock answers in the app.
