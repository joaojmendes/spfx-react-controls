/*     FileTypeIcon Showcase — Code Samples     */

export const fileTypeIconFilesCode = `import { FileTypeIcon, Stack, TypographyControl } from '@spteck/spfx-react-controls';

const files = [
  'https://contoso.sharepoint.com/sites/finance/Shared Documents/Q4 Financial Report.docx',
  'Budget 2027.xlsx',
  'Product launch.loop',
  'Engine housing.dwg',
  'Setup.unknown',
];

{files.map((file) => (
  <Stack key={file} direction="horizontal" alignItems="center" gap="s">
    <FileTypeIcon path={file} size={20} alt="" />
    <TypographyControl>{file.split('/').pop()}</TypographyControl>
  </Stack>
))}`;

export const fileTypeIconSizesCode = `import { FileTypeIcon } from '@spteck/spfx-react-controls';

<FileTypeIcon extension="docx" size={16} />
<FileTypeIcon extension="docx" size={20} />
<FileTypeIcon extension="docx" size={24} />
<FileTypeIcon extension="docx" size={32} />
<FileTypeIcon extension="docx" size={40} />
<FileTypeIcon extension="docx" size={48} />
<FileTypeIcon extension="docx" size={64} />
<FileTypeIcon extension="docx" size={96} />`;

export const fileTypeIconGalleryCode = `import {
  FILE_TYPE_ICONS,
  FileTypeIcon,
  getFileTypeIconName,
  getFileTypeIconUrl,
} from '@spteck/spfx-react-controls';

// Any icon by name, including items without an extension
<FileTypeIcon iconName="folder" size={48} />
<FileTypeIcon iconName="splist" size={48} />
<FileTypeIcon iconName="pbidashboard" size={48} />

// Every icon with the extensions it represents
FILE_TYPE_ICONS.map(({ name, extensions }) => (
  <FileTypeIcon key={name} iconName={name} size={48} loading="lazy" />
));

// Without rendering the control
getFileTypeIconName({ path: 'Contract.pdf' }); // "pdf"
getFileTypeIconUrl({ extension: 'xlsx', size: 32 });`;
