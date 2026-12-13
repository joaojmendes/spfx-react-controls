import { IAppGlobalState } from '../../models/IAppGlobalState';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IOrganizationChartStyles {
  directReportsContainerGrid: string;
  loadingContainer: string;
  divider: string;
  container: string;
  organizationCHartContainer: string;
}

export const useOrganizationChartStyles = (
  globalState?: IAppGlobalState
): IOrganizationChartStyles => {
  const { containerWidth } = globalState || {};
  // Define maxHeight based on context
  const maxHeight = containerWidth ? containerWidth - 160 : 500;

  const directReportsContainerGrid = css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, max-content))',
    gap: '20px',
    width: '100%',
    paddingTop: '20px',
    justifyContent: 'center',
    justifyItems: 'stretch',
  });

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
  const container = css({
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: maxHeight,
    backgroundColor: tokens.colorNeutralBackground3,
  });
  const organizationCHartContainer = css({
    minHeight: '240px',
    backgroundColor: tokens?.colorNeutralBackground2,
    flex: 1,
  });
  return {
    directReportsContainerGrid,
    loadingContainer,
    divider,
    container,
    organizationCHartContainer,
  };
};
