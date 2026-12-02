import * as React from 'react';
import {
  ColorSwatch,
  SwatchPicker,
  SwatchPickerRow,
  Tooltip,
} from '@fluentui/react-components';
import type { TextControlTableColorOption } from './textControlTableColors';
import { useTextControlStyles } from './useTextControlStyles';
import { useTextControlStrings } from '../../hooks/useLocalizationStrings';

export interface TextControlTableColorSwatchesProps {
  ariaLabel: string;
  colors: readonly TextControlTableColorOption[];
  columns: number;
  selectedValue?: string;
  onSelect: (value: string) => void;
}

export const TextControlTableColorSwatches: React.FC<TextControlTableColorSwatchesProps> = ({
  ariaLabel,
  colors,
  columns,
  selectedValue,
  onSelect,
}) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const rows = Array.from(
    { length: Math.ceil(colors.length / columns) },
    (_item, rowIndex) => colors.slice(rowIndex * columns, (rowIndex + 1) * columns),
  );

  return (
    <SwatchPicker
      className={styles.tableColorPalette}
      layout="grid"
      shape="circular"
      size="medium"
      spacing="small"
      selectedValue={selectedValue ?? ''}
      aria-label={ariaLabel}
      onSelectionChange={(_event, data) => onSelect(data.selectedValue)}
    >
      {rows.map((row, rowIndex) => (
        <SwatchPickerRow key={`${ariaLabel}-${rowIndex}`}>
          {row.map((option) => (
            <Tooltip key={option.value} content={strings.colorLabels[option.label] ?? option.label} relationship="label">
              <ColorSwatch
                className={styles.tableColorSwatch}
                color={option.color}
                value={option.value}
                aria-label={strings.colorLabels[option.label] ?? option.label}
                title={strings.colorLabels[option.label] ?? option.label}
              />
            </Tooltip>
          ))}
        </SwatchPickerRow>
      ))}
    </SwatchPicker>
  );
};

TextControlTableColorSwatches.displayName = 'TextControlTableColorSwatches';
