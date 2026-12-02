import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useAppsStyles = () => {
  // ── Individual tile ───────────────────────────────────────────────────────
  const dialog = css`
    padding: ${tokens.spacingVerticalS} ${tokens.spacingHorizontalS};
  `;
  const tile = css`
    cursor: pointer;
    text-align: center;
    height: 120px;
    justify-content: center;
    align-items: center;
    background: ${tokens.colorNeutralBackground1};
    border: 1px solid ${tokens.colorNeutralStroke2};
    border-radius: ${tokens.borderRadiusXLarge};
    box-shadow: ${tokens.shadow4};
    overflow: hidden !important;
    transition: box-shadow 0.15s ease, background 0.15s ease;
    &:hover {
      background: ${tokens.colorNeutralBackground1Hover};
      box-shadow: ${tokens.shadow8};
    }
  `;

  const tileCompact = css`
    height: 108px;
  `;

  const tileSystem = css`
    opacity: 0.92;
  `;

  // Icon / image badge inside a tile
  const tileIconBadge = css`
    width: 48px;
    height: 48px;
    border-radius: ${tokens.borderRadiusMedium};
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: ${tokens.shadow2};
    font-size: ${tokens.fontSizeBase400};
    font-weight: ${tokens.fontWeightSemibold};
    color: ${tokens.colorNeutralForegroundOnBrand};
    background: ${tokens.colorBrandBackground};
  `;

  const tileIconBadgeCompact = css`
    width: 40px;
    height: 40px;
  `;

  const tileIconImage = css`
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: ${tokens.borderRadiusLarge};
  `;

  /** Applied on top of any badge class when item has imageUrl — resets colour/shadow */
  const iconBadgeImage = css`
    background: transparent !important;
    box-shadow: none !important;
    color: transparent !important;
  `;

  const tileTitle = css``;

  // ── Scrollable content area ───────────────────────────────────────────────

  const scrollableArea = css`
    overflow-y: auto;
    max-height: 500px;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorBrandBackground};
      border-radius: ${tokens.borderRadiusCircular};
    }
    &::-webkit-scrollbar-thumb:hover {
      background: ${tokens.colorBrandBackgroundHover};
    }
    scrollbar-width: thin;
    scrollbar-color: ${tokens.colorBrandBackground} transparent;
  `;


  const listRow = css`
    cursor: pointer;
    ":hover &": { 
      background: ${tokens.colorNeutralBackground3};
    }
  `;

  const listIconBadge = css`
    width: 36px;
    height: 36px;
    border-radius: ${tokens.borderRadiusMedium};
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
    font-size: ${tokens.fontSizeBase400};
    font-weight: ${tokens.fontWeightSemibold};
    color: ${tokens.colorNeutralForegroundOnBrand};
    background: ${tokens.colorBrandBackground};
  `;


 

  // ── System label pill ─────────────────────────────────────────────────────

  const systemPill = css`
    background: ${tokens.colorNeutralBackground3};
    border-radius: ${tokens.borderRadiusCircular};
    padding: 1px ${tokens.spacingHorizontalS};
    flex-shrink: 0;
  `;

  // ── Settings dialog ───────────────────────────────────────────────────────

  const dialogList = css`
    display: flex;
    flex-direction: column;
    gap: ${tokens.spacingVerticalXS};
      paddingright: ${tokens.spacingVerticalS} ;
    max-height: 420px;
    overflow-y: auto;
    padding-right: ${tokens.spacingHorizontalXS};

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-track {
      background: ${tokens.colorNeutralBackground3};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorBrandBackground};
      border-radius: ${tokens.borderRadiusMedium};
    }
  `;

  const dialogRow = css`
    display: flex;
    align-items: center;
    gap: ${tokens.spacingHorizontalS};
    padding: ${tokens.spacingVerticalS} ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    border: 1px solid ${tokens.colorNeutralStroke2};
    background: ${tokens.colorNeutralBackground1};
    user-select: none;
    transition: box-shadow 0.12s ease, background 0.12s ease;
  `;

  const dialogRowDragging = css`
    box-shadow: ${tokens.shadow16};
    background: ${tokens.colorNeutralBackground1Selected};
    border-color: ${tokens.colorBrandStroke1};
    z-index: 999;
  `;

  const dragHandle = css`
    cursor: grab;
    color: ${tokens.colorNeutralForeground3};
    display: flex;
    align-items: center;
    flex-shrink: 0;
    touch-action: none;

    &:active {
      cursor: grabbing;
    }
  `;

  const dialogIconBadge = css`
    width: 28px;
    height: 28px;
    border-radius: ${tokens.borderRadiusSmall};
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
    font-size: ${tokens.fontSizeBase200};
    font-weight: ${tokens.fontWeightSemibold};
    color: ${tokens.colorNeutralForegroundOnBrand};
    background: ${tokens.colorBrandBackground};
  `;

  const dialogRowTitle = css`
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `;

  return {
    tile,
    tileCompact,
    tileSystem,
    tileIconBadge,
    tileIconBadgeCompact,
    iconBadgeImage,
    tileIconImage,
    tileTitle,
    scrollableArea,
    listRow,
    listIconBadge,
    systemPill,
    dialogList,
    dialogRow,
    dialogRowDragging,
    dragHandle,
    dialogIconBadge,
    dialogRowTitle,
    dialog
  };
};
