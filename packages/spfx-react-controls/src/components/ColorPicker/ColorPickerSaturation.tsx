import React, { useCallback, useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { IColorPickerSaturationProps, IColorPickerPointerProps } from './IColorPickerProps';
import { color as colorUtil, clampHsva, HsvaColor } from './colorConvert';
import { ColorPickerInteractive } from './ColorPickerInteractive';
import { useColorPickerStyles } from './useColorPickerStyles';
import { useColorPickerStrings } from '../../hooks/useLocalizationStrings';

const DefaultPointer: React.FC<IColorPickerPointerProps> = ({ color: c, left, top }) => {
  const styles = useColorPickerStyles();
  return (
    <div
      className={styles.pointer}
      style={{
        left: `${(left ?? 0) * 100}%`,
        top: `${(top ?? 0) * 100}%`,
        backgroundColor: c,
      }}
    />
  );
};

export const ColorPickerSaturation: React.FC<IColorPickerSaturationProps> = ({
  hsva,
  onChange,
  pointer: Pointer = DefaultPointer,
  radius = 6,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();
  const handleMove = useCallback(
    (interaction: { left: number; top: number }) => {
      const newHsva: HsvaColor = clampHsva({
        h: hsva.h,
        s: interaction.left * 100,
        v: (1 - interaction.top) * 100,
        a: hsva.a,
      });
      onChange?.(colorUtil(newHsva));
    },
    [hsva.h, hsva.a, onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let { s, v } = hsva;
      const step = e.shiftKey ? 10 : 1;
      switch (e.key) {
        case 'ArrowRight': s = Math.min(100, s + step); break;
        case 'ArrowLeft': s = Math.max(0, s - step); break;
        case 'ArrowUp': v = Math.min(100, v + step); break;
        case 'ArrowDown': v = Math.max(0, v - step); break;
        default: return;
      }
      e.preventDefault();
      onChange?.(colorUtil(clampHsva({ ...hsva, s, v })));
    },
    [hsva, onChange],
  );

  const containerStyle = useMemo(() => css({
    height: typeof style?.height === 'number' ? style.height : 150,
    ...style,
    backgroundImage: `linear-gradient(0deg, #000, transparent), linear-gradient(90deg, #fff, transparent)`,
    backgroundColor: `hsl(${hsva.h}, 100%, 50%)`,
  }), [hsva.h, style]);

  return (
    <ColorPickerInteractive onMove={handleMove} className={mergeClasses(styles.saturation, className)}>
      <div
        className={containerStyle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="slider"
        aria-label={strings.saturationPanel}
        aria-valuetext={`Saturation ${Math.round(hsva.s)}%, Brightness ${Math.round(hsva.v)}%`}
        style={{ borderRadius: radius }}
      >
        <Pointer
          color={colorUtil(hsva).hex}
          left={hsva.s / 100}
          top={1 - hsva.v / 100}
        />
      </div>
    </ColorPickerInteractive>
  );
};
