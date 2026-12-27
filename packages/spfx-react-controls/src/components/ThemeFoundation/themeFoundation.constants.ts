import type { IThemePresetSeed } from "./IThemePresetSeed";

/** Current persisted schema revision (doc §14.4). */
export const THEME_MANAGER_SCHEMA_VERSION = 1;

/** Bounds proposed in doc §14.5 (T0-confirmed): 128 KiB per import, 20 customs. */
export const THEME_MANAGER_MAX_IMPORT_BYTES = 128 * 1024;
export const THEME_MANAGER_MAX_CUSTOM_THEMES = 20;

/** Safe bounds for ids, names and ramp colors. */
export const THEME_MANAGER_MAX_ID_LENGTH = 64;
export const THEME_MANAGER_MAX_NAME_LENGTH = 64;

/**
 * Brand seed of the accessible Fluent web defaults (webLightTheme/webDarkTheme).
 * The Theme objects do not expose their ramp, so the default source resolves
 * its canvas deterministically from this seed via the ramp generator.
 */
export const THEME_MANAGER_DEFAULT_BRAND_SEED = "#0067b8";

/**
 * Stable brand ramp steps of the Fluent BrandVariants contract
 * (10 through 160). Never reordered; catalog entries are frozen.
 */
export const THEME_MANAGER_RAMP_STEPS = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160,
] as const;

/**
 * Curated preset catalog seeds (doc §14.3): eight families with reviewed
 * seed colors. Preset ids are stable API; catalog changes must be versioned.
 */
export const THEME_MANAGER_PRESET_SEEDS: readonly IThemePresetSeed[] = [
  { id: "ocean", name: "Ocean", primary: "#0067B8", accent: "#83B9E6", lightCanvas: "#EAF4FC", darkCanvas: "#14283D" },
  { id: "forest", name: "Forest", primary: "#19734D", accent: "#91C6A7", lightCanvas: "#EDF7F0", darkCanvas: "#152E25" },
  { id: "lavender", name: "Lavender", primary: "#7053B5", accent: "#BBA8EA", lightCanvas: "#F3EFFB", darkCanvas: "#28213F" },
  { id: "azure", name: "Azure", primary: "#3455DB", accent: "#9CAEFF", lightCanvas: "#EEF2FF", darkCanvas: "#1B2449" },
  { id: "terracotta", name: "Terracotta", primary: "#A54F39", accent: "#DFA48D", lightCanvas: "#FCF0EB", darkCanvas: "#39251F" },
  { id: "nordic", name: "Nordic", primary: "#41677F", accent: "#9DB7C7", lightCanvas: "#EDF3F5", darkCanvas: "#202D36" },
  { id: "emerald", name: "Emerald", primary: "#007F80", accent: "#83CECA", lightCanvas: "#E9F7F5", darkCanvas: "#123536" },
  { id: "graphite", name: "Graphite", primary: "#505B6B", accent: "#B0BBCB", lightCanvas: "#F1F3F6", darkCanvas: "#20252C" },
  // Extended catalog: exact palettes researched from onething.design's
  // "45 Best Colour Combinations for Websites in 2027". Preset ids are
  // append-only stable API. For very light brand seeds (lime, amber, kiwi,
  // hot pink) the primary is darkened so white button text keeps WCAG AA
  // contrast; the exact swatch is preserved as the accent. Dark canvases
  // for palettes published without a dark swatch are derived as a very
  // dark shade of the primary hue.
  { id: "obsidian-gold", name: "Black & Gold", primary: "#C9A227", accent: "#8A6D1E", lightCanvas: "#F5F0E6", darkCanvas: "#0C0C0C" },
  { id: "cyber-lime", name: "Cyber Lime & Ink", primary: "#8FBF1E", accent: "#C0FF3E", lightCanvas: "#F4FFF6", darkCanvas: "#0B0F14" },
  { id: "plasma-purple", name: "Plum Dark", primary: "#A855F7", accent: "#C084FC", lightCanvas: "#EDE4F3", darkCanvas: "#1A1023" },
  { id: "deep-mauve", name: "Aubergine & Apricot", primary: "#5B2A57", accent: "#F4A261", lightCanvas: "#FBF3EF", darkCanvas: "#2A1330" },
  { id: "charcoal-rose", name: "Wine on Blush", primary: "#5A1A32", accent: "#B24C63", lightCanvas: "#FDF0F4", darkCanvas: "#2A121C" },
  { id: "retro-teal", name: "Classic Teal", primary: "#14746F", accent: "#2A9D8F", lightCanvas: "#FBFCFC", darkCanvas: "#0F3D3E" },
  { id: "butter-slate", name: "Butter Yellow & Slate", primary: "#D9A62E", accent: "#F2C14E", lightCanvas: "#FBF6E3", darkCanvas: "#1F2933" },
  { id: "onyx-sage", name: "Onyx & Sage", primary: "#318C53", accent: "#4ADE80", lightCanvas: "#F2F5EF", darkCanvas: "#14201A" },
  { id: "emerald-cream", name: "Emerald & Cream", primary: "#0B6E4F", accent: "#C6A15B", lightCanvas: "#F5F0E6", darkCanvas: "#123528" },
  // Corporate and high-contrast families.
  { id: "corporate-cloud", name: "Corporate Cloud", primary: "#1D4ED8", accent: "#8DA9C4", lightCanvas: "#F7F9FC", darkCanvas: "#0B2545" },
  { id: "ink-paper", name: "Ink & Paper", primary: "#2B2D42", accent: "#8D99AE", lightCanvas: "#FFFFFF", darkCanvas: "#1A1A2E" },
  { id: "trust-blue", name: "Trust Blue", primary: "#0353A4", accent: "#B9D6F2", lightCanvas: "#F5F8FF", darkCanvas: "#12263A" },
  { id: "graphite-steel", name: "Graphite & Steel", primary: "#3E5C76", accent: "#748CAB", lightCanvas: "#F2F3F5", darkCanvas: "#1C1F26" },
  { id: "warm-corporate", name: "Warm Corporate", primary: "#6B4F3A", accent: "#C9B79C", lightCanvas: "#FAF7F2", darkCanvas: "#2B2118" },
  { id: "ink-on-paper", name: "Ink on Paper", primary: "#1A1A2E", accent: "#6C6C8A", lightCanvas: "#F7F7FB", darkCanvas: "#1A1A2E" },
  { id: "indigo-white", name: "Indigo on White", primary: "#4338CA", accent: "#1E1B4B", lightCanvas: "#FFFFFF", darkCanvas: "#1E1B4B" },
  // Earthy families.
  { id: "espresso-cream", name: "Espresso on Cream", primary: "#A9744F", accent: "#3A2618", lightCanvas: "#FBF6EF", darkCanvas: "#2A1B10" },
  { id: "charcoal-sand", name: "Charcoal on Sand", primary: "#4A4E69", accent: "#22223B", lightCanvas: "#F2E9E4", darkCanvas: "#22223B" },
  { id: "terracotta-sand", name: "Terracotta & Sand", primary: "#C1614A", accent: "#E0B98F", lightCanvas: "#FBF4EC", darkCanvas: "#3A2318" },
  { id: "ocean-clay", name: "Ocean Clay", primary: "#5E8B7E", accent: "#C7A17A", lightCanvas: "#EFF3F1", darkCanvas: "#22333B" },
  { id: "digital-earth", name: "Digital Earth", primary: "#5C6B4A", accent: "#C08457", lightCanvas: "#EFEAE1", darkCanvas: "#2F2A22" },
  { id: "clay-teal", name: "Clay Terracotta & Teal", primary: "#C25B3E", accent: "#0F766E", lightCanvas: "#FAF2EA", darkCanvas: "#2C1A14" },
  // Calm and monochrome families.
  { id: "slate-mint", name: "Slate on Mint", primary: "#2A9D8F", accent: "#0F3D3E", lightCanvas: "#E8F5E9", darkCanvas: "#0F3D3E" },
  { id: "teal-ice", name: "Teal on Ice", primary: "#0F766E", accent: "#052E2B", lightCanvas: "#E6FFFA", darkCanvas: "#052E2B" },
  { id: "stormy-morning", name: "Stormy Morning", primary: "#5B6B7A", accent: "#2E3A46", lightCanvas: "#E9EDF0", darkCanvas: "#2E3A46" },
  { id: "pure-monochrome", name: "Pure Monochrome", primary: "#525252", accent: "#9E9E9E", lightCanvas: "#FFFFFF", darkCanvas: "#0A0A0A" },
  { id: "warm-greyscale", name: "Warm Greyscale", primary: "#78716C", accent: "#A8A29E", lightCanvas: "#FAF9F7", darkCanvas: "#1C1B1A" },
  { id: "cool-concrete", name: "Cool Concrete", primary: "#6C757D", accent: "#8E959D", lightCanvas: "#F1F2F4", darkCanvas: "#20242B" },
  { id: "blue-mono", name: "Blue Monochrome", primary: "#35618C", accent: "#5E82A6", lightCanvas: "#EAF0F6", darkCanvas: "#12324E" },
  { id: "sage-mono", name: "Sage Monochrome", primary: "#5F7A52", accent: "#7D9471", lightCanvas: "#EDF1EC", darkCanvas: "#2C3A2E" },
  // Dark-mode and vibrant families.
  { id: "midnight-ui", name: "Midnight UI", primary: "#3B82F6", accent: "#8B949E", lightCanvas: "#E4E6EB", darkCanvas: "#0D1117" },
  { id: "amber-noir", name: "Amber Noir", primary: "#D97706", accent: "#F5C518", lightCanvas: "#F5F5F5", darkCanvas: "#0A0A0A" },
  { id: "midnight-brass", name: "Midnight & Brass", primary: "#B08D57", accent: "#4A6FA5", lightCanvas: "#EDE7DA", darkCanvas: "#0F1626" },
  { id: "peach-soft", name: "Peach Soft", primary: "#E07B4D", accent: "#FFB088", lightCanvas: "#FFF4EC", darkCanvas: "#33231A" },
  { id: "electric-kiwi", name: "Electric Kiwi", primary: "#74B816", accent: "#B4FF39", lightCanvas: "#F2FFE9", darkCanvas: "#0B0F0A" },
  { id: "bubblegum-pop", name: "Bubblegum Pop", primary: "#E8388F", accent: "#00C2CB", lightCanvas: "#FFFFFF", darkCanvas: "#1B1B1B" },
  { id: "tropical-punch", name: "Tropical Punch", primary: "#E62E5C", accent: "#FF9E1B", lightCanvas: "#FFFFFF", darkCanvas: "#22151F" },
  { id: "mint-cream", name: "Mint Cream", primary: "#3FA873", accent: "#7ED9A6", lightCanvas: "#F1FBF6", darkCanvas: "#234034" },
  { id: "cotton-candy", name: "Cotton Candy Skies", primary: "#A06CF5", accent: "#A5D8FF", lightCanvas: "#FDF2FB", darkCanvas: "#2A2130" },
  { id: "soft-brutalist", name: "Soft Brutalist", primary: "#1D4ED8", accent: "#F43F5E", lightCanvas: "#EDEBE4", darkCanvas: "#111111" },
  { id: "vapour-chrome", name: "Vapour Chrome", primary: "#64748B", accent: "#B8C0FF", lightCanvas: "#EEF1F5", darkCanvas: "#1B2430" },
  { id: "plum-champagne", name: "Deep Plum & Champagne", primary: "#6E2352", accent: "#D8B98C", lightCanvas: "#F6F0EE", darkCanvas: "#2A1220" },
] as const;