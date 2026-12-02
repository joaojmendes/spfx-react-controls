/**
 * A single page of SharePoint fields, as returned by the SharePoint REST API.
 */
export interface IFieldPickerPage {
  /** Fields contained in this page, already mapped to picker options. */
  fields: IFieldPickerPageItem[];
  /**
   * `true` when the service reported that more results are available.
   *
   * SharePoint REST does not expose a `moreResultsAvailable` flag, so the data
   * hook derives this from the page size: a full page implies another page may
   * exist, a short page means the end was reached.
   */
  hasMore: boolean;
  /**
   * Number of raw field rows consumed by this page, **before** any row was
   * filtered out or de-duplicated.
   *
   * SharePoint paginates over the original row positions, so the next offset
   * must advance by this value — never by `fields.length`, which only counts
   * the rows that survived filtering.
   */
  consumedHits: number;
  /** Total number of fields reported by the service, when provided. */
  total?: number;
}

/**
 * Minimal, strongly typed projection of a SharePoint field row.
 */
export interface IFieldPickerPageItem {
  /** Stable SharePoint field id (GUID, lower-case, no braces). */
  id: string;
  /** Field internal name — the value used for selection. */
  internalName: string;
  /** Field display name. */
  title: string;
  /** SharePoint field type (`TypeAsString`). */
  typeAsString: string;
  /** `true` when the field is hidden. */
  hidden: boolean;
  /** `true` when the field is read-only. */
  readOnly: boolean;
  /** Field group, when available. */
  group?: string;
  /** `true` when the field is required. */
  required?: boolean;
}

/**
 * PnP-compatible shape of a SharePoint field.
 *
 * Mirrors `ISPField` from `@pnp/spfx-controls-react` so hosts migrating from
 * that package can keep their `onSelectionChanged` handlers unchanged.
 */
export interface IFieldPickerField {
  /** Stable SharePoint field id (GUID). */
  Id: string;
  /** Field display name. */
  Title?: string;
  /** Field internal name. */
  InternalName?: string;
  /** `true` when the field is hidden. */
  Hidden?: boolean;
  /** `true` when the field is read-only. */
  ReadOnlyField?: boolean;
  /** Field group. */
  Group?: string;
  /** Field format (e.g. `Dropdown`, `RadioButtons`). */
  Format?: string;
  /** `true` when the field holds rich text. */
  RichText?: boolean;
  /** SharePoint field type. */
  TypeAsString?: string;
  /** Result type of a calculated field. */
  ResultType?: string;
  /** `true` when the field is required. */
  Required?: boolean;
}
