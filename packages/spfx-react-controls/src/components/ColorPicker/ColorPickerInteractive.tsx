import React, { useRef, useCallback } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { IColorPickerInteractiveProps } from './IColorPickerProps';
import { useColorPickerStyles } from './useColorPickerStyles';

const getRelativePosition = (
  el: HTMLDivElement,
  clientX: number,
  clientY: number,
): { left: number; top: number } => {
  const rect = el.getBoundingClientRect();
  return {
    left: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
    top: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
  };
};

export const ColorPickerInteractive: React.FC<
  IColorPickerInteractiveProps & { children?: React.ReactNode }
> = ({ onMove, onDown, className, style, children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasTouched = useRef(false);
  const styles = useColorPickerStyles();

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current) return;
      onMove?.(getRelativePosition(containerRef.current, clientX, clientY));
    },
    [onMove],
  );

  const handleMoveEnd = useCallback(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    return { onMouseMove, onMouseUp };
  }, [handleMove]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (hasTouched.current) {
        hasTouched.current = false;
        return;
      }
      e.preventDefault();
      if (!containerRef.current) return;
      const pos = getRelativePosition(containerRef.current, e.clientX, e.clientY);
      onDown?.(pos);
      onMove?.(pos);
      const { onMouseMove, onMouseUp } = handleMoveEnd();
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [onDown, onMove, handleMoveEnd],
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      hasTouched.current = true;
      if (!containerRef.current || !e.touches[0]) return;
      const pos = getRelativePosition(
        containerRef.current,
        e.touches[0].clientX,
        e.touches[0].clientY,
      );
      onDown?.(pos);
      onMove?.(pos);
    },
    [onDown, onMove],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!e.touches[0]) return;
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    },
    [handleMove],
  );

  return (
    <div
      ref={containerRef}
      className={mergeClasses(styles.interactiveContainer, className)}
      style={style}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      role="none"
    >
      {children}
    </div>
  );
};
