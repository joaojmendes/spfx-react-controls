# EmojiPicker

A popover emoji picker opened from a trigger element. It shows emoji in nine category tabs,
with search and a skin tone selector. Use it to insert emoji into text fields, comments, or
messages.

## Features

- Category tabs: smileys and emotion, people and body, animals and nature, food and drink,
  activities, travel and places, objects, symbols, and flags.
- Search by emoji name and keywords across all categories.
- Skin tone selector that updates skin-tone-aware emoji.
- Uncontrolled by default, or controlled with `open` and `onOpenChange`.
- The popover closes after an emoji is selected and focuses the search box when it opens.
- Emoji data is bundled with the library; no network requests are made.
- Labels come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { EmojiPicker } from '@spteck/spfx-react-controls';

export const ReactionButton: React.FC = () => {
  const [reaction, setReaction] = React.useState('');

  return (
    <EmojiPicker
      trigger={<Button>{reaction || 'Add reaction'}</Button>}
      onEmojiSelect={(emoji) => setReaction(emoji)}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/emoji-picker`.

### Controlled open state

```tsx
const [open, setOpen] = React.useState(false);

<EmojiPicker
  open={open}
  onOpenChange={setOpen}
  trigger={<Button>Insert emoji</Button>}
  onEmojiSelect={(emoji) => setMessage((text) => text + emoji)}
  popoverWidth={320}
  maxGridHeight={280}
  positioning="below-end"
  defaultSkinTone="Medium"
/>;
```

## Props

### `EmojiPicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onEmojiSelect` | `(emoji: string) => void` | — | **Required.** Called with the selected emoji character. |
| `trigger` | `React.ReactElement` | — | **Required.** Element that opens the popover. It must accept a forwarded `ref` and an `onClick` handler, like a Fluent UI `Button`. |
| `open` | `boolean` | — | Open state for controlled mode. When omitted the picker manages its own state. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the popover opens or closes. |
| `positioning` | `PopoverProps['positioning']` | `'below-start'` | Fluent UI popover positioning. |
| `popoverWidth` | `number` | `300` | Popover width in pixels. |
| `maxGridHeight` | `number` | `200` | Maximum emoji grid height in pixels before it scrolls. |
| `searchPlaceholder` | `string` | `'Search emoji…'` | Search box placeholder. Defaults to the localized string. |
| `defaultSkinTone` | `'Default' \| 'Light' \| 'MediumLight' \| 'Medium' \| 'MediumDark' \| 'Dark'` | `'Default'` | Initial skin tone. |
| `onSkinToneChange` | `(tone: 'Default' \| 'Light' \| 'MediumLight' \| 'Medium' \| 'MediumDark' \| 'Dark') => void` | — | Called when the user picks a different skin tone. |
| `className` | `string` | — | Class name on the popover surface. |
| `style` | `React.CSSProperties` | — | Inline style on the popover surface. |
