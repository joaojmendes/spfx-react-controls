import React from 'react';
import { ThemeManager, type IThemeConfiguration } from '@spteck/spfx-react-controls/theme-manager';

const publishedConfiguration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: 'showcase-app',
  selection: { source: 'preset', themeId: 'forest', appearance: 'light' },
  customThemes: [],
  allowPersonalAppearance: false,
};

/**
 * Read-mode sample: viewers get the gallery as a read-only catalogue.
 * All selection and appearance controls are disabled; no mutation UI.
 */
export const ThemeManagerReadOnlySample: React.FC = () => (
  <ThemeManager value={publishedConfiguration} canEdit={false} onChange={() => undefined} />
);