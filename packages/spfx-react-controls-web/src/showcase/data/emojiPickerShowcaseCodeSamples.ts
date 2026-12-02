export const emojiPickerBasicCode = `import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import { EmojiPicker } from '@spteck/spfx-react-controls';

const [lastEmoji, setLastEmoji] = useState('');

<EmojiPicker
  trigger={<Button>Pick emoji</Button>}
  onEmojiSelect={(emoji) => setLastEmoji(emoji)}
/>`;

export const emojiPickerControlledCode = `import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import { EmojiPicker } from '@spteck/spfx-react-controls';

const [open, setOpen] = useState(false);
const [lastEmoji, setLastEmoji] = useState('');

<Button onClick={() => setOpen(true)}>Open picker</Button>

<EmojiPicker
  open={open}
  onOpenChange={setOpen}
  trigger={<Button>😀</Button>}
  onEmojiSelect={(emoji) => {
    setLastEmoji(emoji);
    setOpen(false);
  }}
/>`;

export const emojiPickerCustomWidthCode = `import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import { EmojiPicker } from '@spteck/spfx-react-controls';

<EmojiPicker
  trigger={<Button>Pick emoji</Button>}
  onEmojiSelect={(emoji) => void(emoji)}
  popoverWidth={320}
  maxGridHeight={280}
  searchPlaceholder="Find an emoji…"
  positioning="below-end"
/>`;

export const emojiPickerTextAreaCode = `import { useState, useRef } from 'react';
import { Textarea } from '@fluentui/react-components';
import { EmojiPicker } from '@spteck/spfx-react-controls';

const [text, setText] = useState('');
const ref = useRef<HTMLTextAreaElement>(null);

const handleEmojiSelect = (emoji: string) => {
  const el = ref.current;
  if (!el) { setText((v) => v + emoji); return; }
  const start = el.selectionStart ?? text.length;
  const end = el.selectionEnd ?? text.length;
  const next = text.slice(0, start) + emoji + text.slice(end);
  setText(next);
  // Restore caret position after React re-render
  requestAnimationFrame(() => {
    el.setSelectionRange(start + emoji.length, start + emoji.length);
    el.focus();
  });
};

<EmojiPicker
  trigger={<Button appearance="subtle" size="small">😀</Button>}
  onEmojiSelect={handleEmojiSelect}
/>
<Textarea ref={ref} value={text} onChange={(_, d) => setText(d.value)} />`;
