# TypographyControl

A flexible text/typography component using Fluent UI tokens for font size, weight, color, truncation, and block layout. It renders the Fluent UI `Text` component.

## Import

```tsx
import { TypographyControl } from '@spteck/spfx-react-controls';
import type { ITypographyControlProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/typography-control`.

## Props

### `ITypographyControlProps`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | **Required** | Text content |
| `as` | `"b" \| "em" \| "h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| "i" \| "p" \| "pre" \| "span" \| "strong"` | `"span"` (Fluent `Text` default) | HTML element type |
| `fontSize` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Font size (token or CSS value) |
| `fontFamily` | `string` | — | CSS `font-family`. Supports Brand Center fonts loaded with `useBrandCenterFonts` |
| `fontWeight` | `"regular" \| "semibold" \| "bold"` | — | Font weight, mapped to Fluent font weight tokens |
| `color` | `string` | — | Text color |
| `block` | `boolean` | `false` (Fluent `Text` default) | Display as a block element |
| `truncate` | `boolean` | `false` (Fluent `Text` default) | Truncate overflowing text with an ellipsis. Combine with `wrap={false}` for single-line truncation |
| `wrap` | `boolean` | `true` (Fluent `Text` default) | Wrap text on white space |
| `numberOfLines` | `number` | — | Clamp the text to this number of lines (CSS line clamp with ellipsis) |
| `padding` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Padding (token or CSS value) |
| `margin` | `"xs" \| "s" \| "m" \| "l" \| "xl" \| "xxl" \| string` | — | Margin (token or CSS value) |
| `style` | `React.CSSProperties` | — | Inline styles. `fontFamily`, `fontSize`, `fontWeight`, and `numberOfLines` override matching keys |
| `className` | `string` | — | Additional CSS class |

Individual padding/margin sides are also supported (`paddingTop`, `paddingBottom`, `paddingLeft`, `paddingRight`, `marginTop`, `marginBottom`, `marginLeft`, `marginRight`) with the same token support.

### Tokens

| Token | `fontSize` | Spacing (padding/margin) |
| --- | --- | --- |
| `"xs"` | `fontSizeBase200` (12px) | 4px |
| `"s"` | `fontSizeBase300` (14px) | 8px |
| `"m"` | `fontSizeBase400` (16px) | 12px |
| `"l"` | `fontSizeBase500` (20px) | 16px |
| `"xl"` | `fontSizeBase600` (24px) | 20px |
| `"xxl"` | `fontSizeHero700` (28px) | 24px |

Any other value is used as a raw CSS value.

## Examples

### Page heading

```tsx
<TypographyControl as="h1" fontSize="xxl" fontWeight="bold" block>
  Dashboard overview
</TypographyControl>
```

### Section subtitle

```tsx
<TypographyControl as="h2" fontSize="l" fontWeight="semibold" color="#666" block marginBottom="m">
  Recent activity
</TypographyControl>
```

### Clamped card description

```tsx
<TypographyControl
  as="p"
  fontSize="s"
  numberOfLines={2}
  block
  color="#555"
>
  Contoso's quarterly town hall covers product updates, customer stories, and the roadmap for the next two quarters.
</TypographyControl>
```

### Colored status text

```tsx
<TypographyControl fontSize="xs" fontWeight="semibold" color="#107c10">
  Active
</TypographyControl>
```

### Token-based spacing

```tsx
<TypographyControl
  as="p"
  fontSize="m"
  block
  paddingTop="s"
  paddingBottom="m"
>
  Content with token-based spacing above and below.
</TypographyControl>
```

## Notes

- TypographyControl uses the Fluent UI `Text` component internally and passes `as`, `block`, `truncate`, and `wrap` to it.
- `fontSize`, `fontFamily`, `fontWeight`, and the line clamp are applied as inline styles so they override Fluent's atomic classes.
- Use `as="h1"`…`as="h6"` for semantic headings that affect SEO and accessibility.
- `numberOfLines` clamps the text with `-webkit-line-clamp`, which adds an ellipsis on its own. `truncate` is a separate Fluent `Text` option.

## Brand Center fonts

Use the `useBrandCenterFonts` hook to load custom fonts from the SharePoint Brand Center and apply them via the `fontFamily` prop.

```tsx
import { Spinner } from '@fluentui/react-components';
import { TypographyControl, useBrandCenterFonts } from '@spteck/spfx-react-controls';

const BrandTypography = () => {
  const { defaultFont, loading } = useBrandCenterFonts();

  if (loading) return <Spinner />;

  return (
    <TypographyControl fontFamily={defaultFont?.name} fontSize="l" block>
      Organization branded text
    </TypographyControl>
  );
};
```

### Custom font family (no Brand Center)

```tsx
<TypographyControl fontFamily="Georgia, serif" fontSize="l" block>
  Georgia serif text
</TypographyControl>
```

### `useBrandCenterFonts` options

| Option | Type | Description |
| --- | --- | --- |
| `siteUrl` | `string` | SharePoint site URL (defaults to `pageContext.web.absoluteUrl`) |
| `disabled` | `boolean` | Skip the API fetch |
| `fonts` | `IBrandCenterFont[]` | Supply fonts statically instead of fetching |

### `useBrandCenterFonts` return value

| Property | Type | Description |
| --- | --- | --- |
| `fonts` | `IBrandCenterFont[]` | Brand Center fonts, or Fluent UI default fonts when Brand Center is not configured or loading fails |
| `fontFamilyNames` | `string[]` | Font family names for CSS |
| `defaultFont` | `IBrandCenterFont \| undefined` | The organization default font |
| `loading` | `boolean` | Whether the fetch is in progress |
| `error` | `string \| undefined` | Error message if the fetch failed |
| `isBrandCenterAvailable` | `boolean` | Whether Brand Center fonts are configured for this tenant |
| `refresh` | `() => Promise<void>` | Re-fetch fonts |

## Requirements

`TypographyControl` itself has no requirements. The `useBrandCenterFonts` hook does:

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)) unless you pass `fonts` or set `disabled`.
- It calls SharePoint REST with `spHttpClient`. These calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {siteUrl}/_api/SP.BrandCenter/Configuration` (undocumented SharePoint endpoint) | None (SharePoint REST, signed-in user) |
| `GET {brandSiteUrl}/_api/web/GetList('{fontLibrary}')/items` | None (SharePoint REST, signed-in user) |

- Font files are loaded at runtime from the Brand Center font library through injected `@font-face` rules.
