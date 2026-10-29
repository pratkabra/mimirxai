import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Demo } from "@/components/landing/Demo";
import { Refusal } from "@/components/landing/Refusal";
import { Authors } from "@/components/landing/Authors";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { Modals } from "@/components/app/Modals";

const title = "Mímir — Ask founders and investors, get the original letter";
const description =
  "Mímir answers questions using only what a founder or investor actually published, linking the exact essay, letter or article beneath every claim.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://askmimir.in/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://askmimir.in/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Mímir",
          url: "https://askmimir.in",
          logo: "https://askmimir.in/icon-512.png",
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-ground font-sans text-ink antialiased">
      <Header />
      <main className="w-full pt-16">
        <Hero />
        <Demo />
        <Refusal />
        <Authors />
        <Pricing />
      </main>
      <Footer />
      <Modals />
    </div>
  );
}
