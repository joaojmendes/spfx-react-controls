import React, { useState, useRef } from 'react';
import { Button, Textarea, tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { EmojiPicker, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { emojiPickerProps } from '../../data/componentProps';
import {
  emojiPickerBasicCode,
  emojiPickerControlledCode,
  emojiPickerCustomWidthCode,
  emojiPickerTextAreaCode,
} from '../../data/emojiPickerShowcaseCodeSamples';

export const EmojiPickerShowcase: React.FC = () => {
  const [basicEmoji, setBasicEmoji] = useState('');
  const [controlled, setControlled] = useState(false);
  const [controlledEmoji, setControlledEmoji] = useState('');
  const [textAreaValue, setTextAreaValue] = useState('Hello! ');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleTextAreaEmojiSelect = (emoji: string) => {
    const el = textAreaRef.current;
    if (!el) {
      setTextAreaValue((v) => v + emoji);
      return;
    }
    const start = el.selectionStart ?? textAreaValue.length;
    const end = el.selectionEnd ?? textAreaValue.length;
    const next = textAreaValue.slice(0, start) + emoji + textAreaValue.slice(end);
    setTextAreaValue(next);
    requestAnimationFrame(() => {
      el.setSelectionRange(start + emoji.length, start + emoji.length);
      el.focus();
    });
  };

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Emoji Picker"
        description="A self-contained, accessible emoji picker popup. Supports controlled and uncontrolled open state, category tabs, full-text search, configurable dimensions, and a flexible trigger slot."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Pass any element as the trigger and handle the selected emoji in onEmojiSelect."
        properties={emojiPickerProps}
        code={emojiPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <EmojiPicker
            trigger={<Button>Pick emoji</Button>}
            onEmojiSelect={(emoji) => setBasicEmoji(emoji)}
          />
          {basicEmoji && (
            <Stack direction="horizontal" gap="s" alignItems="center">
              <span style={{ fontSize: 28 }}>{basicEmoji}</span>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
                Selected
              </TypographyControl>
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* Controlled */}
      <ShowcaseSection
        title="Controlled Open State"
        description="Use the open and onOpenChange props to control the picker from the outside."
        code={emojiPickerControlledCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="s" alignItems="center">
            <Button onClick={() => setControlled(true)}>Open picker externally</Button>
            <EmojiPicker
              open={controlled}
              onOpenChange={setControlled}
              trigger={
                <Button appearance="subtle">
                  {controlledEmoji || '😀'} Trigger
                </Button>
              }
              onEmojiSelect={(emoji) => {
                setControlledEmoji(emoji);
                setControlled(false);
              }}
            />
          </Stack>
          {controlledEmoji && (
            <TypographyControl fontSize="s">
              Last picked: <span style={{ fontSize: 20 }}>{controlledEmoji}</span>
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* Custom dimensions */}
      <ShowcaseSection
        title="Custom Dimensions & Positioning"
        description="Use popoverWidth, maxGridHeight, searchPlaceholder and positioning to tailor the picker to your layout."
        code={emojiPickerCustomWidthCode}
      >
        <EmojiPicker
          trigger={<Button appearance="outline">Wide picker ↘</Button>}
          onEmojiSelect={() => undefined}
          popoverWidth={320}
          maxGridHeight={280}
          searchPlaceholder="Find an emoji…"
          positioning="below-end"
        />
      </ShowcaseSection>

      {/* Textarea insertion */}
      <ShowcaseSection
        title="Insert into Textarea"
        description="Insert the selected emoji at the current cursor position inside a textarea."
        code={emojiPickerTextAreaCode}
      >
        <Stack direction="vertical" gap="s" style={{ maxWidth: 480 }}>
          <Stack direction="horizontal" gap="xs" alignItems="center">
            <EmojiPicker
              trigger={
                <Button appearance="subtle" size="small">
                  😀 Emoji
                </Button>
              }
              onEmojiSelect={handleTextAreaEmojiSelect}
            />
          </Stack>
          <Textarea
            ref={textAreaRef}
            value={textAreaValue}
            onChange={(_, d) => setTextAreaValue(d.value)}
            placeholder="Type something and insert emojis…"
            style={{ width: '100%' }}
            rows={4}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
