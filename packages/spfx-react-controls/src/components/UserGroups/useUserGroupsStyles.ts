import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useUserGroupsStyles = () => {
  const container = css`
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
  `;

  /** Clamps email text to a single truncated line. */
  const truncatedCell = css`
    max-width: 100%;
    min-width: 0;
    padding-right: ${tokens.spacingHorizontalM};
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-all;
  `;

  return { container, truncatedCell };
};
