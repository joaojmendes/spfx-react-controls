import React from 'react';
import { ImageTextOverlay } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const CONTENT =
  '<h2>Explore the new workspace</h2>' +
  '<p>Editable rich text lives directly on the image — format it with the toolbar above.</p>';

export const ImageTextOverlayBasicSample = (): React.ReactElement => (
  <ImageTextOverlay
    src={OVERLAY_DEMO_IMAGE}
    alt="Abstract gradient landscape"
    scrimColor="#000000"
    scrimOpacity={0.35}
    defaultValue={CONTENT}
    placeholder="Write on your image"
  />
);