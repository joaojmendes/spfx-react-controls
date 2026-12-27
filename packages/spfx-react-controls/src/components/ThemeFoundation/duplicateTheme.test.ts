import { describe, expect, it } from "vitest";
import type { IThemeDefinition } from "./IThemeDefinition";
import { generateBrandRamp } from "./themeRamp";
import { THEME_MANAGER_MAX_ID_LENGTH, THEME_MANAGER_MAX_NAME_LENGTH } from "./themeFoundation.constants";
import { buildDuplicateId, duplicateTheme } from "./duplicateTheme";

const source: IThemeDefinition = {
  id: "hand-tuned",
  name: "Hand Tuned",
  // A ramp that CANNOT be regenerated from a primary color, proving the
  // duplicate preserves it verbatim instead of rebuilding it.
  brandRamp: Object.freeze(
    Object.fromEntries(
      Array.from({ length: 21 }, (_, index) => [`${index * 5}0`, `#01020${index}`]),
    ) as unknown as ReturnType<typeof generateBrandRamp>,
  ),
  surfaces: { lightCanvas: "#F0F0F0", darkCanvas: "#101010" },
};

describe("buildDuplicateId", () => {
  it("appends -copy when the base id is free", () => {
    expect(buildDuplicateId("brand", ["other"])).toBe("brand-copy");
  });

  it("walks -copy-2, -copy-3, … past taken ids", () => {
    expect(buildDuplicateId("brand", ["brand-copy", "brand-copy-2"])).toBe(
      "brand-copy-3",
    );
  });

  it("returns undefined when the suffix would exceed the id length bound", () => {
    const longId = "x".repeat(THEME_MANAGER_MAX_ID_LENGTH);
    expect(buildDuplicateId(longId, [])).toBeUndefined();
  });
});

describe("duplicateTheme", () => {
  it("preserves the exact ramp and surfaces objects (no regeneration)", () => {
    const result = duplicateTheme(source, []);
    expect(result.error).toBeUndefined();
    const copy = result.definition;
    expect(copy?.id).toBe("hand-tuned-copy");
    expect(copy?.name).toBe("Hand Tuned copy");
    // Exact object preservation (defect 5.2).
    expect(copy?.brandRamp).toBe(source.brandRamp);
    expect(copy?.surfaces).toBe(source.surfaces);
  });

  it("omits surfaces when the source has none", () => {
    const plain: IThemeDefinition = {
      id: "plain",
      name: "Plain",
      brandRamp: generateBrandRamp("#0078D4"),
    };
    const result = duplicateTheme(plain, []);
    expect(result.definition?.surfaces).toBeUndefined();
  });

  it("avoids collisions with taken ids", () => {
    const result = duplicateTheme(source, ["hand-tuned-copy"]);
    expect(result.definition?.id).toBe("hand-tuned-copy-2");
  });

  it("reports an error when the duplicate id cannot fit the bound", () => {
    const longId: IThemeDefinition = {
      ...source,
      id: "y".repeat(THEME_MANAGER_MAX_ID_LENGTH),
    };
    const result = duplicateTheme(longId, []);
    expect(result.definition).toBeUndefined();
    expect(result.error).toContain("would exceed");
  });

  it("reports an error when the duplicate name cannot fit the bound", () => {
    const longName: IThemeDefinition = {
      ...source,
      name: "n".repeat(THEME_MANAGER_MAX_NAME_LENGTH - 4),
    };
    const result = duplicateTheme(longName, []);
    expect(result.definition).toBeUndefined();
    expect(result.error).toContain("would exceed");
  });

  it("returns a frozen definition", () => {
    const result = duplicateTheme(source, []);
    expect(Object.isFrozen(result.definition)).toBe(true);
  });
});