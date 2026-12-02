import * as React from "react";
import MarkdownIt from "markdown-it";
import DOMPurify from "dompurify";
import { useMarkdownStyles } from "./useMarkdownStyles";

export interface IMarkdownRendererProps {
  content: string;
  className?: string;
}


/**
 * MarkdownRenderer component that renders markdown content using markdown-it
 * with Fluent UI 9 styling
 */
export const MarkdownRenderer: React.FC<IMarkdownRendererProps> = ({
  content,
  className,
}) => {
  const styles = useMarkdownStyles();
  const [html, setHtml] = React.useState<string>("");

  React.useEffect(() => {
    const md = new MarkdownIt({
      html: false, // Disable HTML tags for security
      linkify: true, // Auto-convert URLs to links
      typographer: true, // Enable smartquotes and other typographic replacements
      breaks: true, // Convert line breaks to <br>
    });

    const rendered = md.render(content);
    setHtml(rendered);
  }, [content]);

  return (
    <div
      className={`${styles.markdown} ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  );
};
