import React from 'react';
import { PalettePicker } from '@spteck/spfx-react-controls/theme-manager';

/**
 * PalettePicker sample: single-select ItemPicker over the curated preset
 * catalog. Dropdown rows render palette cards with swatches and the picked
 * palette shows as a color-chip tag.
 */
export const PalettePickerSample: React.FC = () => {
  const [paletteId, setPaletteId] = React.useState<string | undefined>('obsidian-gold');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
      <PalettePicker
        value={paletteId}
        onChange={setPaletteId}
        placeholder="Search palettes…"
        width="100%"
      />
      <span style={{ fontSize: 12, opacity: 0.7 }}>
        Selected: {paletteId ?? 'none'}
      </span>
    </div>
  );
};