import React from 'react';
import { ThemePicker, type IThemeSelection } from '@spteck/spfx-react-controls/theme-picker';

/**
 * Basic ThemePicker sample: a fully controlled single-select picker over the
 * curated catalog plus the Follow host and Fluent default sources. Picking
 * never applies anything by itself — the host decides what to do with the
 * emitted selection.
 */
export const ThemePickerSample: React.FC = () => {
  const [selection, setSelection] = React.useState<IThemeSelection | undefined>({
    source: 'preset',
    themeId: 'ocean',
    appearance: 'light',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
      <ThemePicker value={selection} onChange={setSelection} width="100%" />
      <span style={{ fontSize: 12, opacity: 0.7 }}>
        Selected: {selection ? `${selection.source}/${'themeId' in selection ? selection.themeId : ''}` : 'none'}
      </span>
    </div>
  );
};