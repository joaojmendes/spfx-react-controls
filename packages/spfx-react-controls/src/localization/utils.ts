/**
 * Deep merge two objects
 * Arrays are replaced (not concatenated) — this matches typical i18n behavior
 *
 * @param target - Base object (defaults)
 * @param source - Object to merge over the target
 * @returns A new merged object
 */
export function deepMerge<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  const result: any = { ...target };

  for (const key of Object.keys(source)) {
    const sourceVal = (source as any)[key];
    const targetVal = (target as any)[key];

    if (
      sourceVal !== null &&
      sourceVal !== undefined &&
      typeof sourceVal === 'object' &&
      !Array.isArray(sourceVal) &&
      typeof targetVal === 'object' &&
      !Array.isArray(targetVal) &&
      targetVal !== null
    ) {
      result[key] = deepMerge(targetVal, sourceVal);
    } else if (sourceVal !== undefined) {
      result[key] = sourceVal;
    }
  }

  return result as T;
}
