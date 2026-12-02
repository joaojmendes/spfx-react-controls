# ContentRenderer

An intelligent content renderer that automatically detects whether content is Markdown, HTML, an Adaptive Card JSON object, or plain text — then renders it with the appropriate renderer.

## Import

```tsx
import { ContentRenderer } from '@spteck/react-controls-v2';
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| content | string or object or React.ReactNode | Yes | — | Content to render |
| forceType | ContentType | No | auto-detect | Force a specific content type |
| context | BaseComponentContext | No | — | SPFx context used by Adaptive Cards |
| theme | AdaptiveCardHostThemeType | No | "SharePoint" | Theme for Adaptive Card rendering |
| onAdaptiveCardAction | (action: any) => void | No | — | Handler for Adaptive Card actions |
| onTypeDetected | (result: IContentDetectionResult) => void | No | — | Callback when content type is detected |
| className | string | No | — | Additional CSS class |
| debug | boolean | No | false | Show detection confidence badge |

## ContentType enum

```tsx
import { ContentType } from '@spteck/react-controls-v2';

ContentType.MARKDOWN       // Markdown string
ContentType.HTML           // HTML string
ContentType.ADAPTIVE_CARD  // Adaptive Card JSON object
ContentType.PLAIN_TEXT     // Plain text
```

## Examples

### Auto-detect and render

```tsx
// Renders as Markdown (auto-detected)
<ContentRenderer content="# Hello\n\nThis is **bold** text." />

// Renders as HTML (auto-detected)
<ContentRenderer content="<h1>Hello</h1><p>This is <b>bold</b>.</p>" />

// Renders as Adaptive Card (auto-detected from JSON)
<ContentRenderer content={{ type: 'AdaptiveCard', version: '1.5', body: [...] }} />
```

### Force plain text

```tsx
import { ContentType } from '@spteck/react-controls-v2';

<ContentRenderer
  content="## Not a heading — just plain text"
  forceType={ContentType.PLAIN_TEXT}
/>
```

### Adaptive Card with action handler

```tsx
const card = {
  type: 'AdaptiveCard',
  version: '1.5',
  body: [{ type: 'TextBlock', text: 'Submit your response' }],
  actions: [{ type: 'Action.Submit', title: 'Submit' }],
};

<ContentRenderer
  content={card}
  context={appContext}
  onAdaptiveCardAction={(action) => {
    handleCardAction(action);
  }}
/>
```

### Debug mode

```tsx
<ContentRenderer
  content={myContent}
  debug
  onTypeDetected={(result) => {
    setDetectedContentType(result);
  }}
/>
```

## Notes

- Detection is based on confidence scoring — ContentRenderer picks the type with the highest confidence.
- When debug=true, a small badge showing the detected type and confidence appears.
- For always-markdown content, use MarkdownRenderer directly for better performance.
- For Adaptive Cards without auto-detection, use AdaptiveCardHost directly.
