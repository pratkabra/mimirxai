import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal/LegalPage";
import { MarkdownBody } from "@/components/blog/MarkdownBody";
import { Button } from "@/components/ui/button";
import { findBlogPost } from "@/lib/blog";
import { blogPostHead, formatBlogDate } from "@/lib/blog-content";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const post = findBlogPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => loaderData ? blogPostHead(loaderData) : ({
    meta: [
      { title: "Unavailable post — Mímir" },
      { name: "description", content: "This Mímir blog post is unavailable." },
      { property: "og:title", content: "Unavailable post — Mímir" },
      { property: "og:description", content: "This Mímir blog post is unavailable." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
    ],
  }),
  component: BlogPostPage,
  notFoundComponent: () => <LegalPage><h1 className="font-serif text-3xl">Post not found</h1><Link to="/blog" className="mt-6 inline-block text-gold underline">Back to Blog</Link></LegalPage>,
  errorComponent: BlogError,
});

function BlogError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <LegalPage><h1 className="font-serif text-3xl">This post didn’t load</h1><Button variant="link" className="mt-6 text-gold" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button></LegalPage>;
}

function BlogPostPage() {
  const post = Route.useLoaderData();
  return (
    <LegalPage>
      <h1 className="break-words font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">{post.title}</h1>
      <p className="mt-4 text-xs text-gold"><time dateTime={post.date}>{formatBlogDate(post.date)}</time> · {post.author}</p>
      <div className="mt-10"><MarkdownBody body={post.body} /></div>
      <section className="mt-12 border-t border-hairline pt-8">
        <h2 className="font-serif text-2xl font-medium">Sources</h2>
        <ul className="mt-4 space-y-3 font-serif text-lg">
          {post.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="break-words text-gold underline underline-offset-4">{source.title} ↗</a></li>)}
        </ul>
      </section>
      {post.faq?.length ? <section className="mt-12 space-y-8">
        {post.faq.map(({ q, a }) => <div key={q}><h2 className="font-serif text-2xl font-medium leading-snug">{q}</h2><p className="mt-3 font-serif text-lg leading-relaxed text-ink-secondary">{a}</p></div>)}
      </section> : null}
      <aside className="mt-12 rounded-[8px] border border-hairline bg-panel p-6">
        <Button asChild variant="link" className="h-auto whitespace-normal p-0 text-left font-serif text-xl text-ink hover:text-terracotta">
          <Link to="/app" search={{ ref: `blog-${post.slug}` }}>Ask the original letters yourself</Link>
        </Button>
      </aside>
    </LegalPage>
  );
}