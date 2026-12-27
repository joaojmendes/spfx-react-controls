import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { ThemePickerSample } from '../samples/themePicker/ThemePickerSample';
import { ThemePickerCustomThemesSample } from '../samples/themePicker/ThemePickerCustomThemesSample';
import themePickerSampleCode from '../samples/themePicker/ThemePickerSample.tsx.raw';
import themePickerCustomThemesSampleCode from '../samples/themePicker/ThemePickerCustomThemesSample.tsx.raw';

export const ThemePickerShowcase: React.FC = () => (
  <React.Fragment>
    <PageHeader
      title="ThemePicker"
      description="Independent, fully controlled single-select theme picker built on ItemPicker tree mode: Follow host and Fluent default sources, the 50-theme curated catalog with palette swatches, consumer-provided themes, editor-created custom themes, and typed IThemeSelection emission — no preview, no persistence."
    />

    <ShowcaseSection
      title="Basic picker"
      description="Searchable dropdown over all theme sources. Each preset option renders its palette swatches; picking emits a typed IThemeSelection and never applies the theme as a side effect."
      code={themePickerSampleCode}
      previewStyle={{ width: '100%' }}
    >
      <ThemePickerSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Provided and custom themes"
      description="Consumer-provided themes appear in a 'Provided themes' group; editor-created custom themes in a 'Custom themes' group with swatch chips. Here the host source is hidden and allowClear lets removing the tag emit undefined."
      code={themePickerCustomThemesSampleCode}
      previewStyle={{ width: '100%' }}
    >
      <ThemePickerCustomThemesSample />
    </ShowcaseSection>
  </React.Fragment>
);