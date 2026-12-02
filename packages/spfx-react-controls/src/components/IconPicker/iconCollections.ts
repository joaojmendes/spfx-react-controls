// ---------------------------------------------------------------------------
// IconPicker — icon collection registry
//
// All collections load icons on demand from the Iconify API:
//   https://api.iconify.design/collection?prefix={apiPrefix}
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface IIconCollectionCategory {
  key: string;
  /** Short emoji / text label for the compact category tab */
  label: string;
  tooltip: string;
  icons: string[];
}

export interface IIconCollection {
  key: string;
  /** Display name shown in the collection switcher bar */
  label: string;
  /**
   * When true the SVGs carry their own colours — colour tinting via CSS
   * `color` is intentionally skipped for these icons.
   */
  isColor: boolean;
  /**
   * Iconify API prefix used for dynamic icon loading.
   * When set and `categories` is empty, icons are fetched from
   * https://api.iconify.design/collection?prefix={apiPrefix} on first use.
   */
  apiPrefix?: string;
  categories: IIconCollectionCategory[];
}

// ---------------------------------------------------------------------------
// Fluent Color icon set — Microsoft Fluent UI colour variants (fluent-color:name)
// Auto-derived from the monochrome Fluent set — same icons, colour rendering.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// ICON_COLLECTIONS — all built-in collections (all API-driven)
// ---------------------------------------------------------------------------

export const ICON_COLLECTIONS: IIconCollection[] = [
  // === Fluent ===
  { key: "fluent",        label: "Fluent",           isColor: false, apiPrefix: "fluent",           categories: [] },
  { key: "fluent-color",  label: "Fluent Color",     isColor: true,  apiPrefix: "fluent-color",     categories: [] },
  { key: "lucide",        label: "Lucide",           isColor: false, apiPrefix: "lucide",           categories: [] },
  { key: "material",      label: "Material Symbols", isColor: false, apiPrefix: "material-symbols", categories: [] },
  { key: "logos",         label: "SVG Logos",        isColor: true,  apiPrefix: "logos",            categories: [] },

  // === DYNAMIC — Material ===
  { key: "mdi", label: "MDI", isColor: false, apiPrefix: "mdi", categories: [] },
  { key: "ic", label: "Google Material", isColor: false, apiPrefix: "ic", categories: [] },
  { key: "material-symbols-light", label: "Sym. Light", isColor: false, apiPrefix: "material-symbols-light", categories: [] },
  { key: "line-md", label: "Line MD", isColor: false, apiPrefix: "line-md", categories: [] },

  // === DYNAMIC — UI 24px ===
  { key: "tabler", label: "Tabler", isColor: false, apiPrefix: "tabler", categories: [] },
  { key: "ph", label: "Phosphor", isColor: false, apiPrefix: "ph", categories: [] },
  { key: "solar", label: "Solar", isColor: false, apiPrefix: "solar", categories: [] },
  { key: "ri", label: "Remix", isColor: false, apiPrefix: "ri", categories: [] },
  { key: "mingcute", label: "MingCute", isColor: false, apiPrefix: "mingcute", categories: [] },
  { key: "mynaui", label: "Myna UI", isColor: false, apiPrefix: "mynaui", categories: [] },
  { key: "iconamoon", label: "IconaMoon", isColor: false, apiPrefix: "iconamoon", categories: [] },
  { key: "iconoir", label: "Iconoir", isColor: false, apiPrefix: "iconoir", categories: [] },

  // === DYNAMIC — UI 16/32px ===
  { key: "bi", label: "Bootstrap", isColor: false, apiPrefix: "bi", categories: [] },
  { key: "carbon", label: "Carbon", isColor: false, apiPrefix: "carbon", categories: [] },
  { key: "ion", label: "Ionic", isColor: false, apiPrefix: "ion", categories: [] },
  { key: "ant-design", label: "Ant Design", isColor: false, apiPrefix: "ant-design", categories: [] },
  { key: "gravity-ui", label: "Gravity UI", isColor: false, apiPrefix: "gravity-ui", categories: [] },

  // === DYNAMIC — UI Mixed ===
  { key: "heroicons", label: "Heroicons", isColor: false, apiPrefix: "heroicons", categories: [] },
  { key: "octicon", label: "Octicons", isColor: false, apiPrefix: "octicon", categories: [] },
  { key: "clarity", label: "Clarity", isColor: false, apiPrefix: "clarity", categories: [] },
  { key: "teenyicons", label: "Teenyicons", isColor: false, apiPrefix: "teenyicons", categories: [] },
  { key: "ep", label: "Element Plus", isColor: false, apiPrefix: "ep", categories: [] },

  // === DYNAMIC — Font Awesome 6 ===
  { key: "fa6-solid", label: "FA Solid", isColor: false, apiPrefix: "fa6-solid", categories: [] },
  { key: "fa6-regular", label: "FA Regular", isColor: false, apiPrefix: "fa6-regular", categories: [] },
  { key: "fa6-brands", label: "FA Brands", isColor: false, apiPrefix: "fa6-brands", categories: [] },

  // === DYNAMIC — Brands / Logos ===
  { key: "simple-icons", label: "Simple Icons", isColor: false, apiPrefix: "simple-icons", categories: [] },
  { key: "cib", label: "CoreUI Brands", isColor: false, apiPrefix: "cib", categories: [] },

  // === DYNAMIC — Programming ===
  { key: "vscode-icons", label: "VS Code", isColor: true, apiPrefix: "vscode-icons", categories: [] },
  { key: "devicon", label: "Devicon", isColor: true, apiPrefix: "devicon", categories: [] },
  { key: "codicon", label: "Codicons", isColor: false, apiPrefix: "codicon", categories: [] },

  // === DYNAMIC — Emoji ===
  { key: "twemoji", label: "Twemoji", isColor: true, apiPrefix: "twemoji", categories: [] },
  { key: "noto", label: "Noto Emoji", isColor: true, apiPrefix: "noto", categories: [] },
  { key: "fluent-emoji-flat", label: "Fluent Emoji", isColor: true, apiPrefix: "fluent-emoji-flat", categories: [] },
  { key: "openmoji", label: "OpenMoji", isColor: true, apiPrefix: "openmoji", categories: [] },

  // === DYNAMIC — Flags ===
  { key: "circle-flags", label: "Circle Flags", isColor: true, apiPrefix: "circle-flags", categories: [] },
  { key: "flag", label: "Flag Icons", isColor: true, apiPrefix: "flag", categories: [] },

  // === DYNAMIC — Thematic ===
  { key: "healthicons", label: "Health", isColor: false, apiPrefix: "healthicons", categories: [] },
  { key: "wi", label: "Weather", isColor: false, apiPrefix: "wi", categories: [] },
  { key: "game-icons", label: "Game Icons", isColor: false, apiPrefix: "game-icons", categories: [] },
];
