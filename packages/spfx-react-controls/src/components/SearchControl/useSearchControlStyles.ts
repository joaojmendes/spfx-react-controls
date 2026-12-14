/** @jsxImportSource @emotion/react */
import { SerializedStyles, css } from "@emotion/react";
import { tokens } from "@fluentui/react-components";

export interface ISearchControlStyles {
  searchBoxStyles: SerializedStyles;
  searchBoxNormalStyles: SerializedStyles;
  iconWrapperStyles: SerializedStyles;
}

/**
 * Custom hook for SearchControl styles.
 * Provides circular (pill) and normal style variants.
 */
export const useSearchControlStyles = (): ISearchControlStyles => {
  const searchBoxStyles = css`
    border: 1px solid ${tokens.colorNeutralStroke1};
    border-radius: 50px;
    background-color: ${tokens.colorNeutralBackground1};
    padding: 5px 10px;
    box-shadow: none;
    transition: all 0.2s ease;
    position: relative;

    &::after {
      display: none !important;
    }

    &:hover {
      border-color: ${tokens.colorBrandStroke1};
    }

    &:focus-within {
      outline: none;
      border-color: ${tokens.colorBrandStroke1};
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      border-color: ${tokens.colorNeutralStroke3};
      background-color: ${tokens.colorNeutralBackground3};
    }

    input {
      border: none !important;
      outline: none !important;
      background: transparent !important;
      font-size: ${tokens.fontSizeBase300};
      color: ${tokens.colorNeutralForeground1};
      box-shadow: none !important;

      &::placeholder {
        color: ${tokens.colorNeutralForeground3};
      }

      &:focus {
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
      }
    }

    * {
      &:focus {
        outline: none !important;
        box-shadow: none !important;
      }
    }
  `;

  const searchBoxNormalStyles = css`
    border: 1px solid ${tokens.colorNeutralStroke2};
    border-radius: ${tokens.borderRadiusMedium};
    background-color: ${tokens.colorNeutralBackground1};
    padding: 5px 10px;
    box-shadow: none;
    transition: all 0.2s ease;
    position: relative;

    &::after {
      display: none !important;
    }

    &:hover {
      border-color: ${tokens.colorBrandStroke1};
    }

    &:focus-within {
      outline: none;
      border-color: ${tokens.colorBrandStroke1};
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      border-color: ${tokens.colorNeutralStroke3};
      background-color: ${tokens.colorNeutralBackground3};
    }

    input {
      border: none !important;
      outline: none !important;
      background: transparent !important;
      font-size: ${tokens.fontSizeBase300};
      color: ${tokens.colorNeutralForeground1};
      box-shadow: none !important;

      &::placeholder {
        color: ${tokens.colorNeutralForeground3};
      }

      &:focus {
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
      }
    }

    * {
      &:focus {
        outline: none !important;
        box-shadow: none !important;
      }
    }
  `;

  const iconWrapperStyles = css`
    display: flex;
    align-items: center;
    padding: 2px;
    margin-right: 8px;
  `;

  return {
    searchBoxStyles,
    searchBoxNormalStyles,
    iconWrapperStyles,
  };
};
