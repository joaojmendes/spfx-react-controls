import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { Stack } from '@spteck/spfx-react-controls';
import { textControlProps } from '../data/componentProps';
import { TextControlBasicSample } from '../samples/textControl/TextControlBasicSample';
import { TextControlFontFamiliesSample } from '../samples/textControl/TextControlFontFamiliesSample';
import { TextControlArticleSample } from '../samples/textControl/TextControlArticleSample';
import { TextControlControlledSample } from '../samples/textControl/TextControlControlledSample';
import { TextControlReadOnlySample } from '../samples/textControl/TextControlReadOnlySample';
import { TextControlImageAndTableSample } from '../samples/textControl/TextControlImageAndTableSample';
import { TextControlCustomImagePickerSample } from '../samples/textControl/TextControlCustomImagePickerSample';
import basicCode from '../samples/textControl/TextControlBasicSample.tsx.raw';
import fontFamiliesCode from '../samples/textControl/TextControlFontFamiliesSample.tsx.raw';
import articleCode from '../samples/textControl/TextControlArticleSample.tsx.raw';
import controlledCode from '../samples/textControl/TextControlControlledSample.tsx.raw';
import readOnlyCode from '../samples/textControl/TextControlReadOnlySample.tsx.raw';
import imageAndTableCode from '../samples/textControl/TextControlImageAndTableSample.tsx.raw';
import customImagePickerCode from '../samples/textControl/TextControlCustomImagePickerSample.tsx.raw';

export const TextControlShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="TextControl"
      description="SharePoint-style Text web-part editing with a Fluent UI 9 toolbar above the editor, contextual menus, images, tables, and strict read-only mode."
    />

    <ShowcaseSection
      title="OOB-style editing toolbar"
      description="The toolbar remains mounted above the text while the control is editable, so dropdowns and color pickers stay open while you work."
      properties={textControlProps}
      code={basicCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlBasicSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Font families: Brand Center, standard, and custom"
      description="The font family picker sits between the block style and font size controls and lists the Default (inherited) font, Brand Center fonts, standard fonts, and host-provided custom fonts. The host supplies the lists through the fontFamilies prop as ITextControlFont entries (name, source and optional fontFace URLs the host must register — via useBrandCenterFonts in SharePoint or the FontFace API for custom fonts); TextControl never talks to SharePoint. When useBrandCenterFonts falls back to Fluent UI defaults it flags them with isFallback, so hosts can hide or relabel them when Brand Center is unavailable. Without the prop the picker shows the standard fonts. This sample serves the Inter family (SIL OFL 1.1) locally to demonstrate real font loading."
      code={fontFamiliesCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlFontFamiliesSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Complete article layout"
      description="A complete editable article with an H1 title, six lines of normal text, a borderless side-by-side image and copy table, bullet points, and external links."
      code={articleCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlArticleSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Controlled value and change event"
      description="Use value and onChange when the host owns the HTML document. The event also includes TipTap JSON and the editor instance."
      code={controlledCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlControlledSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Read-only published content"
      description="Set editable to false to remove editing behavior and toolbar commands."
      code={readOnlyCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlReadOnlySample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Images, cropping, and contextual table toolbar"
      description="The text toolbar stays at the top. Place the cursor in a table to open its Fluent contextual toolbar directly above that table while image insertion and text formatting remain available."
      code={imageAndTableCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlImageAndTableSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Host-defined image picker"
      description="Use renderImagePicker to compose any Fluent UI picker around the supplied toolbar trigger. Return a URL for immediate insertion or a File to retain the configured crop and onImageUpload pipeline."
      code={customImagePickerCode}
      previewStyle={{ width: '100%' }}
    >
      <TextControlCustomImagePickerSample />
    </ShowcaseSection>
  </Stack>
);
