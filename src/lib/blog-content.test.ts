import { describe, expect, it } from "vitest";
import { blogPostHead, loadBlogPosts, parseBlogPost } from "./blog-content";
import { sitemapXML } from "./sitemap";

const markdown = (slug: string, date = "2026-10-29", description = "A sourced note.", faq = "") => `---
title: Test post
description: ${description}
slug: ${slug}
date: ${date}
keyword: sources
author: Mímir
sources:
  - title: Original letter
    url: https://www.berkshirehathaway.com/letters/1981.html
${faq}---
## A body heading
Body text.
`;

describe("repo markdown blog", () => {
  it("discovers every file and lists newest first", () => {
    const posts = loadBlogPosts({ "older.md": markdown("older", "2026-10-28"), "newer.md": markdown("newer") });
    expect(posts.map((post) => post.slug)).toEqual(["newer", "older"]);
    expect(loadBlogPosts({})).toEqual([]);
  });
  it("enforces the 155-character description limit", () => {
    expect(parseBlogPost(markdown("test", undefined, "x".repeat(155)), "test.md").description).toHaveLength(155);
    expect(() => parseBlogPost(markdown("test", undefined, "x".repeat(156)), "test.md")).toThrow();
  });
  it("requires Mímir as author and a filename matching the slug", () => {
    expect(() => parseBlogPost(markdown("test").replace("author: Mímir", "author: Someone"), "test.md")).toThrow();
    expect(() => parseBlogPost(markdown("test"), "other.md")).toThrow();
  });
  it("requires a real YYYY-MM-DD publication date", () => {
    expect(() => parseBlogPost(markdown("test", "2026-02-30"), "test.md")).toThrow();
  });
  it("uses the post URL and publication date in BlogPosting with optional FAQPage", () => {
    const post = parseBlogPost(markdown("test", undefined, undefined, "faq:\n  - q: A question?\n    a: An answer.\n"), "test.md");
    const head = blogPostHead(post);
    expect(head.links).toEqual([{ rel: "canonical", href: "https://askmimir.in/blog/test" }]);
    const schemas = head.scripts.map((script) => JSON.parse(script.children));
    expect(schemas[0]).toMatchObject({ "@type": "BlogPosting", datePublished: "2026-10-29", mainEntityOfPage: "https://askmimir.in/blog/test", author: { "@type": "Organization", name: "Mímir" }, publisher: { name: "Mímir" } });
    expect(schemas[1]).toMatchObject({ "@type": "FAQPage", mainEntity: [{ name: "A question?", acceptedAnswer: { text: "An answer." } }] });
    expect(blogPostHead(parseBlogPost(markdown("test"), "test.md")).scripts).toHaveLength(1);
  });
  it("omits sitemap lastmod without a page-specific modification timestamp", () => {
    const xml = sitemapXML("https://askmimir.in", [{ path: "/" }, { path: "/blog/test" }]);
    expect(xml).toContain("<loc>https://askmimir.in/blog/test</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
});