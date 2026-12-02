import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useTeamsStyles = () => {
  const container = css`
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
  `;

  /** Clamps description text to a single truncated line. */
  const truncatedDescription = css`
    max-width: 100%;
    min-width: 0;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-all;
    color: ${tokens.colorNeutralForeground3};
  `;

  return { container, truncatedDescription };
};
