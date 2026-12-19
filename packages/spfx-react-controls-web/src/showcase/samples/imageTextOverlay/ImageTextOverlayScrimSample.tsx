import React from 'react';
import { Stack, ImageTextOverlay } from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from './overlayDemoImage';

const CONTENT =
  '<h3>Transparent, solid, and alpha surfaces</h3>' +
  '<p>Scrim, content background, image opacity, and text color are all independent.</p>';

export const ImageTextOverlayScrimSample = (): React.ReactElement => (
  <Stack direction="vertical" gap="l">
    <ImageTextOverlay
      src={OVERLAY_DEMO_IMAGE}
      alt="Abstract gradient landscape"
      imageOpacity={0.6}
      contentBackground="transparent"
      defaultValue={CONTENT}
    />
    <ImageTextOverlay
      src={OVERLAY_DEMO_IMAGE}
      alt="Abstract gradient landscape"
      scrimColor="rgba(27, 58, 107, 0.55)"
      defaultValue={CONTENT}
    />
    <ImageTextOverlay
      src={OVERLAY_DEMO_IMAGE}
      alt="Abstract gradient landscape"
      scrimOpacity={0}
      contentBackground="rgba(0, 0, 0, 0.55)"
      defaultValue={CONTENT}
    />
    <ImageTextOverlay
      src={OVERLAY_DEMO_IMAGE}
      alt="Abstract gradient landscape"
      scrimColor="#0b1f3a"
      scrimOpacity={0.5}
      contentBackground="rgba(255, 255, 255, 0.12)"
      contentColor="#ffd166"
      defaultValue={CONTENT}
    />
  </Stack>
);