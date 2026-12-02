# MarkdownRenderer

Renders Markdown text as styled HTML using markdown-it. Supports headings, bold, italic, lists, tables, code blocks, links, and images.

## Import

```tsx
import { MarkdownRenderer } from '@spteck/react-controls-v2';
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| content | string | Yes | Markdown string to render |
| className | string | No | Additional CSS class for the wrapper element |

## Examples

### Basic markdown

```tsx
const md = `
# Hello World

This is **bold** and _italic_ text.

- Item 1
- Item 2
- Item 3
`;

<MarkdownRenderer content={md} />
```

### Markdown with table

```tsx
const tableMarkdown = `
## Results

| Name | Score | Grade |
|------|-------|-------|
| Alice | 95 | A |
| Bob | 82 | B |
`;

<MarkdownRenderer content={tableMarkdown} />
```

### Markdown with code block

```tsx
const codeMarkdown = `
## Installation

\`\`\`bash
npm install @spteck/react-controls-v2
\`\`\`

Then import:

\`\`\`tsx
import { Stack, Card } from '@spteck/react-controls-v2';
\`\`\`
`;

<MarkdownRenderer content={codeMarkdown} />
```

### Custom styled output

```tsx
import { css } from '@emotion/css';

const myStyles = css({
  '& h1': { fontSize: 28, color: '#0078d4' },
  '& code': { background: '#f5f5f5', padding: '2px 4px', borderRadius: 3 },
});

<MarkdownRenderer content={markdownString} className={myStyles} />
```

## Notes

- Built on markdown-it. Raw HTML tags in the markdown source are disabled by default for security.
- Fluent UI 9 typographic tokens are applied to headings, body text, and code.
- For auto-detecting content type (Markdown vs HTML vs Adaptive Card), use ContentRenderer instead.
- For full AI chat message rendering, use the built-in rendering in AIAssistant.
