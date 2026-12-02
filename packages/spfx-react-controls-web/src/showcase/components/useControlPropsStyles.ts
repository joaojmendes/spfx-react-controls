import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useControlPropsStyles = () => {
  return useMemo(
    () => ({
      container: css({
        overflowX: 'auto',
      }),
      interfaceSection: css({
        marginTop: tokens.spacingVerticalS,
        padding: tokens.spacingHorizontalM,
        backgroundColor: tokens.colorNeutralBackground3,
        borderRadius: tokens.borderRadiusMedium,
        border: `1px solid ${tokens.colorNeutralStroke2}`,
      }),
    }),
    []
  );
};
