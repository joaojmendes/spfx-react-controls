/**
 * Formats a large number as a compact string.
 * e.g. 1200 → "1.2K", 1000 → "1K", 1500000 → "1.5M"
 */
export const formatCount = (n: number): string => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
};
