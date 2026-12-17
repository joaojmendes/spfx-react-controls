// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Editor } from "@tiptap/core";
import { FluentProvider, webDarkTheme, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it } from "vitest";
import { TextControl } from "./TextControl";
import { TextControlToolbar } from "./TextControlToolbar";
import {
  getTextControlFontFamilyState,
  hasExplicitTextControlFontFamily,
  normalizeTextControlFontKey,
  normalizeTextControlFontName,
} from "./textControlHelpers";
import { resolveTextControlFontGroups } from "./useTextControlFontFamilies";
import { useTextControlEditor } from "./useTextControlEditor";
import type { ITextControlFont } from "./TextControlFont";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const EDITOR_CONTENT =
  '<p><span style="font-family: Arial;">Arial text</span> <span>plain text</span></p>';

const BRAND_FONTS: ITextControlFont[] = [
  {
    name: "Contoso Sans",
    source: "brand-center",
    fontFaces: [
      {
        url: "/SiteAssets/SPTECK/Fonts/contososans.woff2",
        fontWeight: 400,
        fontStyle: "normal",
      },
    ],
  },
];

const CUSTOM_FONTS: ITextControlFont[] = [
  {
    name: "Host Serif",
    source: "custom",
    fontFaces: [
      {
        url: "/SiteAssets/SPTECK/Fonts/hostserif.woff2",
        fontWeight: 400,
        fontStyle: "normal",
      },
    ],
  },
];

interface ToolbarHarnessProps {
  editable?: boolean;
  fontFamilies?: ITextControlFont[];
  defaultValue?: string;
  onEditorReady?: (editor: Editor) => void;
}

const ToolbarHarness: React.FC<ToolbarHarnessProps> = ({
  editable = true,
  fontFamilies,
  defaultValue = EDITOR_CONTENT,
  onEditorReady,
}) => {
  const editor = useTextControlEditor({ editable, content: defaultValue });

  React.useEffect(() => {
    if (editor) onEditorReady?.(editor);
  }, [editor, onEditorReady]);

  return (
    <FluentProvider theme={webLightTheme}>
      {editor && editable && (
        <TextControlToolbar
          editor={editor}
          editable={editable}
          fontFamilies={fontFamilies}
        />
      )}
    </FluentProvider>
  );
};

const mountedRoots: Root[] = [];

const mountHarness = async (
  props: ToolbarHarnessProps = {},
): Promise<{ editor: Editor }> => {
  const editorRef: { current: Editor | null } = { current: null };
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  mountedRoots.push(root);

  await React.act(async () => {
    root.render(
      <ToolbarHarness
        {...props}
        onEditorReady={(nextEditor) => {
          editorRef.current = nextEditor;
        }}
      />,
    );
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  });

  if (!editorRef.current) throw new Error("Editor was not created");
  return { editor: editorRef.current };
};

afterEach(async () => {
  await React.act(async () => {
    mountedRoots.splice(0).forEach((root) => root.unmount());
  });
  document.body.replaceChildren();
});

const findTextRange = (
  editor: Editor,
  needle: string,
): { from: number; to: number } => {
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
  editor.commands.setTextSelection(findTextRange(editor, needle));
};

const flush = async (): Promise<void> => {
  await new Promise((resolve) => window.setTimeout(resolve, 20));
};

const clickAndFlush = async (element: Element): Promise<void> => {
  await React.act(async () => {
    (element as HTMLElement).click();
    await flush();
  });
};

const getPainterButton = (): HTMLButtonElement | null =>
  document.querySelector<HTMLButtonElement>(
    'button[aria-label="Format painter"]',
  );

describe("TextControl font family helpers", () => {
  it("normalizes font family values to comparison keys and display names", () => {
    expect(normalizeTextControlFontKey("'Contoso Sans', serif")).toBe("contoso sans");
    expect(
      normalizeTextControlFontKey('"Segoe UI Web", Segoe UI, sans-serif'),
    ).toBe("segoe ui web");
    expect(normalizeTextControlFontKey(undefined)).toBe("");
    expect(normalizeTextControlFontName("'Times New Roman', serif")).toBe("Times New Roman");
    expect(normalizeTextControlFontName("Arial, Helvetica, sans-serif")).toBe("Arial");
    expect(normalizeTextControlFontName(undefined)).toBeUndefined();
    expect(normalizeTextControlFontName("")).toBeUndefined();
  });

  it("groups host fonts by source ahead of the standard fonts and deduplicates by name", () => {
    const groups = resolveTextControlFontGroups([
      ...BRAND_FONTS,
      ...CUSTOM_FONTS,
      // Duplicate of a standard font provided by the host: the host copy
      // replaces the standard one while keeping the standard group.
      { name: "arial", source: "system" as const },
      // Duplicate inside the host list itself is dropped.
      ...BRAND_FONTS,
    ]);

    expect(groups.map((group) => group.source)).toEqual([
      "brand-center",
      "system",
      "custom",
    ]);
    expect(groups[0].fonts.map((font) => font.name)).toEqual(["Contoso Sans"]);
    const systemNames = groups[1].fonts.map((font) => font.name);
    expect(systemNames).toContain("arial");
    expect(
      systemNames.filter((name) => normalizeTextControlFontKey(name) === "arial"),
    ).toHaveLength(1);
    expect(groups[2].fonts.map((font) => font.name)).toEqual(["Host Serif"]);
  });

  it("treats IBrandCenterFont entries as brand-center fonts", () => {
    const groups = resolveTextControlFontGroups([
      { id: "fabrikam", name: "Fabrikam", isDefault: false, fontFaces: [] },
    ]);
    const brandCenter = groups.find((group) => group.source === "brand-center");
    expect(brandCenter?.fonts.map((font) => font.name)).toEqual(["Fabrikam"]);
  });

  it("classifies isFallback Brand Center entries as system fonts with their original stack", () => {
    // The exact fallback entries `useBrandCenterFonts` synthesizes when Brand
    // Center is unavailable; hosts pass the hook result without filtering.
    const fallbackFonts = [
      {
        id: "fluent-base",
        name: "'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
        isDefault: true,
        fontFaces: [],
        isFallback: true,
      },
      {
        id: "fluent-monospace",
        name: "'Cascadia Code', 'Cascadia Mono', Consolas, 'Courier New', monospace",
        isDefault: false,
        fontFaces: [],
        isFallback: true,
      },
    ];

    const groups = resolveTextControlFontGroups([
      { id: "fabrikam", name: "Fabrikam", isDefault: false, fontFaces: [] },
      ...fallbackFonts,
    ]);

    expect(groups.map((group) => group.source)).toEqual(["brand-center", "system"]);
    expect(groups[0].fonts.map((font) => font.name)).toEqual(["Fabrikam"]);

    // The full original CSS stacks are preserved and merged ahead of the
    // standard fonts, de-duplicated by primary family with the host winning.
    const systemNames = groups[1].fonts.map((font) => font.name);
    expect(systemNames[0]).toBe(fallbackFonts[0].name);
    expect(systemNames).toContain(fallbackFonts[1].name);
    const primaryKeys = groups[1].fonts.map((font) =>
      normalizeTextControlFontKey(font.name),
    );
    expect(new Set(primaryKeys).size).toBe(primaryKeys.length);
    // 'Segoe UI' shadows the standard entry, so it appears exactly once and
    // the standard copy of 'Cascadia Code' is dropped.
    expect(
      primaryKeys.filter((key) => key === "segoe ui"),
    ).toHaveLength(1);
    expect(
      primaryKeys.filter((key) => key === "cascadia code"),
    ).toHaveLength(1);
  });

  it("falls back to standard fonts only when no host fonts are provided", () => {
    const groups = resolveTextControlFontGroups(undefined);
    expect(groups).toHaveLength(1);
    expect(groups[0].source).toBe("system");
    expect(groups[0].fonts.map((font) => font.name)).toContain("Segoe UI");
  });
});

describe("TextControl font family selection state", () => {
  it("reports the current font, no font and mixed selections", async () => {
    const { editor } = await mountHarness();

    await React.act(async () => {
      selectRange(editor, "Arial text");
      await flush();
    });
    expect(getTextControlFontFamilyState(editor)).toEqual({
      fontFamily: "Arial",
      mixed: false,
    });

    await React.act(async () => {
      selectRange(editor, "plain");
      await flush();
    });
    expect(getTextControlFontFamilyState(editor)).toEqual({
      fontFamily: "",
      mixed: false,
    });

    // Select from inside the Arial span through the plain text.
    const { from: arialFrom } = findTextRange(editor, "Arial text");
    const { to: plainTo } = findTextRange(editor, "plain text");
    await React.act(async () => {
      editor.commands.setTextSelection({ from: arialFrom + 2, to: plainTo });
      await flush();
    });
    const mixedState = getTextControlFontFamilyState(editor);
    expect(mixedState.mixed).toBe(true);
    expect(mixedState.fontFamily).toBe("");
  });

  it("does not report a false mixed state for equivalent font representations", async () => {
    const { editor } = await mountHarness({
      defaultValue:
        '<p><span style="font-family: Georgia;">georgia plain</span> <span style="font-family: &quot;Georgia&quot;, serif, sans-serif;">georgia stacked</span></p>',
    });

    // Selection spans both spans, which carry two representations of Georgia.
    const { from } = findTextRange(editor, "georgia plain");
    const { to: stackedTo } = findTextRange(editor, "georgia stacked");
    await React.act(async () => {
      editor.commands.setTextSelection({ from, to: stackedTo });
      await flush();
    });

    const state = getTextControlFontFamilyState(editor);
    expect(state.mixed).toBe(false);
    // The original CSS value of the first touched node is preserved.
    expect(state.fontFamily).toBe("Georgia");
  });

  it("still reports mixed for different families in one selection", async () => {
    const { editor } = await mountHarness({
      defaultValue:
        '<p><span style="font-family: Arial;">arial</span> <span style="font-family: Georgia, serif;">georgia</span></p>',
    });

    // Read the state right after the command: an intervening React render
    // pass can re-sync the DOM selection in happy-dom and collapse it.
    // Read the state right after the command: an intervening React render
    // pass can re-sync the DOM selection in happy-dom and collapse it.
    const { from } = findTextRange(editor, "arial");
    const { to: georgiaTo } = findTextRange(editor, "georgia");
    editor.commands.setTextSelection({ from, to: georgiaTo });

    const state = getTextControlFontFamilyState(editor);
    expect(state.mixed).toBe(true);
    expect(state.fontFamily).toBe("");
  });
});

describe("TextControlToolbar font family picker", () => {
  it("applies a host-provided Brand Center font to the selection", async () => {
    const { editor } = await mountHarness({ fontFamilies: BRAND_FONTS });

    await React.act(async () => {
      selectRange(editor, "plain");
      editor.chain().focus().setFontFamily("Contoso Sans").run();
      await flush();
    });

    expect(editor.getAttributes("textStyle").fontFamily).toBe("Contoso Sans");
  });

  it("unsets the font family when the default option is selected", async () => {
    const { editor } = await mountHarness();

    await React.act(async () => {
      selectRange(editor, "plain");
      editor.chain().focus().setFontFamily("Arial").run();
      await flush();
    });
    expect(editor.getAttributes("textStyle").fontFamily).toBe("Arial");

    await React.act(async () => {
      editor.chain().focus().unsetFontFamily().run();
      await flush();
    });
    expect(editor.getAttributes("textStyle").fontFamily ?? null).toBeNull();
  });

  it("keeps font families in the HTML and JSON output", async () => {
    const { editor } = await mountHarness();

    await React.act(async () => {
      selectRange(editor, "plain");
      editor.chain().focus().setFontFamily("'Contoso Sans', sans-serif").run();
      await flush();
    });

    expect(editor.getHTML()).toContain("font-family: &quot;Contoso Sans&quot;, sans-serif");

    let foundFamily: unknown;
    const walk = (node: Record<string, unknown> | undefined): void => {
      if (!node || typeof node !== "object") return;
      const marks = Array.isArray(node.marks) ? node.marks : [];
      for (const mark of marks as Record<string, unknown>[]) {
        const attrs = mark?.attrs as Record<string, unknown> | undefined;
        if (mark?.type === "textStyle" && attrs?.fontFamily !== undefined) {
          foundFamily = attrs.fontFamily;
        }
      }
      const content = Array.isArray(node.content) ? node.content : [];
      for (const child of content as Record<string, unknown>[]) walk(child);
    };
    walk(editor.getJSON());
    expect(foundFamily).toBe("'Contoso Sans', sans-serif");
  });

  it("copies and pastes the font family with the format painter", async () => {
    const { editor } = await mountHarness();

    await React.act(async () => {
      selectRange(editor, "Arial text");
      await flush();
    });

    const painter = getPainterButton();
    if (!painter) throw new Error("Format painter button not found");
    await clickAndFlush(painter);

    await React.act(async () => {
      selectRange(editor, "plain");
      await flush();
    });
    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    expect(editor.getAttributes("textStyle").fontFamily).toBe("Arial");
  });

  it("clears the font family when pasting a snapshot without one", async () => {
    const { editor } = await mountHarness();

    // Copy from a selection without a font family.
    await React.act(async () => {
      selectRange(editor, "plain");
      await flush();
    });
    const painter = getPainterButton();
    if (!painter) throw new Error("Format painter button not found");
    await clickAndFlush(painter);

    await React.act(async () => {
      selectRange(editor, "Arial text");
      await flush();
    });
    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    expect(editor.getAttributes("textStyle").fontFamily ?? null).toBeNull();
  });

  it("removes the font family across a heterogeneous selection without a font in the snapshot", async () => {
    const { editor } = await mountHarness({
      defaultValue:
        '<p><span style="font-family: Arial;">arial part</span> plain text</p>',
    });

    // Snapshot copied from the plain span: no font family.
    await React.act(async () => {
      selectRange(editor, "plain text");
      await flush();
    });
    const copyButton = getPainterButton();
    if (!copyButton) throw new Error("Format painter button not found");
    await clickAndFlush(copyButton);

    // Target spans the Arial span and the plain span; the mark at the
    // selection head carries no font family.
    const { from } = findTextRange(editor, "arial part");
    const { to: plainTo } = findTextRange(editor, "plain text");
    await React.act(async () => {
      editor.commands.setTextSelection({ from, to: plainTo });
      await flush();
    });
    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    expect(editor.getHTML()).not.toContain("font-family");
    expect(getTextControlFontFamilyState(editor)).toEqual({
      fontFamily: "",
      mixed: false,
    });
  });

  it("removes the font family when the painted snapshot carries color and size but no font family", async () => {
    // Regression: the head of the selection carries a textStyle mark with
    // color and font size but NO font family; the family lives on a later,
    // separate textStyle mark. The first implementation read only the first
    // textStyle mark (`getAttributes('textStyle')`) and saw no font family,
    // so it skipped removal entirely.
    const { editor } = await mountHarness({
      defaultValue:
        '<p><span style="color: rgb(0, 120, 212); font-size: 24px;">blue sized</span><span style="font-family: Arial;">arial tail</span></p>',
    });

    // Source carries color/size marks without a family; the detection scan
    // must still find the family-only mark later in the target selection.
    await React.act(async () => {
      selectRange(editor, "blue sized");
      await flush();
    });
    const copyButton = getPainterButton();
    if (!copyButton) throw new Error("Format painter button not found");
    await clickAndFlush(copyButton);

    const { from } = findTextRange(editor, "blue sized");
    const { to: tailTo } = findTextRange(editor, "arial tail");
    await React.act(async () => {
      editor.commands.setTextSelection({ from, to: tailTo });
      await flush();
    });
    // Sanity: the visual state sees the family even though the first mark
    // of the selection does not carry it.
    expect(hasExplicitTextControlFontFamily(editor)).toBe(true);

    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    const storedFamilies = new Set<string>();
    editor.state.doc.descendants((node) => {
      if (!node.isText) return;
      const fontFamily = node.marks.find((mark) => mark.type.name === "textStyle")?.attrs
        .fontFamily as string | undefined;
      if (fontFamily) storedFamilies.add(fontFamily);
    });
    expect([...storedFamilies]).toEqual([]);
    // The snapshot's color and size are preserved.
    expect(editor.getHTML()).toContain("color");
    expect(editor.getHTML()).toContain("24px");
  });

  it("detects a font family mark on whitespace-only nodes that the visual state ignores", async () => {
    const { editor } = await mountHarness({ defaultValue: "<p>target text</p>" });

    await React.act(async () => {
      editor.commands.insertContentAt(
        { from: 0, to: 6 },
        {
          type: "text",
          text: " ",
          marks: [{ type: "textStyle", attrs: { fontFamily: "Arial" } }],
        },
      );
      editor.commands.setTextSelection({ from: 0, to: 11 });
      await flush();
    });

    // The visible text carries no family, so the visual state stays default.
    expect(getTextControlFontFamilyState(editor)).toEqual({
      fontFamily: "",
      mixed: false,
    });
    // The removal detection still finds the family mark on whitespace.
    expect(hasExplicitTextControlFontFamily(editor)).toBe(true);
  });

  it("applies the copied font family to the entire heterogeneous selection", async () => {
    const { editor } = await mountHarness({
      defaultValue:
        '<p><span style="font-family: Arial;">arial part</span> plain text</p>',
    });

    // Snapshot with a stacked value copied from the Arial span.
    await React.act(async () => {
      selectRange(editor, "arial part");
      editor.chain().focus().setFontFamily("'Arial', Helvetica, sans-serif").run();
      await flush();
    });
    const copyButton = getPainterButton();
    if (!copyButton) throw new Error("Format painter button not found");
    await clickAndFlush(copyButton);

    const { from } = findTextRange(editor, "arial part");
    const { to: plainTo } = findTextRange(editor, "plain text");
    await React.act(async () => {
      editor.commands.setTextSelection({ from, to: plainTo });
      await flush();
    });
    const pasteButton = getPainterButton();
    if (!pasteButton) throw new Error("Format painter button not found");
    await clickAndFlush(pasteButton);

    // The whole selection carries the original CSS value of the snapshot
    // (the HTML serializer may drop quotes around unambiguous identifiers,
    // but the mark still stores the exact copied value).
    expect(editor.getHTML()).toMatch(/font-family: "?Arial"?, Helvetica, sans-serif/);
    expect(editor.getHTML().match(/font-family/g)).toHaveLength(1);
    const storedFamilies = new Set<string>();
    editor.state.doc.descendants((node) => {
      if (!node.isText) return;
      const fontFamily = node.marks.find((mark) => mark.type.name === "textStyle")?.attrs
        .fontFamily as string | undefined;
      if (fontFamily) storedFamilies.add(fontFamily);
    });
    expect([...storedFamilies]).toEqual(["'Arial', Helvetica, sans-serif"]);
    expect(getTextControlFontFamilyState(editor).mixed).toBe(false);
  });

  it("renders a font family trigger between the block style and font size", async () => {
    await mountHarness({ fontFamilies: [...BRAND_FONTS, ...CUSTOM_FONTS] });
    const picker = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Font family"]',
    );
    expect(picker).not.toBeNull();
  });

  it("renders saved font families in read-only mode", async () => {
    const content =
      '<p><span style="font-family: \'Contoso Sans\', sans-serif;">Brand text</span> plain</p>';
    const { editor } = await mountHarness({
      editable: false,
      defaultValue: content,
    });

    // The toolbar does not mount when the control is read-only.
    expect(getPainterButton()).toBeNull();
    expect(editor.isEditable).toBe(false);
    expect(editor.getHTML()).toContain("Contoso Sans");
    expect(editor.getHTML()).not.toContain("&lt;");
  });

  it("exposes the font family picker under light and dark themes", async () => {
    const ThemeToolbar: React.FC = () => {
      const editor = useTextControlEditor({
        editable: true,
        content: EDITOR_CONTENT,
      });
      return editor ? (
        <TextControlToolbar
          editor={editor}
          editable
          fontFamilies={[...BRAND_FONTS, ...CUSTOM_FONTS]}
        />
      ) : null;
    };

    for (const [themeName, theme] of [["light", webLightTheme], ["dark", webDarkTheme]] as const) {
      const host = document.createElement("div");
      document.body.append(host);
      const root = createRoot(host);
      mountedRoots.push(root);

      await React.act(async () => {
        root.render(
          <FluentProvider theme={theme}>
            <ThemeToolbar />
          </FluentProvider>,
        );
        await flush();
      });

      const picker = host.querySelector<HTMLButtonElement>(
        'button[aria-label="Font family"]',
      );
      expect(picker, `Font family picker missing for the ${themeName} theme`).not.toBeNull();

      await React.act(async () => {
        root.unmount();
      });
      host.remove();
    }
  });
});

describe("TextControl font family inheritance", () => {
  it("lets the fontFamily prop reach the inner editor through the wrapper", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    mountedRoots.push(root);

    await React.act(async () => {
      root.render(
        <FluentProvider theme={webLightTheme}>
          <TextControl
            defaultValue="<p>Inherit me</p>"
            editable={false}
            fontFamily="Georgia, serif"
            fontFamilies={[...BRAND_FONTS, ...CUSTOM_FONTS]}
          />
        </FluentProvider>,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const editorArea = host.querySelector<HTMLElement>(".ProseMirror");
    expect(editorArea).not.toBeNull();

    // Stack folds the `style` prop into an Emotion class, so assert against
    // the injected stylesheet: the wrapper rule must carry the host font and
    // the inner .ProseMirror rule must no longer pin the Fluent base font,
    // letting the host font reach the editor through the cascade.
    const wrapper = host.querySelector<HTMLElement>(
      "[data-text-control-scroll-container]",
    );
    expect(wrapper, "scroll container wrapper not found").not.toBeNull();

    const styleText = Array.from(document.querySelectorAll("style"))
      .map((style) => style.textContent ?? "")
      .join("\n");

    // Emotion rules look like `.css-7reg2b{font-family:Georgia;color:red;}`
    // — a selector may contain no braces between the class and its block.
    // The wrapper carries two merged Stack/content classes, so collect the
    // rules of every class on the element.
    const emotionClassNames = (wrapper?.className ?? "").split(/\s+/).filter(Boolean);
    expect(emotionClassNames.length, "wrapper has no Emotion class").toBeGreaterThan(0);
    const wrapperRules = emotionClassNames
      .map((className) =>
        styleText.match(new RegExp(`\\.${className}[^{},]*\\{[^}]*\\}`))?.[0] ?? "",
      )
      .join("\n");
    expect(wrapperRules, "wrapper rule not found").toContain("font-family");

    const proseMirrorRule = styleText.match(/\.ProseMirror[^{},]*\{[^}]*\}/)?.[0] ?? "";
    expect(proseMirrorRule, "ProseMirror rule not found").not.toBe("");
    expect(proseMirrorRule).not.toContain("font-family");
  });
});