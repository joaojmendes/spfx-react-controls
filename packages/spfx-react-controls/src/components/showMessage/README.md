# ShowMessage

Displays an inline info, success, or error message with an icon. Use it for short status messages inside a page or form.

## Import

```tsx
import { EMessageType, ShowMessage } from '@spteck/spfx-react-controls';
import type { IShowMessageProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/show-message`.

## Props

### `IShowMessageProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `messageType` | `EMessageType` | Yes | — | Message style: `EMessageType.INFO`, `EMessageType.SUCCESS`, or `EMessageType.ERROR` |
| `message` | `string \| React.ReactNode` | Yes | — | Message to display |
| `children` | `React.ReactNode` | No | — | Extra content rendered after the message. Ignored for `EMessageType.ERROR` |

### `EMessageType`

| Member | Value |
| --- | --- |
| `INFO` | `'info'` |
| `ERROR` | `'error'` |
| `SUCCESS` | `'success'` |

## Examples

### Info message

```tsx
<ShowMessage
  messageType={EMessageType.INFO}
  message="Your changes are saved automatically every 5 minutes."
/>
```

### Success confirmation

```tsx
<ShowMessage
  messageType={EMessageType.SUCCESS}
  message="Your profile has been updated."
/>
```

### Error message

```tsx
<ShowMessage
  messageType={EMessageType.ERROR}
  message="Connection to contoso.sharepoint.com was lost."
/>
```

### Message with extra content

```tsx
import { Link } from '@fluentui/react-components';

<ShowMessage messageType={EMessageType.SUCCESS} message="Q3 Sales Report.docx was uploaded.">
  <Link href="https://contoso.sharepoint.com/sites/sales/Shared%20Documents">Open library</Link>
</ShowMessage>
```

## Requirements

- The error icon (`fluent:error-circle-12-regular`) is rendered with `@iconify/react`, which downloads icon data from the public Iconify API (`https://api.iconify.design`) at runtime. Info and success icons are bundled.

## Notes

- Info and success messages render a centered row with a 32px icon and the message in `Body1Strong`, with `role="status"` and `aria-live="polite"`. The info icon uses the Fluent `colorStatusWarningForeground1` color; the success icon uses `colorStatusSuccessForeground1`.
- Error messages render a start-aligned row on a `colorStatusDangerBackground1` background with the message in `Body1`, with `role="alert"` and `aria-live="assertive"`.
- There is no title or dismiss button. To hide the message, stop rendering it.
- For a larger, centered error state, use [ShowError](../showError/README.md).
