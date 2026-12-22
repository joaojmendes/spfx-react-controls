import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { ReOrderDotsVertical20Regular } from '@fluentui/react-icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ICallToActionGroupSortableRowProps } from './ICallToActionGroupSortableRowProps';

/**
 * One sortable row in the CallToActionGroup edit-mode item list: a drag
 * handle (pointer + keyboard via dnd-kit sensors) plus the row content.
 * Mirrors the established FieldCollectionData sortable row pattern.
 */
export const CallToActionGroupSortableRow = React.memo(function CallToActionGroupSortableRow(
  props: ICallToActionGroupSortableRowProps,
): React.ReactElement {
  const { rowId, dragDisabled, dragLabel, styles, children } = props;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowId, disabled: dragDisabled });

  return (
    <div
      ref={setNodeRef}
      role="listitem"
      className={isDragging ? styles.editorRowDragging : styles.editorRow}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <Button
        ref={setActivatorNodeRef as React.Ref<HTMLButtonElement>}
        appearance="subtle"
        size="small"
        icon={<ReOrderDotsVertical20Regular aria-hidden={true} />}
        aria-label={dragLabel}
        disabled={dragDisabled}
        {...attributes}
        {...listeners}
      />
      {children}
    </div>
  );
});