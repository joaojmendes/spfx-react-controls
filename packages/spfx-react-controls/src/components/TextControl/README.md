# TextControl

A rich text editor modeled on the SharePoint Text web part, built on Tiptap and Fluent UI 9.
It renders a formatting toolbar above an editable content area and returns the content as
HTML and JSON. Use it when authors need headings, lists, links, images, and tables in a
single ready-made editor. For a fully composable editor, see
[RichTextEditor](../RichTextEditor/README.md).

## Features

- Toolbar with format painter, block styles (normal, headings 1–4, no spacing, pull quote,
  monospaced), a font family picker (Brand Center, standard, and host-provided custom
  fonts), font size, bold, italic, underline, font color, highlight, and links.
- Overflow menus for strikethrough, superscript, subscript, remove link, clear formatting,
  indent, outdent, and paragraph spacing.
- Alignment, bulleted lists (disc, circle, square), and numbered lists (decimal, letters,
  Roman numerals) with a custom start number.
- Image insertion with resizing, optional cropping, custom upload, or a host-defined picker.
- Table insertion from a grid, with a contextual table toolbar for styles, accents, borders,
  cell fill, alignment, header rows and columns, merge and split, and alternative text.
- Controlled (`value`) or uncontrolled (`defaultValue`), with an imperative handle.
- Read-only mode hides the toolbar.
- Labels come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';

export const AnnouncementEditor: React.FC = () => {
  const [html, setHtml] = React.useState(
    '<h2>Quarterly update</h2><p>Welcome to the Contoso Q3 all-hands summary.</p>',
  );

  return (
    <TextControl
      value={html}
      onChange={({ html: next }) => setHtml(next)}
      placeholder="Write your announcement"
      image={{ enabled: true }}
      table={{ enabled: true, defaultBorderStyle: 'bordered' }}
      link={{ defaultTarget: '_blank' }}
      minHeight={240}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/text-control`.

### Read-only content

```tsx
<TextControl defaultValue={savedHtml} editable={false} />
```

### Uploading images

Without `onImageUpload`, local images are embedded as base64 data URLs. Upload the file and
insert the returned URL instead:

```tsx
<TextControl
  defaultValue={savedHtml}
  image={{
    accept: 'image/png,image/jpeg',
    crop: { enabled: true, aspect: 16 / 9, outputType: 'image/jpeg', outputQuality: 0.85 },
  }}
  onImageUpload={(file, insertImage) => {
    void uploadToSiteAssets(file).then((url) => insertImage(url));
  }}
/>
```

### Font families

The toolbar includes a font family picker between the block style and font size
controls. It offers the *Default* (inherited) option, then the fonts grouped by
source — Brand Center, standard, and custom — with each name rendered in its
own typeface. TextControl never fetches fonts itself: the consuming
application resolves and passes them, so the control stays independent of
SharePoint and storage.

```tsx
import { TextControl, useBrandCenterFonts } from '@spteck/spfx-react-controls';

const ContosoEditor: React.FC = () => {
  // Brand Center fonts plus @font-face injection; optional.
  const { fonts } = useBrandCenterFonts();

  return (
    <TextControl
      defaultValue={savedHtml}
      fontFamilies={[
        // Entries without `source` (IBrandCenterFont) are Brand Center fonts.
        ...fonts,
        { name: 'Cascadia Code', source: 'custom' },
      ]}
    />
  );
};
```

- **Selection state** — the picker reflects the current selection, shows a
  *Mixed fonts* label for multi-family selections, and supports full keyboard
  navigation through the listbox.
- **Persistence** — font families are stored by the TipTap `textStyle` mark,
  so they round-trip through both the HTML and JSON output, work in read-only
  rendering, undo/redo, and the format painter (copying a selection also copies
  its font family; pasting a snapshot without one removes the font).

#### Custom fonts (planned)

The API already supports custom fonts through
`ITextControlFont { name, source: 'custom', fontFaces?, metadata? }`. The
agreed implementation — not part of this phase — registers host fonts with the
browser-native **FontFace API** (WOFF2/WOFF/TTF/OTF stored in
`SiteAssets/SPTECK/Fonts`), persists only the font reference and metadata with
the document (never Base64 font data in HTML), and re-registers fonts when
viewers open saved content. Host fonts should therefore be registered before
they are passed to `fontFamilies` (Brand Center fonts are injected by
`useBrandCenterFonts`). When Brand Center is unavailable, `useBrandCenterFonts`
returns Fluent UI default fonts with `isFallback: true`; the TextControl font
family picker classifies those entries as **system fonts automatically**, so
the hook result can be passed to `fontFamilies` without filtering.

### Custom image picker

`renderImagePicker` replaces the local file picker. Wrap the supplied `trigger` and report
a URL or a `File` through `onPick`. File results still go through cropping and
`onImageUpload`.

```tsx
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from '@fluentui/react-components';
import { TextControl, type TextControlImagePickerRenderProps } from '@spteck/spfx-react-controls';

const StockImagePicker: React.FC<TextControlImagePickerRenderProps> = ({ trigger, disabled, onPick }) => (
  <Menu>
    <MenuTrigger disableButtonEnhancement>{trigger}</MenuTrigger>
    <MenuPopover>
      <MenuList>
        <MenuItem
          disabled={disabled}
          onClick={() =>
            onPick({
              kind: 'url',
              src: 'https://contoso.sharepoint.com/SiteAssets/team-photo.jpg',
              alt: 'Contoso marketing team',
            })
          }
        >
          Team photo
        </MenuItem>
      </MenuList>
    </MenuPopover>
  </Menu>
);

<TextControl
  defaultValue={savedHtml}
  renderImagePicker={(pickerProps) => <StockImagePicker {...pickerProps} />}
/>;
```

### Imperative handle

```tsx
import { TextControl, type TextControlHandle } from '@spteck/spfx-react-controls';

const editorRef = React.useRef<TextControlHandle>(null);

<TextControl ref={editorRef} defaultValue={savedHtml} />;

const save = (): void => {
  const html = editorRef.current?.getHtml() ?? '';
  // ...
};
```

## Props

### `TextControl`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | HTML content (controlled). Changes are applied without triggering `onChange`. |
| `defaultValue` | `string` | — | Initial HTML content (uncontrolled). |
| `onChange` | `(change: TextControlChange) => void` | — | Called after every edit with the HTML, JSON, and Tiptap editor. |
| `editable` | `boolean` | `true` | When `false`, the content is read-only and the toolbars are hidden. |
| `placeholder` | `string` | — | Placeholder shown when the editor is empty. |
| `toolbarVisibility` | `'always' \| 'never'` | `'always'` | Shows or hides the toolbars. |
| `toolbar` | `TextControlToolbarOptions` | — | Toolbar options. |
| `image` | `TextControlImageOptions` | — | Image options. |
| `link` | `TextControlLinkOptions` | — | Link dialog options. |
| `table` | `TextControlTableOptions` | — | Table options. |
| `contentBackground` | `string` | — | Background color of the content area. |
| `fontFamily` | `string` | — | Default font family of the content area. The picker's *Default* option clears explicit selections so the text follows this (or the theme's) font. |
| `fontFamilies` | `ReadonlyArray<ITextControlFont \| IBrandCenterFont>` | — | Host-provided fonts for the font family picker. `IBrandCenterFont` entries (from `useBrandCenterFonts`) are treated as Brand Center fonts, except entries flagged with `isFallback: true` — the Fluent UI defaults synthesized when Brand Center is unavailable — which are **automatically classified as system fonts** with their original CSS font stack preserved. Pass the `useBrandCenterFonts` result straight through; no host-side filtering or relabeling is needed. Standard fonts are always included; entries are de-duplicated by family name with the host list winning. |
| `minHeight` | `string \| number` | — | Minimum height of the content area. |
| `maxHeight` | `string \| number` | — | Maximum height of the content area. |
| `toolbarContent` | `React.ReactNode` | — | Extra content appended to the end of the toolbar. |
| `renderAiAction` | `(editor: Editor) => React.ReactNode` | — | Renders a custom action (for example an AI button) in the toolbar. |
| `renderImagePicker` | `TextControlRenderImagePicker` | — | Replaces the local file picker with a host-defined picker. |
| `onImageUpload` | `(file: File, insertImage: (src: string) => void) => void` | — | Uploads a selected or cropped file; call `insertImage` with the final URL. |
| `onFocus` | `(event: FocusEvent) => void` | — | Called when the editor gains focus. |
| `onBlur` | `(event: FocusEvent) => void` | — | Called when the editor loses focus. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |
| `ref` | `React.Ref<TextControlHandle>` | — | Imperative handle. |

## Types

### `TextControlToolbarOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Set to `false` to hide the toolbars. |
| `showFormatPainter` | `boolean` | `true` | Shows the format painter button. Pasting replaces the target selection's character formatting with the copied snapshot, like the SharePoint/Word format painter. |
| `showInsertImage` | `boolean` | `true` | Shows the insert image button. |
| `showInsertTable` | `boolean` | `true` | Shows the insert table button. |
| `showAiAction` | `boolean` | `true` | Renders `renderAiAction` when provided. |

### `TextControlImageOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Set to `false` to hide the insert image button. |
| `accept` | `string` | `'image/*'` | Accepted file types. |
| `crop` | `IRichTextEditorImageCropOptions` | — | Crop step shown before a file is inserted. |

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

### `TextControlLinkOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `allowExternalLinks` | `boolean` | — | When `false`, `http` and `https` links are rejected. |
| `defaultTarget` | `'_self' \| '_blank'` | — | `'_blank'` preselects "open in a new tab". |

Only `http`, `https`, `mailto`, `tel`, `#`, and `/` links are accepted.

### `TextControlTableOptions`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Set to `false` to hide the insert table button. |
| `maxRows` | `number` | `8` | Rows in the insert grid. |
| `maxColumns` | `number` | `10` | Columns in the insert grid. |
| `defaultBorderStyle` | `TextControlTableBorderStyle` | `'bordered'` | Border style of inserted tables: `'bordered'`, `'top'`, `'bottom'`, `'left'`, `'right'`, `'outside'`, `'inside'`, `'horizontal'`, `'vertical'`, or `'borderless'`. |

### `TextControlChange`

| Property | Type | Description |
| --- | --- | --- |
| `html` | `string` | Content as HTML. |
| `json` | `Record<string, unknown>` | Content as Tiptap JSON. |
| `editor` | `Editor` | The Tiptap editor instance. |

### `TextControlHandle`

| Method | Description |
| --- | --- |
| `focus()` | Focuses the editor. |
| `blur()` | Removes focus from the editor. |
| `undo()` | Undoes the last change. |
| `redo()` | Redoes the last undone change. |
| `getHtml()` | Returns the content as HTML. |
| `getJson()` | Returns the content as Tiptap JSON. |

### `TextControlImagePickerRenderProps`

| Property | Type | Description |
| --- | --- | --- |
| `trigger` | `React.ReactElement` | The standard toolbar button to wrap. |
| `disabled` | `boolean` | Whether image selection is disabled. |
| `accept` | `string` | Accepted types from `image.accept`. |
| `onPick` | `(result: TextControlImagePickerResult) => void` | Reports the selected image. |

`TextControlImagePickerResult` is either `{ kind: 'url'; src: string; alt?: string; title?: string }`
or `{ kind: 'file'; file: File; alt?: string; title?: string }`.

## Building blocks

`TextControl` is composed of exported parts that can be used to build a custom layout. They
need a Tiptap `Editor` created with `useTextControlEditor`.

```tsx
import {
  TextControlContent,
  TextControlTableToolbar,
  TextControlToolbar,
  useTextControlEditor,
} from '@spteck/spfx-react-controls';

const editor = useTextControlEditor({ content: savedHtml, editable: true });

<>
  {editor && <TextControlToolbar editor={editor} editable tableOptions={{ maxRows: 6 }} />}
  <TextControlContent editor={editor} editable minHeight={200} />
  {editor && <TextControlTableToolbar editor={editor} />}
</>;
```

| Export | Props | Description |
| --- | --- | --- |
| `useTextControlEditor` | `{ content?: string; placeholder?: string; editable: boolean }` | Creates the Tiptap editor with the TextControl extensions. Returns `Editor \| null`. |
| `TextControlContent` | `editor`, `editable`, `className`, `style`, `contentBackground`, `fontFamily`, `minHeight`, `maxHeight` | The editable content area. |
| `TextControlToolbar` | `editor`, `editable`, `className`, `style`, `imageOptions`, `linkOptions`, `tableOptions`, `toolbarOptions`, `fontFamilies`, `onImageUpload`, `renderImagePicker`, `toolbarContent`, `renderAiAction` | The main formatting toolbar. |
| `TextControlTableToolbar` | `editor`, `className`, `style`, `toolbarContent` | Floating toolbar shown while the selection is inside a table. |
| `TextControlBlockStylePicker` | `editor`, `value: TextControlBlockStyle` | Block style dropdown. |
| `TextControlFontFamilyPicker` | `editor`, `value?: string`, `mixed?: boolean`, `fontFamilies?` | Font family dropdown grouped by source (Default, Brand Center, standard, custom). |
| `TextControlFontSizePicker` | `editor`, `value: string` | Font size combo box. |
| `TextControlColorPicker` | `editor`, `mode: 'font' \| 'highlight'`, `selectedColor: string \| null` | Font color or highlight picker. |
| `TextControlAlignmentMenu` | `editor`, `alignment: TextControlAlignment` | Text alignment menu. |
| `TextControlBulletListMenu` | `editor`, `active: boolean`, `selectedStyle: TextControlBulletListStyle` | Bulleted list menu. |
| `TextControlNumberListMenu` | `editor`, `active: boolean`, `selectedStyle: TextControlNumberListStyle`, `start: number` | Numbered list menu. |
| `TextControlTablePicker` | `editor`, `disabled?` (`false`), `maxRows?` (`8`), `maxColumns?` (`10`), `defaultBorderStyle?` | Insert table grid. |
| `TextControlImageUpload` | `editor`, `editable`, `options?: TextControlImageOptions`, `onImageUpload?`, `renderImagePicker?` | Insert image button with crop dialog. |
| `TextControlLinkDialog` | `open`, `editor`, `options?: TextControlLinkOptions`, `onClose` | Insert or edit link dialog. |
| `useTextControlToolbarState` | `(editor: Editor)` | Returns the current formatting state (`TextControlToolbarState`). |
| `useTextControlTableState` | `(editor: Editor)` | Returns the current table state (`TextControlTableToolbarState`). |
| `useTextControlStyles` | — | Returns the class names used by the control. |
