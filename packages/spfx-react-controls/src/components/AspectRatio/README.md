# AspectRatio

Constrains its children to a fixed aspect ratio, enabling responsive images, videos, and embedded content without layout shifts.

## Import

```tsx
import { AspectRatio } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/aspect-ratio`.

## Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `ratio` | `number` | Yes | — | Aspect ratio as width / height (for example `16 / 9`, `4 / 3`, `1`). |
| `children` | `React.ReactNode` | No | — | Content to constrain. It is absolutely positioned to fill the box. |
| `maxWidth` | `string \| number` | No | `'none'` | CSS `max-width` of the outer element. See the notes about how this affects the ratio. |
| `maxHeight` | `string \| number` | No | `'none'` | CSS `max-height` of the outer element. Because the height comes from `padding-top`, it does not limit the rendered height. |
| `style` | `React.CSSProperties` | No | `{}` | Styles merged last into the outer element, so they can override `width` and `padding-top`. |

Any other props are forwarded to the outer `div` element.

## Examples

### Responsive 16:9 video embed

```tsx
<div style={{ maxWidth: 800 }}>
  <AspectRatio ratio={16 / 9}>
    <iframe
      title="Contoso town hall recording"
      src="https://contoso.sharepoint.com/sites/communications/_layouts/15/embed.aspx?UniqueId=5c3d5b9e-2a6f-4f0e-9a8b-1f2e3d4c5b6a"
      style={{ width: '100%', height: '100%', border: 0 }}
      allowFullScreen
    />
  </AspectRatio>
</div>
```

### Responsive image

```tsx
<div style={{ maxWidth: 600 }}>
  <AspectRatio ratio={4 / 3}>
    <img
      src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/product.jpg"
      alt="Contoso Surface Hub product photo"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AspectRatio>
</div>
```

### Square card thumbnail

```tsx
<div style={{ width: 200 }}>
  <AspectRatio ratio={1}>
    <div style={{ background: '#eee', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      1:1
    </div>
  </AspectRatio>
</div>
```

### Custom styled container

```tsx
<div style={{ width: 500 }}>
  <AspectRatio
    ratio={16 / 9}
    style={{ border: '2px solid #0078d4', borderRadius: 8, overflow: 'hidden' }}
  >
    <img
      src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/banner.jpg"
      alt="Contoso spring campaign banner"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  </AspectRatio>
</div>
```

## Notes

- Uses the CSS `padding-top` technique to keep the ratio (`padding-top = (1 / ratio) * 100%`). The outer element is `width: 100%` of its parent.
- A percentage `padding-top` is calculated from the parent's width, not the element's own width. A `maxWidth`, or a `width` in `style`, that makes the element narrower than its parent changes the effective ratio. To limit the size, wrap `AspectRatio` in a sized element, as in the examples above.
- Children are absolutely positioned to fill the container.
- Works with images, videos, iframes, maps, and any other content.
- Combine with VideoPlayer for consistently sized video embeds.
