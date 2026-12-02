# DropdownField

A Fluent UI 9 single-select dropdown wrapped in a `Field`, with a label, hint, custom
validation, and a validation message. Options can show icons or custom content. Use it for
form fields with a fixed list of choices.

## Features

- Controlled (`value`) or uncontrolled (`defaultValue`) selection.
- Option icons, optionally repeated in the dropdown button with `showSelectedIcon`.
- Custom option rendering per option (`onRender`) or for all options (`renderItem`).
- Custom `validate` function run on selection; `onChange` is only called for valid values.
- Custom message with warning or info styling.
- Scrollable list with `listMaxHeight`, and controlled open state.
- Rounded button style built on Fluent UI tokens.

## Usage

```tsx
import * as React from 'react';
import { DropdownField } from '@spteck/spfx-react-controls';
import type { IOption } from '@spteck/spfx-react-controls';

const departments: IOption[] = [
  { value: 'finance', text: 'Finance' },
  { value: 'hr', text: 'Human Resources' },
  { value: 'it', text: 'IT' },
  { value: 'legal', text: 'Legal', disabled: true },
];

export const DepartmentField: React.FC = () => {
  const [department, setDepartment] = React.useState('');

  return (
    <DropdownField
      label="Department"
      placeholder="Select a department"
      options={departments}
      value={department}
      onChange={setDepartment}
      required
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/drop-down-field`.

### Icons and validation

```tsx
import { Globe20Regular, LockClosed20Regular, People20Regular } from '@fluentui/react-icons';

const visibility: IOption[] = [
  { value: 'public', text: 'Public', icon: <Globe20Regular /> },
  { value: 'private', text: 'Private', icon: <LockClosed20Regular /> },
  { value: 'members', text: 'Members only', icon: <People20Regular /> },
];

<DropdownField
  label="Site visibility"
  options={visibility}
  defaultValue="private"
  showSelectedIcon
  listMaxHeight={200}
  validate={(value) => (value === 'public' ? 'Public sites need approval from IT.' : '')}
  hint="Who can find this site"
/>;
```

## Props

### `DropdownField`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `IOption[]` | — | **Required.** Options to show. |
| `onChange` | `(selectedValue: string) => void` | — | Called with the selected option `value` when it passes validation. |
| `renderItem` | `(item: IOption) => JSX.Element` | — | Custom content for every option without `onRender`. |
| `validate` | `(value: string) => string` | — | Runs on selection. Return an error message, or `''` when valid. |
| `label` | `string \| JSX.Element` | — | Field label. |
| `placeholder` | `string` | — | Placeholder shown when nothing is selected. |
| `defaultValue` | `string` | — | Initially selected option `value` (uncontrolled). |
| `value` | `string` | — | Selected option `value` (controlled). |
| `message` | `string` | — | Message shown below the dropdown when there is no validation error. |
| `messageType` | `'error' \| 'info' \| 'warning'` | — | Style of `message`: `warning` shows a warning, `info` shows a success checkmark. `error` currently has no visual effect. |
| `required` | `boolean` | — | Shows the required marker on the label. |
| `size` | `'small' \| 'medium' \| 'large'` | — | Fluent UI `Field` size. |
| `hint` | `string` | — | Hint text below the dropdown. |
| `open` | `boolean` | — | Open state (controlled). |
| `onOpenChange` | `(event: React.SyntheticEvent \| Event, data: { open: boolean }) => void` | — | Called when the list opens or closes. |
| `showSelectedIcon` | `boolean` | — | Shows the selected option's icon in the dropdown button. |
| `listMaxHeight` | `number` | — | Maximum list height in pixels; the list scrolls beyond it. |
| `disabled` | `boolean` | — | Disables the dropdown. |
| `className` | `string` | — | Class name on the dropdown. |
| `style` | `React.CSSProperties` | — | Inline style on the dropdown. |

## Types

### `IOption`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | **Required.** Unique option value. |
| `text` | `string` | — | Display text; also shown in the button when selected. |
| `disabled` | `boolean` | — | Disables the option. |
| `icon` | `React.ReactNode` | — | Icon before the option text. |
| `checkIcon` | `React.ReactNode` | — | Deprecated. Use `icon`. |
| `as` | `'div'` | — | HTML element used to render the option. |
| `onRender` | `() => React.ReactNode` | — | Custom content for this option. Takes precedence over `renderItem`. |
