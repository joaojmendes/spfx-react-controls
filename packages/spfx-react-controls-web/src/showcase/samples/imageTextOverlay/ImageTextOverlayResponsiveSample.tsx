import React from 'react';
import { Stack, ImageTextOverlay } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const LONG_CONTENT =
  '<h3>Responsive content width</h3>' +
  '<p>On wide frames the content takes 65% of the width; on narrow frames it takes 100%. The text always wraps and never clips — resize your browser to watch it adapt.</p>' +
  '<p>Long unbroken tokens such as averyveryverylongwordthatcannotbreaknormallyalsorespectthewrap.</p>';

export const ImageTextOverlayResponsiveSample = (): React.ReactElement => (
  <Stack direction="vertical" gap="l">
    <div style={{ width: '100%' }}>
      <ImageTextOverlay
        src={OVERLAY_DEMO_IMAGE}
        alt="Abstract gradient landscape"
        contentPosition="center"
        defaultValue={LONG_CONTENT}
      />
    </div>
    <div style={{ width: '320px' }}>
      <ImageTextOverlay
        src={OVERLAY_DEMO_IMAGE}
        alt="Abstract gradient landscape"
        contentPosition="center"
        defaultValue={LONG_CONTENT}
      />
    </div>
  </Stack>
);