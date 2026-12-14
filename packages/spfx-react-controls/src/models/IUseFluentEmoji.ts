/** Visual style variant for a Fluent / Teams emoji. */
export type TeamsReactionImageStyle = '3D' | 'Color' | 'Flat' | 'HighContrast';

export interface IUseFluentEmojiReturn {
  /**
   * Retrieve the asset URL for a given emoji reaction type and style.
   * @param reactionType - Emoji key (e.g. `'like'`, `'heart'`).
   * @param style - Desired image style. Defaults to `'3D'`.
   * @returns The asset URL, or `undefined` if the emoji is not found.
   */
  getEmoji: (reactionType: string, style?: TeamsReactionImageStyle) => string | undefined;
  /**
   * List all available emoji reaction-type keys.
   * @returns An array of emoji key strings.
   */
  getAvailableEmojis: () => string[];
  /**
   * Check whether an emoji exists for the given reaction type and style.
   * @param reactionType - Emoji key to check.
   * @param style - Image style to check. Defaults to `'3D'`.
   */
  hasEmoji: (reactionType: string, style?: TeamsReactionImageStyle) => boolean;
}

/**
 * @deprecated Use `IUseFluentEmojiReturn` instead. Kept as a legacy type
 * alias (frozen allow-listed name); converting it to an empty `I`-prefixed
 * interface just to satisfy the naming rule is explicitly disallowed.
 */
export type IUseFluentEmojiResult = IUseFluentEmojiReturn;
