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
- Blog posts are eagerly bundled from validated YAML-front-matter markdown; the shared collection drives pages and sitemap so adding a post requires only one markdown file.
- Sitemap inventory is router-derived with explicit required route decisions and excludes the workspace subtree; local blog content supplies dynamic paths without runtime filesystem access.
- Answer and automatic/manual lens generation share one verification pipeline; automatic lenses are persisted in response JSON and hydrated into history entries to preserve safeguards without extra credits.
- Private demo access is verified server-side on every ask, capped separately, and stored with its history only in tab session storage; authenticated users always take precedence so normal account limits and history stay unchanged.
- Unlimited account access is derived only from server-verified account email and private environment configuration; the shared check serves asks and account status without persisting the allowlist or altering ordinary limits.
