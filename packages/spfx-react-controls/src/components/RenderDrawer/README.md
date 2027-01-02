# RenderDrawer

A side-panel drawer (also known as a panel or sidebar) built on Fluent UI 9. Renders as an overlay drawer by default, or as an inline drawer, and opens from the start (left) or end (right) side.

## Import

```tsx
import { RenderDrawer } from '@spteck/spfx-react-controls';
import type { IRenderDrawerProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-drawer`.

## Props

### `IRenderDrawerProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `isOpen` | `boolean` | Yes | — | Whether the drawer is open |
| `children` | `React.ReactNode` | Yes | — | Drawer body content |
| `onOpenChange` | `(open: boolean) => void` | No | — | Called when the overlay drawer requests an open state change (for example `false` on Escape or backdrop click). Not called for inline drawers |
| `title` | `string \| React.ReactNode` | No | — | Content of the `DrawerHeaderTitle` |
| `headerActions` | `JSX.Element` | No | — | Action content shown at the end of the header title (for example a close button) |
| `footerActions` | `JSX.Element` | No | — | Content of the `DrawerFooter` (typically action buttons) |
| `position` | `"start" \| "end"` | No | `"start"` (Fluent default) | Which side the drawer opens from |
| `size` | `"small" \| "medium" \| "large" \| "full"` | No | `"small"` (Fluent default) | Width preset |
| `type` | `"overlay" \| "inline"` | No | `"overlay"` | Renders a Fluent `OverlayDrawer` or `InlineDrawer` |
| `modalType` | `"modal" \| "non-modal" \| "alert"` | No | `"modal"` (Fluent default) | `"non-modal"` keeps the page usable while the drawer is open. Overlay drawers only |
| `separator` | `boolean` | No | `false` (Fluent default) | Shows a separator line. Inline drawers only |
| `style` | `React.CSSProperties` | No | — | Inline styles for the drawer |
| `classNameHeader` | `string` | No | `""` | CSS class for the `DrawerHeader` |
| `classNameBody` | `string` | No | `""` | CSS class for the `DrawerBody` |
| `classNameFooter` | `string` | No | `""` | CSS class for the `DrawerFooter` |

## Examples

### Detail panel from the right

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { RenderDrawer, Stack } from '@spteck/spfx-react-controls';

interface IEmployee {
  name: string;
  email: string;
  department: string;
}

export function EmployeeDetails({ employee }: { employee: IEmployee }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>View details</Button>

      <RenderDrawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={employee.name}
        position="end"
        size="medium"
        headerActions={
          <Button
            appearance="subtle"
            aria-label="Close"
            icon={<Dismiss24Regular />}
            onClick={() => setIsOpen(false)}
          />
        }
        footerActions={
          <Stack direction="horizontal" gap="s" justifyContent="flex-end" style={{ width: '100%' }}>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
            <Button appearance="primary">Edit</Button>
          </Stack>
        }
      >
        <Stack gap="m">
          <p>Email: {employee.email}</p>
          <p>Department: {employee.department}</p>
        </Stack>
      </RenderDrawer>
    </>
  );
}

<EmployeeDetails
  employee={{ name: 'Megan Bowen', email: 'meganb@contoso.com', department: 'Marketing' }}
/>;
```

### Navigation drawer from the left

```tsx
<RenderDrawer
  isOpen={navOpen}
  onOpenChange={setNavOpen}
  title="Navigation"
  position="start"
  size="small"
>
  <nav>
    <ul>
      <li><a href="https://contoso.sharepoint.com/sites/intranet">Home</a></li>
      <li><a href="https://contoso.sharepoint.com/sites/intranet/SitePages/Settings.aspx">Settings</a></li>
    </ul>
  </nav>
</RenderDrawer>
```

### Inline drawer

```tsx
<Stack direction="horizontal" height={400}>
  <RenderDrawer isOpen={filtersOpen} type="inline" separator title="Filters">
    <p>Filter options here</p>
  </RenderDrawer>
  <Stack padding="m">Document list</Stack>
</Stack>
```

## Notes

- Built on Fluent UI 9 `OverlayDrawer` / `InlineDrawer` with `DrawerHeader`, `DrawerHeaderTitle`, `DrawerBody`, and `DrawerFooter`.
- For overlay drawers, Escape and backdrop clicks call `onOpenChange(false)`; the drawer stays open until the parent sets `isOpen` to `false`.
- No close button is rendered by default. Use `headerActions`, or render a [RenderHeader](../RenderHeader/README.md) inside the drawer.
- For a modal dialog in the center of the screen, use [RenderDialog](../RenderDialog/README.md) instead.
- Use `size="large"` or `size="full"` for complex forms or document editors.
