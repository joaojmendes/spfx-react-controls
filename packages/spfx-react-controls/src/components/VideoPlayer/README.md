# VideoPlayer

A multi-source video player built on ReactPlayer. Supports YouTube, Vimeo, Twitch, SoundCloud, Facebook, local MP4/WebM files, MediaStream, and HLS/DASH streams.

## Import

```tsx
import { VideoPlayer } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/video-player`.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| url | `string \| string[] \| MediaStream` | Yes | — | Video source URL(s) or MediaStream |
| controls | `boolean` | No | `true` | Show the native player controls. When `true`, playback is fully owned by the native controls and `playing` is ignored |
| playing | `boolean` | No | `false` | Initial playing state. Only applied when `controls` is `false`; later changes to the prop are not applied |
| loop | `boolean` | No | `false` | Loop playback |
| muted | `boolean` | No | `false` | Mute audio |
| width | `string \| number` | No | `"100%"` | Player width |
| height | `string \| number` | No | `"100%"` | Player height |
| config | `IVideoPlayerProps['config']` | No | — | Provider-specific configuration (`youtube`, `vimeo`, `file`, `twitch`, and so on). `file.attributes` defaults to `{ preload: 'metadata' }` |

`IVideoPlayerProps` also declares other ReactPlayer props (for example `volume`, `playbackRate`, `light`, `style`, and the `onReady`, `onEnded`, `onProgress`, and `onError` callbacks). The current implementation does not forward them to the player, so they have no effect.

## Examples

### YouTube video

```tsx
<VideoPlayer url="https://www.youtube.com/watch?v=LXb3EKWsInQ" height="360px" />
```

### Responsive embedded video

```tsx
<AspectRatio ratio={16/9}>
  <VideoPlayer
    url="https://vimeo.com/76979871"
    width="100%"
    height="100%"
    controls
  />
</AspectRatio>
```

### Auto-play muted background video

```tsx
<VideoPlayer
  url="https://contoso.sharepoint.com/sites/marketing/SiteAssets/videos/background.mp4"
  playing
  muted
  loop
  controls={false}
  width="100%"
  height="100%"
/>
```

### Multiple fallback sources

```tsx
<VideoPlayer
  url={[
    'https://contoso.sharepoint.com/sites/marketing/SiteAssets/videos/launch.mp4',
    'https://contoso.sharepoint.com/sites/marketing/SiteAssets/videos/launch.webm',
  ]}
  controls
/>
```

### YouTube with custom config

```tsx
<VideoPlayer
  url="https://www.youtube.com/watch?v=LXb3EKWsInQ"
  config={{
    youtube: {
      playerVars: {
        rel: 0,
        modestbranding: 1,
      },
    },
  }}
/>
```

## Requirements

- ReactPlayer loads provider SDKs at runtime when needed, for example `https://www.youtube.com/iframe_api`, `https://player.vimeo.com/api/player.js`, `https://player.twitch.tv/js/embed/v1.js`, `https://connect.facebook.net/en_US/sdk.js`, `https://w.soundcloud.com/player/api.js`, and hls.js / dash.js / flv.js from `cdn.jsdelivr.net` or `cdnjs.cloudflare.com` for HLS, DASH, and FLV streams. Allow these hosts if your tenant restricts outbound requests.

## Notes

- Built on `react-player` (included as a dependency). For full provider configuration options, see the ReactPlayer docs.
- Wrap in AspectRatio for consistently proportioned video containers.
- Videos always play inline (`playsinline`) on mobile browsers.
- For WebRTC/live streams, pass a MediaStream object directly as the url prop.
- The player is rendered in a `region` landmark with a localized accessible label.
