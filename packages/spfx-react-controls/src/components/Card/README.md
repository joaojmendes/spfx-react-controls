# Card

A Fluent UI 9 card component with structured sections: header (with image, description, and action), preview image, body, and footer. Responsive via ResizeObserver.

## Import

```tsx
import { Card } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/card`.

## Props

### ICardProps (extends IBaseProps and Fluent UI CardProps)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cardHeader` | `string \| JSX.Element` | — | Card title or custom header element. The Fluent UI `CardHeader` is rendered only when this is set. |
| `cardHeaderClassName` | `string` | — | CSS class for the header section. |
| `cardHeaderImage` | `string \| JSX.Element` | — | Image or icon displayed left of the header. |
| `cardHeaderDescription` | `string \| JSX.Element` | — | Subtitle below the header title. |
| `cardHeaderAction` | `JSX.Element` | — | Action button or menu in the header. |
| `cardPreviewImage` | `JSX.Element` | — | Hero/preview image element. |
| `cardPreviewLogo` | `JSX.Element` | — | Logo overlaid on the preview image. |
| `cardPreviewPosition` | `'top' \| 'afterHeader' \| 'bottom'` | `'top'` | Where the preview appears. `'bottom'` places it after the body and before the footer. |
| `cardBody` | `string \| JSX.Element` | — | Main content area. |
| `cardBodyClassName` | `string` | — | CSS class for the body section. |
| `cardFooterContent` | `JSX.Element` | — | Content in the footer. The footer is rendered only when this is set. |
| `cardFooterAction` | `JSX.Element` | — | Action in the footer. Shown only when `cardFooterContent` is set. |
| `cardFooterClassName` | `string` | — | CSS class for the footer. |

All [IBaseProps](../baseComponentProps/README.md) props are inherited: `width`, `height`, `maxWidth`, `maxHeight`, `padding`, `margin`, `background`, `className`, `styles`, and so on.
All native Fluent UI `CardProps` are passed through (`orientation`, `appearance`, `size`, `onClick`, and so on).

## Examples

### Minimal card

```tsx
<Card
  cardHeader="Project Update"
  cardBody={<p>This week's progress report is now available.</p>}
/>
```

### Card with header image and overflow menu

```tsx
import { Avatar, Button } from '@fluentui/react-components';
import { MoreHorizontalRegular } from '@fluentui/react-icons';

<Card
  cardHeaderImage={<Avatar name="Adele Vance" size={32} />}
  cardHeader="Adele Vance"
  cardHeaderDescription="Retail Manager · Seattle"
  cardHeaderAction={
    <Button appearance="subtle" icon={<MoreHorizontalRegular />} aria-label="More actions" />
  }
  cardBody={<p>Joined 3 months ago.</p>}
/>
```

### News card with hero image

```tsx
<Card
  cardPreviewImage={
    <img
      src="https://contoso.sharepoint.com/sites/news/SiteAssets/hero.jpg"
      alt="Article hero"
      style={{ width: '100%', objectFit: 'cover', height: 160 }}
    />
  }
  cardPreviewPosition="top"
  cardHeader="Contoso opens new Lisbon office"
  cardHeaderDescription="Company news · 5 min read"
  cardBody={<p>The new office hosts 200 employees and 14 Microsoft Teams Rooms.</p>}
  cardFooterContent={<span>June 2026</span>}
  width={320}
/>
```

### Card with footer action

```tsx
import { Button } from '@fluentui/react-components';

<Card
  cardHeader="Annual Report 2025"
  cardBody={<p>PDF document · 2.4 MB</p>}
  cardFooterContent={<span>Updated Jan 2026</span>}
  cardFooterAction={
    <Button appearance="primary" size="small">Download</Button>
  }
/>
```

## Notes

- All card sections (header, preview, body, footer) are optional.
- Children passed between `<Card>` tags are not rendered; use the section props.
- Uses a ResizeObserver to react to container size changes for responsive styling.
- All native Fluent UI `CardProps` are passed through, so `onClick`, `appearance`, `selected`, and so on work.
- A `style` prop replaces the computed base styles (`width`, `padding`, `background`, and so on). Use `styles` to add inline styles instead.
- For a responsive dashboard grid of multiple cards, see the Dashboard component.
