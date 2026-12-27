import React from 'react';
import {
  ThemePicker,
  generateBrandRamp,
  type IThemeDefinition,
  type IThemeSelection,
} from '@spteck/spfx-react-controls/theme-picker';

const providedThemes: IThemeDefinition[] = [
  {
    id: 'corp-blue',
    name: 'Corporate Blue',
    brandRamp: generateBrandRamp('#1D4ED8'),
  },
];

const customThemes: IThemeDefinition[] = [
  {
    id: 'my-brand',
    name: 'My Brand',
    brandRamp: generateBrandRamp('#B42318'),
    surfaces: { lightCanvas: '#FDF3F2', darkCanvas: '#2E120E' },
  },
];

/**
 * ThemePicker with consumer-provided themes and editor-created custom
 * themes, without the host source (the host has no theme to follow here)
 * and with clearing enabled — removing the tag fires onChange(undefined).
 */
export const ThemePickerCustomThemesSample: React.FC = () => {
  const [selection, setSelection] = React.useState<IThemeSelection | undefined>({
    source: 'custom',
    themeId: 'my-brand',
    appearance: 'light',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
      <ThemePicker
        value={selection}
        onChange={setSelection}
        providedThemes={providedThemes}
        customThemes={customThemes}
        includeHostSource={false}
        allowClear
        width="100%"
      />
      <span style={{ fontSize: 12, opacity: 0.7 }}>
        Selected: {selection === undefined ? 'none' : JSON.stringify(selection)}
      </span>
    </div>
  );
};