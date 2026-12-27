import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { ThemeManagerDraftSample } from '../samples/themeManager/ThemeManagerDraftSample';
import { ThemeManagerReadOnlySample } from '../samples/themeManager/ThemeManagerReadOnlySample';
import draftSampleCode from '../samples/themeManager/ThemeManagerDraftSample.tsx.raw';
import readOnlySampleCode from '../samples/themeManager/ThemeManagerReadOnlySample.tsx.raw';

export const ThemeManagerShowcase: React.FC = () => (
  <React.Fragment>
    <PageHeader
      title="ThemeManager"
      description="Controlled theme configuration on a serializable theme contract: composes the independent ThemePicker with appearance (light/dark/system/host) and canvas (neutral/brand) controls, a live preview under a nested provider, a custom theme authoring section, and explicit draft Apply/Cancel semantics owned by the host."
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
  </React.Fragment>
);