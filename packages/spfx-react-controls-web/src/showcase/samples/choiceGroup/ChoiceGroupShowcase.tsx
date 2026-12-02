import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  choiceGroupBasicCode,
  choiceGroupColumnsCode,
  choiceGroupImagesCode,
  choiceGroupDisabledCode,
} from '../../data/choiceGroupShowcaseCodeSamples';
import {
  choiceGroupProps,
} from '../../data/componentProps';
import { ChoiceGroup, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

/* ─── Option sets ─── */

const layoutOptions: IChoiceGroupOption[] = [
  { key: 'list',     text: 'List',     icon: 'fluent:list-24-regular' },
  { key: 'grid',     text: 'Grid',     icon: 'fluent:grid-24-regular' },
  { key: 'board',    text: 'Board',    icon: 'fluent:table-simple-24-regular' },
  { key: 'gallery',  text: 'Gallery',  icon: 'fluent:image-multiple-24-regular' },
  { key: 'compact',  text: 'Compact',  icon: 'fluent:apps-list-detail-24-regular' },
  { key: 'timeline', text: 'Timeline', icon: 'fluent:timeline-24-regular' },
];

const twoColumnOptions: IChoiceGroupOption[] = [
  { key: 'star',     text: 'Favorites',  icon: 'fluent:star-24-regular' },
  { key: 'heart',    text: 'Liked',      icon: 'fluent:heart-24-regular' },
  { key: 'bookmark', text: 'Saved',      icon: 'fluent:bookmark-24-regular' },
  { key: 'flag',     text: 'Flagged',    icon: 'fluent:flag-24-regular' },
];

const imageOptions: IChoiceGroupOption[] = [
  { key: 'nature',   text: 'Nature',   imageUrl: 'https://picsum.photos/seed/nature/80/80' },
  { key: 'city',     text: 'City',     imageUrl: 'https://picsum.photos/seed/city/80/80' },
  { key: 'abstract', text: 'Abstract', imageUrl: 'https://picsum.photos/seed/abstract/80/80' },
];

const disabledOptions: IChoiceGroupOption[] = [
  { key: 'check', text: 'Available',  icon: 'fluent:checkmark-circle-24-regular' },
  { key: 'lock1', text: 'Locked',     icon: 'fluent:lock-closed-24-regular', disabled: true },
  { key: 'star2', text: 'Available',  icon: 'fluent:star-24-regular' },
  { key: 'lock2', text: 'Locked',     icon: 'fluent:lock-closed-24-regular', disabled: true },
];

/* ─── Page ─── */

export const ChoiceGroupShowcase: React.FC = () => {
  const [layoutKey,    setLayoutKey]    = useState('grid');
  const [twoColKey,    setTwoColKey]    = useState('star');
  const [imageKey,     setImageKey]     = useState('nature');
  const [disabledKey,  setDisabledKey]  = useState('check');

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Choice Group"
        description="A tile-based choice group where each option renders an icon or image with a label. The selected tile is highlighted with a brand-colored border and a filled radio dot in the top-right corner."
      />

      {/* Basic — icon tiles, 3 columns */}
      <ShowcaseSection
        title="Icon Tiles"
        description="Pass an Iconify icon id via the icon prop. The default grid uses 3 columns. Selection is shown with a brand border and a dot indicator."
        properties={choiceGroupProps}
        code={choiceGroupBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <ChoiceGroup
            label="Layout"
            options={layoutOptions}
            selectedKey={layoutKey}
            onChange={(key) => setLayoutKey(key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Selected: <strong>{layoutKey}</strong>
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Custom tile size */}
      <ShowcaseSection
        title="Custom Tile Size"
        description="Control tile dimensions with tileWidth and tileHeight. Tiles wrap automatically to fit the available width."
        code={choiceGroupColumnsCode}
      >
        <Stack direction="vertical" gap="m">
          <ChoiceGroup
            label="Choose"
            options={twoColumnOptions}
            selectedKey={twoColKey}
            onChange={(key) => setTwoColKey(key)}
            tileWidth={160}
            tileHeight={130}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Selected: <strong>{twoColKey}</strong>
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Image tiles */}
      <ShowcaseSection
        title="Image Tiles"
        description="Pass an imageUrl to render a photo inside each tile. The image takes precedence over icon unless preferImage is false."
        code={choiceGroupImagesCode}
      >
        <Stack direction="vertical" gap="m">
          <ChoiceGroup
            label="Background theme"
            options={imageOptions}
            selectedKey={imageKey}
            onChange={(key) => setImageKey(key)}
            tileWidth={150}
            tileHeight={130}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Selected: <strong>{imageKey}</strong>
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Disabled states */}
      <ShowcaseSection
        title="Disabled States"
        description="Use disabled on the root prop to lock all options, or set disabled on individual IChoiceGroupOption items."
        code={choiceGroupDisabledCode}
      >
        <Stack direction="vertical" gap="l">
          <ChoiceGroup
            label="All disabled"
            options={disabledOptions}
            selectedKey="check"
            disabled
          />
          <ChoiceGroup
            label="Some options disabled"
            options={disabledOptions}
            selectedKey={disabledKey}
            onChange={(key) => setDisabledKey(key)}
          />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
