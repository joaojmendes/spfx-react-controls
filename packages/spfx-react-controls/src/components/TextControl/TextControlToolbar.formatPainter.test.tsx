// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Editor } from "@tiptap/core";
import {
  FluentProvider,
  webLightTheme,
} from "@fluentui/react-components";
import { afterEach, describe, expect, it } from "vitest";
import type { TextControlToolbarOptions } from "./TextControl.types";
import { TextControlToolbar } from "./TextControlToolbar";
import { useTextControlEditor } from "./useTextControlEditor";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const EDITOR_CONTENT = "<p><strong>Bold</strong> plain text</p>";

interface FormatPainterHarnessProps {
  editable?: boolean;
  toolbarOptions?: TextControlToolbarOptions;
  onEditorReady?: (editor: Editor) => void;
}

const FormatPainterHarness: React.FC<FormatPainterHarnessProps> = ({
  editable = true,
  toolbarOptions,
  onEditorReady,
}) => {
  const editor = useTextControlEditor({
    editable,
    content: EDITOR_CONTENT,
  });

  React.useEffect(() => {
    if (editor) onEditorReady?.(editor);
  }, [editor, onEditorReady]);

  return (
    <FluentProvider theme={webLightTheme}>
      {editor && (
        <TextControlToolbar
          editor={editor}
          editable={editable}
          toolbarOptions={toolbarOptions}
        />
      )}
    </FluentProvider>
  );
};

const mountedRoots: Root[] = [];

const mountHarness = async (
  props: FormatPainterHarnessProps = {},
): Promise<{ current: Editor | null }> => {
  const editorRef: { current: Editor | null } = { current: null };
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  mountedRoots.push(root);

  await React.act(async () => {
    root.render(
      <FormatPainterHarness
        {...props}
        onEditorReady={(nextEditor) => {
          editorRef.current = nextEditor;
        }}
      />,
    );
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  });

  return editorRef;
};

afterEach(async () => {
  await React.act(async () => {
    mountedRoots.splice(0).forEach((root) => root.unmount());
  });
  document.body.replaceChildren();
});

const getPainterButton = (): HTMLButtonElement | null =>
  document.querySelector<HTMLButtonElement>(
    'button[aria-label="Format painter"]',
  );

const findTextRange = (editor: Editor, needle: string): { from: number; to: number } => {
  let found: { from: number; to: number } | null = null;
  editor.state.doc.descendants((node, position) => {
    if (found !== null || !node.isText || !node.text?.includes(needle)) return true;
    const start = position + node.text.indexOf(needle);
    found = { from: start, to: start + needle.length };
    return false;
  });
  // The callback's `found` narrowing does not carry into this check.
  const result: { from: number; to: number } | null = found;
  if (result === null) throw new Error(`Text "${needle}" not found in the editor`);
  return result;
};

const selectRange = (editor: Editor, needle: string): void => {
  const range = findTextRange(editor, needle);
  editor.commands.setTextSelection(range);
};

const clickAndFlush = async (element: Element): Promise<void> => {
  await React.act(async () => {
    (element as HTMLElement).click();
    await new Promise((resolve) => window.setTimeout(resolve, 20));
  });
};

describe("TextControlToolbar format painter", () => {
  it("replaces target formatting when the copied snapshot lacks it", async () => {
    const editorRef = await mountHarness();
    const editor = editorRef.current;
    if (!editor) throw new Error("Editor was not created");

    // "plain" (outside the bold <strong>) keeps only italic;
    // bold/color/highlight/size are absent from the snapshot.
    await React.act(async () => {
      selectRange(editor, "plain");
      editor.chain().focus().setMark("italic").run();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    const copyButton = getPainterButton();
    if (!copyButton) throw new Error("Format painter button not found");
    await clickAndFlush(copyButton);

    // Target starts with every formatting the snapshot lacks.
    await React.act(async () => {
      selectRange(editor, "text");
      editor
        .chain()
        .focus()
        .setMark("bold")
        .setColor("rgb(255, 0, 0)")
        .setHighlight({ color: "rgb(0, 0, 255)" })
        .setFontSize("24px")
        .run();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    expect(editor.isActive("italic")).toBe(true);
    expect(editor.isActive("bold")).toBe(false);
    expect(editor.getAttributes("textStyle").color ?? null).toBeNull();
    expect(editor.getAttributes("textStyle").fontSize ?? null).toBeNull();
    expect(editor.getAttributes("highlight").color ?? null).toBeNull();
  });

  it("copies character formatting and pastes it onto another selection", async () => {
    const editorRef = await mountHarness();
    const editor = editorRef.current;
    if (!editor) throw new Error("Editor was not created");

    await React.act(async () => {
      selectRange(editor, "Bold");
      editor
        .chain()
        .focus()
        .setMark("bold")
        .setColor("rgb(255, 0, 0)")
        .setHighlight({ color: "rgb(0, 0, 255)" })
        .setFontSize("24px")
        .run();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    const painter = getPainterButton();
    if (!painter) throw new Error("Format painter button not found");

    await clickAndFlush(painter);

    await React.act(async () => {
      selectRange(editor, "plain");
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });
    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    expect(editor.isActive("bold")).toBe(true);
    expect(editor.getAttributes("textStyle").color).toBe("rgb(255, 0, 0)");
    expect(editor.getAttributes("highlight").color).toBe("rgb(0, 0, 255)");
    expect(editor.getAttributes("textStyle").fontSize).toBe("24px");
  });

  it("keeps the highlight applied when the same snapshot is pasted repeatedly", async () => {
    const editorRef = await mountHarness();
    const editor = editorRef.current;
    if (!editor) throw new Error("Editor was not created");

    await React.act(async () => {
      selectRange(editor, "Bold");
      editor
        .chain()
        .focus()
        .setColor("rgb(0, 128, 0)")
        .setHighlight({ color: "rgb(0, 128, 0)" })
        .run();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    const painter = getPainterButton();
    if (!painter) throw new Error("Format painter button not found");
    await clickAndFlush(painter);
    // Re-query: the ToggleButton re-renders after the snapshot state updates.
    const painterAfterCopy = getPainterButton();
    if (!painterAfterCopy) throw new Error("Format painter button not found");

    await React.act(async () => {
      selectRange(editor, "plain");
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });
    await clickAndFlush(painterAfterCopy);
    // Paste the same snapshot again: the highlight must remain applied
    // instead of toggling back off.
    const secondPasteButton = getPainterButton();
    if (!secondPasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(secondPasteButton);

    expect(editor.getAttributes("highlight").color).toBe("rgb(0, 128, 0)");
    expect(editor.getAttributes("textStyle").color).toBe("rgb(0, 128, 0)");
  });

  it("hides the format painter button when showFormatPainter is false", async () => {
    await mountHarness({ toolbarOptions: { showFormatPainter: false } });
    expect(getPainterButton()).toBeNull();
  });

  it("disables pasting when editing is disabled", async () => {
    const editorRef = await mountHarness({ editable: false });
    const editor = editorRef.current;
    if (!editor) throw new Error("Editor was not created");

    await React.act(async () => {
      selectRange(editor, "Bold");
      editor.chain().setColor("rgb(255, 0, 0)").run();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    const painter = getPainterButton();
    if (!painter) throw new Error("Format painter button not found");
    await clickAndFlush(painter);

    const updated = getPainterButton();
    if (!updated) throw new Error("Format painter button not found");
    expect(updated.disabled).toBe(true);

    await React.act(async () => {
      selectRange(editor, "plain");
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });
    await clickAndFlush(updated);

    expect(editor.isActive("link")).toBe(false);
    expect(editor.getAttributes("textStyle").color).not.toBe("rgb(255, 0, 0)");
  });
});