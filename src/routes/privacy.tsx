import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal/LegalPage";

const title = "Privacy Policy";
const description =
  "What Mímir collects, why, who processes it, and how to have your account and history deleted.";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://askmimir.in/privacy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://askmimir.in/privacy" }],
  }),
  component: Privacy,
});

function Email() {
  return (
    <a
      href="mailto:prateekk056@gmail.com"
      className="underline decoration-hairline underline-offset-4 transition-colors hover:text-terracotta"
    >
      prateekk056@gmail.com
    </a>
  );
}

function Privacy() {
  return (
    <LegalPage>
      <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-gold">Last updated: 15 October 2026</p>

      <p className="mt-8 font-serif text-base leading-relaxed text-ink-secondary">
        Mímir answers questions using the published writing of founders and
        investors. This page explains what we collect, why, and who processes
        it.
      </p>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        What we collect
      </h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 font-serif text-base leading-relaxed text-ink-secondary">
        <li>
          Account details: when you sign in with Google, we receive your name,
          email address and profile picture. We use these only to keep you
          signed in and show your account.
        </li>
        <li>
          Your questions and answers: if you're signed in, we store the
          questions you ask, the answers Mímir gives, the sources cited and
          whether you starred them, so you can see your history.
        </li>
        <li>
          Usage counts: the number of questions you ask each day, to apply the
          free daily limit.
        </li>
        <li>
          If you're not signed in: we store a one-way hash of your IP address
          for the day, only to limit visitors to one free question. We cannot
          recover your IP address from it.
        </li>
        <li>
          Pro waitlist: if you join, we store the email address you give us.
        </li>
        <li>
          Technical logs: our hosting provider keeps standard server logs for
          security and troubleshooting.
        </li>
      </ul>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        What we don't do
      </h2>
      <p className="mt-4 font-serif text-base leading-relaxed text-ink-secondary">
        We don't sell your data, show ads, or use your questions to train AI
        models.
      </p>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        Who processes your data
      </h2>
      <p className="mt-4 font-serif text-base leading-relaxed text-ink-secondary">
        To answer a question, its text is sent to Google's Gemini API to search
        the library, and the question together with the relevant source
        passages is sent through OpenRouter to an AI model that writes the
        answer. Our database and sign-in run on Supabase. The site is hosted by
        Lovable. Each of these providers processes data under their own terms
        and privacy policies.
      </p>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        Analytics and cookies
      </h2>
      <p className="mt-4 font-serif text-base leading-relaxed text-ink-secondary">
        We use Microsoft Clarity to understand how visitors use the site (clicks, scrolling and page views). Clarity may set cookies; see Microsoft's privacy statement.
      </p>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        Retention and deletion
      </h2>
      <p className="mt-4 font-serif text-base leading-relaxed text-ink-secondary">
        We keep your account and history until you ask us to delete them.
        Anonymous daily counts are only needed for the day they apply to. To
        delete your account and everything linked to it, email <Email /> and
        we'll do it within 30 days.
      </p>

      <h2 className="mt-12 font-serif text-xl font-medium tracking-tight text-ink">
        Contact
      </h2>
      <p className="mt-4 font-serif text-base leading-relaxed text-ink-secondary">
        Questions about this policy: <Email />
      </p>
    </LegalPage>
  );
}
