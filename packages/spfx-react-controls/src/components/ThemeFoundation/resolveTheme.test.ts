import { describe, expect, it } from "vitest";
import { webDarkTheme, webLightTheme } from "@fluentui/react-components";
import { THEME_MANAGER_PRESETS } from "./themeRamp";

const baseConfiguration = {
  schemaVersion: 1 as const,
  applicationId: "test-app",
  customThemes: [] as never[],
  allowPersonalAppearance: false,
};

describe("resolveTheme", () => {
  it("honors the host selection with the supplied host theme", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const result = resolveTheme({
      configuration: { ...baseConfiguration, selection: { source: "host" } },
      hostTheme: webDarkTheme,
      hostIsDark: true,
    });
    expect(result.theme).toBe(webDarkTheme);
    expect(result.appearance).toBe("dark");
    expect(result.warning).toBeUndefined();
  });

  it("falls back to the accessible Fluent default when the host theme is missing", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const result = resolveTheme({
      configuration: { ...baseConfiguration, selection: { source: "host" } },
    });
    expect(result.theme).toBe(webLightTheme);
    expect(result.appearance).toBe("light");
    expect(result.warning).toMatch(/host theme/i);
  });

  it("resolves the Fluent default source to the accessible web themes", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const light = resolveTheme({
      configuration: { ...baseConfiguration, selection: { source: "default", appearance: "light" } },
    });
    expect(light.theme).toBe(webLightTheme);
    expect(light.warning).toBeUndefined();
    const dark = resolveTheme({
      configuration: { ...baseConfiguration, selection: { source: "default", appearance: "dark" } },
    });
    expect(dark.theme).toBe(webDarkTheme);
    expect(dark.appearance).toBe("dark");
  });

  it("builds a light branded theme from a preset selection", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const ocean = THEME_MANAGER_PRESETS.find((preset) => preset.id === "ocean")!;
    const result = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "ocean", appearance: "light" },
      },
    });
    // The brand anchor (step 80) must come from the curated seed ramp.
    expect(result.theme.colorBrandBackground).toBe(ocean.brandRamp[80]);
    expect(result.appearance).toBe("light");
    expect(result.warning).toBeUndefined();
  });

  it("builds a dark branded theme for explicit dark appearance", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const result = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "forest", appearance: "dark" },
      },
    });
    expect(result.appearance).toBe("dark");
    expect(result.theme).not.toBe(webLightTheme);
  });

  it("explicit modes never follow the system or host state", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const configuration = {
      ...baseConfiguration,
      selection: { source: "preset", themeId: "azure", appearance: "light" as const },
    };
    const result = resolveTheme({ configuration, systemPrefersDark: true, hostIsDark: true });
    expect(result.appearance).toBe("light");
  });

  it("system appearance follows the resolved OS preference", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const configuration = {
      ...baseConfiguration,
      selection: { source: "preset", themeId: "azure", appearance: "system" as const },
    };
    expect(resolveTheme({ configuration, systemPrefersDark: true }).appearance).toBe("dark");
    expect(resolveTheme({ configuration, systemPrefersDark: false }).appearance).toBe("light");
    // Unknown system state falls back to light predictably.
    expect(resolveTheme({ configuration }).appearance).toBe("light");
  });

  it("host appearance follows the host dark state when supplied", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const configuration = {
      ...baseConfiguration,
      selection: { source: "preset", themeId: "nordic", appearance: "host" as const },
    };
    expect(resolveTheme({ configuration, hostIsDark: true }).appearance).toBe("dark");
    expect(resolveTheme({ configuration, hostIsDark: false }).appearance).toBe("light");
  });

  it("recovers with a warning for a missing preset without throwing", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const result = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "does-not-exist", appearance: "dark" },
      },
    });
    expect(result.theme).toBe(webDarkTheme);
    expect(result.appearance).toBe("dark");
    expect(result.warning).toMatch(/does-not-exist/);
  });

  it("resolves custom themes from the configuration", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const { generateBrandRamp } = await import("./themeRamp");
    const custom = {
      id: "my-brand",
      name: "My Brand",
      brandRamp: generateBrandRamp("#CC0066"),
    };
    const result = resolveTheme({
      configuration: {
        ...baseConfiguration,
        customThemes: [custom],
        selection: { source: "custom", themeId: "my-brand", appearance: "light" },
      },
    });
    expect(result.theme.colorBrandBackground).toBe(custom.brandRamp[80]);
    expect(result.warning).toBeUndefined();
  });

  it("never mutates the configuration or preset catalog", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const configuration = {
      ...baseConfiguration,
      selection: { source: "preset", themeId: "ocean", appearance: "light" as const },
    };
    const before = JSON.stringify(configuration);
    const catalogBefore = JSON.stringify(THEME_MANAGER_PRESETS);
    resolveTheme({ configuration });
    expect(JSON.stringify(configuration)).toBe(before);
    expect(JSON.stringify(THEME_MANAGER_PRESETS)).toBe(catalogBefore);
  });

  it("paints the canvas with the brand color for the brand variant", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const obsidian = THEME_MANAGER_PRESETS.find((preset) => preset.id === "obsidian-gold")!;
    const light = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "obsidian-gold", appearance: "light" },
        canvasVariant: "brand",
      },
    });
    expect(light.canvasColor).toBe(obsidian.brandRamp[80]);

    const dark = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "obsidian-gold", appearance: "dark" },
        canvasVariant: "brand",
      },
    });
    expect(dark.canvasColor).toBe(obsidian.brandRamp[40]);
  });

  it("adapts every control for the brand canvas like an inverted SharePoint section", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const obsidian = THEME_MANAGER_PRESETS.find((preset) => preset.id === "obsidian-gold")!;
    const brand = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "obsidian-gold", appearance: "light" },
        canvasVariant: "brand",
      },
    });
    // Surfaces blend into the canvas…
    expect(brand.theme.colorNeutralBackground1).toBe(obsidian.brandRamp[80]);
    // …text and strokes invert…
    expect(brand.theme.colorNeutralForeground1).toBe("#ffffff");
    expect(brand.theme.colorNeutralStrokeAccessible).toBe("#ffffff");
    // …and primary buttons invert to white with a dark brand label.
    expect(brand.theme.colorBrandBackground).toBe("#ffffff");
    expect(brand.theme.colorBrandForeground1).toBe(obsidian.brandRamp[20]);
    // Fluent paints button labels with the on-brand / static inverted
    // foregrounds; both must take the dark brand color on the white button.
    expect(brand.theme.colorNeutralForegroundOnBrand).toBe(obsidian.brandRamp[20]);
    expect(brand.theme.colorNeutralForegroundStaticInverted).toBe(obsidian.brandRamp[20]);

    // The neutral variant keeps the untouched branded theme.
    const neutral = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "obsidian-gold", appearance: "light" },
      },
    });
    expect(neutral.theme.colorNeutralForeground1).not.toBe("#ffffff");
    expect(neutral.theme.colorBrandBackground).toBe(obsidian.brandRamp[80]);
  });

  it("uses the curated surface seeds for the neutral canvas and no variant", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const forest = THEME_MANAGER_PRESETS.find((preset) => preset.id === "forest")!;
    const light = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "forest", appearance: "light" },
      },
    });
    expect(light.canvasColor).toBe(forest.surfaces?.lightCanvas);

    const dark = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "forest", appearance: "dark" },
        canvasVariant: "neutral",
      },
    });
    expect(dark.canvasColor).toBe(forest.surfaces?.darkCanvas);
  });

  it("resolves a brand canvas for the Fluent default source", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const { generateBrandRamp } = await import("./themeRamp");
    const { THEME_MANAGER_DEFAULT_BRAND_SEED } = await import("./themeFoundation.constants");
    const result = resolveTheme({
      configuration: {
        ...baseConfiguration,
        selection: { source: "default", appearance: "light" },
        canvasVariant: "brand",
      },
    });
    expect(result.canvasColor).toBe(
      generateBrandRamp(THEME_MANAGER_DEFAULT_BRAND_SEED)[80],
    );
  });

  it("has no canvas for the host source", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    const result = resolveTheme({
      configuration: { ...baseConfiguration, selection: { source: "host" } },
      hostTheme: webLightTheme,
    });
    expect(result.canvasColor).toBeUndefined();
  });

  it("resolves every catalog preset in both light and dark without warnings", async () => {
    const { resolveTheme } = await import("./resolveTheme");
    for (const preset of THEME_MANAGER_PRESETS) {
      for (const appearance of ["light", "dark"] as const) {
        const configuration = {
          ...baseConfiguration,
          selection: { source: "preset" as const, themeId: preset.id, appearance },
        };
        const result = resolveTheme({ configuration });
        expect(result.warning, `${preset.id} (${appearance})`).toBeUndefined();
        expect(result.appearance).toBe(appearance);
        expect(result.theme.colorBrandBackground).toMatch(/^#[0-9a-f]{6}$/i);
        expect(result.theme.colorNeutralBackground1).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });
});