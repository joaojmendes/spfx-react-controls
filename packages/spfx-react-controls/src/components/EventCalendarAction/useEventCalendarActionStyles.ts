import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IEventCalendarActionStyles {
  wrapper: string;
  button: string;
  overlayButton: string;
}

export const useEventCalendarActionStyles = (): IEventCalendarActionStyles => ({
  wrapper: css({
   
  }),

  button: css({
    color: tokens.colorNeutralForeground1,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
    '&:hover': {
      color: tokens.colorNeutralForeground1,
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  }),

  overlayButton: css({
    color: tokens.colorNeutralForegroundInverted,
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    '&:hover': {
      color: tokens.colorNeutralForegroundInverted,
      backgroundColor: tokens.colorNeutralBackgroundAlpha2,
    },
  }),
});
