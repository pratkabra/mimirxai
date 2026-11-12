import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/demo")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleDemo } = await import("@/lib/ask.server");
        return handleDemo(request);
      },
    },
  },
});