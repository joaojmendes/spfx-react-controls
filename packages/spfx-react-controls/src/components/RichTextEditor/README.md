# RichTextEditor

A composable rich text editor built on Tiptap and styled with Fluent UI 9. You choose which
toolbar controls to render and where; the editor and all its extensions are created
internally. Use it when you need a custom toolbar layout. For a ready-made editor modeled on
the SharePoint Text web part, see [TextControl](../TextControl/README.md).

## Features

- Compound API: `RichTextEditor`, `RichTextEditor.Toolbar`, `RichTextEditor.ControlsGroup`,
  `RichTextEditor.Content`, and more than 40 toolbar controls.
- Bundled extensions: StarterKit (paragraphs, headings, lists, blockquote, code, code block,
  horizontal rule, undo and redo), underline, links, text alignment, subscript, superscript,
  highlight, text color, font family, resizable images, nested task lists, and tables.
- Formatting, heading, list, alignment, color, highlight, link, code, task list, table,
  undo and redo controls.
- Font family picker, content background picker, emoji picker, image upload with optional
  cropping, HTML source toggle, and a block drag handle.
- `Mod+K` opens the link editor; `Mod+]` and `Mod+[` indent and outdent task items.
- `onContentChange` returns HTML and JSON; `onGetContentAsEmailHtml` returns an
  email-client-safe HTML document.
- Sticky toolbar option and `default` or `subtle` variants.
- Labels come from the library localization strings and can be overridden with `labels`.

## Usage

```tsx
import * as React from 'react';
import { RichTextEditor } from '@spteck/spfx-react-controls';

export const NewsBodyEditor: React.FC = () => {
  const [html, setHtml] = React.useState('<p>Contoso opens a new office in Lisbon.</p>');

  return (
    <RichTextEditor
      content={html}
      placeholder="Write the article"
      onContentChange={(nextHtml) => setHtml(nextHtml)}
    >
      <RichTextEditor.Toolbar sticky>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.ClearFormatting />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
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
```

Also available from the focused entry point `@spteck/spfx-react-controls/rich-text-editor`.

When `content` changes, the editor content is replaced without calling `onContentChange`.

### Colors, fonts, and images

```tsx
<RichTextEditor
  content={html}
  onContentChange={setHtml}
  fontFamilies={['Segoe UI', 'Georgia', 'Courier New']}
  imageCrop={{ enabled: true, aspect: 16 / 9 }}
  onImageUpload={(file, insertImage) => {
    void uploadToSiteAssets(file).then((url) => insertImage(url));
  }}
>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.FontFamily />
      <RichTextEditor.ColorPicker colors={['#242424', '#0f6cbd', '#107c10', '#c50f1f']} />
      <RichTextEditor.Highlight />
      <RichTextEditor.UnsetColor />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.ImageUpload />
      <RichTextEditor.EmojiPicker />
      <RichTextEditor.BgColorPicker />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
</RichTextEditor>
```

Without `onImageUpload`, images are inserted as base64 data URLs.

### Tables

```tsx
<RichTextEditor content={html}>
  <RichTextEditor.Toolbar>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.InsertTable />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.TableActiveControls>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.AddRowAfter />
        <RichTextEditor.AddColumnAfter />
        <RichTextEditor.DeleteRow />
        <RichTextEditor.DeleteColumn />
        <RichTextEditor.MergeOrSplitCell />
        <RichTextEditor.ToggleHeaderRow />
        <RichTextEditor.DeleteTable />
      </RichTextEditor.ControlsGroup>
    </RichTextEditor.TableActiveControls>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
</RichTextEditor>
```

`TableActiveControls` renders its children only while the cursor is inside a table.

### Email output

```tsx
<RichTextEditor content={html} onGetContentAsEmailHtml={(emailHtml) => setEmailBody(emailHtml)}>
  <RichTextEditor.Content />
</RichTextEditor>
```

`onGetContentAsEmailHtml` is called after every change. The same conversion is available as
`renderContentAsEmailHtml(html, options)`.

## Props

### `RichTextEditor`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Toolbar, content, and other sub-components. |
| `content` | `string` | — | HTML content. Later changes replace the editor content. |
| `placeholder` | `string` | — | Placeholder shown when the editor is empty. Read when the editor is created. |
| `editable` | `boolean` | `true` | When `false`, the content is read-only and the controls are disabled. |
| `withTypographyStyles` | `boolean` | `true` | Applies typography styles to the content. |
| `withCodeHighlightStyles` | `boolean` | `true` | Reserved; currently has no effect. |
| `labels` | `Partial<IRichTextEditorLabels>` | Localized labels | Overrides control labels (accessible names and tooltips). |
| `variant` | `'default' \| 'subtle'` | `'default'` | Visual variant; `subtle` uses smaller icons. |
| `onContentChange` | `(html: string, json: Record<string, unknown>) => void` | — | Called after every edit. |
| `onFocus` | `(event: FocusEvent) => void` | — | Called when the editor gains focus. |
| `onBlur` | `(event: FocusEvent) => void` | — | Called when the editor loses focus. |
| `onCreate` | `() => void` | — | Called when the editor is created. |
| `onSelectionChange` | `() => void` | — | Called when the selection changes. |
| `fontFamily` | `string` | — | Font family of the content area. |
| `fontFamilies` | `string[]` | — | Fonts listed by `RichTextEditor.FontFamily`. |
| `contentBackground` | `string` | — | Background color of the content area. |
| `onContentBackgroundChange` | `(backgroundColor: string) => void` | — | Called when the background is changed with `RichTextEditor.BgColorPicker`. |
| `bgColorPickerColors` | `string[]` | Built-in palette | Colors offered by `RichTextEditor.BgColorPicker`. |
| `onGetContentAsEmailHtml` | `(emailHtml: string) => void` | — | Receives an inline-styled HTML email document after every change. |
| `onImageUpload` | `(file: File, insertImage: (src: string) => void) => void` | — | Uploads a selected or cropped image; call `insertImage` with the final URL. |
| `imageCrop` | `IRichTextEditorImageCropOptions` | — | Crop step shown before an image is inserted. |
| `onSourceCodeTextSwitch` | `(isSourceCodeModeActive: boolean) => void` | — | Reserved; currently not called. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |

### `RichTextEditor.Toolbar`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Control groups and controls. |
| `sticky` | `boolean` | `false` | Keeps the toolbar visible while the page scrolls. |
| `stickyOffset` | `React.CSSProperties['top']` | `0` | Top offset when sticky. |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### `RichTextEditor.ControlsGroup`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Controls to group. |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### `RichTextEditor.Content`

The editable area. It also delivers the `onContentChange`, `onFocus`, `onBlur`, `onCreate`,
`onSelectionChange`, and `onGetContentAsEmailHtml` callbacks, so include it in every editor.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### Built-in controls

These controls take `IRichTextEditorControlBaseProps` (for example `className`, `style`,
`disabled`, or a replacement `icon`) and run a Tiptap command when clicked:

| Group | Controls |
| --- | --- |
| Formatting | `Bold`, `Italic`, `Underline`, `Strikethrough`, `ClearFormatting`, `Code`, `Subscript`, `Superscript`, `Highlight`, `UnsetColor` |
| Headings and blocks | `H1`, `H2`, `H3`, `H4`, `H5`, `H6`, `Blockquote`, `CodeBlock`, `Hr` |
| Lists | `BulletList`, `OrderedList`, `TaskList`, `TaskListSink`, `TaskListLift` |
| Alignment | `AlignLeft`, `AlignCenter`, `AlignRight`, `AlignJustify` |
| Links and history | `Unlink`, `Undo`, `Redo` |
| Tables | `InsertTable`, `DeleteTable`, `AddColumnBefore`, `AddColumnAfter`, `DeleteColumn`, `AddRowBefore`, `AddRowAfter`, `DeleteRow`, `MergeOrSplitCell`, `ToggleHeaderColumn`, `ToggleHeaderRow`, `ToggleTableColumnLines`, `ToggleTableRowLines` |

They are also exported individually with a `Control` suffix (for example `BoldControl`,
`StrikeThroughControl`, `InsertTableControl`). `ToggleTableColumnLines` and
`ToggleTableRowLines` show or hide the cell borders in the editor only.

### `RichTextEditor.Link`

Opens a popover to add or edit the link of the selection. `Mod+K` opens it too.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `disableTooltips` | `boolean` | `false` | Hides the tooltip of the external link toggle. |
| `initialExternal` | `boolean` | `false` | Whether new links open in a new tab by default. |

Also accepts the `IRichTextEditorControlBaseProps` except `onClick`.

### `RichTextEditor.Color`

Single button that applies one text color.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | — | **Required.** CSS color to apply. |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### `RichTextEditor.ColorPicker`

Text color popover with a palette and a custom color picker.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `colors` | `string[]` | — | **Required.** Palette colors. |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### `RichTextEditor.FontFamily`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `fontFamilies` | `string[]` | `fontFamilies` of the editor, or Arial, Verdana, Tahoma, Trebuchet MS, Georgia, Times New Roman, Courier New, and Segoe UI | Fonts to list. |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

### `RichTextEditor.BgColorPicker`

Changes the background color of the content area using `bgColorPickerColors`. Accepts
`className` and `style`.

### `RichTextEditor.ImageUpload` and `RichTextEditor.EmojiPicker`

`ImageUpload` opens a file dialog for images, applies `imageCrop`, and inserts the image
through `onImageUpload` or as a data URL. `EmojiPicker` opens the library
[EmojiPicker](../EmojiPicker/README.md) and inserts the selected emoji. Both accept
`IRichTextEditorControlBaseProps` except `icon`.

### `RichTextEditor.SourceCode`

Switches the content to its HTML source in a code block, and back. Accepts `className` and
`style`.

### `RichTextEditor.DragHandle`

A handle shown next to the hovered block to drag it to a new position. Place it next to
`RichTextEditor.Content`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `nested` | `boolean` | `false` | Also shows handles for nested blocks such as list items. |
| `onNodeChange` | `(data: { node: Node \| null; editor: Editor; pos: number }) => void` | — | Called when the hovered node changes. `node` is a ProseMirror node (`@tiptap/pm/model`). |
| `className` | `string` | — | Class name on the handle. |
| `style` | `React.CSSProperties` | — | Inline style on the handle. |

### `RichTextEditor.TableActiveControls`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Rendered only while the cursor is inside a table. |

### `RichTextEditor.Control` and `RichTextEditor.ControlBase`

Building blocks for custom toolbar buttons. `ControlBase` renders an `icon` inside a
`Control`. Clicks are ignored while the editor is not editable.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | — | Shows the pressed state. |
| `interactive` | `boolean` | `true` | When `false`, the button is removed from the tab order and hidden from assistive technology. |
| `disabled` | `boolean` | — | Disables the button. |
| `onClick` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | — | Click handler. |
| `onMouseDown` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | — | Mouse down handler. The default is prevented to keep the editor selection. |
| `aria-label` | `string` | — | Accessible label. |
| `title` | `string` | — | Tooltip text. |
| `icon` | `React.FC<{ style: React.CSSProperties }>` | — | Icon component (`ControlBase` only). |
| `children` | `React.ReactNode` | — | Button content (`Control`). |
| `className` | `string` | — | Class name. |
| `style` | `React.CSSProperties` | — | Inline style. |

`createControl({ label, icon, isActive, isDisabled, operation })` creates a control that
runs a Tiptap chain command. `label` is a key of `IRichTextEditorLabels`, and `operation`
and `isActive` take a command or mark name with optional attributes.

## Types

### `IRichTextEditorImageCropOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | — | Enables the crop step. |
| `aspect` | `number` | `4 / 3` | Aspect ratio of a rectangular selection. |
| `cropShape` | `'rect' \| 'round'` | `'rect'` | Selection shape. |
| `minZoom` | `number` | `1` | Minimum zoom. |
| `maxZoom` | `number` | `3` | Maximum zoom. |
| `initialRotation` | `number` | `0` | Initial rotation in degrees. |
| `outputType` | `'image/jpeg' \| 'image/png' \| 'image/webp'` | `'image/png'` | Output image type. |
| `outputQuality` | `number` | `0.92` | JPEG or WebP quality from 0 to 1. |

### `IRenderContentAsEmailHtmlOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `fontFamily` | `string` | `'Arial, Helvetica, sans-serif'` | Font of the email body. |
| `backgroundColor` | `string` | `'#ffffff'` | Background of the content card. |
| `wrapperBackground` | `string` | `'#f5f5f5'` | Background of the outer wrapper. |
| `maxWidth` | `number` | `600` | Maximum content width in pixels. |
| `contentPadding` | `string` | `'32px 40px'` | Padding inside the content card. |

## Other exports

| Export | Description |
| --- | --- |
| `useRichTextEditor(options)` | Creates a Tiptap editor with the same extensions (`content`, `placeholder`, `editable`). `RichTextEditor` creates its own editor and does not accept one. |
| `renderContentAsEmailHtml(html, options?)` | Converts editor HTML into an inline-styled email document. |
| `Link`, `TableKit`, `getTaskListExtension(TaskItem)`, `RichTextEditorResizableImage`, `RichTextEditorImage` | Tiptap extensions used by the editor. |
| `RichTextEditorImageCropDialog`, `useRichTextEditorImageCrop`, `createCroppedImage`, `createCroppedImageFromCanvas` | Image cropping building blocks. |
