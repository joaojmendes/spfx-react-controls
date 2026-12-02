import * as React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { qrCodeProps } from '../data/componentProps';
import { QRCodeBasicSample } from '../samples/qrCode/QRCodeBasicSample';
import { QRCodePlaygroundSample } from '../samples/qrCode/QRCodePlaygroundSample';
import { QRCodeModuleStylesSample } from '../samples/qrCode/QRCodeModuleStylesSample';
import { QRCodeFinderStylesSample } from '../samples/qrCode/QRCodeFinderStylesSample';
import { QRCodeGradientLogoSample } from '../samples/qrCode/QRCodeGradientLogoSample';
import basicCode from '../samples/qrCode/QRCodeBasicSample.tsx.raw';
import playgroundCode from '../samples/qrCode/QRCodePlaygroundSample.tsx.raw';
import moduleStylesCode from '../samples/qrCode/QRCodeModuleStylesSample.tsx.raw';
import finderStylesCode from '../samples/qrCode/QRCodeFinderStylesSample.tsx.raw';
import gradientLogoCode from '../samples/qrCode/QRCodeGradientLogoSample.tsx.raw';

export const QRCodeShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="QRCode"
      description="QR generation for SPFx with Fluent UI 9 actions and Emotion styling. Encode strings or optimized segments, customize modules and finder styles, embed logos, and export SVG, PNG, or JPEG."
    />

    <ShowcaseSection
      title="Basic QR code and Fluent actions"
      description="Accessible SVG output with error correction, specification margin, copy, and download actions."
      properties={qrCodeProps}
      code={basicCode}
      previewStyle={{ width: '100%' }}
    >
      <QRCodeBasicSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Complete configuration playground"
      description="Use Fluent UI controls to change content, dimensions, correction, margin, minimum version, correction boost, colors, gradients, module geometry, finder patterns, random sizing, and responsiveness."
      code={playgroundCode}
      previewStyle={{ width: '100%' }}
    >
      <QRCodePlaygroundSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Every data-module style"
      description="All supported module renderers are shown with the exact code used by this preview."
      code={moduleStylesCode}
      previewStyle={{ width: '100%' }}
    >
      <QRCodeModuleStylesSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Every finder-pattern style"
      description="All outer finder styles plus the five additional inner-only shapes."
      code={finderStylesCode}
      previewStyle={{ width: '100%' }}
    >
      <QRCodeFinderStylesSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Gradients, logo, segments, and composition"
      description="Linear and radial gradients, image excavation, segmented content, specialized geometry, and a host-composed Fluent action."
      code={gradientLogoCode}
      previewStyle={{ width: '100%' }}
    >
      <QRCodeGradientLogoSample />
    </ShowcaseSection>

  </Stack>
);
