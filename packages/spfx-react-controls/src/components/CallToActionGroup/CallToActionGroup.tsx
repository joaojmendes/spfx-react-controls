// @refresh reset
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { AddRegular } from '@fluentui/react-icons';
import type { ICallToActionItem } from './ICallToActionItem';
import type { ICallToActionGroupProps } from './ICallToActionGroupProps';
import {
  CALL_TO_ACTION_GROUP_MAX_ITEMS,
  CALL_TO_ACTION_GROUP_NARROW_THRESHOLD,
  sanitizeCallToActionItems,
} from './CallToActionGroupValidation';
import { useCallToActionGroupContainerWidth } from './useCallToActionGroupContainerWidth';
import { useCallToActionGroupStyles } from './useCallToActionGroupStyles';
import { useCallToActionGroupStrings } from '../../hooks/useLocalizationStrings';
import { CallToActionGroupEditor } from './CallToActionGroupEditor';
import { CallToActionGroupEditorList } from './CallToActionGroupEditorList';
import { CallToActionGroupItemView } from './CallToActionGroupItemView';
import { duplicateCallToActionItem } from './CallToActionGroupEditorOperations';

/**
 * CallToActionGroup — an ordered, serializable set of call-to-action
 * buttons and links composed from Fluent UI v9 primitives.
 *
 * Visual presentation is separate from action behavior:
 * - items with a `url` navigate through semantic anchors (a Fluent-button
 *   look does not turn navigation into a `<button>`) and never dispatch the
 *   host action;
 * - buttons without `url` dispatch their host-owned `actionId` exactly once
 *   per activation; the control never derives an identifier from the item
 *   id or the URL.
 *
 * The control is container-aware (ResizeObserver on the rendered element,
 * not the viewport) and never embeds HTML, scripts, or callbacks in items.
 * In edit mode it renders a section layout — a header with the localized
 * group title on the start edge and the labeled Add button on the end edge,
 * with the reorder/remove/duplicate item list below — suppresses navigation,
 * never fires host actions, and scrolls the newly opened editor form into
 * view inside scrollable hosts.
 */
export const CallToActionGroup: React.FC<ICallToActionGroupProps> = ({
  items,
  onChange,
  editable = false,
  interactionDisabled = false,
  alignment = 'start',
  fullWidthWhenNarrow = true,
  narrowThreshold = CALL_TO_ACTION_GROUP_NARROW_THRESHOLD,
  onAction,
  onEditorStateChange,
  className,
  style,
}) => {
  const strings = useCallToActionGroupStrings();
  const styles = useCallToActionGroupStyles(alignment);
  const { rootRef, containerWidth } = useCallToActionGroupContainerWidth();
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [adding, setAdding] = React.useState(false);
  // Dirty flag of the open inline form, reported upward so hosts can guard
  // their own primary actions (e.g. a drawer Save) against silently
  // discarding unconfirmed edits.
  const [editorDirty, setEditorDirty] = React.useState(false);
  const handleEditorDirtyChange = React.useCallback(
    (dirty: boolean) => setEditorDirty(dirty),
    [],
  );
  const editorRef = React.useRef<HTMLDivElement>(null);

  const sanitized = React.useMemo(
    () => sanitizeCallToActionItems(items),
    [items],
  );

  const narrow =
    fullWidthWhenNarrow === true &&
    containerWidth !== null &&
    containerWidth < narrowThreshold;

  const formOpen = adding || editingIndex !== null;

  const actionClassName = styles.action(narrow, fullWidthWhenNarrow);

  const handleRemove = React.useCallback(
    (index: number) => {
      setEditingIndex(null);
      setAdding(false);
      setEditorDirty(false);
      onChange?.(sanitized.filter((_, i) => i !== index));
    },
    [onChange, sanitized],
  );

  const handleReorder = React.useCallback(
    (nextItems: ICallToActionItem[]) => {
      setEditingIndex(null);
      setAdding(false);
      setEditorDirty(false);
      onChange?.(nextItems);
    },
    [onChange],
  );

  const handleDuplicate = React.useCallback(
    (index: number) => {
      setEditingIndex(null);
      setAdding(false);
      setEditorDirty(false);
      // Never exceed the collection limit while editing.
      if (sanitized.length >= CALL_TO_ACTION_GROUP_MAX_ITEMS) return;
      onChange?.(duplicateCallToActionItem(sanitized, index));
    },
    [onChange, sanitized],
  );

  const handleConfirm = React.useCallback(
    (item: ICallToActionItem) => {
      const result =
        adding || editingIndex === null
          ? sanitized.length >= CALL_TO_ACTION_GROUP_MAX_ITEMS
            ? sanitized
            : [...sanitized, item]
          : sanitized.map((current, i) => (i === editingIndex ? item : current));
      setEditingIndex(null);
      setAdding(false);
      setEditorDirty(false);
      onChange?.(result);
    },
    [adding, editingIndex, onChange, sanitized],
  );

  /**
   * Host-owned action dispatch. Only called by button items that carry a
   * host `actionId` and have no `url`; URL navigation never reaches here.
   */
  const handleDispatch = React.useCallback(
    (item: ICallToActionItem) => {
      // Never fire actions by accident while editing or when interaction is
      // suppressed — even if a caller bypasses the disabled rendering.
      if (editable || interactionDisabled) return;
      if (!item.actionId || item.url) return;
      onAction?.(item.actionId, item);
    },
    [editable, interactionDisabled, onAction],
  );

  // Bring the inline editor form into view when it opens: hosts render the
  // control inside scrollable containers (property drawers/panes, cards)
  // where a newly opened form below the fold would otherwise stay hidden.
  // `block: 'nearest'` scrolls every scrollable ancestor only as far as
  // needed and never moves the page when the form is already visible.
  React.useEffect(() => {
    if (!formOpen) return;
    editorRef.current?.scrollIntoView({ block: 'nearest' });
  }, [formOpen]);

  // Report the inline editor session to the host on every transition
  // (including the initial mount) so hosts can gate their own actions.
  // View mode has no inline form, so nothing is ever reported there.
  React.useEffect(() => {
    if (!editable) return;
    onEditorStateChange?.({ open: formOpen, dirty: editorDirty });
  }, [formOpen, editorDirty, editable, onEditorStateChange]);

  return (
    <div
      ref={rootRef}
      className={className}
      style={style}
      data-call-to-action-group={
        editable ? 'editable' : interactionDisabled ? 'disabled' : 'view'
      }
      data-narrow={narrow ? 'true' : 'false'}
    >
      {editable ? (
        // Edit-mode section layout: one header row with the group title on
        // the start edge and the labeled Add button on the end edge; the
        // defined actions list renders below the header. The action button
        // row is not rendered in edit mode — the list is the surface.
        <div className={styles.editorHeader} data-test-id="call-to-action-group-header">
          <span className={styles.editorHeaderTitle}>{strings.groupTitle}</span>
          <Button
            className={styles.addButton}
            appearance="primary"
            size="medium"
            icon={<AddRegular />}
            disabled={formOpen || sanitized.length >= CALL_TO_ACTION_GROUP_MAX_ITEMS}
            onClick={() => {
              setEditingIndex(null);
              setAdding(true);
            }}
          >
            {strings.add}
          </Button>
        </div>
      ) : null}
      {!editable ? (
        <div className={styles.group(narrow, fullWidthWhenNarrow)} role="group">
          {sanitized.map((item) => (
            <CallToActionGroupItemView
              key={item.id}
              item={item}
              editable={editable}
              interactionDisabled={interactionDisabled}
              actionClassName={actionClassName}
              iconClassName={styles.icon}
              onDispatch={handleDispatch}
            />
          ))}
        </div>
      ) : null}
      {editable ? (
        <CallToActionGroupEditorList
          items={sanitized}
          editingIndex={editingIndex}
          formOpen={formOpen}
          dragLabel={(label) =>
            strings.dragHandle.replace('{0}', label)
          }
          duplicateLabel={(label) => `${strings.duplicate}: ${label}`}
          editLabel={(label) => `${strings.edit}: ${label}`}
          removeLabel={(label) => `${strings.remove}: ${label}`}
          onReorder={handleReorder}
          onDuplicate={handleDuplicate}
          onEdit={(index) => {
            setAdding(false);
            setEditingIndex(index);
          }}
          onRemove={handleRemove}
        />
      ) : null}
      {editable && formOpen ? (
        <div ref={editorRef}>
          <CallToActionGroupEditor
            strings={strings}
            initialItem={editingIndex !== null ? sanitized[editingIndex] : undefined}
            onCancel={() => {
              setAdding(false);
              setEditingIndex(null);
              setEditorDirty(false);
            }}
            onConfirm={handleConfirm}
            onDirtyChange={handleEditorDirtyChange}
            actionClassName={actionClassName}
          />
        </div>
      ) : null}
    </div>
  );
};
