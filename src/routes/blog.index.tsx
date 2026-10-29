import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal/LegalPage";
import { blogPosts } from "@/lib/blog";
import { formatBlogDate } from "@/lib/blog-content";

const title = "Blog — Mímir";
const description = "Notes on the original letters and essays of founders and investors, with sources you can check.";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:url", content: "https://askmimir.in/blog" },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://askmimir.in/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <LegalPage>
      <h1 className="font-serif text-4xl font-medium text-ink">Blog</h1>
      {blogPosts.length === 0 ? (
        <p className="mt-8 font-serif text-lg text-ink-secondary">First posts coming soon.</p>
      ) : (
        <ul className="mt-10 divide-y divide-hairline">
          {blogPosts.map((post) => (
            <li key={post.slug} className="py-8 first:pt-0">
              <time dateTime={post.date} className="text-xs text-gold">{formatBlogDate(post.date)}</time>
              <h2 className="mt-3 font-serif text-2xl font-medium leading-snug">
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="transition-colors hover:text-terracotta">{post.title}</Link>
              </h2>
              <p className="mt-3 font-serif text-lg leading-relaxed text-ink-secondary">{post.description}</p>
            </li>
          ))}
        </ul>
      )}
    </LegalPage>
  );
}