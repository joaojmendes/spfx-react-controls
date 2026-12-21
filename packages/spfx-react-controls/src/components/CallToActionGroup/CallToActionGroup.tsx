// @refresh reset
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  AddRegular,
  DeleteRegular,
  EditRegular,
} from '@fluentui/react-icons';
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
import { CallToActionGroupItemView } from './CallToActionGroupItemView';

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
 * In edit mode it exposes accessible add/edit/remove chrome, suppresses
 * navigation, and never fires host actions.
 */
export const CallToActionGroup: React.FC<ICallToActionGroupProps> = ({
  items,
  onChange,
  editable = false,
  alignment = 'start',
  fullWidthWhenNarrow = true,
  narrowThreshold = CALL_TO_ACTION_GROUP_NARROW_THRESHOLD,
  onAction,
  className,
  style,
}) => {
  const strings = useCallToActionGroupStrings();
  const styles = useCallToActionGroupStyles(alignment);
  const { rootRef, containerWidth } = useCallToActionGroupContainerWidth();
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [adding, setAdding] = React.useState(false);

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
      onChange?.(sanitized.filter((_, i) => i !== index));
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
      if (editable) return; // Never fire actions by accident while editing.
      if (!item.actionId || item.url) return;
      onAction?.(item.actionId, item);
    },
    [editable, onAction],
  );

  return (
    <div
      ref={rootRef}
      className={className}
      style={style}
      data-call-to-action-group={editable ? 'editable' : 'view'}
      data-narrow={narrow ? 'true' : 'false'}
    >
      <div className={styles.group(narrow, fullWidthWhenNarrow)} role="group">
        {sanitized.map((item) => (
          <CallToActionGroupItemView
            key={item.id}
            item={item}
            editable={editable}
            actionClassName={actionClassName}
            iconClassName={styles.icon}
            onDispatch={handleDispatch}
          />
        ))}
        {editable ? (
          <Button
            appearance="transparent"
            size="small"
            icon={<AddRegular />}
            aria-label={strings.add}
            disabled={formOpen || sanitized.length >= CALL_TO_ACTION_GROUP_MAX_ITEMS}
            onClick={() => {
              setEditingIndex(null);
              setAdding(true);
            }}
          />
        ) : null}
      </div>
      {editable ? (
        <div className={styles.editorList} role="list">
          {sanitized.map((item, index) => (
            <div key={item.id} className={styles.editorRow} role="listitem">
              <span className={styles.editorLabel}>{item.label}</span>
              <Button
                appearance="subtle"
                size="small"
                icon={<EditRegular />}
                aria-label={`${strings.edit}: ${item.label}`}
                disabled={formOpen && editingIndex !== index}
                onClick={() => {
                  setAdding(false);
                  setEditingIndex(index);
                }}
              />
              <Button
                appearance="subtle"
                size="small"
                icon={<DeleteRegular />}
                aria-label={`${strings.remove}: ${item.label}`}
                disabled={formOpen && editingIndex !== index}
                onClick={() => handleRemove(index)}
              />
            </div>
          ))}
        </div>
      ) : null}
      {editable && formOpen ? (
        <CallToActionGroupEditor
          strings={strings}
          initialItem={editingIndex !== null ? sanitized[editingIndex] : undefined}
          onCancel={() => {
            setAdding(false);
            setEditingIndex(null);
          }}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
};
