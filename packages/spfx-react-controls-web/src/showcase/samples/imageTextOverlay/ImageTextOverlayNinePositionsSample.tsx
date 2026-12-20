import React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import type { ImageTextOverlayContentPosition } from '@spteck/spfx-react-controls';
import { ImageTextOverlay } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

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

export const ImageTextOverlayNinePositionsSample = (): React.ReactElement => (
  <Stack direction="vertical" gap="m" data-image-text-overlay-positions-grid="">
    {POSITIONS.map((position) => (
      <ImageTextOverlay
        key={position}
        src={OVERLAY_DEMO_IMAGE}
        alt="Abstract gradient landscape"
        minHeight="10rem"
        scrimOpacity={0.2}
        contentPosition={position}
        defaultValue={`<p><strong>${position}</strong></p>`}
      />
    ))}
  </Stack>
);