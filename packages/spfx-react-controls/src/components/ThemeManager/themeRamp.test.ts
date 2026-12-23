import { describe, expect, it } from "vitest";
import { generateBrandRamp, buildPresetCatalog, THEME_MANAGER_PRESETS } from "./themeRamp";
import { THEME_MANAGER_RAMP_STEPS } from "./ThemeManager.constants";

const rampKeys = THEME_MANAGER_RAMP_STEPS.map(String);

describe("generateBrandRamp", () => {
  it("produces all 16 fluent brand steps as hex colors", () => {
    const ramp = generateBrandRamp("#0067B8");
    expect(Object.keys(ramp)).toEqual(rampKeys);
    for (const value of Object.values(ramp)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("anchors the seed at step 80 (normalized to lowercase) and ramps toward black/white", () => {
    const ramp = generateBrandRamp("#0067B8");
    expect(ramp[80]).toBe("#0067b8");
    // Darker steps move toward black, lighter steps toward white; the
    // endpoints keep a trace of the hue (step 10 mixes 70/80 toward black).
    expect(ramp[10]).toBe("#000d17");
    expect(ramp[160]).toBe("#ffffff");
    expect(ramp[40] < ramp[80]).toBe(true);
    expect(generateBrandRamp("#000000")[80]).toBe("#000000");
  });

  it("is deterministic: the same seed always produces the same ramp", () => {
    expect(generateBrandRamp("#19734D")).toEqual(generateBrandRamp("#19734D"));
  });

  it("accepts short hex syntax and normalizes to six digits", () => {
    expect(generateBrandRamp("#06b")).toEqual(generateBrandRamp("#0066bb"));
  });

  it("rejects invalid seeds instead of producing garbage", () => {
    expect(() => generateBrandRamp("blue")).toThrow(/invalid brand seed/i);
    expect(() => generateBrandRamp("#12345")).toThrow(/invalid brand seed/i);
    expect(() => generateBrandRamp("url(x)")).toThrow(/invalid brand seed/i);
  });
});

describe("preset catalog", () => {
  it("contains the curated families with stable append-only ids", () => {
    expect(THEME_MANAGER_PRESETS.map((preset) => preset.id)).toEqual([
      "ocean",
      "forest",
      "lavender",
      "azure",
      "terracotta",
      "nordic",
      "emerald",
      "graphite",
      // Extended catalog from onething.design (append-only; ids must never be reordered).
      "obsidian-gold",
      "cyber-lime",
      "plasma-purple",
      "deep-mauve",
      "charcoal-rose",
      "retro-teal",
      "butter-slate",
      "onyx-sage",
      "emerald-cream",
      "corporate-cloud",
      "ink-paper",
      "trust-blue",
      "graphite-steel",
      "warm-corporate",
      "ink-on-paper",
      "indigo-white",
      "espresso-cream",
      "charcoal-sand",
      "terracotta-sand",
      "ocean-clay",
      "digital-earth",
      "clay-teal",
      "slate-mint",
      "teal-ice",
      "stormy-morning",
      "pure-monochrome",
      "warm-greyscale",
      "cool-concrete",
      "blue-mono",
      "sage-mono",
      "midnight-ui",
      "amber-noir",
      "midnight-brass",
      "peach-soft",
      "electric-kiwi",
      "bubblegum-pop",
      "tropical-punch",
      "mint-cream",
      "cotton-candy",
      "soft-brutalist",
      "vapour-chrome",
      "plum-champagne",
    ]);
  });

  it("gives every preset a full ramp and validated surface seeds", () => {
    for (const preset of THEME_MANAGER_PRESETS) {
      expect(Object.keys(preset.brandRamp)).toEqual(rampKeys);
      expect(preset.surfaces?.lightCanvas).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(preset.surfaces?.darkCanvas).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it("is frozen: consumers can never mutate the catalog", () => {
    expect(Object.isFrozen(THEME_MANAGER_PRESETS)).toBe(true);
    expect(Object.isFrozen(THEME_MANAGER_PRESETS[0])).toBe(true);
    expect(Object.isFrozen(THEME_MANAGER_PRESETS[0].brandRamp)).toBe(true);
  });

  it("builds independent catalogs from custom seeds without mutating defaults", () => {
    const seeds = [
      { id: "test", name: "Test", primary: "#123456", accent: "#654321", lightCanvas: "#FFFFFF", darkCanvas: "#000000" },
    ];
    const catalog = buildPresetCatalog(seeds);
    expect(catalog).toHaveLength(1);
    expect(catalog[0].id).toBe("test");
    expect(THEME_MANAGER_PRESETS).toHaveLength(50);
  });
});