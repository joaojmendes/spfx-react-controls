import { useCallback } from 'react';
import fluentEmojis from '../assets/fluentEmojis.json';
import type { TeamsReactionImageStyle, IUseFluentEmojiReturn } from '../models/IUseFluentEmoji';

export type { TeamsReactionImageStyle, IUseFluentEmojiReturn, IUseFluentEmojiResult } from '../models/IUseFluentEmoji';

type SkinToneKey = 'Default' | 'Light' | 'MediumLight' | 'Medium' | 'MediumDark' | 'Dark';

interface IEmojiStyles {
  '3D': string;
  Color: string;
  Flat: string;
  HighContrast: string;
}

interface IFluentEmojiEntry {
  glyph: string;
  styles?: IEmojiStyles;
  skintones?: Record<SkinToneKey, IEmojiStyles>;
  mappedToEmoticons?: string[];
  glyphAsUtfInEmoticons?: string[];
}

const SKIN_TONE_BY_SUFFIX: Readonly<Record<string, SkinToneKey>> = {
  tone1: 'Light',
  tone2: 'MediumLight',
  tone3: 'Medium',
  tone4: 'MediumDark',
  tone5: 'Dark',
};

const LEGACY_REACTION_TYPE_ALIASES: Readonly<Record<string, string>> = {
  like: 'yes',
};

const REACTION_TYPE_WITH_TONE_REGEX = /^(.*?)-?(tone[1-5])$/i;

const emojiEntries = fluentEmojis as unknown as Record<string, IFluentEmojiEntry>;

const availableEmojis = Object.keys(emojiEntries);
const reactionTypeIndex = new Map<string, IFluentEmojiEntry>();

for (const entry of Object.values(emojiEntries)) {
  reactionTypeIndex.set(entry.glyph, entry);

  for (const alias of entry.mappedToEmoticons ?? []) {
    reactionTypeIndex.set(alias.toLowerCase(), entry);
  }

  for (const alias of entry.glyphAsUtfInEmoticons ?? []) {
    reactionTypeIndex.set(alias.toLowerCase(), entry);
  }
}

function parseReactionType(reactionType: string): { baseReactionType: string; skinTone: SkinToneKey } {
  const trimmedReactionType = reactionType.trim();
  const toneMatch = trimmedReactionType.match(REACTION_TYPE_WITH_TONE_REGEX);

  if (!toneMatch) {
    return {
      baseReactionType: trimmedReactionType,
      skinTone: 'Default',
    };
  }

  return {
    baseReactionType: toneMatch[1],
    skinTone: SKIN_TONE_BY_SUFFIX[toneMatch[2].toLowerCase()] ?? 'Default',
  };
}

function getFluentEmojiUrl(
  reactionType: string | null | undefined,
  style: TeamsReactionImageStyle = 'Color',
): string | null {
  if (!reactionType) return null;

  const { baseReactionType, skinTone } = parseReactionType(reactionType);
  const normalizedReactionType = baseReactionType.toLowerCase();
  const lookupReactionType = LEGACY_REACTION_TYPE_ALIASES[normalizedReactionType] ?? normalizedReactionType;
  const entry = reactionTypeIndex.get(normalizedReactionType) ?? reactionTypeIndex.get(baseReactionType);

  if (!entry) {
    const aliasedEntry = reactionTypeIndex.get(lookupReactionType);
    if (aliasedEntry) {
      if (aliasedEntry.skintones) {
        return aliasedEntry.skintones[skinTone]?.[style] ?? aliasedEntry.skintones.Default?.[style] ?? null;
      }

      return aliasedEntry.styles?.[style] ?? null;
    }
  }

  if (!entry) {
    return null;
  }

  if (entry.skintones) {
    return entry.skintones[skinTone]?.[style] ?? entry.skintones.Default?.[style] ?? null;
  }

  return entry.styles?.[style] ?? null;
}

/**
 * Resolves a Teams/Graph reactionType such as `yes`, `yes-tone2`, `heart`, or
 * a raw Unicode emoji glyph to a Fluent emoji image URL.
 */
export const useFluentEmoji = (): IUseFluentEmojiReturn => {
  const getEmoji = useCallback(
    (reactionType: string, style: TeamsReactionImageStyle = 'Color'): string | undefined => {
      return getFluentEmojiUrl(reactionType, style) ?? undefined;
    },
    [],
  );

  const getAvailableEmojis = useCallback((): string[] => {
    return availableEmojis;
  }, []);

  const hasEmoji = useCallback(
    (reactionType: string, style: TeamsReactionImageStyle = 'Color'): boolean => {
      return getEmoji(reactionType, style) !== undefined;
    },
    [getEmoji],
  );

  return {
    getEmoji,
    getAvailableEmojis,
    hasEmoji,
  };
};