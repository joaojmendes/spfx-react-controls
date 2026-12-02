import * as React from 'react';
import { cx } from '@emotion/css';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import type { IRichTextEditorToolbarProps } from './IRichTextEditorProps';

export const RichTextEditorToolbar: React.FC<IRichTextEditorToolbarProps> = ({
  sticky = false,
  stickyOffset = 0,
  children,
  className,
  style,
}) => {
  const { variant, labels } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);

  return (
    <div
      className={cx(styles.toolbar, sticky && styles.toolbarSticky, className)}
      style={sticky ? { ...style, top: stickyOffset } : style}
      role="toolbar"
      aria-label={labels.toolbarAriaLabel}
    >
      {children}
    </div>
  );
};

RichTextEditorToolbar.displayName = 'RichTextEditorToolbar';
