import * as React from 'react';
import { cx } from '@emotion/css';
import { EditorContent } from '@tiptap/react';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { renderContentAsEmailHtml } from './renderContentAsEmailHtml';
import type { IRichTextEditorContentProps } from './IRichTextEditorProps';

export const RichTextEditorContent: React.FC<IRichTextEditorContentProps> = ({
  className,
  style,
}) => {
  const {
    editor,
    withTypographyStyles,
    variant,
    onContentChange,
    onFocus,
    onBlur,
    onCreate,
    onSelectionChange,
    fontFamily,
    bgColor,
    showTableColumnLines,
    showTableRowLines,
    onGetContentAsEmailHtml,
  } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);

  // Keep stable refs so event handlers always call the latest callback
  const onContentChangeRef = React.useRef(onContentChange);
  const onFocusRef = React.useRef(onFocus);
  const onBlurRef = React.useRef(onBlur);
  const onCreateRef = React.useRef(onCreate);
  const onSelectionChangeRef = React.useRef(onSelectionChange);
  const onGetContentAsEmailHtmlRef = React.useRef(onGetContentAsEmailHtml);

  React.useEffect(() => { onContentChangeRef.current = onContentChange; }, [onContentChange]);
  React.useEffect(() => { onFocusRef.current = onFocus; }, [onFocus]);
  React.useEffect(() => { onBlurRef.current = onBlur; }, [onBlur]);
  React.useEffect(() => { onCreateRef.current = onCreate; }, [onCreate]);
  React.useEffect(() => { onSelectionChangeRef.current = onSelectionChange; }, [onSelectionChange]);
  React.useEffect(() => { onGetContentAsEmailHtmlRef.current = onGetContentAsEmailHtml; }, [onGetContentAsEmailHtml]);

  React.useEffect(() => {
    if (!editor) return;

    const handleUpdate = (): void => {
      onContentChangeRef.current?.(editor.getHTML(), editor.getJSON() as Record<string, unknown>);
      if (onGetContentAsEmailHtmlRef.current) {
        onGetContentAsEmailHtmlRef.current(renderContentAsEmailHtml(editor.getHTML()));
      }
    };
    const handleFocus = ({ event }: { event: FocusEvent }): void => {
      onFocusRef.current?.(event);
    };
    const handleBlur = ({ event }: { event: FocusEvent }): void => {
      onBlurRef.current?.(event);
    };
    const handleCreate = (): void => {
      onCreateRef.current?.();
      // Fire email HTML on creation so the initial content is available immediately.
      if (onGetContentAsEmailHtmlRef.current) {
        onGetContentAsEmailHtmlRef.current(renderContentAsEmailHtml(editor.getHTML()));
      }
    };
    const handleSelectionUpdate = (): void => {
      onSelectionChangeRef.current?.();
    };

    editor.on('update', handleUpdate);
    editor.on('focus', handleFocus);
    editor.on('blur', handleBlur);
    editor.on('create', handleCreate);
    editor.on('selectionUpdate', handleSelectionUpdate);

    return () => {
      editor.off('update', handleUpdate);
      editor.off('focus', handleFocus);
      editor.off('blur', handleBlur);
      editor.off('create', handleCreate);
      editor.off('selectionUpdate', handleSelectionUpdate);
    };
  }, [editor]);

  return (
    <div
      className={cx(
        styles.content,
        withTypographyStyles && styles.typography,
        !showTableColumnLines && styles.tableHideColumnLines,
        !showTableRowLines && styles.tableHideRowLines,
        className
      )}
      style={{
        ...style,
        ...(fontFamily ? { fontFamily } : {}),
        ...(bgColor ? { backgroundColor: bgColor } : {}),
      }}
    >
      <EditorContent editor={editor} />
    </div>
  );
};

RichTextEditorContent.displayName = 'RichTextEditorContent';
