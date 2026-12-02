import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useUserProfileStyles = () => {
  const headerIcon = css`
    width: 14px;
    height: 14px;
  `;

  const divider = css`
    margin: 0px;
  `;

  const drawerContent = css`
    display: flex;
  `;

  const scrollableContent = css`
    overflow-y: auto;
  `;

  const container = css`
    overflow-y: auto;
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-track {
      background: ${tokens.colorNeutralBackground4};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorBrandBackground};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb:hover {
      background: ${tokens.colorBrandBackgroundHover};
    }
  `;

  const section = css`
    display: flex;
    border-radius: ${tokens.borderRadiusMedium};
    border: 1px solid ${tokens.colorNeutralStroke1};
  `;

  const sectionHeader = css``;

  const sectionTitle = css`
    color: ${tokens.colorBrandForeground1};
    font-weight: ${tokens.fontWeightSemibold};
    font-size: ${tokens.fontSizeBase300};
  `;

  const formRow = css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${tokens.spacingHorizontalM};

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  `;

  const formRowSingle = css`
    display: flex;
  `;

  const inputDisabledColor = css`
    background-color: ${tokens.colorNeutralBackground4};
    color: ${tokens.colorNeutralForeground3};
  `;

  const phoneListContainer = css`
    display: flex;
  `;

  const phoneInputRow = css`
    display: flex;
  `;

  const infoMessage = css`
    border-radius: ${tokens.borderRadiusMedium};
    border-left: 3px solid ${tokens.colorBrandBackground};
  `;

  const actionBar = css`
    display: flex;
    border-top: 1px solid ${tokens.colorNeutralStroke2};
    margin-top: ${tokens.spacingVerticalM};
  `;

  return {
    divider,
    drawerContent,
    scrollableContent,
    container,
    section,
    sectionHeader,
    sectionTitle,
    formRow,
    formRowSingle,
    inputDisabledColor,
    phoneListContainer,
    phoneInputRow,
    infoMessage,
    actionBar,
    headerIcon,
  };
};
