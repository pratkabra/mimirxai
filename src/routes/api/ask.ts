import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/ask")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleAsk } = await import("@/lib/ask.server");
        return handleAsk(request);
      },
    },
  },
});
