# OTPField

A one-time password input that renders one single-character box per slot, with automatic
focus movement, paste support, and keyboard navigation. Use it for verification codes, PINs,
and similar short codes.

## Features

- Configurable number of slots, with optional separators between groups.
- Accepts numeric, alphabetic, or alphanumeric characters, or any characters with a custom
  sanitizer. Whitespace is always removed.
- Pasting fills the following slots; typing moves focus to the next slot.
- `Backspace`, `Delete`, `ArrowLeft`, `ArrowRight`, `Home`, and `End` keyboard support.
- `onComplete` fires when every slot is filled.
- Optional masking, label, required marker, and a validation message with error, warning,
  info, or success styling.
- Controlled (`value`) or uncontrolled (`defaultValue`).
- The first slot uses `autocomplete="one-time-code"` so browsers can suggest codes received
  by SMS.

## Usage

```tsx
import * as React from 'react';
import { OTPField } from '@spteck/spfx-react-controls';

export const VerificationCode: React.FC = () => {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string>();

  return (
    <OTPField
      length={6}
      label="Verification code"
      value={code}
      onChange={(value) => {
        setCode(value);
        setError(undefined);
      }}
      onComplete={(value) => {
        if (value !== '482913') setError('The code is not valid.');
      }}
      separatorAfter={[2]}
      message={error}
      messageType={error ? 'error' : undefined}
      required
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/otp-field`.

### Alphanumeric and masked

```tsx
<OTPField
  length={8}
  validationType="alphanumeric"
  mask
  size="large"
  gap={12}
  label="Recovery key"
/>
```

`sanitizeValue` is only applied when `validationType` is `'none'`; use it to apply your own
character rules:

```tsx
<OTPField
  length={6}
  validationType="none"
  sanitizeValue={(value) => value.toUpperCase().replace(/[^A-F0-9]/g, '')}
  label="Hex code"
/>
```

## Props

### `OTPField`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | `number` | — | **Required.** Number of slots. |
| `value` | `string` | — | Current value (controlled). |
| `defaultValue` | `string` | `''` | Initial value (uncontrolled). |
| `onChange` | `(value: string) => void` | — | Called with the sanitized value after every change. |
| `onComplete` | `(value: string) => void` | — | Called when the value fills every slot. |
| `validationType` | `'numeric' \| 'alpha' \| 'alphanumeric' \| 'none'` | `'numeric'` | Characters accepted. Also sets the input mode (`numeric` or `text`) for on-screen keyboards. |
| `sanitizeValue` | `(value: string) => string` | — | Custom sanitizer used when `validationType` is `'none'`. |
| `mask` | `boolean` | `false` | Renders the slots as password inputs. |
| `autoComplete` | `string` | `'one-time-code'` | `autocomplete` attribute of the first slot. |
| `disabled` | `boolean` | `false` | Disables the field. |
| `readOnly` | `boolean` | `false` | Makes the field read-only. |
| `label` | `string` | — | Label above the slots; also the group accessible label. |
| `message` | `string` | — | Message below the slots. |
| `messageType` | `'error' \| 'info' \| 'warning' \| 'success'` | — | Message style. `error`, `warning`, and `success` also color the slot borders. |
| `required` | `boolean` | `false` | Marks the inputs as required and adds `*` to the label. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Slot size. |
| `gap` | `number` | `8` | Gap between slots, in pixels. |
| `separatorAfter` | `number[]` | — | Zero-based slot indexes after which a separator is rendered. `[2]` splits six slots into two groups of three. |
| `separator` | `React.ReactNode` | `'–'` | Separator content. |
| `placeholder` | `string` | `''` | Placeholder of each empty slot. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |
