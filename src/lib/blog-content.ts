import { parse } from "yaml";
import { z } from "zod";

const httpURL = z.string().url().refine((value) => /^https?:\/\//.test(value), "Use an HTTP or HTTPS source URL");
const frontMatter = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).max(155),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
  }, "Use a valid YYYY-MM-DD date"),
  keyword: z.string().trim().min(1),
  author: z.literal("Mímir"),
  sources: z.array(z.object({ title: z.string().trim().min(1), url: httpURL })),
  faq: z.array(z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) })).optional(),
});

export type BlogPost = z.infer<typeof frontMatter> & { body: string };

export function parseBlogPost(raw: string, filename: string): BlogPost {
  const match = raw.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) throw new Error(`${filename}: missing YAML front matter`);
  const metadata = frontMatter.parse(parse(match[1] ?? ""));
  const expectedSlug = filename.split("/").pop()?.replace(/\.md$/, "");
  if (metadata.slug !== expectedSlug) throw new Error(`${filename}: slug must match the filename`);
  return { ...metadata, body: match[2] ?? "" };
}

export function loadBlogPosts(files: Record<string, string>): BlogPost[] {
  return Object.entries(files).map(([filename, raw]) => parseBlogPost(raw, filename))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function blogPostHead(post: BlogPost) {
  const url = `https://askmimir.in/blog/${post.slug}`;
  const organization = { "@type": "Organization", name: "Mímir" };
  return {
    meta: [
      { title: post.title },
      { name: "description", content: post.description },
      { property: "og:title", content: post.title },
      { property: "og:description", content: post.description },
      { property: "og:url", content: url },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "BlogPosting",
          headline: post.title, description: post.description, datePublished: post.date,
          author: organization, publisher: organization, mainEntityOfPage: url,
        }).replace(/</g, "\\u003c"),
      },
      ...(post.faq?.length ? [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: post.faq.map(({ q, a }) => ({
            "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }).replace(/</g, "\\u003c"),
      }] : []),
    ],
  };
}

export function formatBlogDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`));
}