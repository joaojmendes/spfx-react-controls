import { Editor } from '@tiptap/core';
import { FontSize, TextStyle } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';
import { Schema, type Mark, type Node as ProseMirrorNode } from '@tiptap/pm/model';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import { describe, expect, it, vi } from 'vitest';
import { applyFontSize, getCurrentFontSize } from './textControlHelpers';

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: {
      attrs: { textSpacing: { default: null } },
      content: 'inline*',
      group: 'block',
    },
    heading: {
      attrs: {
        level: { default: 1 },
        textSpacing: { default: null },
      },
      content: 'inline*',
      group: 'block',
    },
    text: { group: 'inline' },
  },
  marks: {
    textStyle: {
      attrs: { fontSize: { default: null } },
    },
  },
});

const findTextRange = (doc: ProseMirrorNode, text: string): { from: number; to: number } => {
  let range: { from: number; to: number } | null = null;
  doc.descendants((node, position) => {
    if (node.isText && node.text === text) {
      range = { from: position, to: position + node.nodeSize };
      return false;
    }
    return true;
  });
  if (!range) throw new Error(`Text not found: ${text}`);
  return range;
};

const createEditor = (
  doc: ProseMirrorNode,
  selection: TextSelection,
  storedMarks?: readonly Mark[],
): Editor => {
  let state = EditorState.create({ schema, doc, selection });
  if (storedMarks) state = state.apply(state.tr.setStoredMarks([...storedMarks]));
  return { state } as Editor;
};

describe('TextControl font-size helpers', () => {
  it('reports the inherited Heading 1 size when no inline size exists', () => {
    const doc = schema.node('doc', null, [
      schema.node('heading', { level: 1 }, schema.text('Heading')),
    ]);
    const range = findTextRange(doc, 'Heading');
    const editor = createEditor(doc, TextSelection.create(doc, range.from, range.to));

    expect(getCurrentFontSize(editor)).toBe('32px');
  });

  it('reports an explicit inline size for selected text', () => {
    const fontSizeMark = schema.mark('textStyle', { fontSize: '14px' });
    const doc = schema.node('doc', null, [
      schema.node('paragraph', null, schema.text('Small', [fontSizeMark])),
    ]);
    const range = findTextRange(doc, 'Small');
    const editor = createEditor(doc, TextSelection.create(doc, range.from, range.to));

    expect(getCurrentFontSize(editor)).toBe('14px');
  });

  it('returns an empty value for a mixed-size selection', () => {
    const doc = schema.node('doc', null, [
      schema.node('heading', { level: 1 }, schema.text('Heading')),
      schema.node('paragraph', null, schema.text('Body')),
    ]);
    const heading = findTextRange(doc, 'Heading');
    const body = findTextRange(doc, 'Body');
    const editor = createEditor(doc, TextSelection.create(doc, heading.from, body.to));

    expect(getCurrentFontSize(editor)).toBe('');
  });

  it('reports the stored size at a collapsed cursor', () => {
    const fontSizeMark = schema.mark('textStyle', { fontSize: '24px' });
    const doc = schema.node('doc', null, [
      schema.node('paragraph', null, schema.text('Body')),
    ]);
    const range = findTextRange(doc, 'Body');
    const editor = createEditor(doc, TextSelection.create(doc, range.from), [fontSizeMark]);

    expect(getCurrentFontSize(editor)).toBe('24px');
  });

  it('uses the registered font-size command for the preserved editor selection', () => {
    const run = vi.fn(() => true);
    const chain = {
      focus: vi.fn(() => chain),
      setFontSize: vi.fn(() => chain),
      run,
    };
    const editor = { chain: vi.fn(() => chain) } as unknown as Editor;

    applyFontSize(editor, '20px');

    expect(chain.focus).toHaveBeenCalledOnce();
    expect(chain.setFontSize).toHaveBeenCalledWith('20px');
    expect(run).toHaveBeenCalledOnce();
  });

  it('renders the selected size as a text-style mark in the editor document', () => {
    const editor = new Editor({
      element: null,
      extensions: [StarterKit, TextStyle, FontSize],
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Selected text' }],
          },
        ],
      },
    });
    editor.commands.setTextSelection({ from: 1, to: 14 });

    applyFontSize(editor, '20px');

    expect(editor.getJSON()).toMatchObject({
      content: [
        {
          content: [
            {
              marks: [{ type: 'textStyle', attrs: { fontSize: '20px' } }],
              text: 'Selected text',
            },
          ],
        },
      ],
    });
    editor.destroy();
  });
});
