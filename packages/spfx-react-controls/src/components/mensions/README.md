# Mensions Component

Mention autocomplete (`@`, `#`, …) for any input or textarea. The control watches
the host input, detects the mention being typed and shows a popup listing
Microsoft Graph users.

## Features

- **Multiple trigger characters** — `['@', '#']`, `['@@']`, anything you need.
- **Debounced Graph lookups** — rapid typing collapses into a single request.
- **Stale-response protection** — a slow response for an old query can never
  overwrite a newer one.
- **Per-context caching** — results are cached per SPFx `instanceId`, so
  reopening the popup never re-issues an identical request and one user's
  results are never served to another.
- **Keyboard navigation** — `ArrowUp` / `ArrowDown` / `Enter` / `Escape`, with
  `aria-activedescendant` and `aria-selected` wired to the listbox.
- **Loading, empty and error states** — including a retry action.
- **Caret-aware positioning** — the popup follows the caret inside textareas.
- **Themeable** — accepts a Fluent UI `Theme`.

## Usage

### Basic example

```tsx
import React, { useRef, useState } from 'react';
import { Input } from '@fluentui/react-components';
import { Mensions, type GraphUser } from '@spteck/spfx-react-controls';

export const Composer = ({ context }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUserSelect = (user: GraphUser, mentionChar: string) => {
    const start = value.lastIndexOf(mentionChar);
    const replacement = `${mentionChar}${user.displayName} `;
    setValue(start === -1 ? value : `${value.slice(0, start)}${replacement}`);
    inputRef.current?.focus();
  };

  return (
    <>
      <Input
        ref={inputRef}
        value={value}
        onChange={(_, data) => setValue(data.value)}
        placeholder="Type @ to mention someone..."
      />
      <Mensions
        context={context}
        inputValue={value}
        parentRef={inputRef}
        mentionChars={['@']}
        onUserSelect={handleUserSelect}
      />
    </>
  );
};
```

### Multiple triggers, custom filter and header

```tsx
<Mensions
  context={context}
  inputValue={value}
  parentRef={textareaRef}
  mentionChars={['@', '#']}
  onUserSelect={handleUserSelect}
  suggestionsHeader="Select User or Tag"
  maxSuggestions={15}
  userFilter={(user, query) =>
    user.displayName.toLowerCase().includes(query.toLowerCase())
  }
/>
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `context` | `BaseComponentContext` | ❌ | provider context | SPFx context used for Graph calls. Falls back to `SPFxControlsProvider`. |
| `inputValue` | `string` | ✅ | – | Current value of the host input. |
| `parentRef` | `React.RefObject<HTMLElement>` | ✅ | – | Host input, used for positioning and keyboard handling. |
| `mentionChars` | `string[]` | ✅ | – | Trigger characters, e.g. `['@', '#']`. |
| `onUserSelect` | `(user: GraphUser, mentionChar: string) => void` | ✅ | – | Called when a suggestion is chosen. |
| `theme` | `Theme` | ❌ | – | Fluent UI theme for the popup. |
| `suggestionsHeader` | `string` | ❌ | localized | Header text for the popup. |
| `maxSuggestions` | `number` | ❌ | `10` | Maximum suggestions requested from Graph. |
| `userFilter` | `(user: GraphUser, query: string) => boolean` | ❌ | – | Additional client-side filter. |

## Types

```ts
interface GraphUser {
  id: string;
  displayName: string;
  mail?: string;
  userPrincipalName?: string;
  givenName?: string;
  surname?: string;
  avatar?: string;
}
```

## Behaviour

### When the popup opens

A mention is active when a trigger character is at the start of the value or
preceded by whitespace, and no whitespace follows it. The popup opens
immediately on detection — before the request resolves — so the loading state is
visible instead of the popup flashing open and closed. It closes when the
mention is completed with a space, when `Escape` is pressed, when a suggestion
is chosen, or when the input no longer contains an active mention.

### Graph request

| Query | Request |
|-------|---------|
| empty | `/users?$select=…&$orderby=displayName&$top=N` |
| `ann` | `/users?$select=…&$filter=startswith(displayName,'ann') or …&$top=N` |

Single quotes in the query are escaped (`'` → `''`) so user input can never
break out of the OData literal. Delegated permissions are used, so results are
already trimmed to what the signed-in user can see.

### Keyboard

| Key | Action |
|-----|--------|
| `ArrowDown` / `ArrowUp` | Move the highlight, wrapping at both ends. |
| `Enter` | Select the highlighted suggestion. |
| `Escape` | Dismiss the popup until the input changes. |

## Composing the data layer

`useMensionsData` is exported so the lookup can be reused without the popup:

```tsx
const { suggestions, isLoading, error, hasSearched, search, reset, retry } =
  useMensionsData({ context, maxSuggestions: 10 });
```

`buildUsersRequest(query, top)` and `findActiveMention(value, chars)` are also
exported for testing and custom integrations.

## See Also

- `MensionsExample` — complete example with `Input` and `Textarea`.
