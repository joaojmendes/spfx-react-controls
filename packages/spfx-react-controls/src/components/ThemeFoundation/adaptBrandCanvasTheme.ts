import type { BrandVariants, Theme } from "@fluentui/react-theme";

/**
 * Deterministic brand-canvas adaptation for inverted themes (doc §14.4).
 *
 * When `canvasVariant` is "brand", the app canvas is painted with the theme
 * brand color (SharePoint inverted section behavior). Every Fluent UI v9
 * control — and any SPTECK control built on Fluent tokens — reads its colors
 * from the Theme object, so adapting the neutral/brand tokens here makes all
 * controls reflect the inversion automatically:
 *
 * - surfaces blend into the brand canvas (no white cards floating on it)
 * - text, icons, carets and placeholders invert to white
 * - strokes become translucent white (accessible strokes stay pure white)
 * - primary buttons invert to a white surface with a dark brand label
 *
 * The mapping is token-name driven and applied on top of any base theme
 * (createLightTheme/createDarkTheme, webLightTheme/webDarkTheme or a host
 * theme), so it works for every control regardless of the origin theme.
 * Semantic palette/status colors keep their identity for status meaning;
 * only the neutral and brand surface/foreground families adapt.
 */
export const adaptBrandCanvasTheme = (
  base: Theme,
  ramp: BrandVariants,
  canvas: string,
): Theme => {
  const darkLabel = ramp[20];
  return {
    ...base,
    // Surfaces become the brand canvas so content blends into the section.
    colorNeutralBackground1: canvas,
    colorNeutralBackground2: canvas,
    colorNeutralBackground3: canvas,
    colorNeutralBackground4: canvas,
    colorNeutralBackground1Hover: "rgba(255, 255, 255, 0.08)",
    colorNeutralBackground1Pressed: "rgba(255, 255, 255, 0.16)",
    // Text and icons invert for contrast on the colored canvas (including
    // placeholder/disabled grays used by inputs and pickers).
    colorNeutralForeground1: "#ffffff",
    colorNeutralForeground1Hover: "#ffffff",
    colorNeutralForeground1Pressed: "#ffffff",
    colorNeutralForeground1Selected: "#ffffff",
    colorNeutralForeground2: "#ffffff",
    colorNeutralForeground2Hover: "#ffffff",
    colorNeutralForeground2Pressed: "#ffffff",
    colorNeutralForeground2Selected: "#ffffff",
    colorNeutralForeground3: "#ffffff",
    colorNeutralForeground3Hover: "#ffffff",
    colorNeutralForeground3Pressed: "#ffffff",
    colorNeutralForeground3Selected: "#ffffff",
    colorNeutralForeground2BrandHover: "#ffffff",
    colorNeutralForeground2BrandPressed: "rgba(255, 255, 255, 0.8)",
    colorNeutralForeground2BrandSelected: "#ffffff",
    colorNeutralForeground3BrandHover: "#ffffff",
    colorNeutralForeground3BrandPressed: "rgba(255, 255, 255, 0.8)",
    colorNeutralForeground3BrandSelected: "#ffffff",
    colorNeutralForeground4: "rgba(255, 255, 255, 0.75)",
    colorNeutralForeground5: "rgba(255, 255, 255, 0.6)",
    colorNeutralForeground5Hover: "#ffffff",
    colorNeutralForeground5Pressed: "#ffffff",
    colorNeutralForeground5Selected: "#ffffff",
    // Static surfaces (heroes, fixed panels) join the inverted canvas too.
    colorNeutralBackgroundStatic: canvas,
    colorBrandBackgroundStatic: canvas,
    colorBrandBackground3Static: canvas,
    colorBrandBackground4Static: canvas,
    colorNeutralForeground1Static: "#ffffff",
    // Subtle/transparent overlays (selected rows, hover fills, selection
    // backgrounds) become translucent white so light text stays readable on
    // the brand canvas instead of painting a white surface under it.
    colorSubtleBackground: "rgba(255, 255, 255, 0.08)",
    colorSubtleBackgroundHover: "rgba(255, 255, 255, 0.12)",
    colorSubtleBackgroundPressed: "rgba(255, 255, 255, 0.16)",
    colorSubtleBackgroundSelected: "rgba(255, 255, 255, 0.16)",
    colorTransparentBackground: "transparent",
    colorTransparentBackgroundHover: "rgba(255, 255, 255, 0.08)",
    colorTransparentBackgroundPressed: "rgba(255, 255, 255, 0.16)",
    colorTransparentBackgroundSelected: "rgba(255, 255, 255, 0.16)",
    // Strokes become translucent white; accessible strokes stay pure white.
    colorNeutralStroke1: "rgba(255, 255, 255, 0.5)",
    colorNeutralStroke1Hover: "rgba(255, 255, 255, 0.7)",
    colorNeutralStroke1Pressed: "#ffffff",
    colorNeutralStroke1Selected: "#ffffff",
    colorNeutralStroke2: "rgba(255, 255, 255, 0.3)",
    colorNeutralStrokeAccessible: "#ffffff",
    colorNeutralStrokeAccessibleHover: "rgba(255, 255, 255, 0.8)",
    colorNeutralStrokeAccessiblePressed: "#ffffff",
    colorNeutralStrokeAccessibleSelected: "#ffffff",
    // Links invert to white.
    colorNeutralForeground2Link: "#ffffff",
    colorNeutralForeground2LinkHover: "#ffffff",
    colorNeutralForeground2LinkPressed: "#ffffff",
    colorNeutralForeground2LinkSelected: "#ffffff",
    colorBrandForegroundLink: "#ffffff",
    colorBrandForegroundLinkHover: "#ffffff",
    colorBrandForegroundLinkPressed: "rgba(255, 255, 255, 0.8)",
    colorBrandForegroundLinkSelected: "#ffffff",
    // Primary buttons invert: white surface, dark brand label, white stroke.
    // Fluent paints labels with the on-brand / static inverted foregrounds,
    // which normally assume a colored brand surface.
    colorBrandBackground: "#ffffff",
    colorBrandBackgroundHover: "#f0f0f0",
    colorBrandBackgroundPressed: "#e0e0e0",
    colorBrandBackgroundSelected: "#e0e0e0",
    colorBrandForeground1: darkLabel,
    colorBrandForeground2: darkLabel,
    colorBrandStroke1: "#ffffff",
    colorNeutralForegroundOnBrand: darkLabel,
    colorNeutralForegroundInverted: darkLabel,
    colorNeutralForegroundInvertedHover: darkLabel,
    colorNeutralForegroundInvertedPressed: darkLabel,
    colorNeutralForegroundStaticInverted: darkLabel,
    // Compound brand controls (checkboxes, switches, progress) stay white
    // marks on the canvas instead of dark brand colors.
    colorCompoundBrandBackground: "#ffffff",
    colorCompoundBrandBackgroundHover: "#f0f0f0",
    colorCompoundBrandBackgroundPressed: "#e0e0e0",
    colorCompoundBrandForeground1: "#ffffff",
    colorCompoundBrandForeground1Hover: "#ffffff",
    colorCompoundBrandForeground1Pressed: "rgba(255, 255, 255, 0.8)",
    colorCompoundBrandStroke: "#ffffff",
    colorCompoundBrandStrokeHover: "rgba(255, 255, 255, 0.8)",
    colorCompoundBrandStrokePressed: "#ffffff",
    // Focus indicator must contrast against the brand canvas.
    colorStrokeFocus2: "#ffffff",
  };
};