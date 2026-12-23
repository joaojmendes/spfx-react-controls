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
] as const;