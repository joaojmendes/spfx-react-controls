import type { IThemeDocumentTransfer } from "./IThemeDocumentTransfer";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import { THEME_MANAGER_MAX_IMPORT_BYTES } from "./themeFoundation.constants";
import { parseThemeConfiguration, validateThemeConfiguration } from "./validateThemeConfiguration";

const utf8ByteLength = (text: string): number => {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
};

/**
 * Serializes a configuration for export/download (doc §14.5). Deterministic
 * key order and stable indentation so exported files diff cleanly. Plain
 * JSON text only; the host owns the download/save mechanism.
 */
export const exportThemeDocument = (configuration: IThemeConfiguration): string =>
  JSON.stringify(configuration, null, 2);

/**
 * Parses and validates an untrusted theme document (doc §14.5). Enforces
 * the UTF-8 byte limit on the raw text, rejects invalid JSON and malformed
 * documents with typed errors, and never throws. The host still decides
 * whether to adopt the validated value into its draft.
 */
export const importThemeDocument = (json: string): IThemeDocumentTransfer => {
  if (utf8ByteLength(json) > THEME_MANAGER_MAX_IMPORT_BYTES) {
    return {
      error: `Theme file exceeds the ${THEME_MANAGER_MAX_IMPORT_BYTES / 1024} KiB limit.`,
    };
  }
  const result = parseThemeConfiguration(json);
  return result.value !== undefined
    ? { configuration: result.value }
    : { error: result.error ?? "Theme document is not valid." };
};

/**
 * Validates an already-parsed unknown value (e.g. read from a host store)
 * against the theme document contract. Size is re-checked on a normalized
 * serialization so oversized structures cannot slip through. Never throws.
 */
export const adoptThemeDocument = (input: unknown): IThemeDocumentTransfer => {
  const normalized = JSON.stringify(input);
  if (normalized === undefined || utf8ByteLength(normalized) > THEME_MANAGER_MAX_IMPORT_BYTES) {
    return {
      error: `Theme document exceeds the ${THEME_MANAGER_MAX_IMPORT_BYTES / 1024} KiB limit.`,
    };
  }
  const result = validateThemeConfiguration(input, utf8ByteLength(normalized));
  return result.error !== undefined || result.value === undefined
    ? { error: result.error ?? "Theme document is not valid." }
    : { configuration: result.value };
};