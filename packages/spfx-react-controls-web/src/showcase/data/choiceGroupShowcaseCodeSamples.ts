/* ─── ChoiceGroup Showcase — Code Samples ─── */

export const choiceGroupBasicCode = `import { useState } from 'react';
import { ChoiceGroup } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

const options: IChoiceGroupOption[] = [
  { key: 'list',     text: 'List',     icon: 'fluent:list-24-regular' },
  { key: 'grid',     text: 'Grid',     icon: 'fluent:grid-24-regular' },
  { key: 'board',    text: 'Board',    icon: 'fluent:table-simple-24-regular' },
  { key: 'gallery',  text: 'Gallery',  icon: 'fluent:image-multiple-24-regular' },
  { key: 'compact',  text: 'Compact',  icon: 'fluent:apps-list-detail-24-regular' },
  { key: 'timeline', text: 'Timeline', icon: 'fluent:timeline-24-regular' },
];

const [selected, setSelected] = useState('grid');

<ChoiceGroup
  label="Layout"
  options={options}
  selectedKey={selected}
  onChange={(key) => setSelected(key)}
/>`;

export const choiceGroupColumnsCode = `import { useState } from 'react';
import { ChoiceGroup } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

const options: IChoiceGroupOption[] = [
  { key: 'a', text: 'Option A', icon: 'fluent:star-24-regular' },
  { key: 'b', text: 'Option B', icon: 'fluent:heart-24-regular' },
  { key: 'c', text: 'Option C', icon: 'fluent:bookmark-24-regular' },
  { key: 'd', text: 'Option D', icon: 'fluent:flag-24-regular' },
];

const [selected, setSelected] = useState('a');

// Tiles wrap automatically — control size with tileWidth / tileHeight
<ChoiceGroup
  label="Choose"
  options={options}
  selectedKey={selected}
  onChange={(key) => setSelected(key)}
  tileWidth={160}
  tileHeight={130}
/>`;

export const choiceGroupImagesCode = `import { useState } from 'react';
import { ChoiceGroup } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

const options: IChoiceGroupOption[] = [
  {
    key: 'nature',
    text: 'Nature',
    imageUrl: 'https://picsum.photos/seed/nature/80/80',
  },
  {
    key: 'city',
    text: 'City',
    imageUrl: 'https://picsum.photos/seed/city/80/80',
  },
  {
    key: 'abstract',
    text: 'Abstract',
    imageUrl: 'https://picsum.photos/seed/abstract/80/80',
  },
];

const [selected, setSelected] = useState('nature');

<ChoiceGroup
  label="Background theme"
  options={options}
  selectedKey={selected}
  onChange={(key) => setSelected(key)}
  tileWidth={150}
  tileHeight={130}
/>`;

export const choiceGroupDisabledCode = `import { ChoiceGroup } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

const options: IChoiceGroupOption[] = [
  { key: 'a', text: 'Available', icon: 'fluent:checkmark-circle-24-regular' },
  { key: 'b', text: 'Locked',    icon: 'fluent:lock-closed-24-regular', disabled: true },
  { key: 'c', text: 'Available', icon: 'fluent:star-24-regular' },
  { key: 'd', text: 'Locked',    icon: 'fluent:lock-closed-24-regular', disabled: true },
];

// Entire group disabled
<ChoiceGroup
  label="All disabled"
  options={options}
  selectedKey="a"
  disabled
/>

// Individual options disabled
<ChoiceGroup
  label="Some disabled"
  options={options}
  selectedKey="a"
  onChange={(key) => void(key)}
/>`;
