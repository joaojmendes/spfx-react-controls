import * as React from 'react';
import {
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components';
import { useSearchParams } from 'react-router-dom';
import {
  Stack,
  TextControl,
  TypographyControl,
  type TextControlChange,
  type TextControlImagePickerRenderProps,
  type TextControlTableBorderStyle,
} from '@spteck/spfx-react-controls';
import {
  injectTextControlShowcaseFontFaces,
  TEXT_CONTROL_SHOWCASE_FONTS,
} from '../data/textControlFontFamilies';

type TextControlE2EScenario =
  | 'text'
  | 'table'
  | 'merged-horizontal'
  | 'merged-vertical'
  | 'lists'
  | 'empty';

const TEXT_CONTENT = `<h1>Existing heading</h1>
<p>Formatting target</p>
<p>Secondary target</p>
<p>Link target</p>
<p>First list target</p>
<p>Second list target</p>
<p>Third list target</p>
<p><strong><em><u>Painter source</u></em></strong></p>
<p>Painter destination</p>`;

const TABLE_CONTENT = `<p>Before table paragraph</p>
<table data-border-style="bordered"><tbody>
<tr><th>A1</th><th>A2</th><th>A3</th></tr>
<tr><td>B1</td><td>B2</td><td>B3</td></tr>
<tr><td>C1</td><td>C2</td><td>C3</td></tr>
</tbody></table>
<p>After table paragraph</p>`;

const MERGED_HORIZONTAL_CONTENT = `<table data-border-style="bordered"><tbody>
<tr><td rowspan="2">Tall cell</td><td>Top right</td></tr>
<tr><td>Bottom right</td></tr>
</tbody></table>`;

const MERGED_VERTICAL_CONTENT = `<table data-border-style="bordered"><tbody>
<tr><td colspan="2">Wide cell</td><td>Right cell</td></tr>
<tr><td>Bottom left</td><td>Bottom middle</td><td>Bottom right</td></tr>
</tbody></table>`;

const LIST_CONTENT = `<ol start="3"><li>Previous list one</li><li>Previous list two</li></ol>
<p>List separator</p>
<ol><li>Current list item</li></ol>`;

const CONTENT_BY_SCENARIO: Record<TextControlE2EScenario, string> = {
  text: TEXT_CONTENT,
  table: TABLE_CONTENT,
  'merged-horizontal': MERGED_HORIZONTAL_CONTENT,
  'merged-vertical': MERGED_VERTICAL_CONTENT,
  lists: LIST_CONTENT,
  empty: '<p></p>',
};

const TABLE_BORDER_STYLES: readonly TextControlTableBorderStyle[] = [
  'bordered',
  'top',
  'bottom',
  'left',
  'right',
  'outside',
  'inside',
  'horizontal',
  'vertical',
  'borderless',
];

const CUSTOM_IMAGE_URL = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180">
  <rect width="320" height="180" fill="#0f6cbd" />
</svg>`)}`;

type E2EImagePickerMode = 'url' | 'file';

interface E2EImagePickerProps extends TextControlImagePickerRenderProps {
  mode: E2EImagePickerMode;
}

const E2EImagePicker: React.FC<E2EImagePickerProps> = ({
  mode,
  trigger,
  disabled,
  accept,
  onPick,
}) => {
  const handlePick = (): void => {
    if (mode === 'url') {
      onPick({
        kind: 'url',
        src: CUSTOM_IMAGE_URL,
        alt: 'Custom URL picker image',
        title: 'Custom URL title',
      });
      return;
    }

    onPick({
      kind: 'file',
      file: new File([
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"></svg>',
      ], 'custom-picker.svg', { type: 'image/svg+xml' }),
      alt: 'Custom File picker image',
      title: 'Custom File title',
    });
  };

  return (
    <Menu>
      <MenuTrigger disableButtonEnhancement>{trigger}</MenuTrigger>
      <MenuPopover data-testid="custom-image-picker" data-accept={accept}>
        <MenuList>
          <MenuItem disabled={disabled} onClick={handlePick}>
            Choose custom {mode}
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

E2EImagePicker.displayName = 'E2EImagePicker';

const getScenario = (value: string | null): TextControlE2EScenario => {
  if (
    value === 'table'
    || value === 'merged-horizontal'
    || value === 'merged-vertical'
    || value === 'lists'
    || value === 'empty'
  ) {
    return value;
  }
  return 'text';
};

const getDefaultBorderStyle = (value: string | null): TextControlTableBorderStyle => (
  TABLE_BORDER_STYLES.find((borderStyle) => borderStyle === value) ?? 'bordered'
);

const getOptionalBoolean = (value: string | null): boolean | undefined => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

const getOptionalPositiveInteger = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const parsedValue = Number.parseInt(value, 10);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : undefined;
};

interface TextControlE2EHarnessProps {
  content: string;
  searchParams: URLSearchParams;
}

const TextControlE2EHarness: React.FC<TextControlE2EHarnessProps> = ({
  content,
  searchParams,
}) => {
  const [html, setHtml] = React.useState(content);
  const fontFamiliesEnabled = searchParams.get('fontFamilies') === 'true';

  React.useEffect(() => {
    if (fontFamiliesEnabled) injectTextControlShowcaseFontFaces(TEXT_CONTROL_SHOWCASE_FONTS);
  }, [fontFamiliesEnabled]);
  const [changeCount, setChangeCount] = React.useState(0);
  const [focusCount, setFocusCount] = React.useState(0);
  const [blurCount, setBlurCount] = React.useState(0);
  const editable = searchParams.get('editable') !== 'false';
  const controlled = searchParams.get('controlled') === 'true';
  const toolbarVisibility = searchParams.get('toolbarVisibility') === 'never' ? 'never' : 'always';
  const defaultBorderStyle = getDefaultBorderStyle(searchParams.get('defaultBorderStyle'));
  const customImagePicker = searchParams.get('customImagePicker');
  const customImagePickerMode: E2EImagePickerMode | undefined = customImagePicker === 'url'
    || customImagePicker === 'file'
    ? customImagePicker
    : undefined;

  const handleChange = (change: TextControlChange): void => {
    setHtml(change.html);
    setChangeCount((currentCount) => currentCount + 1);
  };

  const valueProps = controlled
    ? { value: html }
    : { defaultValue: content };

  const handleImageUpload = searchParams.get('customImageUpload') === 'true'
    ? (file: File, insertImage: (source: string) => void): void => insertImage(`uploaded:${file.name}`)
    : undefined;

  return (
    <Stack direction="vertical" gap="m" padding="m" data-testid="text-control-e2e-page">
      <TypographyControl fontSize="xl" fontWeight="semibold">
        TextControl E2E harness
      </TypographyControl>
      {controlled && (
        <Button
          data-testid="set-external-value"
          onClick={() => setHtml('<p>Externally controlled value</p>')}
        >
          Set external value
        </Button>
      )}
      <TextControl
        {...valueProps}
        editable={editable}
        toolbarVisibility={toolbarVisibility}
        toolbar={{
          enabled: getOptionalBoolean(searchParams.get('toolbarEnabled')),
          showFormatPainter: getOptionalBoolean(searchParams.get('showFormatPainter')),
          showInsertImage: getOptionalBoolean(searchParams.get('showInsertImage')),
          showInsertTable: getOptionalBoolean(searchParams.get('showInsertTable')),
          showAiAction: searchParams.get('renderAiAction') === 'true',
        }}
        image={{
          enabled: getOptionalBoolean(searchParams.get('imageEnabled')),
          accept: searchParams.get('imageAccept') ?? undefined,
          crop: searchParams.get('crop') === 'true'
            ? { enabled: true, aspect: 16 / 9, cropShape: 'rect', outputType: 'image/png' }
            : { enabled: false },
        }}
        link={{
          allowExternalLinks: getOptionalBoolean(searchParams.get('allowExternalLinks')),
          defaultTarget: searchParams.get('defaultTarget') === '_blank' ? '_blank' : '_self',
        }}
        table={{
          enabled: getOptionalBoolean(searchParams.get('tableEnabled')),
          maxRows: getOptionalPositiveInteger(searchParams.get('maxRows')),
          maxColumns: getOptionalPositiveInteger(searchParams.get('maxColumns')),
          defaultBorderStyle,
        }}
        placeholder="E2E placeholder"
        contentBackground={searchParams.get('contentBackground') ?? undefined}
        fontFamily={searchParams.get('fontFamily') ?? undefined}
        fontFamilies={fontFamiliesEnabled ? TEXT_CONTROL_SHOWCASE_FONTS : undefined}
        minHeight={searchParams.get('minHeight') ?? undefined}
        maxHeight={searchParams.get('maxHeight') ?? undefined}
        toolbarContent={searchParams.get('toolbarContent') === 'true'
          ? <Button aria-label="Custom toolbar action">Custom</Button>
          : undefined}
        renderAiAction={searchParams.get('renderAiAction') === 'true'
          ? () => <Button aria-label="Custom AI action">AI</Button>
          : undefined}
        renderImagePicker={customImagePickerMode
          ? (pickerProps) => <E2EImagePicker {...pickerProps} mode={customImagePickerMode} />
          : undefined}
        onImageUpload={handleImageUpload}
        onChange={handleChange}
        onFocus={() => setFocusCount((currentCount) => currentCount + 1)}
        onBlur={() => setBlurCount((currentCount) => currentCount + 1)}
      />
      <output hidden data-testid="serialized-html">{html}</output>
      <output hidden data-testid="change-count">{changeCount}</output>
      <output hidden data-testid="focus-count">{focusCount}</output>
      <output hidden data-testid="blur-count">{blurCount}</output>
    </Stack>
  );
};

TextControlE2EHarness.displayName = 'TextControlE2EHarness';

export const TextControlE2EPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const scenario = getScenario(searchParams.get('scenario'));
  const scenarioKey = searchParams.toString();
  // `content` seeds the editor with previously serialized HTML so tests can
  // verify persisted content reloads (and normalizes) on mount.
  const initialContent = searchParams.get('content') ?? CONTENT_BY_SCENARIO[scenario];

  return (
    <TextControlE2EHarness
      key={scenarioKey}
      content={initialContent}
      searchParams={searchParams}
    />
  );
};

TextControlE2EPage.displayName = 'TextControlE2EPage';
