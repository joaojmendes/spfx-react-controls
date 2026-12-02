# RenderHeader

A header for dialogs, drawers, and panels with a title, optional description and icon, a close button, and a divider below.

## Import

```tsx
import { RenderHeader } from '@spteck/spfx-react-controls';
import type { IRenderHeaderProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-header`.

## Props

### `IRenderHeaderProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string \| React.ReactNode` | Yes | — | Header title. Text is rendered on one line with an ellipsis. A React element is rendered as is |
| `onDismiss` | `(open?: boolean) => void` | Yes | — | Called with `false` when the close button is clicked |
| `description` | `string \| React.ReactNode` | No | — | Text under the title, clamped to four lines. A React element is rendered as is |
| `icon` | `string \| JSX.Element` | No | — | Icon shown before the title. A React element is rendered as is; a string is treated as an [Iconify](https://icon-sets.iconify.design/) icon name |
| `showCloseButton` | `boolean` | No | `true` | Shows the close button next to a text title |

## Examples

### Drawer header

```tsx
import * as React from 'react';
import { RenderDrawer, RenderHeader } from '@spteck/spfx-react-controls';

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <RenderDrawer
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      position="end"
    >
      <RenderHeader title="Site settings" onDismiss={onClose} />
      <p>Settings content</p>
    </RenderDrawer>
  );
}
```

### Header with icon and description

```tsx
import { Info24Regular } from '@fluentui/react-icons';

<RenderHeader
  title="Contoso Intranet"
  description="Manage news, events, and quick links for the Contoso intranet."
  icon={<Info24Regular />}
  onDismiss={() => setOpen(false)}
/>
```

### Header without a close button

```tsx
<RenderHeader
  title="Recent documents"
  icon="fluent:document-24-regular"
  showCloseButton={false}
  onDismiss={() => undefined}
/>
```

## Requirements

- String icons are resolved by `@iconify/react`, which downloads icon data from the public Iconify API (`https://api.iconify.design`) at runtime. Use a React element icon if your tenant blocks that endpoint.

## Notes

- The close button is only rendered when `title` is not a React element. When you pass a custom title element, render your own close control.
- The close button stops event propagation and uses the localized "Close" string as its `aria-label`.
- A Fluent `Divider` is always rendered below the header.
