import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/waitlist")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleWaitlist } = await import("@/lib/ask.server");
        return handleWaitlist(request);
      },
    },
  },
});
