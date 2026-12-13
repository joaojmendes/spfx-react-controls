import React, { useCallback, useMemo, useState } from 'react';

import { IconButtonProps } from './IconButtonProps';
import { Button, tokens } from '@fluentui/react-components';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  hoverIcon,
  imageSrc,
  width = 24,
  height = 24,
  color,
  hoverColor,
  onClick,
  enabled = true,
  ariaLabel,
}) => {
  const commonStrings = useCommonStrings();
  // Use Fluent UI 9 tokens directly.
  const defaultIconColor = color || tokens.colorBrandBackground;
  const defaultHoverColor = hoverColor || tokens.colorBrandBackgroundHover;
  const defaultFontFamily = tokens.fontFamilyBase;

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = useCallback(() => {
    if (enabled) {
      setIsHovered(true);
    }
  }, [enabled]);

  const handleMouseLeave = useCallback(() => {
    if (enabled) {
      setIsHovered(false);
    }
  }, [enabled]);

  // Memoize the current icon to render.
  const currentIcon = useMemo(() => {
    if (!enabled) {
      return icon;
    }
    return isHovered && hoverIcon ? hoverIcon : icon;
  }, [isHovered, hoverIcon, icon, enabled]);

  // Memoize style for the icon element.
  const iconStyle = useMemo<React.CSSProperties>(
    () => ({
      width,
      height,
      color: isHovered ? defaultHoverColor : defaultIconColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: enabled ? 1 : 0.5,
      fontFamily: defaultFontFamily,
      fontSize: 'inherit',
    }),
    [width, height, isHovered, defaultHoverColor, defaultIconColor, enabled, defaultFontFamily]
  );

  // Memoize button and image styles.
  const buttonStyle = useMemo<React.CSSProperties>(
    () => ({
      border: 'none',
      background: 'none',
      padding: 0,
      width,
      minWidth: width,
      height,
      minHeight: height,
      flex: '0 0 auto',
      cursor: enabled ? 'pointer' : 'default',
    }),
    [enabled, height, width]
  );

  const imageStyle = useMemo<React.CSSProperties>(
    () => ({
      width,
      height,
      objectFit: 'contain',
      opacity: enabled ? 1 : 0.5,
    }),
    [width, height, enabled]
  );

  return (
    <Button
      onClick={enabled ? onClick : undefined}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      disabled={!enabled}
      style={buttonStyle}
      aria-label={ariaLabel ?? commonStrings.iconButton}
    >
      {imageSrc ? (
        <img src={imageSrc} alt="" style={imageStyle} />
      ) : (
        React.cloneElement(currentIcon, {
          style: { ...currentIcon.props.style, ...iconStyle },
        })
      )}
    </Button >
  );
};

export default React.memo(IconButton);
