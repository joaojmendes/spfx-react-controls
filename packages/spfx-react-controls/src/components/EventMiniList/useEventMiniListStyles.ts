import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IEventMiniListStyles {
  emptyCard: string;
  emptyIconBox: string;
}

export const useEventMiniListStyles = (): IEventMiniListStyles => ({
  emptyCard: css({
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    background: tokens.colorNeutralBackground1,
  }),
  emptyIconBox: css({
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorBrandBackground,
    flexShrink: 0,
  }),
});
