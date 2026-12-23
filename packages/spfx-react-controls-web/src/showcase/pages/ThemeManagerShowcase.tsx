import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { ThemeManagerDraftSample } from '../samples/themeManager/ThemeManagerDraftSample';
import { ThemeManagerReadOnlySample } from '../samples/themeManager/ThemeManagerReadOnlySample';
import { PalettePickerSample } from '../samples/themeManager/PalettePickerSample';
import draftSampleCode from '../samples/themeManager/ThemeManagerDraftSample.tsx.raw';
import readOnlySampleCode from '../samples/themeManager/ThemeManagerReadOnlySample.tsx.raw';
import palettePickerSampleCode from '../samples/themeManager/PalettePickerSample.tsx.raw';

export const ThemeManagerShowcase: React.FC = () => (
  <React.Fragment>
    <PageHeader
      title="ThemeManager"
      description="Controlled curated theme gallery on a serializable theme contract: Follow SharePoint, Fluent defaults and eight curated families with light/dark/system/host appearances, palette swatches, a live preview under a nested provider, and explicit draft Apply/Cancel semantics owned by the host."
    />

    <ShowcaseSection
      title="Editable gallery with draft semantics"
      description="Every interaction emits a draft through onChange; the host owns Apply/Cancel. The dark toggle previews the dark variant without changing the committed configuration. Custom themes can be created, edited, duplicated, deleted, imported and exported as JSON; SharePoint persistence arrives in T4."
      code={draftSampleCode}
      previewStyle={{ width: '100%' }}
    >
      <ThemeManagerDraftSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Read-only viewer gallery"
      description="Viewers (canEdit: false) see the catalogue as a read-only list: selection and appearance controls are disabled and no mutation UI is rendered."
      code={readOnlySampleCode}
      previewStyle={{ width: '100%' }}
    >
      <ThemeManagerReadOnlySample />
    </ShowcaseSection>

    <ShowcaseSection
      title="PalettePicker"
      description="Single-select picker built on ItemPicker: every dropdown row renders a palette card with swatches, search filters by name or id, and the selected palette shows as a color-chip tag."
      code={palettePickerSampleCode}
      previewStyle={{ width: '100%' }}
    >
      <PalettePickerSample />
    </ShowcaseSection>
  </React.Fragment>
);