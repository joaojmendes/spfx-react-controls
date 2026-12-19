import React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { imageTextOverlayProps } from '../data/componentProps';
import {
  imageTextOverlayBasicCode,
  imageTextOverlayScrimCode,
  imageTextOverlayPositionsCode,
  imageTextOverlayResponsiveCode,
  imageTextOverlayReadOnlyCode,
  imageTextOverlayFreeLayoutCode,
} from '../data/imageTextOverlayShowcaseCodeSamples';
import { ImageTextOverlayBasicSample } from '../samples/imageTextOverlay/ImageTextOverlayBasicSample';
import { ImageTextOverlayScrimSample } from '../samples/imageTextOverlay/ImageTextOverlayScrimSample';
import { ImageTextOverlayNinePositionsSample } from '../samples/imageTextOverlay/ImageTextOverlayNinePositionsSample';
import { ImageTextOverlayResponsiveSample } from '../samples/imageTextOverlay/ImageTextOverlayResponsiveSample';
import { ImageTextOverlayPlaygroundSample } from '../samples/imageTextOverlay/ImageTextOverlayPlaygroundSample';
import { ImageTextOverlayReadOnlySample } from '../samples/imageTextOverlay/ImageTextOverlayReadOnlySample';
import { ImageTextOverlayFreeLayoutPlaygroundSample } from '../samples/imageTextOverlay/ImageTextOverlayFreeLayoutPlaygroundSample';

export const ImageTextOverlayShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="ImageTextOverlay"
      description="Editable rich text composed over a background image — the TextControl value contract, one shared editor, a normal-flow toolbar above the image, scrim layers, nine content positions, and optional free positioning with drag and resize."
    />

    <ShowcaseSection
      title="Basic overlay editor"
      description="The formatting toolbar stays in normal flow above the image frame; images, tables, links, and the contextual table toolbar behave exactly like TextControl."
      properties={imageTextOverlayProps}
      code={imageTextOverlayBasicCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayBasicSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Independent scrim and surfaces"
      description="Image opacity, scrim color, scrim opacity, content background, and content color never stack duplicate alpha: each surface paints exactly once. contentBackground accepts transparent, solid, and alpha CSS colors."
      code={imageTextOverlayScrimCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayScrimSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="All nine content positions"
      description="top-left through bottom-right. Position moves the content block only — paragraph alignment stays with the editor's alignment toolbar."
      code={imageTextOverlayPositionsCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayNinePositionsSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Responsive content width"
      description="Content defaults to 65% of wide frames and 100% of narrow frames, always clamped to the available width — resize the 320px preview to verify no clipping."
      code={imageTextOverlayResponsiveCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayResponsiveSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Free positioning and resizing"
      description="Switch between the nine presets and free positioning. In free mode the content block is draggable and width-resizable with mouse, touch and keyboard (arrows nudge, Page keys step, Enter commits, Escape reverts). The layout is normalized against the image frame — resize the preview (down to 280px) to verify the relative position is preserved with no clipping."
      code={imageTextOverlayFreeLayoutCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayFreeLayoutPlaygroundSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Interactive playground"
      description="Adjust position, opacities, colors, width, and padding live. The TipTap editor instance survives every change — no remounts."
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayPlaygroundSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Read-only published content"
      description="editable={false} hides the toolbar; the image geometry and content placement are unchanged."
      code={imageTextOverlayReadOnlyCode}
      previewStyle={{ width: '100%' }}
    >
      <ImageTextOverlayReadOnlySample />
    </ShowcaseSection>
  </Stack>
);