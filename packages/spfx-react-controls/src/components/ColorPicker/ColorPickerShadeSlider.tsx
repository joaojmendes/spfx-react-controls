import React, { useCallback, useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { IColorPickerShadeSliderProps, IColorPickerPointerProps } from './IColorPickerProps';
import { color as colorUtil, clampHsva, hsvaToHsla } from './colorConvert';
import { ColorPickerInteractive } from './ColorPickerInteractive';
import { useColorPickerStyles } from './useColorPickerStyles';
import { useColorPickerStrings } from '../../hooks/useLocalizationStrings';

const DefaultPointer: React.FC<IColorPickerPointerProps> = ({ color: c, left }) => {
  const styles = useColorPickerStyles();
  return (
    <div
      className={styles.pointer}
      style={{
        left: `${(left ?? 0) * 100}%`,
        top: '50%',
        backgroundColor: c,
      }}
    />
  );
};

export const ColorPickerShadeSlider: React.FC<IColorPickerShadeSliderProps> = ({
  hsva,
  onChange,
  width = '100%',
  height = 12,
  pointer: Pointer = DefaultPointer,
  radius = 6,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const handleMove = useCallback(
    (interaction: { left: number; top: number }) => {
      const v = (1 - interaction.left) * 100;
      const newHsva = clampHsva({ ...hsva, v });
      onChange?.(colorUtil(newHsva));
    },
    [hsva, onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let { v } = hsva;
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowRight') v = Math.max(0, v - step);
      else if (e.key === 'ArrowLeft') v = Math.min(100, v + step);
      else return;
      e.preventDefault();
      onChange?.(colorUtil(clampHsva({ ...hsva, v })));
    },
    [hsva, onChange],
  );

  const { h, s } = hsvaToHsla(hsva);
  const gradient = `linear-gradient(to right, hsl(${h}, ${s}%, 50%), hsl(${h}, ${s}%, 0%))`;

  const barStyle = useMemo(() => css({
    width,
    height,
    backgroundImage: gradient,
    borderRadius: radius,
    position: 'relative',
    ...style,
  }), [width, height, gradient, radius, style]);

  const pos = 1 - hsva.v / 100;

  return (
    <ColorPickerInteractive onMove={handleMove} className={mergeClasses(styles.bar, className)}>
      <div
        className={barStyle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="slider"
        aria-label={strings.shade}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.v)}
      >
        <Pointer color={colorUtil(hsva).hex} left={pos} />
      </div>
    </ColorPickerInteractive>
  );
};
