/* eslint-disable @typescript-eslint/explicit-function-return-type */
// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/useWorkspaceMenuStyles.ts.
// Adaptations (styling engine only, computed CSS preserved):
// - The source uses @griffel/react `css` whose `selectors:` option is a
//   Griffel-specific extension. @emotion/css does not support `selectors`,
//   so the two affected blocks (managerListItem, propertyPaneAccordionHeader)
//   use plain nested rules, which compile to the same selectors.
import { css } from '@emotion/css';

import { tokens } from '@fluentui/react-components';

export const useWorkspaceMenuStyles = () => ({
  styles: {
    root: css({
      borderTopLeftRadius: tokens.borderRadius3XLarge,
      borderTopRightRadius: tokens.borderRadius3XLarge,
      borderBottomRightRadius: 0,
      borderBottomLeftRadius: 0,
      overflow: 'hidden',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      transition: 'background 0.3s ease',
    }),
    menuSurface: css({
      backgroundColor: `${tokens.colorBrandBackground} !important`,
      color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      '& > [role="navigation"]': {
        backgroundColor: `${tokens.colorBrandBackground} !important`,
        borderBottom: 'none !important',
        paddingTop: `${tokens.spacingVerticalXS} !important`,
        paddingBottom: '0 !important',
      },
      '& > [role="navigation"] + div': {
        backgroundColor: `${tokens.colorBrandBackground} !important`,
        borderBottom: 'none !important',
        paddingBlock: `${tokens.spacingVerticalXS} !important`,
      },
      '& > div > div:first-child *': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      },
    }),
    menuTrigger: css({
      color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      backgroundColor: 'transparent !important',
      '& *': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      },
      '&:hover, &:active': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
        backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
        borderBottomLeftRadius: '0 !important',
        borderBottomRightRadius: '0 !important',
      },
    }),
    selectedMenuTrigger: css({
      '&&': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
        backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
        borderBottomLeftRadius: '0 !important',
        borderBottomRightRadius: '0 !important',
      },
      '&&:hover, &&:active, &&:focus-visible': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
        backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
        borderBottomLeftRadius: '0 !important',
        borderBottomRightRadius: '0 !important',
      },
      '&& *': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      },
    }),
    breadcrumbBar: css({
      width: '100%',
      boxSizing: 'border-box',
      backgroundColor: tokens.colorBrandBackgroundSelected,
    }),
    brand: css({
      minWidth: 180,
    }),
    brandImage: css({
      width: 24,
      height: 24,
      flexShrink: 0,
      objectFit: 'cover',
      borderRadius: tokens.borderRadiusSmall,
    }),
    actionBar: css({
      flexShrink: 0,
    }),
    menuActionButton: css({
      color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      backgroundColor: 'transparent !important',
      borderColor: 'transparent !important',
      '& *': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      },
      '&:hover, &:active': {
        color: `${tokens.colorNeutralForegroundOnBrand} !important`,
        backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
        borderColor: 'transparent !important',
      },
    }),
    toolsPopover: css({
      width: 'min(90vw, 540px)',
      maxHeight: 'min(80vh, 640px)',
      padding: 0,
      overflow: 'hidden',
    }),
    m365ServiceHealthPopover: css({
      width: 'min(96vw, 960px)',
      height: 'min(82vh, 780px)',
      maxWidth: '96vw',
      maxHeight: '82vh',
      padding: 0,
      overflow: 'hidden',
    }),
    m365ServiceHealthPopoverContent: css({
      position: 'relative',
      width: 'min(96vw, 960px)',
      height: 'calc(100% - 100px)',
      minHeight: 420,
      overflow: 'auto',
      overscrollBehavior: 'contain',
      backgroundColor: tokens.colorNeutralBackground1,
      isolation: 'isolate',
      '& > *': {
        width: '100%',
        minWidth: 0,
      },
      overflowY: 'auto',
      scrollbarWidth: 'thin',
      scrollbarColor: `${tokens.colorBrandBackground} transparent`,
      '&::-webkit-scrollbar': {
        width: '4px',
        height: '4px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
        borderRadius: tokens.borderRadiusMedium,
      },
      '&::-webkit-scrollbar-thumb': {
        background: tokens.colorBrandBackground,
        borderRadius: tokens.borderRadiusMedium,
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: tokens.colorBrandBackgroundHover,
      },
    }),
    vivaDashboardPopover: css({
      width: 'min(90vw, 800px)',
      height: 'min(80vh, 680px)',
      maxWidth: '90vw',
      maxHeight: '80vh',
      padding: 0,
      overflow: 'hidden',
    }),
    vivaDashboardPopoverContent: css({
      position: 'relative',
      width: '100%',
      height: 'calc(100% - 57px)',
      minHeight: 520,
      overflow: 'auto',
      overscrollBehavior: 'contain',
      backgroundColor: tokens.colorNeutralBackground3,
      isolation: 'isolate',
      '& > *': {
        width: '100%',
        minWidth: 0,
      },
      overflowY: 'auto',
      scrollbarWidth: 'thin',
      scrollbarColor: `${tokens.colorBrandBackground} transparent`,
      '&::-webkit-scrollbar': {
        width: '4px',
        height: '4px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
        borderRadius: tokens.borderRadiusMedium,
      },
      '&::-webkit-scrollbar-thumb': {
        background: tokens.colorBrandBackground,
        borderRadius: tokens.borderRadiusMedium,
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: tokens.colorBrandBackgroundHover,
      },
    }),
    settingsDrawer: css({
      padding: 0,
      paddingTop: 10,
    }),
    settingsContent: css({
      padding: tokens.spacingHorizontalL,
      maxWidth: '620px',
    }),
    fieldRow: css({
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: tokens.spacingHorizontalM,
      width: '100%',
    }),
    errorText: css({
      color: tokens.colorPaletteRedForeground1,
    }),

    managerRoot: css({
      width: '100%',
    }),
    managerLayout: css({
      display: 'grid',
      gridTemplateColumns: 'minmax(220px, 280px) minmax(0, 1fr)',
      gap: tokens.spacingHorizontalM,
      alignItems: 'start',
      width: '100%',
      '@media (max-width: 900px)': {
        gridTemplateColumns: '1fr',
      },
    }),
    managerListPane: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    managerEditorPane: css({
      minWidth: 0,
    }),
    managerCard: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    managerNestedCard: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    managerGrid: css({
      display: 'grid',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gap: tokens.spacingHorizontalM,
      width: '100%',
      '@media (max-width: 720px)': {
        gridTemplateColumns: '1fr',
      },
    }),
    // Adaptation: source used Griffel `selectors: { button: ..., 'button:first-of-type': ... }`.
    managerListItem: css({
      width: '100%',
      button: {
        minWidth: 0,
      },
      'button:first-of-type': {
        flex: 1,
        justifyContent: 'flex-start',
      },
    }),

    propertyPaneRoot: css({
      width: '100%',
    }),
    propertyPaneCard: css({
      paddingBottom: tokens.spacingVerticalS,
      backgroundColor: 'transparent',
    }),
    propertyPaneNestedCard: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    propertyPaneGrid: css({
      display: 'grid',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gap: tokens.spacingHorizontalM,
      width: '100%',
      '@media (max-width: 720px)': {
        gridTemplateColumns: '1fr',
      },
    }),
    propertyPaneList: css({
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      overflow: 'hidden',
    }),
    propertyPaneRowWrapper: css({
      width: '100%',
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      '&:last-child': { borderBottom: 'none' },
    }),
    propertyPaneRow: css({
      gap: tokens.spacingHorizontalXS,
      minHeight: '36px',
      paddingLeft: tokens.spacingHorizontalXS,
      paddingRight: tokens.spacingHorizontalXS,
      boxSizing: 'border-box',
      userSelect: 'none',
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    propertyPaneRowExpanded: css({
      borderLeft: `3px solid ${tokens.colorBrandBackground}`,
      paddingLeft: `calc(${tokens.spacingHorizontalXS} - 3px)`,
    }),
    dragHandle: css({
      touchAction: 'none',
      minWidth: 0,
      padding: '2px',
      flexShrink: 0,
      color: tokens.colorNeutralForeground4,
      cursor: 'grab',
      ':hover': { color: tokens.colorBrandForeground1 },
    }),
    dragHandleExpanded: css({
      color: tokens.colorBrandForeground1,
    }),
    dragHandleDragging: css({
      color: tokens.colorBrandForeground1,
      cursor: 'grabbing',
    }),
    rowTitle: css({
      flex: 1,
      minWidth: 0,
    }),
    rowActions: css({
      flexShrink: 0,
    }),
    propertyPaneAccordion: css({
      width: '100%',
    }),
    propertyPaneAccordionItem: css({
      borderRadius: tokens.borderRadiusMedium,
      overflow: 'hidden',
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    propertyPaneAccordionHeaderRow: css({
      gap: tokens.spacingHorizontalXS,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    // Adaptation: source used Griffel `selectors: { '.fui-AccordionHeader__button': ... }`.
    propertyPaneAccordionHeader: css({
      flex: 1,
      minWidth: 0,
      '.fui-AccordionHeader__button': {
        width: '100%',
        justifyContent: 'space-between',
        minHeight: '44px',
      },
    }),
    propertyPaneAccordionPanel: css({
      padding: tokens.spacingHorizontalM,
      paddingTop: tokens.spacingVerticalS,
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    itemDetail: css({
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    navigationRow: css({
      width: '100%',
      '.fui-Field': {
        flex: 1,
        minWidth: 0,
      },
    }),
    propertyPaneDetailRoot: css({
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    sectionTitle: css({
      textTransform: 'uppercase',
      letterSpacing: '0.06em',
      paddingTop: tokens.spacingVerticalS,
      paddingBottom: tokens.spacingVerticalS,
    }),
    rowIcon: css({
      flexShrink: 0,
      color: tokens.colorNeutralForeground3,
    }),
    rowImage: css({
      width: 24,
      height: 24,
      flexShrink: 0,
      objectFit: 'cover',
      borderRadius: tokens.borderRadiusSmall,
      backgroundColor: tokens.colorNeutralBackground3,
    }),
    iconPickerTrigger: css({
      width: '100%',
      justifyContent: 'flex-start',
    }),
    mediaImagePreview: css({
      flexShrink: 0,
      objectFit: 'cover',
      borderRadius: tokens.borderRadiusMedium,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      backgroundColor: tokens.colorNeutralBackground3,
    }),
    emptyText: css({
      color: tokens.colorNeutralForeground3,
    }),
    emptyPlaceholder: css({
      minHeight: '160px',
      width: '100%',
      boxSizing: 'border-box',
      padding: tokens.spacingHorizontalXXL,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground2,
      color: tokens.colorNeutralForeground3,
      textAlign: 'center',
    }),
    emptyPlaceholderIcon: css({
      color: tokens.colorNeutralForeground3,
    }),
    emptyPlaceholderText: css({
      color: tokens.colorNeutralForeground2,
    }),

    actionsHeader: css({
      width: '100%',
    }),
    actionsHeaderText: css({
      flex: 1,
      minWidth: 0,
      maxWidth: 'calc(100% - 190px)',
    }),
    actionsDescription: css({
      color: tokens.colorNeutralForeground3,
      lineHeight: tokens.lineHeightBase300,
    }),
    addActionButton: css({
      flexShrink: 0,
      minWidth: '172px',
      whiteSpace: 'nowrap',
    }),
    pickerRow: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    callout: css({
      borderRadius: tokens.borderRadiusMedium,
      padding: tokens.spacingHorizontalM,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    menuRoot: css({
      borderRadius: tokens.borderRadiusMedium,
      overflow: 'hidden',
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    navigationCapture: css({
      display: 'contents',
    }),
  },
});