import { useEditor } from '@tiptap/react';
import type { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import Highlight from '@tiptap/extension-highlight';
import { FontSize, TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import { TableKit } from '../RichTextEditor/extensions';
import { Link, getTaskListExtension } from '../RichTextEditor/extensions';
import { RichTextEditorResizableImage } from '../RichTextEditor/RichTextEditorResizableImage';
import { TextControlTableView } from './TextControlTableView';
import { TextControlAttributesExtension } from './textControlExtensions';

export interface UseTextControlEditorOptions {
  content?: string;
  placeholder?: string;
  editable: boolean;
}

export const useTextControlEditor = ({
  content,
  placeholder,
  editable,
}: UseTextControlEditorOptions): Editor | null => useEditor({
  immediatelyRender: false,
  editable,
  content,
  extensions: [
    StarterKit.configure({ link: false, underline: false }),
    Underline,
    Link,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Superscript,
    Subscript,
    Highlight.configure({ multicolor: true }),
    TextStyle,
    FontSize,
    Color,
    FontFamily,
    TextControlAttributesExtension,
    RichTextEditorResizableImage.configure({ allowBase64: true }),
    TaskList,
    getTaskListExtension(TaskItem).configure({ nested: true }),
    TableKit.configure({ table: { resizable: true, View: TextControlTableView } }),
    Placeholder.configure({ placeholder: placeholder ?? '' }),
  ],
});
