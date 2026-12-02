import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export const STATUS_BORDER_COLOR: Record<string, string> = {
  notStarted: tokens.colorNeutralStroke1,
  inProgress: tokens.colorBrandBackground,
  completed: tokens.colorPaletteGreenBackground2,
  deferred: tokens.colorPaletteMarigoldBackground2,
  waitingOnOthers: tokens.colorPaletteLilacBackground2,
};

export const useTaskCardStyles = () => ({
  card: css`
    cursor: pointer;
    width: 100%;
    border-left: 3px solid transparent;
    transition:
      box-shadow 0.15s ease-in-out,
      background 0.1s ease-in-out;
    &:hover {
      box-shadow: ${tokens.shadow4};
    }
  `,

  cardSelected: css`
    border-left: 3px solid ${tokens.colorBrandBackground};
    background: ${tokens.colorNeutralBackground2};
    box-shadow: ${tokens.shadow4};
  `,

  cardNotStarted: css`
    border-left: 3px solid ${tokens.colorNeutralStroke1};
  `,
  cardInProgress: css`
    border-left: 3px solid ${tokens.colorBrandBackground};
  `,
  cardCompleted: css`
    border-left: 3px solid ${tokens.colorPaletteGreenBorderActive};
    opacity: 0.75;
  `,
  cardDeferred: css`
    border-left: 3px solid ${tokens.colorPaletteMarigoldBorderActive};
  `,
  cardWaitingOnOthers: css`
    border-left: 3px solid ${tokens.colorPaletteLilacBorderActive};
  `,
  cardDueDateOverdue: css`
    border-left: 3px solid ${tokens.colorPaletteRedBorderActive};
  `,

  titleCompleted: css`
    text-decoration: line-through;
    color: ${tokens.colorNeutralForeground3};
  `,

  titleTruncate: css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  `,

  notesPreview: css`
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `,

  dueDateNormal: css`
    white-space: nowrap;
    flex-shrink: 0;
    color: ${tokens.colorNeutralForeground3};
  `,

  dueDateOverdue: css`
    white-space: nowrap;
    flex-shrink: 0;
    color: ${tokens.colorPaletteRedForeground1};
  `,

  completionIcon: css`
    cursor: pointer;
    flex-shrink: 0;
    color: ${tokens.colorNeutralForeground3};
    transition: color 0.12s ease;
    &:hover {
      color: ${tokens.colorBrandForeground1};
    }
  `,

  completionIconDone: css`
    cursor: pointer;
    flex-shrink: 0;
    color: ${tokens.colorPaletteGreenForeground1};
    &:hover {
      color: ${tokens.colorPaletteGreenForeground2};
    }
  `,

  priorityUrgent: css`
    color: ${tokens.colorPaletteRedForeground1};
  `,

  priorityImportant: css`
    color: ${tokens.colorPaletteMarigoldForeground1};
  `,

  priorityLow: css`
    color: ${tokens.colorNeutralForeground4};
  `,

  indicatorRow: css`
    display: flex;
    align-items: center;
    gap: ${tokens.spacingHorizontalXS};
    flex-shrink: 0;
    color: ${tokens.colorNeutralForeground3};
  `,

  myDayIcon: css`
    color: ${tokens.colorPaletteMarigoldForeground1};
  `,

  reminderIcon: css`
    color: ${tokens.colorBrandForeground1};
  `,

  attachIcon: css`
    color: ${tokens.colorNeutralForeground3};
  `,

  recurrenceIcon: css`
    color: ${tokens.colorNeutralForeground3};
  `,

  iconSize18: css`
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  `,

  iconSize14: css`
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  `,

  iconSize13: css`
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  `,

  icon12Muted: css`
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    color: ${tokens.colorNeutralForeground3};
  `,

  icon12Danger: css`
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    color: ${tokens.colorPaletteRedForeground1};
  `,

  titleFlex: css`
    flex: 1;
    min-width: 0;
  `,

  progressBar: css`
    flex: 1;
    height: 4px;
  `,

  iconButton: css`
    line-height: 0;
    display: inline-flex;
    align-items: center;
    cursor: pointer;
  `,

  iconInline: css`
    line-height: 0;
    display: inline-flex;
    align-items: center;
  `,

  wrapRow: css`
    flex-wrap: wrap;
  `,

  indicatorSpacer: css`
    margin-left: auto;
  `,

  sourceBadgeBase: css`
    display: inline-flex;
    align-items: center;
    padding: 1px ${tokens.spacingHorizontalXS};
    border-radius: ${tokens.borderRadiusSmall};
    border: 1px solid transparent;
    white-space: nowrap;
    flex-shrink: 0;
  `,

  // Microsoft To Do — brand blue
  sourceBadgeTodo: css`
    background: ${tokens.colorPaletteBlueBackground2};
    border-color: ${tokens.colorPaletteBlueBorderActive};
    color: ${tokens.colorPaletteBlueForeground2};
  `,

  // Microsoft Planner — teal
  sourceBadgePlanner: css`
    background: ${tokens.colorPaletteTealBackground2};
    border-color: ${tokens.colorPaletteTealBorderActive};
    color: ${tokens.colorPaletteTealForeground2};
  `,

  // GitHub — neutral dark (charcoal)
  sourceBadgeGitHub: css`
    background: ${tokens.colorPaletteAnchorBackground2};
    border-color: ${tokens.colorPaletteAnchorBorderActive};
    color: ${tokens.colorPaletteAnchorForeground2};
  `,

  // Jira — cobalt/blue
  sourceBadgeJira: css`
    background: ${tokens.colorPaletteCornflowerBackground2};
    border-color: ${tokens.colorPaletteCornflowerBorderActive};
    color: ${tokens.colorPaletteCornflowerForeground2};
  `,

  // Asana — coral/pink
  sourceBadgeAsana: css`
    background: ${tokens.colorPaletteCranberryBackground2};
    border-color: ${tokens.colorPaletteCranberryBorderActive};
    color: ${tokens.colorPaletteCranberryForeground2};
  `,

  // Trello — lime/green
  sourceBadgeTrello: css`
    background: ${tokens.colorPaletteGreenBackground2};
    border-color: ${tokens.colorPaletteGreenBorderActive};
    color: ${tokens.colorPaletteGreenForeground2};
  `,

  // Azure DevOps — marigold/amber
  sourceBadgeDevOps: css`
    background: ${tokens.colorPaletteMarigoldBackground2};
    border-color: ${tokens.colorPaletteMarigoldBorderActive};
    color: ${tokens.colorPaletteMarigoldForeground2};
  `,

  // ─── Category / label tag palette (8 slots, same as EmailCard) ────────────

  categoryTag0: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteBlueBackground2};
    color: ${tokens.colorPaletteBlueForeground2};
  `,
  categoryTag1: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteGreenBackground2};
    color: ${tokens.colorPaletteGreenForeground2};
  `,
  categoryTag2: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteBerryBackground2};
    color: ${tokens.colorPaletteBerryForeground2};
  `,
  categoryTag3: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteMarigoldBackground2};
    color: ${tokens.colorPaletteMarigoldForeground2};
  `,
  categoryTag4: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteTealBackground2};
    color: ${tokens.colorPaletteTealForeground2};
  `,
  categoryTag5: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPalettePumpkinBackground2};
    color: ${tokens.colorPalettePumpkinForeground2};
  `,
  categoryTag6: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteAnchorBackground2};
    color: ${tokens.colorPaletteAnchorForeground2};
  `,
  categoryTag7: css`
    display: inline-flex;
    align-items: center;
    padding: 2px ${tokens.spacingHorizontalS};
    border-radius: ${tokens.borderRadiusMedium};
    background: ${tokens.colorPaletteLilacBackground2};
    color: ${tokens.colorPaletteLilacForeground2};
  `,
});
