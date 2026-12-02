import { TableView } from '@tiptap/extension-table';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import type { EditorView } from '@tiptap/pm/view';
import {
  normalizeTextControlTableAccent,
  normalizeTextControlTableAlignment,
  normalizeTextControlTableBorderColor,
  normalizeTextControlTableBorderLineStyle,
  normalizeTextControlTableBorderStyle,
  normalizeTextControlTableBorderWeight,
  normalizeTextControlTableStyle,
} from './textControlTableHelpers';

interface TextControlTableDomAttribute {
  attribute: string;
  nodeAttribute: string;
  normalize: (value: unknown) => string;
}

const TEXT_CONTROL_TABLE_DOM_ATTRIBUTES: readonly TextControlTableDomAttribute[] = [
  {
    attribute: 'data-border-style',
    nodeAttribute: 'borderStyle',
    normalize: normalizeTextControlTableBorderStyle,
  },
  {
    attribute: 'data-border-weight',
    nodeAttribute: 'borderWeight',
    normalize: normalizeTextControlTableBorderWeight,
  },
  {
    attribute: 'data-border-line-style',
    nodeAttribute: 'borderLineStyle',
    normalize: normalizeTextControlTableBorderLineStyle,
  },
  {
    attribute: 'data-border-color',
    nodeAttribute: 'borderColor',
    normalize: normalizeTextControlTableBorderColor,
  },
  {
    attribute: 'data-table-style',
    nodeAttribute: 'tableStyle',
    normalize: normalizeTextControlTableStyle,
  },
  {
    attribute: 'data-table-accent',
    nodeAttribute: 'tableAccent',
    normalize: normalizeTextControlTableAccent,
  },
  {
    attribute: 'data-table-alignment',
    nodeAttribute: 'tableAlignment',
    normalize: normalizeTextControlTableAlignment,
  },
];

export class TextControlTableView extends TableView {
  public constructor(
    node: ProseMirrorNode,
    cellMinWidth: number,
    view: EditorView,
    htmlAttributes: Record<string, unknown> = {},
  ) {
    super(node, cellMinWidth, view, htmlAttributes);
    this.synchronizeTableAttributes(node);
  }

  public update(node: ProseMirrorNode): boolean {
    const updated = super.update(node);
    if (updated) this.synchronizeTableAttributes(node);
    return updated;
  }

  private synchronizeTableAttributes(node: ProseMirrorNode): void {
    TEXT_CONTROL_TABLE_DOM_ATTRIBUTES.forEach(({ attribute, nodeAttribute, normalize }) => {
      this.table.setAttribute(attribute, normalize(node.attrs[nodeAttribute]));
    });

    const alternativeText = node.attrs.alternativeText;
    if (typeof alternativeText === 'string' && alternativeText.trim()) {
      this.table.setAttribute('aria-label', alternativeText.trim());
    } else {
      this.table.removeAttribute('aria-label');
    }
  }
}
