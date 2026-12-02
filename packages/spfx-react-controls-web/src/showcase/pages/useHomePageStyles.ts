import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useHomePageStyles = () => {
  return useMemo(
    () => ({
      heroTitle: css({
        backgroundImage: `linear-gradient(135deg, ${tokens.colorBrandForeground1} 0%, ${tokens.colorPalettePurpleForeground2} 100%)`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }),
      card: css({
        cursor: 'pointer',
        transitionDuration: '0.2s',
        transitionProperty: 'box-shadow, transform',
        height: 180,
        '&:hover': {
          boxShadow: tokens.shadow16,
          transform: 'translateY(-2px)',
        },
      }),
      iconBox: css({
        width: '40px',
        height: '40px',
        borderRadius: tokens.borderRadiusMedium,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
      }),
    }),
    []
  );
};
