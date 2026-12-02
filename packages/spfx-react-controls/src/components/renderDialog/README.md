# RenderDialog

A Fluent UI 9 modal dialog with a configurable title, body content, and action area. The open state is controlled by the parent.

## Import

```tsx
import { RenderDialog } from '@spteck/spfx-react-controls';
import type { IRenderDialogProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-dialog`.

## Props

### `IRenderDialogProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `isOpen` | `boolean` | Yes | — | Whether the dialog is visible. Nothing is rendered when `false` |
| `children` | `React.ReactNode` | Yes | — | Dialog body content |
| `dialogTitle` | `string \| React.ReactNode` | No | — | Content of the `DialogTitle` |
| `dialogActions` | `JSX.Element` | No | — | Content of the `DialogActions` area (typically buttons), aligned to the end |
| `onDismiss` | `(open?: boolean) => void` | No | — | Called with `false` when the dialog requests to close (Escape key or backdrop click) |
| `minWidth` | `number \| string` | No | `200` | Minimum width of the dialog surface |
| `maxWidth` | `number \| string` | No | `600` | Maximum width of the dialog surface |
| `minHeight` | `number \| string` | No | — | Minimum height of the dialog surface |
| `maxHeight` | `number \| string` | No | Viewport height minus the Fluent `spacingVerticalXXL` token on each side | Maximum height of the dialog surface |
| `className` | `string` | No | — | Additional CSS class for the dialog surface |

## Examples

### Confirmation dialog

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { RenderDialog, Stack } from '@spteck/spfx-react-controls';

export function DeleteConfirmation({ onConfirm }: { onConfirm: () => void }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <Button appearance="primary" onClick={() => setIsOpen(true)}>Delete item</Button>

      <RenderDialog
        isOpen={isOpen}
        onDismiss={() => setIsOpen(false)}
        dialogTitle="Confirm delete"
        dialogActions={
          <Stack direction="horizontal" gap="s" justifyContent="flex-end" style={{ width: '100%' }}>
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button
              appearance="primary"
              onClick={() => { onConfirm(); setIsOpen(false); }}
            >
              Delete
            </Button>
          </Stack>
        }
      >
        <p>Are you sure you want to delete Q3 Sales Report.docx? This action cannot be undone.</p>
      </RenderDialog>
    </>
  );
}
```

### Form dialog

```tsx
import * as React from 'react';
import { Button, Field, Input } from '@fluentui/react-components';
import { RenderDialog, Stack } from '@spteck/spfx-react-controls';

export function AddEmployeeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');

  return (
    <RenderDialog
      isOpen={open}
      onDismiss={onClose}
      dialogTitle="Add employee"
      maxWidth={480}
      dialogActions={
        <Stack direction="horizontal" gap="s" justifyContent="flex-end" style={{ width: '100%' }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button appearance="primary" onClick={onClose}>Save</Button>
        </Stack>
      }
    >
      <Stack gap="m">
        <Field label="Name">
          <Input value={name} onChange={(_, d) => setName(d.value)} placeholder="Megan Bowen" />
        </Field>
        <Field label="Email">
          <Input value={email} onChange={(_, d) => setEmail(d.value)} placeholder="meganb@contoso.com" />
        </Field>
      </Stack>
    </RenderDialog>
  );
}
```

## Notes

- Built on Fluent UI 9 `Dialog` (`modalType="modal"`), `DialogSurface`, `DialogBody`, `DialogTitle`, `DialogContent`, and `DialogActions`.
- Escape and clicks on the backdrop call `onDismiss`; the dialog stays open until the parent sets `isOpen` to `false`.
- No close button is rendered. Add one in `dialogTitle` or `dialogActions` if needed.
- For a side-panel experience instead of a modal, use [RenderDrawer](../renderDrawer/README.md).
