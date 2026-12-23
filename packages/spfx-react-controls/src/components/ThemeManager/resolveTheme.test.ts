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
});