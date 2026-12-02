export const richTextEditorBasicCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// No TipTap imports needed — all extensions are bundled internally.
<RichTextEditor content="<p>Hello <strong>World!</strong></p>">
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
</RichTextEditor>`;

export const richTextEditorContentChangeCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

const [html, setHtml] = useState('');
const [focused, setFocused] = useState(false);

<RichTextEditor
  content="<p>Type here...</p>"
  onContentChange={(newHtml, json) => {
    setHtml(newHtml);
    void('JSON:', json);
  }}
  onFocus={() => setFocused(true)}
  onBlur={() => setFocused(false)}
  onCreate={() => void('Editor ready')}
  onSelectionChange={() => void('Selection changed')}
>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
</RichTextEditor>

{/* Live output */}
<pre>{html}</pre>`;

export const richTextEditorLinkCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// The library bundles a custom Link extension with Mod+K shortcut.
<RichTextEditor content='<p>Check out <a href="https://example.com">this link</a>. Press Ctrl+K to add a link!</p>'>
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
</RichTextEditor>`;

export const richTextEditorColorCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor content='<p>Colorful text</p>'>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.ColorPicker
        colors={[
          '#25262b', '#868e96', '#fa5252', '#e64980',
          '#be4bdb', '#7950f2', '#4c6ef5', '#228be6',
          '#15aabf', '#12b886', '#40c057', '#82c91e',
          '#fab005', '#fd7e14',
        ]}
      />
      <RichTextEditor.UnsetColor />
      <RichTextEditor.Highlight />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorAlignmentCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor content="<p>Aligned text</p>">
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.AlignLeft />
      <RichTextEditor.AlignCenter />
      <RichTextEditor.AlignRight />
      <RichTextEditor.AlignJustify />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorSubtleCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor
  content="<p>This is the subtle variant — less visual chrome.</p>"
  variant="subtle"
>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Underline />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorStickyCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor content="<p>Hello!</p>">
  <RichTextEditor.Toolbar sticky stickyOffset={60}>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorTaskListCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor content={\`<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true">Task 1</li>
  <li data-type="taskItem" data-checked="false">Task 2</li>
</ul>\`}>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.TaskList />
      <RichTextEditor.TaskListSink />
      <RichTextEditor.TaskListLift />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorFullCode = `import { RichTextEditor, useBrandCenterFonts } from '@spteck/spfx-react-controls';

// No TipTap imports — everything is bundled.
const FullFeaturedEditor = () => {
  const { fontFamilyNames, defaultFont, loading } = useBrandCenterFonts();

  const allFonts = useMemo(() => {
    const defaults = ['Arial', 'Verdana', 'Georgia', 'Times New Roman', 'Courier New', 'Segoe UI'];
    if (!fontFamilyNames.length) return defaults;
    const seen = new Set(fontFamilyNames.map((f) => f.toLowerCase()));
    return [...fontFamilyNames, ...defaults.filter((d) => !seen.has(d.toLowerCase()))];
  }, [fontFamilyNames]);

  return (
    <RichTextEditor
      content="<p>Hello <strong>World!</strong></p>"
      placeholder="Start typing here..."
      fontFamily={loading ? undefined : defaultFont?.name}
      fontFamilies={allFonts}
    >
      <RichTextEditor.Toolbar>
        {/* Font family */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.FontFamily />
        </RichTextEditor.ControlsGroup>

        {/* Text formatting */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.ClearFormatting />
          <RichTextEditor.Code />
          <RichTextEditor.CodeBlock />
        </RichTextEditor.ControlsGroup>

        {/* Headings H1–H6 */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
          <RichTextEditor.H4 />
          <RichTextEditor.H5 />
          <RichTextEditor.H6 />
        </RichTextEditor.ControlsGroup>

        {/* Block elements */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Blockquote />
          <RichTextEditor.Hr />
        </RichTextEditor.ControlsGroup>

        {/* Lists */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
          <RichTextEditor.TaskList />
          <RichTextEditor.TaskListSink />
          <RichTextEditor.TaskListLift />
        </RichTextEditor.ControlsGroup>

        {/* Script */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Subscript />
          <RichTextEditor.Superscript />
        </RichTextEditor.ControlsGroup>

        {/* Links */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>

        {/* Alignment */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.AlignLeft />
          <RichTextEditor.AlignCenter />
          <RichTextEditor.AlignRight />
          <RichTextEditor.AlignJustify />
        </RichTextEditor.ControlsGroup>

        {/* Color */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ColorPicker colors={COLORS} />
          <RichTextEditor.UnsetColor />
          <RichTextEditor.Highlight />
          <RichTextEditor.BgColorPicker />
        </RichTextEditor.ControlsGroup>

        {/* Image & Emoji */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ImageUpload />
          <RichTextEditor.EmojiPicker />
        </RichTextEditor.ControlsGroup>

        {/* Tables */}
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

        {/* History */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>

        {/* Source code */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.SourceCode />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      {/* Floating drag handle — hover a block to reveal the grip */}
      <RichTextEditor.DragHandle />
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};`;

export const richTextEditorBrandFontsCode = `import { RichTextEditor, useBrandCenterFonts } from '@spteck/spfx-react-controls';

const MyEditor = () => {
  const { defaultFont, loading } = useBrandCenterFonts();

  return (
    <RichTextEditor
      content="<p>This content uses your organization's Brand Center font.</p>"
      fontFamily={loading ? undefined : defaultFont?.name}
    >
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};`;

export const richTextEditorFontFamilyCode = `import { RichTextEditor, useBrandCenterFonts } from '@spteck/spfx-react-controls';

const MyEditor = () => {
  const { fontFamilyNames, defaultFont, loading } = useBrandCenterFonts();

  return (
    <RichTextEditor
      content="<p>Select text and pick a font from the toolbar!</p>"
      fontFamily={loading ? undefined : defaultFont?.name}
      fontFamilies={fontFamilyNames}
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
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
};`;

export const richTextEditorBackgroundColorCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// Pass any CSS color string to contentBackground
<RichTextEditor
  content="<p>This editor has a custom <strong>background color</strong>.</p>"
  contentBackground="#fef9e7"
>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorImageUploadCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// Default: images are inserted as base64 data URLs
<RichTextEditor content="<p>Click the image button in the toolbar.</p>">
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
    </RichTextEditor.ControlsGroup>

    <RichTextEditor.ControlsGroup>
      <RichTextEditor.ImageUpload />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>

// Custom upload: post to server and insert the returned URL
<RichTextEditor
  content="<p>Click the image button in the toolbar.</p>"
  onImageUpload={async (file, insertImage) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const { url } = await res.json();
    insertImage(url);
  }}
>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.ImageUpload />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>

  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorEmailHtmlCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// onGetContentAsEmailHtml fires on every content change (and on initial creation)
// with a complete <!DOCTYPE html> email document (table-based, all inline styles).
const EmailEditor = () => {
  const [emailHtml, setEmailHtml] = useState('');

  return (
    <>
      <RichTextEditor
        content="<p>Type here to generate email HTML output below.</p>"
        onGetContentAsEmailHtml={(html) => setEmailHtml(html)}
      >
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>

      {/* Preview the email HTML in a sandboxed iframe */}
      {emailHtml && (
        <iframe
          srcDoc={emailHtml}
          sandbox="allow-same-origin"
          style={{ width: '100%', height: 400, border: 'none' }}
        />
      )}
    </>
  );
};

// You can also call renderContentAsEmailHtml() directly:
import { renderContentAsEmailHtml } from '@spteck/spfx-react-controls';

const html = renderContentAsEmailHtml('<p>Hello!</p>', {
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#ffffff',
  maxWidth: 600,
});`;

export const richTextEditorDragHandleCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

<RichTextEditor content={\`<h2>Drag and drop</h2>
<p>Hover over any block to reveal the drag handle. Then drag to reorder.</p>
<ul>
  <li>First item</li>
  <li>Second item</li>
  <li>Third item</li>
</ul>
<p>Another paragraph block.</p>\`}>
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

  {/* Place DragHandle alongside Content — it renders as a floating overlay */}
  <RichTextEditor.DragHandle />
  <RichTextEditor.Content />
</RichTextEditor>`;

export const richTextEditorTableCode = `import { RichTextEditor } from '@spteck/spfx-react-controls';

// Table support is bundled — no extra imports needed.
const TableDemo = () => (
  <RichTextEditor content={\`<table>
  <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
  <tbody>
    <tr><td>Alice</td><td>Designer</td><td>Active</td></tr>
    <tr><td>Bob</td><td>Developer</td><td>Active</td></tr>
  </tbody>
</table>\`}>
      <RichTextEditor.Toolbar>
        {/* Always visible: insert table */}
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.InsertTable />
        </RichTextEditor.ControlsGroup>

        {/* Table context controls — only shown when cursor is inside a table */}
        <RichTextEditor.TableActiveControls>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.DeleteTable />
          </RichTextEditor.ControlsGroup>

          {/* Column operations */}
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddColumnBefore />
            <RichTextEditor.AddColumnAfter />
            <RichTextEditor.DeleteColumn />
          </RichTextEditor.ControlsGroup>

          {/* Row operations */}
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AddRowBefore />
            <RichTextEditor.AddRowAfter />
            <RichTextEditor.DeleteRow />
          </RichTextEditor.ControlsGroup>

          {/* Cell / header operations */}
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.MergeOrSplitCell />
            <RichTextEditor.ToggleHeaderColumn />
            <RichTextEditor.ToggleHeaderRow />
          </RichTextEditor.ControlsGroup>

          {/* Toggle column / row line visibility */}
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.ToggleTableColumnLines />
            <RichTextEditor.ToggleTableRowLines />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.TableActiveControls>
      </RichTextEditor.Toolbar>
    <RichTextEditor.Content />
  </RichTextEditor>
);`;

