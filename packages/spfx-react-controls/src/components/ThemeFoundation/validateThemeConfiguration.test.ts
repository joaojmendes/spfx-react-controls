import { describe, expect, it } from "vitest";
import {
  parseThemeConfiguration,
  validateThemeConfiguration,
} from "./validateThemeConfiguration";
import { THEME_MANAGER_MAX_CUSTOM_THEMES } from "./themeFoundation.constants";

const validDocument = {
  schemaVersion: 1,
  applicationId: "company-portal",
  selection: { source: "preset", themeId: "ocean", appearance: "system" },
  customThemes: [],
  allowPersonalAppearance: true,
};

const validRamp = (): Record<string, string> => {
  const ramp: Record<string, string> = {};
  for (let step = 10; step <= 160; step += 10) ramp[String(step)] = "#123456";
  return ramp;
};

describe("validateThemeConfiguration", () => {
  it("accepts a valid document and returns a normalized copy", () => {
    const result = validateThemeConfiguration(structuredClone(validDocument));
    expect(result.error).toBeUndefined();
    expect(result.value).toEqual(validDocument);
    expect(result.value).not.toBe(validDocument);
  });

  it("rejects non-objects, wrong schema versions and unknown fields", () => {
    expect(validateThemeConfiguration(null).error).toMatch(/json object/i);
    expect(validateThemeConfiguration("nope").error).toMatch(/json object/i);
    expect(
      validateThemeConfiguration({ ...validDocument, schemaVersion: 2 }).error,
    ).toMatch(/schema version/i);
    expect(
      validateThemeConfiguration({ ...validDocument, extra: true }).error,
    ).toMatch(/unknown fields/i);
  });

  it("rejects prototype pollution keys at any depth", () => {
    const polluted = JSON.parse('{"schemaVersion":1,"applicationId":"a","selection":{"source":"host"},"customThemes":[],"allowPersonalAppearance":false,"__proto__":{"x":1}}');
    expect(validateThemeConfiguration(polluted).error).toMatch(/unsupported keys/i);
    const nested = JSON.parse('{"schemaVersion":1,"applicationId":"a","selection":{"source":"host"},"customThemes":[{"id":"x","name":"X","brandRamp":{},"surfaces":{"__proto__":{"y":1}},"lightCanvas":"#fff","darkCanvas":"#000"}],"allowPersonalAppearance":false}');
    expect(validateThemeConfiguration(nested).error).toMatch(/unsupported keys/i);
  });

  it("rejects invalid selections and applications", () => {
    expect(
      validateThemeConfiguration({ ...validDocument, applicationId: "../etc" }).error,
    ).toMatch(/application id/i);
    expect(
      validateThemeConfiguration({ ...validDocument, selection: { source: "magic" } }).error,
    ).toMatch(/selection/i);
    expect(
      validateThemeConfiguration({
        ...validDocument,
        selection: { source: "preset", themeId: "ocean", appearance: "solarized" },
      }).error,
    ).toMatch(/selection/i);
  });

  it("accepts the default selection without a themeId and rejects stray keys", () => {
    expect(
      validateThemeConfiguration({
        ...validDocument,
        selection: { source: "default", appearance: "dark" },
      }).error,
    ).toBeUndefined();
    expect(
      validateThemeConfiguration({
        ...validDocument,
        selection: { source: "default", themeId: "ocean", appearance: "dark" },
      }).error,
    ).toMatch(/selection/i);
  });

  it("rejects custom themes with bad ids, names, ramps or colors", () => {
    const withCustom = (custom: unknown) =>
      validateThemeConfiguration({ ...validDocument, customThemes: [custom] });
    expect(withCustom({ id: "ok-id", name: "Ok", brandRamp: validRamp() }).error).toBeUndefined();
    expect(withCustom({ id: "Has Spaces", name: "Ok", brandRamp: validRamp() }).error).toMatch(/invalid custom/i);
    expect(withCustom({ id: "ok", name: "", brandRamp: validRamp() }).error).toMatch(/invalid custom/i);
    expect(withCustom({ id: "ok", name: "Ok", brandRamp: { 10: "#123456" } }).error).toMatch(/invalid custom/i);
    expect(
      withCustom({ id: "ok", name: "Ok", brandRamp: { ...validRamp(), 80: "red" } }).error,
    ).toMatch(/invalid custom/i);
    expect(
      withCustom({
        id: "ok",
        name: "Ok",
        brandRamp: validRamp(),
        surfaces: { lightCanvas: "url(x)", darkCanvas: "#000000" },
      }).error,
    ).toMatch(/invalid custom/i);
  });

  it("bounds the custom theme count and import size", () => {
    const custom = { id: "ok", name: "Ok", brandRamp: validRamp() };
    const many = Array.from({ length: THEME_MANAGER_MAX_CUSTOM_THEMES + 1 }, () => custom);
    expect(
      validateThemeConfiguration({ ...validDocument, customThemes: many }).error,
    ).toMatch(/at most/i);
    expect(
      validateThemeConfiguration(validDocument, 200 * 1024).error,
    ).toMatch(/128 kib/i);
  });

  it("parses raw JSON text with syntax and size errors", () => {
    expect(parseThemeConfiguration("{not json").error).toMatch(/not valid json/i);
    expect(parseThemeConfiguration(JSON.stringify(validDocument)).value).toEqual(validDocument);
    expect(parseThemeConfiguration("x".repeat(128 * 1024 + 1)).error).toMatch(/128 kib/i);
  });

  it("accepts the optional canvas variant and rejects invalid values", () => {
    const brand = validateThemeConfiguration({
      ...validDocument,
      canvasVariant: "brand",
    });
    expect(brand.error).toBeUndefined();
    expect(brand.value?.canvasVariant).toBe("brand");

    const neutral = validateThemeConfiguration({
      ...validDocument,
      canvasVariant: "neutral",
    });
    expect(neutral.error).toBeUndefined();
    expect(neutral.value?.canvasVariant).toBe("neutral");

    expect(
      validateThemeConfiguration({ ...validDocument, canvasVariant: "inverted" }).error,
    ).toMatch(/canvas variant/i);
    expect(
      validateThemeConfiguration({ ...validDocument, canvasVariant: 42 }).error,
    ).toMatch(/canvas variant/i);
  });
});