import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { RichTextEditorResizableImageView } from './RichTextEditorResizableImageView';

/**
 * Extends TipTap's Image extension with:
 * - A `width` attribute that defaults to `'40%'` (medium size).
 * - A resizable NodeView: click the image to select it, then drag the
 *   bottom-right handle to resize it.
 *
 * Use this instead of `RichTextEditorImage` when you want drag-to-resize support.
 *
 * @example
 * ```tsx
 * import { RichTextEditorResizableImage } from '@spteck/spfx-react-controls';
 *
 * const editor = useEditor({
 *   extensions: [StarterKit, RichTextEditorResizableImage],
 * });
 *
 * // In the toolbar:
 * <RichTextEditor.ImageUpload />
 * ```
 */
export const RichTextEditorResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '40%',
        renderHTML: (attributes) => {
          if (!attributes.width) return {};
          return { style: `width: ${attributes.width}` };
        },
        parseHTML: (element) =>
          element.style.width || element.getAttribute('width') || '40%',
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      RichTextEditorResizableImageView as any,
    );
  },
});
