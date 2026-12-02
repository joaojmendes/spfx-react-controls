import * as React from 'react';
import type { Editor } from '@tiptap/core';
import { NodeViewWrapper } from '@tiptap/react';
import { tokens } from '@fluentui/react-components';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

interface ResizableImageViewProps {
  editor: Editor;
  node: {
    attrs: {
      src: string;
      alt?: string;
      title?: string;
      width: string;
    };
  };
  updateAttributes: (attrs: Record<string, unknown>) => void;
  selected: boolean;
}

export const RichTextEditorResizableImageView: React.FC<ResizableImageViewProps> = ({
  editor,
  node,
  updateAttributes,
  selected,
}) => {
  const { src, alt, title, width } = node.attrs;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const commonStrings = useCommonStrings();
  const [isEditable, setIsEditable] = React.useState(editor.isEditable);

  React.useEffect(() => {
    const handleEditorUpdate = (): void => {
      setIsEditable(editor.isEditable);
    };

    editor.on('update', handleEditorUpdate);
    return () => {
      editor.off('update', handleEditorUpdate);
    };
  }, [editor]);

  const isSelected = selected && isEditable;

  const handleResizeMouseDown = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isEditable) return;
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startWidth = containerRef.current?.offsetWidth ?? 200;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const newWidth = Math.max(60, startWidth + (moveEvent.clientX - startX));
        updateAttributes({ width: `${newWidth}px` });
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [isEditable, updateAttributes],
  );

  return (
    <NodeViewWrapper
      style={{
        display: 'block',
        lineHeight: 0,
        pointerEvents: isEditable ? 'auto' : 'none',
      }}
    >
      <div
        ref={containerRef}
        style={{
          display: 'inline-block',
          position: 'relative',
          width,
          maxWidth: '100%',
          lineHeight: 0,
          outline: isSelected
            ? `2px solid ${tokens.colorBrandStroke1}`
            : '2px solid transparent',
          borderRadius: tokens.borderRadiusSmall,
          cursor: 'default',
        }}
      >
        <img
          src={src}
          alt={alt ?? ''}
          title={title ?? undefined}
          style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 'inherit' }}
          draggable={false}
        />
        {isSelected && (
          <div
            onMouseDown={handleResizeMouseDown}
            title={commonStrings.dragToResize}
            style={{
              position: 'absolute',
              bottom: -5,
              right: -5,
              width: 10,
              height: 10,
              backgroundColor: tokens.colorBrandBackground,
              border: `2px solid ${tokens.colorNeutralBackground1}`,
              borderRadius: '50%',
              cursor: 'nwse-resize',
              zIndex: 10,
            }}
          />
        )}
      </div>
    </NodeViewWrapper>
  );
};
