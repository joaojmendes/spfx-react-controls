/**
 * A single label of a term store term.
 *
 * A term carries one label per language it was translated into; the picker
 * picks the one that matches the requested `languageTag` and falls back to the
 * term's default label.
 */
export interface ITaxonomyPickerLabel {
  /** Label text. */
  name: string;
  /** Language of the label (e.g. `en-US`). */
  languageTag?: string;
  /** `true` for the term's default label. */
  isDefault?: boolean;
}

/**
 * A single term row, as projected from the SharePoint term store REST API
 * (`/_api/v2.1/termStore`).
 */
export interface ITaxonomyPickerPageItem {
  /** Stable identifier — the term GUID (lower-case, no braces). */
  id: string;
  /** Display name, resolved from the term labels. */
  name: string;
  /** Pipe-separated chain of names from the term set root (e.g. `Finance|Budget`). */
  path: string;
  /** Names of the term and its ancestors, root first. */
  pathSegments: string[];
  /** Number of direct child terms, when reported. */
  childrenCount?: number;
  /** `true` when the term is marked as deprecated. */
  isDeprecated?: boolean;
  /** `true` when the term can be used for tagging. */
  isAvailableForTagging?: boolean;
  /** ISO-8601 timestamp of the last change, when reported. */
  lastModifiedDateTime?: string;
  /** Every label of the term, in the order the service returned them. */
  labels?: ITaxonomyPickerLabel[];
}

/**
 * A single page of term store terms.
 */
export interface ITaxonomyPickerPage {
  /** Terms contained in this page, already mapped to picker items. */
  terms: ITaxonomyPickerPageItem[];
  /**
   * `true` when more results are available.
   *
   * Derived from the `$skiptoken` the service returns in `@odata.nextLink`;
   * when the service omits it, a full page implies another page may exist.
   */
  hasMore: boolean;
  /**
   * Number of raw term rows consumed by this page, **before** any row was
   * filtered out or de-duplicated.
   *
   * The next offset must advance by this value — never by `terms.length`, which
   * only counts the rows that survived filtering.
   */
  consumedHits: number;
  /**
   * Continuation token for the next page, taken from `@odata.nextLink`.
   *
   * The term store pages with `$skiptoken`, not `$skip`, so this token — not a
   * numeric offset — is what actually advances the cursor.
   */
  nextSkiptoken?: string;
  /** Total number of terms reported by the service, when provided. */
  total?: number;
}

/**
 * PnP-compatible shape of a term store term.
 *
 * Mirrors `IPickerTerm` from `@pnp/spfx-controls-react` so hosts migrating from
 * that package can keep their `onSelect` handlers unchanged, while carrying the
 * extra metadata this picker resolves.
 */
export interface ITaxonomyPickerTerm {
  /** Stable identifier — the term GUID. */
  key: string;
  /** Display name of the term. */
  name: string;
  /** Pipe-separated chain of names from the term set root. */
  path: string;
  /** Stable identifier — the term GUID. */
  id: string;
  /** Id of the term set the term belongs to. */
  termSetId: string;
  /** Number of direct child terms, when reported. */
  childrenCount?: number;
  /** `true` when the term is marked as deprecated. */
  isDeprecated?: boolean;
  /** `true` when the term can be used for tagging. */
  isAvailableForTagging?: boolean;
  /** ISO-8601 timestamp of the last change, when reported. */
  lastModifiedDateTime?: string;
  /** Every label of the term. */
  labels?: ITaxonomyPickerLabel[];
}
