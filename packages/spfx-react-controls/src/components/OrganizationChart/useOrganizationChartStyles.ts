// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IOrganizationChartStyles {
  loadingContainer: string;
  divider: string;
  organizationCHartContainer: string;
}

export const useOrganizationChartStyles = (): IOrganizationChartStyles => {
  const loadingContainer = css({
    height: '100%',
    padding: '16px',
  });

  const divider = css({
    height: '1px',
    width: 'auto',
    marginLeft: '20px',
    marginRight: '20px',
    flexGrow: 0,
    '::before': {
      borderColor: tokens.colorNeutralStroke1,
    },
    '::after': {
      borderColor: tokens.colorNeutralStroke1,
    },
  });

  const organizationCHartContainer = css({
    minHeight: '240px',
    backgroundColor: tokens?.colorNeutralBackground2,
    flex: 1,
  });

  return {
    loadingContainer,
    divider,
    organizationCHartContainer,
  };
};