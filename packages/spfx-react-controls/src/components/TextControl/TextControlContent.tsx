import * as React from 'react';
import { EditorContent } from '@tiptap/react';
import { Stack } from '../stack';
import { useTextControlStyles } from './useTextControlStyles';
import type { TextControlContentProps } from './TextControl.types';

export const TextControlContent: React.FC<TextControlContentProps> = ({
  editor,
  editable,
  className,
  style,
  contentBackground,
  fontFamily,
  minHeight,
  maxHeight,
}) => {
  const styles = useTextControlStyles();

  return (
    <Stack
      className={`${styles.content} ${className ?? ''}`}
      role={editable ? 'textbox' : 'document'}
      aria-multiline={editable ? true : undefined}
      data-editable={editable}
      data-text-control-scroll-container=""
      style={{
        ...style,
        ...(contentBackground ? { backgroundColor: contentBackground } : {}),
        ...(fontFamily ? { fontFamily } : {}),
        ...(minHeight !== undefined ? { minHeight } : {}),
        ...(maxHeight !== undefined ? { maxHeight } : {}),
      }}
    >
      <EditorContent editor={editor} />
    </Stack>
  );
};

TextControlContent.displayName = 'TextControlContent';
