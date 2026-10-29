import { loadBlogPosts } from "./blog-content";

const files = import.meta.glob<string>("../content/blog/*.md", { query: "?raw", import: "default", eager: true });

export const blogPosts = loadBlogPosts(files);
export const findBlogPost = (slug: string) => blogPosts.find((post) => post.slug === slug);