import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { IColorPickerWheelProps, IColorPickerPointerProps } from './IColorPickerProps';
import { color as colorUtil, HsvaColor } from './colorConvert';
import { ColorPickerInteractive } from './ColorPickerInteractive';
import { useColorPickerStyles } from './useColorPickerStyles';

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

const getWheelHandlePosition = (hsva: HsvaColor, size: number): { x: number; y: number } => {
  const center = size / 2;
  const radius = center * (hsva.s / 100);
  const angle = (hsva.h * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(angle),
    y: center + radius * Math.sin(angle),
  };
};

const getWheelValue = (x: number, y: number, size: number): { h: number; s: number } => {
  const center = size / 2;
  const dx = x - center;
  const dy = y - center;
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle < 0) angle += 360;
  const dist = Math.min(Math.sqrt(dx * dx + dy * dy), center);
  return {
    h: angle,
    s: (dist / center) * 100,
  };
};

export const ColorPickerWheel: React.FC<IColorPickerWheelProps> = ({
  color: colorProp,
  onChange,
  width = 200,
  height: heightProp,
  pointer: Pointer = DefaultPointer,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const h = heightProp ?? width;
  const containerRef = useRef<HTMLDivElement>(null);

  const resolveHsva = (c?: string | HsvaColor): HsvaColor => {
    if (!c) return { h: 0, s: 100, v: 100, a: 1 };
    if (typeof c === 'string') return colorUtil(c).hsva;
    return c;
  };

  const [hsva, setHsva] = useState<HsvaColor>(() => resolveHsva(colorProp));

  useEffect(() => {
    if (colorProp !== undefined) setHsva(resolveHsva(colorProp));
  }, [colorProp]);

  const handleMove = useCallback(
    (interaction: { left: number; top: number }) => {
      const x = interaction.left * width;
      const y = interaction.top * h;
      const { h: hue, s: sat } = getWheelValue(x, y, Math.min(width, h));
      const newHsva: HsvaColor = { h: hue, s: sat, v: hsva.v, a: hsva.a };
      const result = colorUtil(newHsva);
      setHsva(result.hsva);
      onChange?.(result);
    },
    [width, h, hsva.v, hsva.a, onChange],
  );

  const pos = getWheelHandlePosition(hsva, Math.min(width, h));

  const wheelStyle = useMemo(() => css({
    width,
    height: h,
    background: `conic-gradient(
      from 90deg,
      hsl(0, 100%, 50%),
      hsl(30, 100%, 50%),
      hsl(60, 100%, 50%),
      hsl(90, 100%, 50%),
      hsl(120, 100%, 50%),
      hsl(150, 100%, 50%),
      hsl(180, 100%, 50%),
      hsl(210, 100%, 50%),
      hsl(240, 100%, 50%),
      hsl(270, 100%, 50%),
      hsl(300, 100%, 50%),
      hsl(330, 100%, 50%),
      hsl(360, 100%, 50%)
    )`,
    borderRadius: '50%',
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: '50%',
      background: 'radial-gradient(circle, #fff 0%, transparent 70%)',
    },
  }), [width, h]);

  const containerStyle = useMemo<React.CSSProperties>(() => ({ width, height: h, ...style }), [width, h, style]);

  return (
    <ColorPickerInteractive
      onMove={handleMove}
      className={mergeClasses(styles.wheelContainer, className)}
      style={containerStyle}
    >
      <div ref={containerRef} className={wheelStyle}>
        <Pointer
          color={colorUtil(hsva).hex}
          left={pos.x / width}
          top={pos.y / h}
        />
      </div>
    </ColorPickerInteractive>
  );
};
