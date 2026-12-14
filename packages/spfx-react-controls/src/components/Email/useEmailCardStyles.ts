import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useEmailCardStyles = () => ({
  card: css`
    cursor: pointer;
    width: 100%;
  
    transition: box-shadow 0.15s ease-in-out, background 0.1s ease-in-out;
    box-shadow: ${tokens.shadow2};
    border: 1px solid ${tokens.colorNeutralStroke2};
   
    &:hover {
      box-shadow: ${tokens.shadow4};
    }
  `,

  cardUnread: css`
     
  `,

  cardSelected: css`
    
    background: ${tokens.colorNeutralBackground2} !important;
    box-shadow: ${tokens.shadow4} !important;
  `,

  unreadDot: css`
    width: 10px;
    height: 10px;
    min-width: 10px;
    border-radius: 50%;
    background: ${tokens.colorBrandBackground};
  `,

  subject: css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
    color: ${tokens.colorBrandBackground};
  `,

  preview: css`
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `,

  senderText: css`
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  dateText: css`
    white-space: nowrap;
    flex-shrink: 0;
  `,

  badgeRow: css`
    display: flex;
    align-items: center;
    gap: ${tokens.spacingHorizontalXS};
    flex-shrink: 0;
    color: ${tokens.colorNeutralForeground3};
  `,

  icon: css`
    width: 15px;
    height: 15px;
  `,

  iconWrapper: css`
    line-height: 0;
    cursor: default;
  `,

  iconWrapperInteractive: css`
    cursor: pointer;
  `,

  flagActive: css`
    color: ${tokens.colorPaletteMarigoldForeground1};
  `,

  flagInactive: css`
    opacity: 0.35;
  `,

  flagComplete: css`
    color: ${tokens.colorPaletteTealForeground2};
  `,

  importanceHigh: css`
    color: ${tokens.colorPaletteRedForeground1};
  `,

  importanceLow: css`
    color: ${tokens.colorNeutralForeground4};
  `,

  categoryTag: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorNeutralBackground4};
  `,

  categoryRow: css`
    flex-wrap: wrap;
  `,

  // One class per palette slot — index mod 8 selects which slot to use.
  categoryTag0: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteBlueBackground2};
    color: ${tokens.colorPaletteBlueForeground2};
  `,
  categoryTag1: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteGreenBackground2};
    color: ${tokens.colorPaletteGreenForeground2};
  `,
  categoryTag2: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteBerryBackground2};
    color: ${tokens.colorPaletteBerryForeground2};
  `,
  categoryTag3: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteMarigoldBackground2};
    color: ${tokens.colorPaletteMarigoldForeground2};
  `,
  categoryTag4: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteTealBackground2};
    color: ${tokens.colorPaletteTealForeground2};
  `,
  categoryTag5: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPalettePumpkinBackground2};
    color: ${tokens.colorPalettePumpkinForeground2};
  `,
  categoryTag6: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteAnchorBackground2};
    color: ${tokens.colorPaletteAnchorForeground2};
  `,
  categoryTag7: css`
    display: inline-flex; align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteLilacBackground2};
    color: ${tokens.colorPaletteLilacForeground2};
  `,
});
