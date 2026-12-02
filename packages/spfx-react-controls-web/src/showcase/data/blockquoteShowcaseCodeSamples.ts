/*     Blockquote Showcase — Code Samples     */

export const blockquoteBasicCode = `import { Blockquote } from '@spteck/spfx-react-controls';

<Blockquote cite="— Albert Einstein">
  Imagination is more important than knowledge.
</Blockquote>`;

export const blockquoteWithIconCode = `import { Blockquote } from '@spteck/spfx-react-controls';
import { Info24Regular } from '@fluentui/react-icons';

<Blockquote icon={<Info24Regular />} color="info" cite="— Documentation">
  Always check the official docs before opening an issue.
</Blockquote>`;

export const blockquoteColorsCode = `import { Blockquote } from '@spteck/spfx-react-controls';
import {
  Checkmark24Regular,
  Warning24Regular,
  ErrorCircle24Regular,
  Info24Regular,
  Star24Regular,
} from '@fluentui/react-icons';

<Blockquote icon={<Checkmark24Regular />} color="success">
  Operation completed successfully.
</Blockquote>

<Blockquote icon={<Warning24Regular />} color="warning">
  This action cannot be undone.
</Blockquote>

<Blockquote icon={<ErrorCircle24Regular />} color="danger">
  Failed to connect to the server.
</Blockquote>

<Blockquote icon={<Info24Regular />} color="info">
  Your session will expire in 5 minutes.
</Blockquote>

<Blockquote icon={<Star24Regular />} color="brand">
  Welcome to the new version of the platform!
</Blockquote>

<Blockquote color="subtle">
  A quiet note with no icon and subtle styling.
</Blockquote>`;

export const blockquoteRadiusCode = `import { Blockquote } from '@spteck/spfx-react-controls';

<Blockquote radius="small" color="brand">Small radius</Blockquote>
<Blockquote radius="medium" color="brand">Medium radius (default)</Blockquote>
<Blockquote radius="large" color="brand">Large radius</Blockquote>
<Blockquote radius="xLarge" color="brand">Extra-large radius</Blockquote>`;

export const blockquoteCustomColorCode = `import { Blockquote } from '@spteck/spfx-react-controls';

<Blockquote color="#8b5cf6" cite="— Custom">
  You can pass any valid CSS color string as the color prop.
</Blockquote>`;
