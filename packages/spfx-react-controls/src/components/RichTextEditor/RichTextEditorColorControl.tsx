import * as React from 'react';
import { cx } from '@emotion/css';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import type { IRichTextEditorColorControlProps } from './IRichTextEditorProps';

export const RichTextEditorColorControl: React.FC<IRichTextEditorColorControlProps> = ({
  color,
  className,
  style,
}) => {
  const { editor, labels, variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);

  const label =
    typeof labels.colorControlLabel === 'function'
      ? labels.colorControlLabel(color)
      : `${labels.colorControlLabel} ${color}`;

  return (
    <button
      type="button"
      className={cx(styles.control, className)}
      style={style}
      aria-label={label}
      title={label}
      onClick={() =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (editor?.chain().focus() as any).setColor(color).run()
      }
    >
      <span
        className={styles.colorSwatch}
        style={{ backgroundColor: color }}
      />
    </button>
  );
};

RichTextEditorColorControl.displayName = 'RichTextEditorColorControl';
