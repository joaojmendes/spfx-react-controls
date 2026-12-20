import React from 'react';
import {
  Dropdown,
  Option,
  Slider,
  Label,
  Input,
  tokens,
  makeStyles,
  shorthands,
} from '@fluentui/react-components';
import { ImageTextOverlay } from '@spteck/spfx-react-controls';
import type { ImageTextOverlayContentPosition } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const useStyles = makeStyles({
  panel: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: tokens.spacingVerticalM,
    marginBottom: tokens.spacingVerticalL,
  },
  field: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalXS, ...shorthands.padding(tokens.spacingVerticalS) },
  previewFrame: { ...shorthands.borderRadius(tokens.borderRadiusMedium), overflow: 'hidden' },
});

const POSITIONS: ImageTextOverlayContentPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'center-left',
  'center',
  'center-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const CONTENT =
  '<h2>Interactive playground</h2>' +
  '<p>Move the sliders and dropdowns — every change updates the overlay without remounting the editor.</p>';

export const ImageTextOverlayPlaygroundSample = (): React.ReactElement => {
  const styles = useStyles();
  const [position, setPosition] = React.useState<ImageTextOverlayContentPosition>('bottom-left');
  const [imageOpacity, setImageOpacity] = React.useState(0.85);
  const [scrimOpacity, setScrimOpacity] = React.useState(0.35);
  const [contentBackground, setContentBackground] = React.useState('transparent');
  const [contentColor, setContentColor] = React.useState('#ffffff');
  const [contentWidth, setContentWidth] = React.useState('');
  const [contentPadding, setContentPadding] = React.useState('1.5rem');
  const [html, setHtml] = React.useState(CONTENT);

  return (
    <>
      <div className={styles.panel}>
        <div className={styles.field}>
          <Label>Content position</Label>
          <Dropdown
            value={position}
            selectedOptions={[position]}
            onOptionSelect={(_, data) =>
              setPosition(data.optionValue as ImageTextOverlayContentPosition)
            }
          >
            {POSITIONS.map((candidate) => (
              <Option key={candidate} value={candidate}>
                {candidate}
              </Option>
            ))}
          </Dropdown>
        </div>
        <div className={styles.field}>
          <Label>Image opacity: {imageOpacity.toFixed(2)}</Label>
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={imageOpacity}
            onChange={(_, data) => setImageOpacity(data.value as number)}
          />
        </div>
        <div className={styles.field}>
          <Label>Scrim opacity: {scrimOpacity.toFixed(2)}</Label>
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={scrimOpacity}
            onChange={(_, data) => setScrimOpacity(data.value as number)}
          />
        </div>
        <div className={styles.field}>
          <Label htmlFor="ito-content-bg">Content background (CSS color)</Label>
          <Input
            id="ito-content-bg"
            value={contentBackground}
            onChange={(_, data) => setContentBackground(data.value)}
            placeholder="transparent"
          />
        </div>
        <div className={styles.field}>
          <Label htmlFor="ito-content-color">Content color</Label>
          <Input
            id="ito-content-color"
            value={contentColor}
            onChange={(_, data) => setContentColor(data.value)}
          />
        </div>
        <div className={styles.field}>
          <Label htmlFor="ito-content-width">Content width (blank = 65%/100% default)</Label>
          <Input
            id="ito-content-width"
            value={contentWidth}
            onChange={(_, data) => setContentWidth(data.value)}
            placeholder="65%"
          />
        </div>
        <div className={styles.field}>
          <Label htmlFor="ito-content-padding">Content padding</Label>
          <Input
            id="ito-content-padding"
            value={contentPadding}
            onChange={(_, data) => setContentPadding(data.value)}
          />
        </div>
      </div>
      <div className={styles.previewFrame}>
        <ImageTextOverlay
          src={OVERLAY_DEMO_IMAGE}
          alt="Abstract gradient landscape"
          imageOpacity={imageOpacity}
          scrimColor="#0a1424"
          scrimOpacity={scrimOpacity}
          contentPosition={position}
          contentBackground={contentBackground || 'transparent'}
          contentColor={contentColor || '#ffffff'}
          contentWidth={contentWidth.trim() === '' ? undefined : contentWidth.trim()}
          contentPadding={contentPadding || '1.5rem'}
          value={html}
          onChange={({ html: next }) => setHtml(next)}
        />
      </div>
    </>
  );
};