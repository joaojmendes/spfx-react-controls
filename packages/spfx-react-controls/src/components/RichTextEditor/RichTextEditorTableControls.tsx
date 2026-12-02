import * as React from 'react';
import { useEditorState } from '@tiptap/react';
import { useRichTextEditorContext } from './RichTextEditorContext';

/**
 * Renders children only when the editor cursor is inside a table.
 * Use this wrapper to show table action controls (add/remove columns/rows, merge cells, etc.)
 * contextually, and keep the toolbar uncluttered when no table is active.
 *
 * ```tsx
 * <RichTextEditor.Toolbar>
 *   <RichTextEditor.ControlsGroup>
 *     <RichTextEditor.InsertTable />
 *   </RichTextEditor.ControlsGroup>
 *   <RichTextEditor.TableActiveControls>
 *     <RichTextEditor.ControlsGroup>
 *       <RichTextEditor.DeleteTable />
 *       <RichTextEditor.AddColumnBefore />
 *       <RichTextEditor.AddColumnAfter />
 *       <RichTextEditor.DeleteColumn />
 *     </RichTextEditor.ControlsGroup>
 *   </RichTextEditor.TableActiveControls>
 * </RichTextEditor.Toolbar>
 * ```
 */
export const RichTextEditorTableControls: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { editor } = useRichTextEditorContext();

  const isTableActive = useEditorState({
    editor,
    selector: (ctx) => ctx.editor?.isActive('table') ?? false,
  });

  if (!isTableActive) {
    return null;
  }

  return <>{children}</>;
};

RichTextEditorTableControls.displayName = 'RichTextEditorTableControls';
