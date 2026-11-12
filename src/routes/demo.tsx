import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

const title = "Private demo — Mímir";
const description = "Private presentation access to Mímir.";

export const Route = createFileRoute("/demo")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: DemoPage,
});

function DemoPage() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { enterDemo, authReady, signedIn } = useSession();
  const navigate = useNavigate();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-ground px-6 text-ink">
      <form className="w-full max-w-sm" onSubmit={async (event) => {
        event.preventDefault();
        if (busy || !authReady) return;
        if (signedIn) { await navigate({ to: "/app" }); return; }
        setBusy(true); setError(null);
        try {
          const result = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
          const data = await result.json();
          if (!result.ok || data.ok !== true) { setError("That code didn't work."); return; }
          enterDemo(code); setCode("");
          await navigate({ to: "/app" });
        } catch { setError("That code didn't work."); }
        finally { setBusy(false); }
      }}>
        <h1 className="mb-8 font-serif text-3xl">Mímir</h1>
        <label htmlFor="demo-code" className="mb-2 block text-sm text-ink-secondary">Access code</label>
        <input id="demo-code" type="password" autoComplete="off" maxLength={1024} value={code} onChange={(event) => setCode(event.target.value)} disabled={busy} className="h-11 w-full rounded border border-hairline bg-panel px-3 text-ink focus:outline-none focus:ring-1 focus:ring-terracotta" />
        {error && <p role="alert" className="mt-3 text-sm text-ink-secondary">{error}</p>}
        <Button type="submit" disabled={busy || !authReady || !code} className="mt-5 h-11 w-full rounded-[4px] bg-terracotta text-on-terracotta shadow-none hover:bg-terracotta/90">{busy ? "Checking…" : "Continue"}</Button>
      </form>
    </main>
  );
}