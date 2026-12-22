# InputField

A Fluent UI 9 text input wrapped in a `Field`, with a label, hint, built-in validation, and a
validation message. Use it for single-line text or numeric form fields.

## Features

- Text or number mode. Number mode blocks non-numeric characters, opens a decimal keyboard
  on touch devices, and checks `min` and `max`.
- Required check and a custom `validate` function. Errors appear while typing and on blur.
- `onChange` is only called with valid values; numbers are returned as `number`.
- `onChangeRaw` is optional and fires with the raw value on **every** change,
  including invalid intermediate input — use it when you must track dirty state
  or render live previews of not-yet-valid values. `onChange` keeps its
  valid-only behavior.
- `maxLength` optionally caps the number of characters (forwarded to the
  native input's `maxLength`).
- Custom message with warning or info styling.
- Rounded (`circular`) or normal shape, and elements before or after the text.
- Validation messages come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { InputField } from '@spteck/spfx-react-controls';

export const ProjectCodeField: React.FC = () => {
  const [code, setCode] = React.useState('');

  return (
    <InputField
      label="Project code"
      placeholder="CON-0000"
      hint="Use the code from the Contoso project register."
      value={code}
      onChange={(value) => setCode(String(value))}
      validate={(value) => (/^CON-\d{4}$/.test(String(value)) ? '' : 'Use the format CON-1234.')}
      required
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/input-field`.

The field keeps what the user types even when it is invalid. When `value` changes from the
parent (for example to reset a form), the input shows the new value.

### Number input

```tsx
import { NumberSymbol20Regular } from '@fluentui/react-icons';

<InputField
  type="number"
  label="Seats"
  value={seats}
  onChange={(value) => setSeats(value as number)}
  min={1}
  max={300}
  contentBefore={<NumberSymbol20Regular />}
  shape="circular"
/>;
```

## Props

### `InputField`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | — | Value shown in the input. External changes replace the typed value. |
| `type` | `'text' \| 'number'` | `'text'` | Input mode. |
| `shape` | `'circular' \| 'normal'` | `'normal'` | `circular` renders a fully rounded input. |
| `onChange` | `(value: string \| number) => void` | — | Called with the new value when it passes validation. In number mode non-empty values are numbers. |
| `validate` | `(value: string \| number) => string` | — | Custom validation. Return an error message, or `''` when valid. Runs after the required and number checks. |
| `label` | `string \| JSX.Element` | — | Field label. |
| `placeholder` | `string` | — | Input placeholder. |
| `message` | `string` | — | Message shown below the input when there is no validation error. |
| `messageType` | `'error' \| 'info' \| 'warning'` | — | Style of `message`: `warning` shows a warning, `info` shows a success checkmark. `error` currently has no visual effect. |
| `required` | `boolean` | — | Marks the field as required and reports empty values as errors. |
| `size` | `'small' \| 'medium' \| 'large'` | — | Fluent UI `Field` size. |
| `hint` | `string` | — | Hint text below the input. |
| `disabled` | `boolean` | — | Disables the input. |
| `readOnly` | `boolean` | — | Makes the input read-only. |
| `min` | `number` | — | Minimum value in number mode. |
| `max` | `number` | — | Maximum value in number mode. |
| `step` | `number` | — | Set as the `step` attribute in number mode. The input renders as `type="text"`, so browsers do not use it. |
| `contentBefore` | `JSX.Element` | — | Element before the text, such as an icon. |
| `contentAfter` | `JSX.Element` | — | Element after the text. |
