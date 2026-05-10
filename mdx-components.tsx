import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: (props) => (
      <h1
        className="text-4xl md:text-5xl font-semibold tracking-display mb-6"
        {...props}
      />
    ),
    h2: (props) => (
      <h2
        className="text-2xl md:text-3xl font-semibold tracking-display mt-12 mb-4"
        {...props}
      />
    ),
    h3: (props) => (
      <h3
        className="text-xl font-semibold tracking-display mt-8 mb-3"
        {...props}
      />
    ),
    p: (props) => <p className="text-lg leading-relaxed mb-5" {...props} />,
    ul: (props) => (
      <ul className="list-disc pl-6 mb-5 space-y-2 text-lg" {...props} />
    ),
    ol: (props) => (
      <ol className="list-decimal pl-6 mb-5 space-y-2 text-lg" {...props} />
    ),
    blockquote: (props) => (
      <blockquote
        className="border-l-2 border-primary pl-6 my-8 italic text-xl text-muted-foreground"
        {...props}
      />
    ),
    a: (props) => (
      <a
        className="text-primary underline underline-offset-4 hover:text-primary/80"
        {...props}
      />
    ),
    ...components,
  };
}
