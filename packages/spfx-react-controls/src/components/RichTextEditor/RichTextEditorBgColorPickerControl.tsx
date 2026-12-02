import * as React from 'react';
import { Popover, PopoverTrigger, PopoverSurface, Button } from '@fluentui/react-components';
import { cx, css } from '@emotion/css';
import {
  ChromeInputType,
  ColorPicker,
  hsvaToRgbaString,
  type ColorResult,
} from '../ColorPicker';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconBgColor, IconColorPicker, IconX, IconPalette, IconCheck, IconCircleOff } from './Icons';
import type { IRichTextEditorBgColorPickerControlProps } from './IRichTextEditorProps';

type ColorPickerState = 'palette' | 'colorPicker';

const getSwatchClassName = (color: string): string =>
  color === 'transparent'
    ? css({
        backgroundColor: 'transparent',
        backgroundImage:
          'linear-gradient(45deg, rgba(0,0,0,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(0,0,0,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.16) 75%)',
        backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
        backgroundSize: '12px 12px',
      })
    : css({ backgroundColor: color });

const getPickerColor = (color: string): string =>
  color === 'transparent' ? '#ffffff00' : color || '#ffffff';

export const RichTextEditorBgColorPickerControl: React.FC<IRichTextEditorBgColorPickerControlProps> = ({
  className,
  style,
}) => {
  const { labels, variant, bgColor, setBgColor, bgColorPickerColors } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const [opened, setOpened] = React.useState(false);
  const [state, setState] = React.useState<ColorPickerState>('palette');
  const [pickerColor, setPickerColor] = React.useState('');

  const handleClose = React.useCallback(() => {
    setOpened(false);
  }, []);

  const handleSave = React.useCallback(() => {
    setBgColor(pickerColor);
    handleClose();
  }, [setBgColor, pickerColor, handleClose]);

  const handleClear = React.useCallback(() => {
    setBgColor('');
    handleClose();
  }, [setBgColor, handleClose]);

  const handleColorSelect = React.useCallback(
    (color: string) => {
      setBgColor(color);
      handleClose();
    },
    [setBgColor, handleClose]
  );

  const handlePickerColorChange = React.useCallback((color: ColorResult) => {
    setPickerColor(hsvaToRgbaString(color.hsva));
  }, []);

  const triggerIcon = React.useMemo<React.FC<{ style: React.CSSProperties }>>(
    () =>
      (iconProps) => (
        <span className={styles.bgColorTriggerIcon}>
          <IconBgColor {...iconProps} />
          <span
            className={cx(
              styles.bgColorTriggerSwatch,
              getSwatchClassName(bgColor || 'transparent')
            )}
          />
        </span>
      ),
    [bgColor, styles.bgColorTriggerIcon, styles.bgColorTriggerSwatch]
  );

  return (
    <Popover
      open={opened}
      onOpenChange={(_, data) => {
        if (data.open) {
          setOpened(true);
          setState('palette');
          setPickerColor(bgColor || '');
        } else {
          handleClose();
        }
      }}
      positioning="below"
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>
        <RichTextEditorControlBase
          icon={triggerIcon}
          aria-label={labels.bgColorPickerControlLabel}
          title={labels.bgColorPickerControlLabel}
          className={className}
          style={style}
        />
      </PopoverTrigger>
      <PopoverSurface className={styles.linkEditorDropdown}>
        {/* Hidden sentinel absorbs initial trapFocus so no swatch gets the focus ring on open */}
        <span tabIndex={0} aria-hidden="true" className={styles.colorPickerSentinel} />
        {state === 'palette' ? (
          <div className={styles.colorSwatchGrid}>
            {bgColorPickerColors.map((color) => {
              const colorLabel =
                typeof labels.bgColorPickerColorLabel === 'function'
                  ? labels.bgColorPickerColorLabel(color)
                  : `${labels.bgColorPickerColorLabel} ${color}`;
              return (
                <button
                  key={color}
                  type="button"
                  className={cx(styles.colorSwatch, getSwatchClassName(color))}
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
              color={getPickerColor(pickerColor)}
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
            onClick={() => setState((s) => (s === 'palette' ? 'colorPicker' : 'palette'))}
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

RichTextEditorBgColorPickerControl.displayName = 'RichTextEditorBgColorPickerControl';
