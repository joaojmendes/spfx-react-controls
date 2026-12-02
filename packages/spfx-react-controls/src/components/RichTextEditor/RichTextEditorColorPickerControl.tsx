import * as React from 'react';
import { Popover, PopoverTrigger, PopoverSurface, Button } from '@fluentui/react-components';
import {
  ChromeInputType,
  ColorPicker,
  hsvaToRgbaString,
  type ColorResult,
} from '../ColorPicker';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconColorPicker, IconX, IconPalette, IconCheck, IconCircleOff } from './Icons';
import type { IRichTextEditorColorPickerControlProps } from './IRichTextEditorProps';

type ColorPickerState = 'palette' | 'colorPicker';

export const RichTextEditorColorPickerControl: React.FC<IRichTextEditorColorPickerControlProps> = ({
  colors,
  className,
  style,
}) => {
  const { editor, labels, variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const [opened, setOpened] = React.useState(false);
  const [state, setState] = React.useState<ColorPickerState>('palette');
  const [currentColor, setCurrentColor] = React.useState('');

  const handleClose = React.useCallback(() => {
    setOpened(false);
  }, []);

  const handleSave = React.useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (editor?.chain().focus() as any).setColor(currentColor).run();
    handleClose();
  }, [editor, currentColor, handleClose]);

  const handleClear = React.useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (editor?.chain().focus() as any).unsetColor().run();
    handleClose();
  }, [editor, handleClose]);

  const handleColorSelect = React.useCallback(
    (color: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (editor?.chain().focus() as any).setColor(color).run();
      handleClose();
    },
    [editor, handleClose]
  );

  const handlePickerColorChange = React.useCallback((color: ColorResult) => {
    setCurrentColor(hsvaToRgbaString(color.hsva));
  }, []);

  return (
    <Popover
      open={opened}
      onOpenChange={(_, data) => {
        if (data.open) {
          setOpened(true);
          setState('palette');
          const selectedColor = editor?.getAttributes('textStyle')?.color;
          setCurrentColor(typeof selectedColor === 'string' ? selectedColor : '');
        } else {
          handleClose();
        }
      }}
      positioning="below"
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>
        <RichTextEditorControlBase
          icon={(iconProps) => <IconColorPicker {...iconProps} />}
          aria-label={labels.colorPickerControlLabel}
          title={labels.colorPickerControlLabel}
          className={className}
          style={style}
        />
      </PopoverTrigger>
      <PopoverSurface className={styles.linkEditorDropdown}>
        {/* Hidden sentinel absorbs initial trapFocus so no swatch gets the focus ring on open */}
        <span tabIndex={0} aria-hidden="true" className={styles.colorPickerSentinel} />
        {state === 'palette' ? (
          <div className={styles.colorSwatchGrid}>
            {colors.map((color) => {
              const colorLabel =
                typeof labels.colorPickerColorLabel === 'function'
                  ? labels.colorPickerColorLabel(color)
                  : `${labels.colorPickerColorLabel} ${color}`;
              return (
                <button
                  key={color}
                  type="button"
                  className={styles.colorSwatch}
                  style={{ backgroundColor: color }}
                  aria-label={colorLabel}
                  title={colorLabel}
                  onClick={() => handleColorSelect(color)}
                />
              );
            })}
          </div>
        ) : (
          <div className={styles.colorPickerInputWrap}>
            <ColorPicker.Chrome
              color={currentColor || '#000000'}
              onChange={handlePickerColorChange}
              inputType={ChromeInputType.RGBA}
              showAlpha
              showEyeDropper
              width={280}
            />
          </div>
        )}
        <div className={styles.colorPickerActions}>
          <Button
            size="small"
            appearance="subtle"
            icon={<IconX style={{ width: 14, height: 14 }} />}
            onClick={handleClose}
            title={labels.colorPickerCancel}
            aria-label={labels.colorPickerCancel}
          />
          <Button
            size="small"
            appearance="subtle"
            icon={<IconCircleOff style={{ width: 14, height: 14 }} />}
            onClick={handleClear}
            title={labels.colorPickerClear}
            aria-label={labels.colorPickerClear}
          />
          <Button
            size="small"
            appearance="subtle"
            icon={
              state === 'palette' ? (
                <IconColorPicker style={{ width: 14, height: 14 }} />
              ) : (
                <IconPalette style={{ width: 14, height: 14 }} />
              )
            }
            onClick={() =>
              setState((s) => (s === 'palette' ? 'colorPicker' : 'palette'))
            }
            title={
              state === 'palette'
                ? labels.colorPickerColorPicker
                : labels.colorPickerPalette
            }
            aria-label={
              state === 'palette'
                ? labels.colorPickerColorPicker
                : labels.colorPickerPalette
            }
          />
          {state === 'colorPicker' && (
            <Button
              size="small"
              appearance="subtle"
              icon={<IconCheck style={{ width: 14, height: 14 }} />}
              onClick={handleSave}
              title={labels.colorPickerSave}
              aria-label={labels.colorPickerSave}
            />
          )}
        </div>
      </PopoverSurface>
    </Popover>
  );
};

RichTextEditorColorPickerControl.displayName = 'RichTextEditorColorPickerControl';
