import * as React from 'react';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconBraces } from './Icons';

export const RichTextEditorSourceCodeControl: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className, style }) => {
  const { labels, editor } = useRichTextEditorContext();

  const handleClick = React.useCallback(() => {
    if (!editor) return;
    const htmlContent = editor.getHTML();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const storage = editor.storage as any;
    const isSourceMode = storage?.sourceCode?.active;

    if (isSourceMode) {
      editor.commands.setContent(editor.getText());
      storage.sourceCode = { active: false };
    } else {
      editor.commands.setContent(`<pre><code>${htmlContent}</code></pre>`);
      storage.sourceCode = { active: true };
    }
  }, [editor]);

  return (
    <RichTextEditorControlBase
      icon={(iconProps) => <IconBraces {...iconProps} />}
      aria-label={labels.sourceCodeControlLabel}
      title={labels.sourceCodeControlLabel}
      onClick={handleClick}
      className={className}
      style={style}
    />
  );
};

RichTextEditorSourceCodeControl.displayName = 'RichTextEditorSourceCodeControl';
