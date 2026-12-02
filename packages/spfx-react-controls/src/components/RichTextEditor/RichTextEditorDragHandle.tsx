import * as React from 'react';
import { cx } from '@emotion/css';
import { DragHandle } from '@tiptap/extension-drag-handle-react';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { IconGripVertical } from './Icons';
import type { IRichTextEditorDragHandleProps } from './IRichTextEditorProps';

/**
 * A drag handle that appears on hover to let users drag-and-drop any block
 * in the editor. Place it as a sibling of `RichTextEditor.Content`.
 *
 * @example
 * <RichTextEditor editor={editor}>
 *   <RichTextEditor.Toolbar>…</RichTextEditor.Toolbar>
 *   <RichTextEditor.DragHandle />
 *   <RichTextEditor.Content />
 * </RichTextEditor>
 */
export const RichTextEditorDragHandle: React.FC<IRichTextEditorDragHandleProps> = ({
  nested = false,
  onNodeChange,
  className,
  style,
}) => {
  const { editor, variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const isSubtle = variant === 'subtle';
  const iconSize = isSubtle ? '14px' : '16px';

  if (!editor) return null;

  return (
    <DragHandle editor={editor} nested={nested} onNodeChange={onNodeChange}>
      <div className={cx(styles.dragHandle, className)} style={style}>
        <IconGripVertical style={{ width: iconSize, height: iconSize }} />
      </div>
    </DragHandle>
  );
};

RichTextEditorDragHandle.displayName = 'RichTextEditorDragHandle';
