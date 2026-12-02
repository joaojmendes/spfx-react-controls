import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import type { ITaxonomyPickerLabel } from "./ITaxonomyPickerPage";

/**
 * A selectable term store term.
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without adaptation, while keeping the stable term identifier and
 * the term metadata the host may need.
 */
export interface ITaxonomyPickerOption extends IItemPickerOption {
  /** Stable identifier — the term GUID (lower-case, no braces). */
  id: string;
  /** Display name of the term. */
  name: string;
  /** Pipe-separated chain of names from the term set root. */
  path: string;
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
