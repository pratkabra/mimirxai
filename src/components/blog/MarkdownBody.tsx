import ReactMarkdown from "react-markdown";

export function MarkdownBody({ body }: { body: string }) {
  return (
    <div className="space-y-6 break-words font-serif text-lg leading-relaxed text-ink-secondary">
      <ReactMarkdown components={{
        // The post title is the sole H1, even if a body file contains # headings.
        h1: ({ children }) => <h2 className="pt-6 font-serif text-2xl font-medium text-ink">{children}</h2>,
        h2: ({ children }) => <h2 className="pt-6 font-serif text-2xl font-medium text-ink">{children}</h2>,
        h3: ({ children }) => <h3 className="pt-4 font-serif text-xl font-medium text-ink">{children}</h3>,
        a: ({ href, children }) => <a href={href} className="text-gold underline underline-offset-4" rel="noreferrer" target="_blank">{children}</a>,
        ul: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
        blockquote: ({ children }) => <blockquote className="border-l border-hairline pl-5 italic">{children}</blockquote>,
        pre: ({ children }) => <pre className="overflow-x-auto rounded-[4px] bg-well p-4 font-mono text-sm">{children}</pre>,
        hr: () => <hr className="border-hairline" />,
      }}>{body}</ReactMarkdown>
    </div>
  );
}