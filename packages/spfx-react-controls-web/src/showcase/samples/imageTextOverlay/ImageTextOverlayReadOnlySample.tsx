import React from 'react';
import { ImageTextOverlay } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const CONTENT =
  '<h2>Published announcement</h2>' +
  '<p>Read-only mode hides the toolbar and keeps the overlay layout stable.</p>';

export const ImageTextOverlayReadOnlySample = (): React.ReactElement => (
  <ImageTextOverlay
    src={OVERLAY_DEMO_IMAGE}
    alt="Abstract gradient landscape"
    editable={false}
    defaultValue={CONTENT}
    contentPosition="center"
  />
);