import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useEmailBodyStyles = () => ({
  wrapper: css`
    width: 100%;
    overflow: hidden;
  `,

  /** Shown when external images are blocked — background and border only; layout via Stack. */
  blockedBar: css`
    background: ${tokens.colorNeutralBackground3};
    border-bottom: 1px solid ${tokens.colorNeutralStroke2};
  `,

  /**
   * The iframe that renders the sanitised HTML body.
   * Height is set dynamically via JS after the iframe content loads.
   * Width is 100% and border is removed so it blends into the wrapper.
   */
  iframe: css`
    width: 100%;
    border: none;
    display: block;
  `,

  /** Plain-text body renderer — preserves whitespace and wraps long lines. */
  plainText: css`
    font-family: ${tokens.fontFamilyBase};
    font-size: ${tokens.fontSizeBase300};
    line-height: ${tokens.lineHeightBase300};
    color: ${tokens.colorNeutralForeground1};
    white-space: pre-wrap;
    word-break: break-word;
    padding: ${tokens.spacingVerticalM} ${tokens.spacingHorizontalM};
  `,
});
