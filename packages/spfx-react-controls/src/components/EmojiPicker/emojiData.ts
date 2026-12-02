import fluentEmojis from "../../assets/fluentEmojis.json";

// ---------------------------------------------------------------------------
// Skin-tone support
// ---------------------------------------------------------------------------

/** Ordered to match the unicodeSkintones index in fluentEmojis.json */
export const SKIN_TONES = [
  "Default",
  "Light",
  "MediumLight",
  "Medium",
  "MediumDark",
  "Dark",
] as const;

export type SkinTone = (typeof SKIN_TONES)[number];

/** Visual color swatch for each skin tone (matches Fluent / Teams palette) */
export const SKIN_TONE_COLORS: Record<SkinTone, string> = {
  Default: "#FFCD41",
  Light: "#FDDBB4",
  MediumLight: "#E8B98C",
  Medium: "#C68642",
  MediumDark: "#8D5524",
  Dark: "#4A2912",
};

// ---------------------------------------------------------------------------
// Category definitions
// ---------------------------------------------------------------------------

export interface IEmojiCategory {
  /** Emoji character used as the category tab label */
  readonly label: string;
  /** Ordered list of emojis belonging to this category */
  readonly emojis: readonly string[];
}

/** Maps Fluent group name → tab label emoji */
const GROUP_LABELS: ReadonlyArray<{ group: string; label: string }> = [
  { group: "Smileys & Emotion", label: "😀" },
  { group: "People & Body",     label: "👋" },
  { group: "Animals & Nature",  label: "🐶" },
  { group: "Food & Drink",      label: "🍎" },
  { group: "Activities",        label: "⚽" },
  { group: "Travel & Places",   label: "🚗" },
  { group: "Objects",           label: "💡" },
  { group: "Symbols",           label: "❤️" },
  { group: "Flags",             label: "🏁" },
];

export const CATEGORY_TOOLTIPS: readonly string[] = GROUP_LABELS.map(
  (g) => g.group,
) as readonly string[];

// ---------------------------------------------------------------------------
// JSON helpers
// ---------------------------------------------------------------------------

type FluentEmojiEntry = {
  glyph: string;
  group: string;
  sortOrder: number;
  isSkintoneBased: boolean;
  unicodeSkintones?: string[];
  cldr?: string;
  tts?: string;
  keywords?: string[];
};

/** Convert space-separated hex code-points (e.g. "1f44b 1f3fb") to a glyph */
function unicodeToGlyph(unicode: string): string {
  return unicode
    .split(" ")
    .map((cp) => String.fromCodePoint(parseInt(cp, 16)))
    .join("");
}

const _sortedEntries = (
  Object.values(fluentEmojis) as FluentEmojiEntry[]
).sort((a, b) => a.sortOrder - b.sortOrder);

const _emojiSearchIndex = new Map<string, string>();

for (const entry of _sortedEntries) {
  const searchableText = [
    entry.cldr,
    entry.tts,
    ...(entry.keywords ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!searchableText) continue;

  _emojiSearchIndex.set(entry.glyph, searchableText);

  if (entry.unicodeSkintones?.length) {
    for (const unicode of entry.unicodeSkintones) {
      _emojiSearchIndex.set(unicodeToGlyph(unicode), searchableText);
    }
  }
}

// ---------------------------------------------------------------------------
// Builder — call with a SkinTone to get tone-aware category list
// ---------------------------------------------------------------------------

export function buildEmojiCategories(
  skinTone: SkinTone = "Default",
): readonly IEmojiCategory[] {
  const toneIndex = SKIN_TONES.indexOf(skinTone);
  const groups: Record<string, string[]> = {};

  for (const entry of _sortedEntries) {
    const { group } = entry;
    if (!GROUP_LABELS.some((g) => g.group === group)) continue;
    if (!groups[group]) groups[group] = [];

    if (entry.isSkintoneBased && entry.unicodeSkintones) {
      const unicode =
        entry.unicodeSkintones[toneIndex] ?? entry.unicodeSkintones[0];
      groups[group].push(unicodeToGlyph(unicode));
    } else {
      groups[group].push(entry.glyph);
    }
  }

  return GROUP_LABELS.filter(({ group }) => groups[group]).map(
    ({ group, label }) => ({
      label,
      emojis: groups[group] as readonly string[],
    }),
  );
}

export function matchesEmojiQuery(emoji: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const indexedText = _emojiSearchIndex.get(emoji);
  if (indexedText) {
    return indexedText.includes(q);
  }

  return emoji.includes(query.trim());
}

/** Default (no-tone) categories — kept for backward compat */
export const EMOJI_CATEGORIES = buildEmojiCategories();
