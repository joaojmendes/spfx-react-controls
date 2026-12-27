import { describe, expect, it } from "vitest";
import {
  adoptThemeDocument,
  exportThemeDocument,
  importThemeDocument,
} from "./themeDocumentTransfer";
import type { IThemeConfiguration } from "./IThemeConfiguration";

const configuration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "showcase-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: true,
};

describe("themeDocumentTransfer", () => {
  it("exports deterministic JSON and re-imports it unchanged", () => {
    const text = exportThemeDocument(configuration);
    const result = importThemeDocument(text);
    expect(result.error).toBeUndefined();
    expect(result.configuration).toEqual(configuration);
  });

  it("import rejects invalid JSON, wrong schema and oversized documents", () => {
    expect(importThemeDocument("{oops").error).toMatch(/JSON/);
    expect(importThemeDocument(JSON.stringify({ ...configuration, schemaVersion: 2 })).error).toMatch(/schema/i);
    const oversized = JSON.stringify({ ...configuration, padding: "x".repeat(128 * 1024) });
    expect(importThemeDocument(oversized).error).toMatch(/KiB/);
  });

  it("import rejects prototype pollution payloads", () => {
    const poisoned = '{"schemaVersion":1,"applicationId":"app","selection":{"source":"host"},"customThemes":[],"allowPersonalAppearance":true,"__proto__":{"x":1}}';
    expect(importThemeDocument(poisoned).error).toMatch(/keys/);
  });

  it("adopt validates unknown values with the size guard", () => {
    expect(adoptThemeDocument(configuration).configuration).toEqual(configuration);
    expect(adoptThemeDocument({ nope: true }).error).toBeDefined();
    expect(
      adoptThemeDocument({ ...configuration, padding: "y".repeat(128 * 1024) }).error,
    ).toMatch(/KiB/);
  });
});