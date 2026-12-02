# BackgroundVideo

Renders a muted, auto-playing video that covers its container, for use behind overlay content in banners and hero sections. Supports YouTube, Vimeo, and direct video files.

## Features

- YouTube (`youtube.com/watch?v=…` or `youtu.be/…`) and Vimeo (`vimeo.com/…`) URLs render as an embedded iframe without player controls.
- Any other URL (for example `.mp4` or `.webm`) renders in a native `<video>` element.
- Always muted and auto-playing, with optional looping.
- Covers the container without letterboxing and ignores pointer events, so overlay content stays interactive.

## Usage

The video fills its nearest positioned ancestor. Wrap it in a container with `position: relative` and a height, and place overlay content after it.

```tsx
import { BackgroundVideo } from '@spteck/spfx-react-controls';
import { Title1 } from '@fluentui/react-components';

<div style={{ position: 'relative', height: 400, overflow: 'hidden' }}>
  <BackgroundVideo
    src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/videos/brand.mp4"
    title="Contoso brand video"
  />
  <div style={{ position: 'relative', padding: 40 }}>
    <Title1 style={{ color: '#fff' }}>Built for what is next</Title1>
  </div>
</div>
```

### YouTube

```tsx
<div style={{ position: 'relative', height: 360 }}>
  <BackgroundVideo src="https://www.youtube.com/watch?v=LXb3EKWsInQ" loop={false} />
</div>
```

## Requirements

- YouTube videos load from `https://www.youtube.com/embed/` and Vimeo videos from `https://player.vimeo.com/video/`. Allow these hosts if your network or content security policy restricts embedded content.

## Props

### `BackgroundVideo`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | **Required.** YouTube, Vimeo, or direct video file URL. |
| `loop` | `boolean` | `true` | Loop the video continuously. |
| `title` | `string` | Localized "background video" | Accessible title of the iframe or video element. |
