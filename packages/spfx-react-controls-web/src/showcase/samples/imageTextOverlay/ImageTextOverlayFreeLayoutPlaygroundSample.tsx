import React from 'react';
import {
  Dropdown,
  Label,
  Option,
  RadioGroup,
  Radio,
  Slider,
  Switch,
  tokens,
} from '@fluentui/react-components';
import { css, cx } from '@emotion/css';
import {
  ImageTextOverlay,
  type IImageTextOverlayFreeLayout,
  type ImageTextOverlayContentPosition,
} from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const MIN_CONTAINER_WIDTH = 280;
const MAX_CONTAINER_WIDTH = 1440;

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
  '<h2>Free positioning</h2>' +
  '<p>Drag the dotted handle to move the block, drag the edge pills to resize' +
  ' it, or focus a handle and use the arrow keys. Escape reverts.</p>';

// Styling policy: Fluent UI v9 `tokens` only (no raw CSS variables) with
// @emotion/css class names — no @griffel.
const useSampleStyles = () =>
  React.useMemo(() => {
    const panel = css({
      display: 'flex',
      flexWrap: 'wrap',
      gap: tokens.spacingVerticalM,
      alignItems: 'flex-end',
      marginBottom: tokens.spacingVerticalM,
    });
    const field = css({
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.spacingVerticalXS,
      minWidth: '12rem',
      flex: '1 1 12rem',
    });
    const readout = css({
      margin: `${tokens.spacingVerticalXS} 0`,
      fontSize: tokens.fontSizeBase200,
      color: tokens.colorBrandForeground1,
      fontFamily: tokens.fontFamilyMonospace,
    });
    const preview = css({
      maxWidth: '100%',
      minWidth: 0,
    });
    return { panel, field, readout, preview };
  }, []);

export const ImageTextOverlayFreeLayoutPlaygroundSample =
  (): React.ReactElement => {
    const styles = useSampleStyles();
    const [mode, setMode] = React.useState<'preset' | 'free'>('free');
    const [position, setPosition] =
      React.useState<ImageTextOverlayContentPosition>('bottom-left');
    // The consumer owns the configuration — exactly like a real integration
    // persisting to a property bag, SharePoint field, or backend.
    const [freeLayout, setFreeLayout] =
      React.useState<IImageTextOverlayFreeLayout>({
        x: 0,
        y: 0.5,
        width: 0.6,
      });
    const [readOnly, setReadOnly] = React.useState(false);
    const [containerWidth, setContainerWidth] = React.useState(960);

    const appliedWidth = Math.min(containerWidth, MAX_CONTAINER_WIDTH);

    return (
      <>
        <div className={styles.panel}>
          <div className={styles.field}>
            <Label id="ito-free-layout-mode-label">Layout mode</Label>
            <RadioGroup
              value={mode}
              onChange={(_, data) =>
                setMode(data.value as 'preset' | 'free')
              }
              aria-labelledby="ito-free-layout-mode-label"
              style={{ flexDirection: 'row', gap: tokens.spacingHorizontalM }}
            >
              <Radio value="preset" label="Nine presets" />
              <Radio value="free" label="Free positioning" />
            </RadioGroup>
          </div>
          {mode === 'preset' && (
            <div className={styles.field}>
              <Label htmlFor="ito-free-playground-position">
                Content position
              </Label>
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
          )}
          <div className={styles.field}>
            <Label id="ito-free-playground-width-label">
              Container width: {appliedWidth}px
            </Label>
            <Slider
              aria-labelledby="ito-free-playground-width-label"
              min={MIN_CONTAINER_WIDTH}
              max={MAX_CONTAINER_WIDTH}
              step={20}
              value={containerWidth}
              onChange={(_, data) => setContainerWidth(data.value as number)}
            />
          </div>
          <Switch
            checked={readOnly}
            onChange={(_, data) => setReadOnly(Boolean(data.checked))}
            label="Read-only"
          />
        </div>
        {mode === 'free' && (
          <div className={styles.readout} aria-live="polite">
            freeLayout = {JSON.stringify(freeLayout)}
          </div>
        )}
        <div
          className={cx(styles.preview)}
          style={{ width: appliedWidth }}
          data-testid="ito-free-playground-container"
        >
          <ImageTextOverlay
            src={OVERLAY_DEMO_IMAGE}
            alt="Abstract gradient landscape"
            scrimColor="#0a1424"
            scrimOpacity={0.35}
            minHeight="14rem"
            editable={!readOnly}
            defaultValue={CONTENT}
            {...(mode === 'free'
              ? {
                  freeLayout,
                  onFreeLayoutChange: (layout: IImageTextOverlayFreeLayout) =>
                    setFreeLayout(layout),
                }
              : { contentPosition: position })}
          />
        </div>
      </>
    );
  };