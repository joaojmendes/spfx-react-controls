import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IEventCardMetaStyles {
  icon: string;
  overlayIcon: string;
  locationRow: string;
  joinButton: string;
}

export const useEventCardMetaStyles = (): IEventCardMetaStyles => ({
  icon: css({
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
    marginTop: 1,
  }),

  overlayIcon: css({
    color: 'rgba(255,255,255,0.75)',
    flexShrink: 0,
    marginTop: 1,
  }),

  locationRow: css({
    flex: 1,
  }),

  joinButton: css({
    minWidth: 'auto',
    height: 20,
    padding: `0 ${tokens.spacingHorizontalS}`,
    fontSize: 11,
  }),
});
