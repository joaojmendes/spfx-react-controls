/**
 * Inline editor session state reported by CallToActionGroup to hosts that
 * guard their own primary actions (e.g. a property drawer Save button).
 *
 * The group keeps the add/edit form state internal; hosts learn about it
 * through `onEditorStateChange` so unconfirmed form changes can never be
 * silently discarded by an outer action.
 */
export interface ICallToActionGroupEditorState {
  /** The inline add/edit form is currently open. */
  open: boolean;
  /**
   * The open form holds field changes that have not been confirmed or
   * cancelled yet. Always `false` while `open` is `false`.
   */
  dirty: boolean;
}