# SearchControl

A search box built on the Fluent UI 9 `SearchBox`, with a rounded style, a search icon, and
a clear button. Use it to filter lists or submit search queries.

## Features

- `onChange` on every keystroke and `onSearch` when the user presses `Enter`.
- Clear button and `Escape` key reset the value.
- Controlled (`value`) or uncontrolled.
- Rounded (`circular`) or normal shape, three sizes, and a replaceable leading icon.
- The default placeholder comes from the library localization strings and falls back to
  English.

## Usage

```tsx
import * as React from 'react';
import { SearchControl } from '@spteck/spfx-react-controls';

export const DocumentSearch: React.FC = () => {
  const [query, setQuery] = React.useState('');

  return (
    <SearchControl
      placeholder="Search documents"
      value={query}
      onChange={setQuery}
      onSearch={(text) => console.log(`Searching contoso.sharepoint.com for "${text}"`)}
      onClear={() => setQuery('')}
      width={320}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/search-control`.

In controlled mode, update `value` in `onChange` and clear it in `onClear`.

## Props

### `SearchControl`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Search…'` | Placeholder text. Defaults to the localized string. |
| `onSearch` | `(searchQuery: string) => void` | — | Called with the trimmed text when `Enter` is pressed on a non-empty value, and with `''` when the clear button is clicked. |
| `onChange` | `(value: string) => void` | — | Called on every input change. |
| `onClear` | `() => void` | — | Called when the clear button is clicked or `Escape` is pressed. |
| `disabled` | `boolean` | `false` | Disables the search box. |
| `className` | `string` | — | Class name on the search box. |
| `width` | `string \| number` | — | Width of the search box. |
| `value` | `string` | — | Current text (controlled). |
| `shape` | `'circular' \| 'normal'` | `'circular'` | `circular` renders a fully rounded search box. |
| `contentBefore` | `JSX.Element` | Search icon | Element shown before the text. |
| `size` | `'small' \| 'medium' \| 'large'` | — | Fluent UI `SearchBox` size. |
