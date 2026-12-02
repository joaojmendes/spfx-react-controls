# RenderLabel

A form field label component with optional icon and required-field indicator. Uses Fluent UI Caption1 typography styling.

## Import

```tsx
import { RenderLabel } from '@spteck/spfx-react-controls';
import type { IRenderLabelProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-label`.

## Props

### `IRenderLabelProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Label text to display |
| `icon` | `string \| JSX.Element` | No | — | Icon shown to the left of the label. A React element is rendered as is; a string is treated as an [Iconify](https://icon-sets.iconify.design/) icon name (for example `fluent:mail-24-regular`) and rendered at 20px in the brand color |
| `isRequired` | `boolean` | No | — | When true, shows a red asterisk (*) after the label |

## Examples

### Simple label

```tsx
<RenderLabel label="Full name" />
```

### Required field label

```tsx
<RenderLabel label="Email address" isRequired />
```

### Label with icon

```tsx
import { MailRegular } from '@fluentui/react-icons';

<RenderLabel
  label="Email"
  icon={<MailRegular />}
  isRequired
/>
```

### Label with an Iconify icon name

```tsx
<RenderLabel label="Department" icon="fluent:building-24-regular" />
```

### In a form field

```tsx
import * as React from 'react';
import { Input } from '@fluentui/react-components';
import { RenderLabel, Stack } from '@spteck/spfx-react-controls';

export function DepartmentField() {
  const [department, setDepartment] = React.useState('');

  return (
    <Stack gap="xs">
      <RenderLabel label="Department" isRequired />
      <Input
        placeholder="e.g. Engineering"
        value={department}
        onChange={(_, d) => setDepartment(d.value)}
      />
    </Stack>
  );
}
```

### Multiple form fields

```tsx
import * as React from 'react';
import { Input, Textarea } from '@fluentui/react-components';
import { RenderLabel, Stack } from '@spteck/spfx-react-controls';

export function ProfileForm() {
  const [firstName, setFirstName] = React.useState('Megan');
  const [lastName, setLastName] = React.useState('Bowen');
  const [bio, setBio] = React.useState('');

  return (
    <Stack gap="m" padding="m">
      <Stack gap="xs">
        <RenderLabel label="First name" isRequired />
        <Input value={firstName} onChange={(_, d) => setFirstName(d.value)} />
      </Stack>

      <Stack gap="xs">
        <RenderLabel label="Last name" isRequired />
        <Input value={lastName} onChange={(_, d) => setLastName(d.value)} />
      </Stack>

      <Stack gap="xs">
        <RenderLabel label="Bio" />
        <Textarea value={bio} onChange={(_, d) => setBio(d.value)} />
      </Stack>
    </Stack>
  );
}
```

## Requirements

- String icons are resolved by `@iconify/react`, which downloads icon data from the public Iconify API (`https://api.iconify.design`) at runtime. Use a React element icon if your tenant blocks that endpoint.

## Notes

- RenderLabel renders a `div` flex row with the icon (if provided), the label text, and the required marker, 6px apart.
- The label text and string icons use the Fluent `colorBrandForeground1` token; the required marker uses `colorPaletteRedForeground1`.
- Uses Fluent UI Caption1 text style, which is smaller than body text.
- RenderLabel renders a plain text element, not a `<label>`, so it is not associated with an input. For native label association, use the `Field` component from `@fluentui/react-components`.
