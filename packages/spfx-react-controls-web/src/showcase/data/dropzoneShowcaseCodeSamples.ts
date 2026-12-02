/*     Dropzone Showcase — Code Samples     */

export const dropzoneBasicCode = `import { Dropzone, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { ArrowUploadRegular } from '@fluentui/react-icons';

<Dropzone onDrop={(files) => void('Accepted files:', files)}>
  <Dropzone.Idle>
    <Stack direction="vertical" gap="s" alignItems="center">
      <ArrowUploadRegular style={{ fontSize: 48 }} />
      <TypographyControl>Drag files here or click to select</TypographyControl>
    </Stack>
  </Dropzone.Idle>
  <Dropzone.Accept>
    <TypographyControl>Drop to upload</TypographyControl>
  </Dropzone.Accept>
  <Dropzone.Reject>
    <TypographyControl>File type not accepted</TypographyControl>
  </Dropzone.Reject>
</Dropzone>`;

export const dropzoneImagesOnlyCode = `import { Dropzone, IMAGE_MIME_TYPE } from '@spteck/spfx-react-controls';

<Dropzone
  onDrop={(files) => void(files)}
  accept={IMAGE_MIME_TYPE}
>
  <Dropzone.Idle>
    <span>Drop images here (PNG, JPG, SVG, etc.)</span>
  </Dropzone.Idle>
  <Dropzone.Reject>
    <span>Only image files are accepted</span>
  </Dropzone.Reject>
</Dropzone>`;

export const dropzoneMaxSizeCode = `import { Dropzone } from '@spteck/spfx-react-controls';

<Dropzone
  onDrop={(files) => void(files)}
  maxSize={5 * 1024 * 1024}   // 5 MB
  maxFiles={3}
  onReject={(rejections) => void('Rejected:', rejections)}
>
  <Dropzone.Idle>
    <span>Max 3 files, 5 MB each</span>
  </Dropzone.Idle>
  <Dropzone.Reject>
    <span>File too large or too many files</span>
  </Dropzone.Reject>
</Dropzone>`;

export const dropzoneLoadingCode = `import { Dropzone } from '@spteck/spfx-react-controls';

const [loading, setLoading] = useState(false);

<Dropzone
  onDrop={(files) => {
    setLoading(true);
    // simulate upload
    setTimeout(() => setLoading(false), 2000);
  }}
  loading={loading}
>
  <Dropzone.Idle>
    <span>Drop files here</span>
  </Dropzone.Idle>
</Dropzone>`;

export const dropzoneDisabledCode = `import { Dropzone } from '@spteck/spfx-react-controls';

<Dropzone onDrop={() => {}} disabled>
  <Dropzone.Idle>
    <span>Dropzone is disabled</span>
  </Dropzone.Idle>
</Dropzone>`;

export const dropzoneOpenRefCode = `import { Dropzone } from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';

const openRef = useRef<() => void>();

<>
  <Dropzone onDrop={(files) => void(files)} openRef={openRef}>
    <Dropzone.Idle>
      <span>Drag files here or use the button below</span>
    </Dropzone.Idle>
  </Dropzone>

  <Button onClick={() => openRef.current?.()}>
    Select files
  </Button>
</>`;

export const dropzoneFilledCode = `import { Dropzone } from '@spteck/spfx-react-controls';

<Dropzone
  onDrop={(files) => void(files)}
  appearance="filled"
>
  <Dropzone.Idle>
    <span>Filled appearance variant</span>
  </Dropzone.Idle>
</Dropzone>`;

export const dropzoneFullScreenCode = `import { DropzoneFullScreen, IMAGE_MIME_TYPE } from '@spteck/spfx-react-controls';

<DropzoneFullScreen
  onDrop={(files) => void('Full-screen drop:', files)}
  accept={IMAGE_MIME_TYPE}
>
  <Dropzone.Accept>
    <span>Drop images anywhere on the page</span>
  </Dropzone.Accept>
  <Dropzone.Reject>
    <span>Only images are accepted</span>
  </Dropzone.Reject>
</DropzoneFullScreen>`;
