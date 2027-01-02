// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { webDarkTheme, webLightTheme } from "@fluentui/react-components";
import { createDarkTheme, createLightTheme } from "@fluentui/react-theme";
import { adaptBrandCanvasTheme } from "./adaptBrandCanvasTheme";
import { generateBrandRamp } from "./themeRamp";

const ramp = generateBrandRamp("#A06CF5");
const canvas = ramp[80];

const luminance = (hex: string): number => {
  const body = hex.replace("#", "");
  const r = parseInt(body.slice(0, 2), 16);
  const g = parseInt(body.slice(2, 4), 16);
  const b = parseInt(body.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * The inversion must work for ANY control: every neutral foreground, stroke
 * and surface token that Fluent (or any token-based SPTECK control) paints
 * with must become readable on the brand canvas — white text, blended
 * surfaces, white strokes, and inverted white primary buttons with dark
 * labels. This sweeps the whole token contract, not a hand-picked list.
 */
describe("adaptBrandCanvasTheme", () => {
  it("keeps switches, sliders and selected brand surfaces visible on the brand canvas", () => {
    const ramp = generateBrandRamp("#7053B5");
    const theme = adaptBrandCanvasTheme(createLightTheme(ramp), ramp, ramp[80]);

    expect(theme.colorCompoundBrandBackground).toBe("#ffffff");
    expect(theme.colorBrandBackgroundSelected).not.toBe(ramp[60]);
    expect(theme.colorNeutralForegroundInverted).toBe(ramp[20]);
  });

  it("blends neutral surfaces into the brand canvas", () => {
    const adapted = adaptBrandCanvasTheme(webLightTheme, ramp, canvas);
    for (const key of [
      "colorNeutralBackground1",
      "colorNeutralBackground2",
      "colorNeutralBackground3",
      "colorNeutralBackground4",
    ] as const) {
      expect(adapted[key]).toBe(canvas);
    }
  });

  it("inverts every neutral foreground family to white (readable on brand)", () => {
    for (const base of [webLightTheme, webDarkTheme]) {
      const adapted = adaptBrandCanvasTheme(base, ramp, canvas);
      for (const key of Object.keys(adapted) as (keyof typeof adapted)[]) {
        if (!/^colorNeutralForeground[1-5]/.test(String(key))) continue;
        const value = adapted[key];
        expect(value, `${String(key)} must be white-ish`).toMatch(
          /^#ffffff$|^rgba\(255, 255, 255/,
        );
      }
    }
  });

  it("maps subtle/transparent overlays to translucent white (no white surfaces under light text)", () => {
    // Inverted and LightAlpha variants paint on inverted/image surfaces, not
    // the brand canvas, and keep their original values.
    const keys = [
      "colorSubtleBackground",
      "colorSubtleBackgroundHover",
      "colorSubtleBackgroundPressed",
      "colorSubtleBackgroundSelected",
      "colorTransparentBackground",
      "colorTransparentBackgroundHover",
      "colorTransparentBackgroundPressed",
      "colorTransparentBackgroundSelected",
    ] as const;
    for (const base of [webLightTheme, webDarkTheme]) {
      const adapted = adaptBrandCanvasTheme(base, ramp, canvas);
      for (const key of keys) {
        const value = adapted[key];
        const pattern = key === "colorTransparentBackground"
          ? /^transparent$/
          : /^rgba\(255, 255, 255/;
        expect(value, `${key} must adapt`).toMatch(pattern);
      }
    }
  });

  it("inverts every neutral stroke family to white/translucent white", () => {
    const adapted = adaptBrandCanvasTheme(webLightTheme, ramp, canvas);
    for (const key of Object.keys(adapted) as (keyof typeof adapted)[]) {
      if (!/^colorNeutralStroke(1|2|Accessible)/.test(String(key))) continue;
      const value = adapted[key];
      expect(value, `${String(key)} must be white-ish`).toMatch(
        /^#ffffff$|^rgba\(255, 255, 255/,
      );
    }
  });

  it("inverts primary buttons: white surface with a dark brand label", () => {
    const adapted = adaptBrandCanvasTheme(webLightTheme, ramp, canvas);
    expect(adapted.colorBrandBackground).toBe("#ffffff");
    expect(adapted.colorNeutralForegroundOnBrand).toBe(ramp[20]);
    expect(adapted.colorNeutralForegroundStaticInverted).toBe(ramp[20]);
    expect(adapted.colorNeutralForegroundInverted).toBe(ramp[20]);
    // The dark label must actually contrast against the white button.
    expect(luminance(adapted.colorNeutralForegroundOnBrand)).toBeLessThan(160);
  });

  it("inverts links and compound-brand marks to white", () => {
    const adapted = adaptBrandCanvasTheme(webLightTheme, ramp, canvas);
    expect(adapted.colorBrandForegroundLink).toBe("#ffffff");
    expect(adapted.colorNeutralForeground2Link).toBe("#ffffff");
    expect(adapted.colorCompoundBrandForeground1).toBe("#ffffff");
    expect(adapted.colorCompoundBrandStroke).toBe("#ffffff");
    expect(adapted.colorStrokeFocus2).toBe("#ffffff");
  });

  it("works on top of any base theme (branded, web light, web dark)", () => {
    const bases = [
      createLightTheme(ramp),
      createDarkTheme(ramp),
      webLightTheme,
      webDarkTheme,
    ];
    for (const base of bases) {
      const adapted = adaptBrandCanvasTheme(base, ramp, canvas);
      expect(adapted.colorNeutralBackground1).toBe(canvas);
      expect(adapted.colorNeutralForeground1).toBe("#ffffff");
      expect(adapted.colorBrandBackground).toBe("#ffffff");
    }
  });

  it("never mutates the base theme", () => {
    const base = webLightTheme;
    const before = { ...base };
    adaptBrandCanvasTheme(base, ramp, canvas);
    expect(base.colorNeutralForeground1).toBe(before.colorNeutralForeground1);
    expect(base.colorBrandBackground).toBe(before.colorBrandBackground);
  });
});