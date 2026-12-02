import React, { useCallback, useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { IColorPickerAlphaProps, IColorPickerPointerProps } from './IColorPickerProps';
import { color as colorUtil, clampHsva, hsvaToRgbaString } from './colorConvert';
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

export const ColorPickerAlpha: React.FC<IColorPickerAlphaProps> = ({
  hsva,
  onChange,
  width = '100%',
  height = 12,
  direction = 'horizontal',
  pointer: Pointer = DefaultPointer,
  radius = 6,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();
  const isHorizontal = direction === 'horizontal';

  const handleMove = useCallback(
    (interaction: { left: number; top: number }) => {
      const pos = isHorizontal ? interaction.left : interaction.top;
      const newHsva = clampHsva({ ...hsva, a: Math.round(pos * 100) / 100 });
      onChange?.(colorUtil(newHsva));
    },
    [hsva, onChange, isHorizontal],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let { a } = hsva;
      const step = e.shiftKey ? 0.1 : 0.01;
      const incKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
      const decKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
      if (e.key === incKey) a = Math.min(1, a + step);
      else if (e.key === decKey) a = Math.max(0, a - step);
      else return;
      e.preventDefault();
      onChange?.(colorUtil(clampHsva({ ...hsva, a: Math.round(a * 100) / 100 })));
    },
    [hsva, onChange, isHorizontal],
  );

  const colorFrom = hsvaToRgbaString({ ...hsva, a: 0 });
  const colorTo = hsvaToRgbaString({ ...hsva, a: 1 });
  const gradient = isHorizontal
    ? `linear-gradient(to right, ${colorFrom}, ${colorTo})`
    : `linear-gradient(to bottom, ${colorFrom}, ${colorTo})`;

  const barStyle = useMemo(() => css({
    width,
    height,
    position: 'relative',
    borderRadius: radius,
    ...style,
  }), [width, height, radius, style]);

  const gradientOverlay = useMemo(() => css({
    position: 'absolute',
    inset: 0,
    backgroundImage: gradient,
    borderRadius: 'inherit',
  }), [gradient]);

  const pos = hsva.a;

  return (
    <ColorPickerInteractive onMove={handleMove} className={mergeClasses(styles.bar, className)}>
      <div
        className={barStyle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="slider"
        aria-label={strings.alpha}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.a * 100)}
      >
        <div className={styles.checkerboard} />
        <div className={gradientOverlay}>
          <Pointer
            color={hsvaToRgbaString(hsva)}
            left={isHorizontal ? pos : 0.5}
            top={isHorizontal ? 0.5 : pos}
          />
        </div>
      </div>
    </ColorPickerInteractive>
  );
};
