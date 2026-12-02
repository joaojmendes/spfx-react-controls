import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const showcaseSpaRootClass: string = css({
  boxSizing: 'border-box',
  width: '100%',
  minHeight: 0,
  overflow: 'hidden',
  backgroundColor: tokens.colorNeutralBackground2,
});
