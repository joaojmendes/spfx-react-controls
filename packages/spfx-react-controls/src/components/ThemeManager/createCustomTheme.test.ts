import { describe, expect, it } from "vitest";
import { createCustomTheme } from "./createCustomTheme";
import { generateBrandRamp } from "./themeRamp";
import type { IThemeDefinition } from "./IThemeDefinition";

const existing: readonly IThemeDefinition[] = [
  { id: "taken", name: "Taken", brandRamp: generateBrandRamp("#111111") },
];

describe("createCustomTheme", () => {
  it("expands a valid draft into a frozen definition with the deterministic ramp", () => {
    const result = createCustomTheme(
      { id: "my-palette", name: "My Palette", primary: "#0067B8" },
      [],
    );
    expect(result.error).toBeUndefined();
    expect(result.definition).toBeDefined();
    expect(result.definition?.brandRamp).toEqual(generateBrandRamp("#0067B8"));
    expect(Object.isFrozen(result.definition)).toBe(true);
    expect(result.definition?.surfaces).toBeUndefined();
  });

  it("trims the name and fills missing canvas seeds from the ramp", () => {
    const ramp = generateBrandRamp("#0067B8");
    const result = createCustomTheme(
      { id: "partial", name: "  Padded  ", primary: "#0067B8", lightCanvas: "#EAF4FC" },
      [],
    );
    expect(result.definition?.name).toBe("Padded");
    expect(result.definition?.surfaces).toEqual({
      lightCanvas: "#EAF4FC",
      darkCanvas: ramp[20],
    });
  });

  it("rejects unsafe ids, names and hex colors", () => {
    expect(createCustomTheme({ id: "Bad Id", name: "X", primary: "#0067B8" }, []).error).toMatch(/Id/);
    expect(createCustomTheme({ id: "ok", name: "", primary: "#0067B8" }, []).error).toMatch(/Name/);
    expect(createCustomTheme({ id: "ok", name: "X", primary: "blue" }, []).error).toMatch(/Primary/);
    expect(
      createCustomTheme({ id: "ok", name: "X", primary: "#0067B8", lightCanvas: "nope" }, []).error,
    ).toMatch(/Light canvas/);
    expect(
      createCustomTheme({ id: "ok", name: "X", primary: "#0067B8", darkCanvas: "nope" }, []).error,
    ).toMatch(/Dark canvas/);
  });

  it("rejects ids that collide with existing custom themes", () => {
    const result = createCustomTheme(
      { id: "taken", name: "Clash", primary: "#0067B8" },
      existing,
    );
    expect(result.definition).toBeUndefined();
    expect(result.error).toMatch(/already exists/);
  });
});