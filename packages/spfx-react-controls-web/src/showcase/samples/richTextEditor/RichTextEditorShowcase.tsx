import React from "react";
import { tokens } from "@fluentui/react-components";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { richTextEditorProps } from "../../data/componentProps";
import {
  RichTextEditor,
  Stack,
  TypographyControl,
  useBrandCenterFonts,
} from "@spteck/spfx-react-controls";
import {
  richTextEditorBasicCode,
  richTextEditorLinkCode,
  richTextEditorColorCode,
  richTextEditorAlignmentCode,
  richTextEditorSubtleCode,
  richTextEditorTaskListCode,
  richTextEditorFullCode,
  richTextEditorContentChangeCode,
  richTextEditorBrandFontsCode,
  richTextEditorFontFamilyCode,
  richTextEditorBackgroundColorCode,
  richTextEditorImageUploadCode,
  richTextEditorEmailHtmlCode,
  richTextEditorDragHandleCode,
  richTextEditorTableCode,
} from "../../data/richTextEditorShowcaseCodeSamples";

const INITIAL_CONTENT = `<h2>Welcome to the RichTextEditor</h2>
<p>This is a <strong>rich text editor</strong> built with <em>Fluent UI 9</em> and <a href="https://tiptap.dev">TipTap</a>.</p>
<p>Features include:</p>
<ul>
  <li>Full formatting toolbar</li>
  <li>Link editing with popover</li>
  <li>Color picker</li>
  <li>Keyboard shortcuts</li>
</ul>
<blockquote>Try it out by editing this content!</blockquote>`;

const TASK_CONTENT = `<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true">Design component API</li>
  <li data-type="taskItem" data-checked="true">Implement base controls</li>
  <li data-type="taskItem" data-checked="false">Add localization support</li>
  <li data-type="taskItem" data-checked="false">Write documentation</li>
</ul>`;

const COLORS = [
  "#25262b", "#868e96", "#fa5252", "#e64980",
  "#be4bdb", "#7950f2", "#4c6ef5", "#228be6",
  "#15aabf", "#12b886", "#40c057", "#82c91e",
  "#fab005", "#fd7e14",
];

const FULL_FEATURED_CONTENT = `<h1>Full-featured editor</h1>
<h2>Text formatting</h2>
<p>This is <strong>bold</strong>, <em>italic</em>, <u>underlined</u>, <s>strikethrough</s> and <code>inline code</code>. Use <sup>superscript</sup> and <sub>subscript</sub>, apply <span style="color: #fa5252">text color</span>, and <mark>highlight</mark> any selection.</p>
<p>Add <a href="https://tiptap.dev" target="_blank">hyperlinks</a> with <strong>Mod+K</strong>, then click a link to edit it via the popover.</p>
<h2>Headings H1 – H6</h2>
<h3>Heading 3</h3>
<h4>Heading 4</h4>
<h5>Heading 5</h5>
<h6>Heading 6</h6>
<h2>Lists &amp; tasks</h2>
<ul><li>Bullet item one</li><li>Bullet item two</li><li>Bullet item three</li></ul>
<ol><li>Ordered item one</li><li>Ordered item two</li></ol>
<ul data-type="taskList"><li data-type="taskItem" data-checked="true">Design the component API</li><li data-type="taskItem" data-checked="true">Build the toolbar controls</li><li data-type="taskItem" data-checked="false">Write end-to-end tests</li><li data-type="taskItem" data-checked="false">Publish to npm</li></ul>
<h2>Blockquote &amp; code block</h2>
<blockquote><p>Great software is built iteratively — start simple, ship often, improve continuously.</p></blockquote>
<pre><code>const greet = (name: string) => \`Hello, \${name}!\`;
greet('World');</code></pre>
<h2>Drag to reorder</h2>
<p>Hover any block to reveal a grip handle on the left — drag it to reorder content anywhere in this editor.</p>`;

/* ------------------------------------------------------------------ */
/*  Individual demo editors                                           */
/* ------------------------------------------------------------------ */

const BasicDemo: React.FC = () => {
  return (
    <RichTextEditor content={INITIAL_CONTENT}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.ClearFormatting />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
          <RichTextEditor.H4 />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const LinkDemo: React.FC = () => {
  return (
    <RichTextEditor content='<p>Check out <a href="https://tiptap.dev" target="_blank">TipTap</a> — press <strong>Ctrl+K</strong> to add a link!</p>'>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const ColorDemo: React.FC = () => {
  return (
    <RichTextEditor content='<p>Select text and change its <span style="color:#fa5252">color</span> or add a <mark>highlight</mark>.</p>'>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ColorPicker colors={COLORS} />
          <RichTextEditor.UnsetColor />
          <RichTextEditor.Highlight />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const AlignmentDemo: React.FC = () => {
  return (
    <RichTextEditor content={`<h3>Alignment Demo</h3>
<p style="text-align: left">Left aligned paragraph</p>
<p style="text-align: center">Center aligned paragraph</p>
<p style="text-align: right">Right aligned paragraph</p>`}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.AlignLeft />
          <RichTextEditor.AlignCenter />
          <RichTextEditor.AlignRight />
          <RichTextEditor.AlignJustify />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const SubtleDemo: React.FC = () => {
  return (
    <RichTextEditor
      content='<p>This is the <strong>subtle</strong> variant — less visual chrome, great for inline editing.</p>'
      variant="subtle"
    >
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const TaskListDemo: React.FC = () => {
  return (
    <RichTextEditor content={TASK_CONTENT}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.TaskList />
          <RichTextEditor.TaskListSink />
          <RichTextEditor.TaskListLift />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const FullFeaturedDemo: React.FC = () => {
  const { fontFamilyNames, defaultFont, loading } = useBrandCenterFonts();

  const allFonts = React.useMemo(() => {
    const defaults = ["Arial", "Verdana", "Georgia", "Times New Roman", "Courier New", "Segoe UI"];
    if (!fontFamilyNames.length) return defaults;
    const seen = new Set(fontFamilyNames.map((f) => f.toLowerCase()));
    return [...fontFamilyNames, ...defaults.filter((d) => !seen.has(d.toLowerCase()))];
  }, [fontFamilyNames]);

  return (
    <RichTextEditor
      content={FULL_FEATURED_CONTENT}
      placeholder="Start typing here..."
      fontFamily={loading ? undefined : defaultFont?.name}
      fontFamilies={allFonts}
    >
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.FontFamily />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.ClearFormatting />
          <RichTextEditor.Code />
          <RichTextEditor.CodeBlock />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
          <RichTextEditor.H4 />
          <RichTextEditor.H5 />
          <RichTextEditor.H6 />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Blockquote />
          <RichTextEditor.Hr />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
          <RichTextEditor.TaskList />
          <RichTextEditor.TaskListSink />
          <RichTextEditor.TaskListLift />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Subscript />
          <RichTextEditor.Superscript />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.AlignLeft />
          <RichTextEditor.AlignCenter />
          <RichTextEditor.AlignRight />
          <RichTextEditor.AlignJustify />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ColorPicker colors={COLORS} />
          <RichTextEditor.UnsetColor />
          <RichTextEditor.Highlight />
          <RichTextEditor.BgColorPicker />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ImageUpload />
          <RichTextEditor.EmojiPicker />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.InsertTable />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.TableActiveControls>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.DeleteTable />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddColumnBefore />
            <RichTextEditor.AddColumnAfter />
            <RichTextEditor.DeleteColumn />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddRowBefore />
            <RichTextEditor.AddRowAfter />
            <RichTextEditor.DeleteRow />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.MergeOrSplitCell />
            <RichTextEditor.ToggleHeaderColumn />
            <RichTextEditor.ToggleHeaderRow />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.ToggleTableColumnLines />
            <RichTextEditor.ToggleTableRowLines />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.TableActiveControls>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.SourceCode />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.DragHandle />
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const BrandFontsDemo: React.FC = () => {
  const { defaultFont, loading, isBrandCenterAvailable } = useBrandCenterFonts();

  return (
    <Stack gap="8px">
      <div
        style={{
          fontSize: tokens.fontSizeBase200,
          color: tokens.colorNeutralForeground3,
        }}
      >
        {loading
          ? "Loading brand fonts…"
          : isBrandCenterAvailable
          ? `Brand font: ${defaultFont?.name ?? "none"}`
          : "Brand Center not available — using default font"}
      </div>
      <RichTextEditor
        content="<p>This content uses your organization's <strong>Brand Center</strong> font.</p>"
        fontFamily={defaultFont?.name}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H1 />
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Stack>
  );
};

const FontFamilyDemo: React.FC = () => {
  const { fontFamilyNames, defaultFont, loading, isBrandCenterAvailable } = useBrandCenterFonts();

  // Combine Brand Center font names with fallback defaults
  const allFonts = React.useMemo(() => {
    const defaults = ["Arial", "Verdana", "Georgia", "Times New Roman", "Courier New", "Segoe UI"];
    if (!fontFamilyNames.length) return defaults;
    const seen = new Set(fontFamilyNames.map((f) => f.toLowerCase()));
    return [...fontFamilyNames, ...defaults.filter((d) => !seen.has(d.toLowerCase()))];
  }, [fontFamilyNames]);

  return (
    <Stack gap="8px">
      <div
        style={{
          fontSize: tokens.fontSizeBase200,
          color: tokens.colorNeutralForeground3,
        }}
      >
        {loading
          ? "Loading brand fonts…"
          : isBrandCenterAvailable
          ? `${fontFamilyNames.length} Brand Center font(s) loaded`
          : "Brand Center not available — showing default system fonts"}
      </div>
      <RichTextEditor
        content="<p>Select some text and pick a <strong>font family</strong> from the toolbar button.</p><p>Brand Center fonts and system defaults are all available in the picker.</p>"
        fontFamily={defaultFont?.name}
        fontFamilies={allFonts}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.FontFamily />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H1 />
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Stack>
  );
};

const ContentChangeDemo: React.FC = () => {
  const [html, setHtml] = React.useState("");
  const [focused, setFocused] = React.useState(false);

  return (
    <Stack gap="12px">
      <RichTextEditor
        content="<p>Type here and watch the <strong>callbacks</strong> fire below.</p>"
        onContentChange={(newHtml) => setHtml(newHtml)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Link />
            <RichTextEditor.Unlink />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: tokens.fontSizeBase200,
          color: tokens.colorNeutralForeground3,
        }}
      >
        <span>Focused:</span>
        <span
          style={{
            color: focused
              ? tokens.colorPaletteGreenForeground1
              : tokens.colorNeutralForeground4,
            fontWeight: tokens.fontWeightSemibold,
          }}
        >
          {focused ? "Yes" : "No"}
        </span>
      </div>

      <div
        style={{
          padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
          backgroundColor: tokens.colorNeutralBackground3,
          borderRadius: tokens.borderRadiusMedium,
          fontFamily: tokens.fontFamilyMonospace,
          fontSize: tokens.fontSizeBase200,
          color: tokens.colorNeutralForeground2,
          maxHeight: 200,
          overflow: "auto",
          whiteSpace: "pre-wrap",
          wordBreak: "break-all",
        }}
      >
        {html || "(type in the editor to see HTML output)"}
      </div>
    </Stack>
  );
};

const BackgroundColorDemo: React.FC = () => {
  const [bg, setBg] = React.useState("#fef9e7");

  return (
    <Stack gap="12px">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <label
          htmlFor="rte-bg-color"
          style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3 }}
        >
          Content background:
        </label>
        <input
          id="rte-bg-color"
          type="color"
          value={bg}
          onChange={(e) => setBg(e.target.value)}
          style={{ cursor: "pointer" }}
        />
        <span style={{ fontSize: tokens.fontSizeBase200, fontFamily: tokens.fontFamilyMonospace }}>
          {bg}
        </span>
      </div>

      <RichTextEditor
        content="<p>This editor has a <strong>custom background color</strong>. Use the color input to change it.</p>"
        contentBackground={bg}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Stack>
  );
};

const ImageUploadDemo: React.FC = () => {
  return (
    <RichTextEditor content="<p>Click the image button in the toolbar to insert an image (stored as base64 by default).</p>">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ImageUpload />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const TableDemo: React.FC = () => {
  return (
    <RichTextEditor content={`<h2>Table example</h2><table><thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead><tbody><tr><td>Alice</td><td>Designer</td><td>Active</td></tr><tr><td>Bob</td><td>Developer</td><td>Active</td></tr><tr><td>Carol</td><td>Manager</td><td>On leave</td></tr></tbody></table>`}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.InsertTable />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.TableActiveControls>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.DeleteTable />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddColumnBefore />
            <RichTextEditor.AddColumnAfter />
            <RichTextEditor.DeleteColumn />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddRowBefore />
            <RichTextEditor.AddRowAfter />
            <RichTextEditor.DeleteRow />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.MergeOrSplitCell />
            <RichTextEditor.ToggleHeaderColumn />
            <RichTextEditor.ToggleHeaderRow />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.ToggleTableColumnLines />
            <RichTextEditor.ToggleTableRowLines />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.TableActiveControls>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const DragHandleDemo: React.FC = () => {
  return (
    <RichTextEditor content={`<h2>Drag and drop blocks</h2><p>Hover over any block to reveal the drag handle on the left, then drag to reorder.</p><ul><li>First list item</li><li>Second list item</li><li>Third list item</li></ul><p>Another paragraph block you can drag.</p>`}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.DragHandle />
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};

const EmailHtmlDemo: React.FC = () => {
  const [emailHtml, setEmailHtml] = React.useState("");

  return (
    <Stack gap="12px">
      <RichTextEditor
        content="<h2>Hello!</h2><p>Type here to generate an <strong>email-safe HTML</strong> document in real time.</p>"
        onGetContentAsEmailHtml={(html) => setEmailHtml(html)}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>

          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Link />
            <RichTextEditor.Unlink />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>

      {emailHtml && (
        <Stack gap="8px">
          <div style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3 }}>
            Email HTML preview (rendered in sandboxed iframe):
          </div>
          <iframe
            srcDoc={emailHtml}
            sandbox="allow-same-origin"
            style={{
              width: "100%",
              height: 260,
              border: `1px solid ${tokens.colorNeutralStroke1}`,
              borderRadius: tokens.borderRadiusMedium,
            }}
            title="Email HTML preview"
          />
        </Stack>
      )}
    </Stack>
  );
};

/* ------------------------------------------------------------------ */
/*  Showcase page                                                     */
/* ------------------------------------------------------------------ */

export const RichTextEditorShowcase: React.FC = () => (
  <Stack gap="32px">
    <PageHeader
      title="RichTextEditor"
      description="A feature-rich text editor built on TipTap with Fluent UI 9 styling. Supports formatting, links, colors, alignment, task lists, and keyboard shortcuts."
    />

    <TypographyControl
      fontSize="m"
      style={{ maxWidth: 720, color: tokens.colorNeutralForeground2 }}
    >
      The RichTextEditor uses the compound component pattern — compose it with
      Toolbar, ControlsGroup, and Content sub-components. All extensions are
      bundled internally — just pass <code>content</code> and choose which
      toolbar controls to show.
    </TypographyControl>

    <ShowcaseSection title="Basic" code={richTextEditorBasicCode} properties={richTextEditorProps}>
      <BasicDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Link editing" code={richTextEditorLinkCode}>
      <LinkDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Color picker" code={richTextEditorColorCode}>
      <ColorDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Text alignment" code={richTextEditorAlignmentCode}>
      <AlignmentDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Subtle variant" code={richTextEditorSubtleCode}>
      <SubtleDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Task list" code={richTextEditorTaskListCode}>
      <TaskListDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Full-featured" code={richTextEditorFullCode}>
      <FullFeaturedDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Content change callbacks" code={richTextEditorContentChangeCode}>
      <ContentChangeDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Brand Center fonts" code={richTextEditorBrandFontsCode}>
      <BrandFontsDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Font family picker" code={richTextEditorFontFamilyCode}>
      <FontFamilyDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Background color" code={richTextEditorBackgroundColorCode}>
      <BackgroundColorDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Email HTML output" code={richTextEditorEmailHtmlCode}>
      <EmailHtmlDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Drag handle" code={richTextEditorDragHandleCode}>
      <DragHandleDemo />
    </ShowcaseSection>

    <ShowcaseSection title="Tables" code={richTextEditorTableCode}>
      <TableDemo />
    </ShowcaseSection>

  </Stack>
);
