/** An active mention being typed in the host input. */
export interface IMentionMatch {
  /** The trigger character that opened the mention (e.g. `@`). */
  mentionChar: string;
  /** Text typed after the trigger character. May be empty. */
  query: string;
  /** Index of the trigger character inside the input value. */
  start: number;
}

/**
 * Finds the mention currently being typed at the end of `inputValue`.
 *
 * A mention is active when a trigger character is either at the start of the
 * value or preceded by whitespace, and no whitespace follows it. When several
 * triggers are present the most recent one wins.
 *
 * @param inputValue - Current value of the host input.
 * @param mentionChars - Trigger characters, e.g. `['@', '#']`.
 * @returns The active mention, or `undefined` when none is being typed.
 */
export function findActiveMention(
  inputValue: string,
  mentionChars: readonly string[],
): IMentionMatch | undefined {
  if (!inputValue) return undefined;

  let best: IMentionMatch | undefined;

  for (const mentionChar of mentionChars) {
    if (!mentionChar) continue;

    const start = inputValue.lastIndexOf(mentionChar);
    if (start === -1) continue;
    if (start > 0 && !/\s/.test(inputValue[start - 1])) continue;

    const query = inputValue.slice(start + mentionChar.length);
    if (/\s/.test(query)) continue;

    if (!best || start > best.start) best = { mentionChar, query, start };
  }

  return best;
}

/**
 * Builds a DOM id for a suggestion option.
 *
 * @param listId - Id of the owning listbox.
 * @param userId - Stable identifier of the suggested user.
 */
export function getOptionId(listId: string, userId: string): string {
  return `${listId}-option-${userId}`;
}
