import * as React from 'react';
import { cx } from '@emotion/css';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import type { IRichTextEditorControlsGroupProps } from './IRichTextEditorProps';

export const RichTextEditorControlsGroup: React.FC<IRichTextEditorControlsGroupProps> = ({
  children,
  className,
  style,
}) => {
  const { variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);

  return (
    <div className={cx(styles.controlsGroup, className)} style={style} role="group">
      {children}
    </div>
  );
};

RichTextEditorControlsGroup.displayName = 'RichTextEditorControlsGroup';
