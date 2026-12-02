import React, { useState } from 'react';
import { tokens, Button, Tooltip, Badge } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl, useFluentEmoji } from '@spteck/spfx-react-controls';
import { useFluentEmojiCode } from '../../data/hooksShowcaseCodeSamples';
import {
  useFluentEmojiReturn,
  teamsReactionImageStyleValues,
} from '../../data/hooksApiData';

/* ─── Demo ─── */
const DEMO_EMOJIS = [
  { key: 'heart',     label: 'Heart' },
  { key: 'happyface', label: 'Happy' },
  { key: 'cwl',       label: 'LOL' },
  { key: 'wink',      label: 'Wink' },
  { key: 'angel',     label: 'Angel' },
  { key: 'sad',       label: 'Sad' },
  { key: 'angry',     label: 'Angry' },
  { key: 'ghost',     label: 'Ghost' },
  { key: 'laugh',     label: 'Laugh' },
  { key: 'devil',     label: 'Devil' },
  { key: 'relieved',  label: 'Relieved' },
  { key: 'skull',     label: 'Skull' },
];

const SKIN_TONE_EMOJIS = [
  { key: 'yes',       label: 'Default' },
  { key: 'yes-tone1', label: 'Light' },
  { key: 'yes-tone2', label: 'Med-Light' },
  { key: 'yes-tone3', label: 'Medium' },
  { key: 'yes-tone4', label: 'Med-Dark' },
  { key: 'yes-tone5', label: 'Dark' },
];

const FluentEmojiDemo: React.FC = () => {
  const { getEmoji } = useFluentEmoji();
  const [style, setStyle] = useState<'Color' | '3D' | 'Flat'>('Color');

  return (
    <Stack direction="vertical" gap="l">
      {/* Style switcher */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          STYLE
        </TypographyControl>
        <Stack direction="horizontal" gap="s">
          {(['Color', '3D', 'Flat'] as const).map((s) => (
            <Button
              key={s}
              size="small"
              appearance={style === s ? 'primary' : 'outline'}
              onClick={() => setStyle(s)}
            >
              {s}
            </Button>
          ))}
        </Stack>
      </Stack>

      {/* Emoji grid */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          REACTION TYPES
        </TypographyControl>
        <Stack direction="horizontal" gap="s" wrap>
          {DEMO_EMOJIS.map(({ key, label }) => {
            const url = getEmoji(key, style);
            return (
              <Tooltip key={key} content={`${key} · ${style}`} relationship="label">
                <Stack
                  direction="vertical"
                  alignItems="center"
                  gap="xs"
                  style={{
                    padding: '12px 14px',
                    borderRadius: tokens.borderRadiusMedium,
                    background: tokens.colorNeutralBackground3,
                    minWidth: 60,
                    cursor: 'default',
                  }}
                >
                  {url ? (
                    <img src={url} alt={label} width={40} height={40} style={{ display: 'block' }} />
                  ) : (
                    <TypographyControl fontSize="xl">?</TypographyControl>
                  )}
                  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>{label}</TypographyControl>
                </Stack>
              </Tooltip>
            );
          })}
        </Stack>
      </Stack>

      {/* Skin-tone row */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          SKIN-TONE VARIANTS — Thumbs Up (yes)
        </TypographyControl>
        <Stack direction="horizontal" gap="s" wrap>
          {SKIN_TONE_EMOJIS.map(({ key, label }) => {
            const url = getEmoji(key, style);
            return (
              <Tooltip key={key} content={`${key} · ${style}`} relationship="label">
                <Stack
                  direction="vertical"
                  alignItems="center"
                  gap="xs"
                  style={{
                    padding: '12px 14px',
                    borderRadius: tokens.borderRadiusMedium,
                    background: tokens.colorNeutralBackground3,
                    minWidth: 60,
                    cursor: 'default',
                  }}
                >
                  {url ? (
                    <img src={url} alt={label} width={40} height={40} style={{ display: 'block' }} />
                  ) : (
                    <TypographyControl fontSize="xl">?</TypographyControl>
                  )}
                  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>{label}</TypographyControl>
                </Stack>
              </Tooltip>
            );
          })}
        </Stack>
      </Stack>

      {/* API badges */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          RETURNS
        </TypographyControl>
        <Stack direction="horizontal" gap="s" wrap>
          <Badge appearance="filled" color="brand" size="medium">getEmoji(key, style?)</Badge>
          <Badge appearance="outline" color="brand" size="medium">hasEmoji(key, style?)</Badge>
          <Badge appearance="outline" color="informative" size="medium">getAvailableEmojis()</Badge>
        </Stack>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          Uses the bundled Fluent Emoji assets directly; no additional setup is required in the web part.
        </TypographyControl>
      </Stack>
    </Stack>
  );
};

/* ─── Page ─── */
export const UseFluentEmojiShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="useFluentEmoji"
      description="Resolves a Teams/Graph reaction type or raw Unicode glyph to a Fluent emoji image URL. Supports Color, 3D, Flat, and HighContrast styles plus skin-tone variants. No provider required."
      badge="hook"
    />

    <ShowcaseSection
      title="Style Switcher"
      description="Toggle between Color (SVG), 3D (PNG), and Flat (SVG) rendering styles. Skin-tone variants append -tone1 through -tone5 to any base reaction key."
      code={useFluentEmojiCode}
    >
      <FluentEmojiDemo />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — Return type"
      description="useFluentEmoji() takes no parameters and returns the following methods." code={''}    >
      <ControlProps properties={useFluentEmojiReturn} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — TeamsReactionImageStyle"
      description="The style parameter accepted by getEmoji and hasEmoji. Controls which asset variant is resolved." code={''}    >
      <ControlProps properties={teamsReactionImageStyleValues} />
    </ShowcaseSection>
  </Stack>
);
