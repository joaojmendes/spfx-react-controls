import { useEditor } from '@tiptap/react';
import type { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Superscript from '@tiptap/extension-superscript';
import SubScript from '@tiptap/extension-subscript';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import { Link, getTaskListExtension, TableKit } from './extensions';
import { RichTextEditorResizableImage } from './RichTextEditorResizableImage';

export interface IUseRichTextEditorOptions {
  /** Initial HTML content for the editor */
  content?: string;
  /** Placeholder text displayed when the editor is empty */
  placeholder?: string;
  /** Whether the editor content is editable @default true */
  editable?: boolean;
}

/**
 * Creates a fully configured RichTextEditor instance with all built-in
 * extensions pre-loaded. Clients only need to declare which toolbar
 * controls to render — no TipTap imports required.
 *
 * @example
 * ```tsx
 * import { RichTextEditor, useRichTextEditor } from '@spteck/spfx-react-controls';
 *
 * const MyEditor = () => {
 *   const editor = useRichTextEditor({ content: '<p>Hello!</p>' });
 *   return (
 *     <RichTextEditor editor={editor}>
 *       <RichTextEditor.Toolbar>
 *         <RichTextEditor.ControlsGroup>
 *           <RichTextEditor.Bold />
 *           <RichTextEditor.Italic />
 *         </RichTextEditor.ControlsGroup>
 *       </RichTextEditor.Toolbar>
 *       <RichTextEditor.Content />
 *     </RichTextEditor>
 *   );
 * };
 * ```
 */
export function useRichTextEditor(options: IUseRichTextEditorOptions = {}): Editor | null {
  const { content, placeholder, editable = true } = options;

  return useEditor({
    editable,
    extensions: [
      // StarterKit bundles link and underline in v3 — disable them to avoid
      // duplicate extension registration, which causes silent schema failures.
      StarterKit.configure({ link: false, underline: false }),
      Underline,
      // Custom Link adds Mod-K shortcut to open the link editor popover.
      Link,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Superscript,
      SubScript,
      Highlight,
      TextStyle,
      Color,
      FontFamily,
      RichTextEditorResizableImage,
      TaskList,
      // Extended TaskItem adds Mod-] / Mod-[ indent shortcuts.
      getTaskListExtension(TaskItem).configure({ nested: true }),
      TableKit.configure({ table: { resizable: true } }),
      Placeholder.configure({ placeholder: placeholder ?? '' }),
    ],
    content,
  });
}
