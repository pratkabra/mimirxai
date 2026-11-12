import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/me")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { handleMe } = await import("@/lib/ask.server");
        return handleMe(request);
      },
    },
  },
});