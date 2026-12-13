import * as React from "react";
import { Card, CardHeader, tokens } from "@fluentui/react-components";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { css } from "@emotion/css";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useDashboardStyles } from "./useDashboardStyles";
import type { IDashboardCardSpan } from "./IDashboardCard";
import type { IDashboardCardWrapperStyle } from "./useDashboardStyles";
import { CardActions } from "./CardActions";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { CustomTooltip } from "../CustomTooltip";
import { ISortableCardProps } from "./ISortableCardProps";

export const SortableCard: React.FC<ISortableCardProps> = ({
  card,
  configuredSpan,
  configuredMaxCols,
  availableCols,
  maxSpanRows,
  showZoomControl,
  isDragEnabled,
  placement,
  onResize,
  checkIfUserHasLicenseToRunActionFn,
}) => {
  const styles = useDashboardStyles();
  const commonStrings = useCommonStrings();

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, disabled: !isDragEnabled });

  const handleDragHandlePointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLElement>): void => {
      listeners?.onPointerDown?.(event);
      event.stopPropagation();
    },
    [listeners],
  );

  const handleDragHandleMouseDown = React.useCallback(
    (event: React.MouseEvent<HTMLElement>): void => {
      listeners?.onMouseDown?.(event);
      event.stopPropagation();
    },
    [listeners],
  );

  const handleDragHandleTouchStart = React.useCallback(
    (event: React.TouchEvent<HTMLElement>): void => {
      listeners?.onTouchStart?.(event);
      event.stopPropagation();
    },
    [listeners],
  );

  const preventNativeDrag = React.useCallback(
    (event: React.DragEvent<HTMLElement>): void => {
      event.preventDefault();
      event.stopPropagation();
    },
    [],
  );

  const safeAvailableCols = Math.max(1, availableCols);
  const safeConfiguredMaxCols = Math.max(1, configuredMaxCols);

  /*
   * A canonical span that fills the canonical grid represents full-width
   * intent. It fills every responsive grid: 4/4 on desktop, 3/3 on tablet,
   * 1/1 on mobile. Fixed-width cards are only clamped while space is limited.
   *
   * When smart packing is enabled the packer already produced authoritative
   * effective spans (canonical spans clamped to the responsive column count),
   * so they are used verbatim instead of re-deriving full-width intent.
   */
  const renderedSpanCols = placement
    ? placement.spanCols
    : configuredSpan.spanCols >= safeConfiguredMaxCols
      ? safeAvailableCols
      : Math.max(1, Math.min(configuredSpan.spanCols, safeAvailableCols));

  /*
   * The selector describes the current device grid, while the canonical value
   * stays untouched. Rows are never reduced by responsive behaviour.
   */
  const selectorSpan: IDashboardCardSpan = {
    spanCols: renderedSpanCols,
    spanRows: placement ? placement.spanRows : configuredSpan.spanRows,
  };

  const handleUserResize = React.useCallback(
    (cardId: string, selectedSpan: IDashboardCardSpan) => {
      const selectedAllAvailableColumns =
        selectedSpan.spanCols >= safeAvailableCols;

      onResize(cardId, {
        spanCols: selectedAllAvailableColumns
          ? safeConfiguredMaxCols
          : Math.max(1, selectedSpan.spanCols),
        spanRows: selectedSpan.spanRows,
      });
    },
    [onResize, safeAvailableCols, safeConfiguredMaxCols],
  );

  const renderedSpanRows = placement
    ? placement.spanRows
    : configuredSpan.spanRows;

  const wrapperDynamic = React.useMemo<IDashboardCardWrapperStyle>(
    () => ({
      transform: placement
        ? undefined
        : (CSS.Transform.toString(transform) ?? undefined),
      transition: placement ? undefined : (transition ?? undefined),
      isDragging: !placement && isDragging,
      isPackedDragging: Boolean(placement && isDragging),
      spanCols: renderedSpanCols,
      spanRows: renderedSpanRows,
      rowStart: placement?.rowStart,
      colStart: placement?.colStart,
    }),
    [
      transform,
      transition,
      isDragging,
      renderedSpanCols,
      renderedSpanRows,
      placement,
    ],
  );

  const headerAction =
    card.headerAction ??
    ((card.actions && card.actions.length > 0) ||
    (showZoomControl && card.showZoom !== false) ? (
      <CardActions
        actions={card.actions ?? []}
        cardId={card.id}
        showZoom={showZoomControl && card.showZoom !== false}
        span={selectorSpan}
        // The zoom grid follows the currently available device columns.
        maxCols={safeAvailableCols}
        checkIfUserHasLicenseToRunActionFn={checkIfUserHasLicenseToRunActionFn}
        maxSpanRows={maxSpanRows}
        onResize={handleUserResize}
      />
    ) : null);

  return (
    <div
      ref={setNodeRef}
      data-automation-id={`dashboard-card-${card.id}`}
      className={styles.cardWrapperDynamic(wrapperDynamic)}
    >
      <Card
        className={`${styles.cardBody}${
          card.className ? ` ${card.className}` : ""
        }`}
        style={{
          ...card.style,
          width: "100%",
          height: "100%",
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: tokens.borderRadius2XLarge,
          boxShadow: tokens.shadow16,
          border: `1px solid color-mix(
        in srgb,
        ${tokens.colorNeutralStrokeAlpha2} 64%,
        transparent
      )`,
        }}
      >
        <CardHeader
          header={
            <Stack direction="horizontal" gap="s" alignItems="center">
              {isDragEnabled && (
                <button
                  ref={setActivatorNodeRef}
                  type="button"
                  {...attributes}
                  {...listeners}
                  title={commonStrings.dragToReorder}
                  aria-label={commonStrings.dragHandle}
                  className={
                    isDragging ? styles.dragHandleActive : styles.dragHandle
                  }
                  onPointerDown={handleDragHandlePointerDown}
                  onMouseDown={handleDragHandleMouseDown}
                  onTouchStart={handleDragHandleTouchStart}
                  onDragStartCapture={preventNativeDrag}
                >
                  <Icon icon="mdi:drag" fontSize="32" aria-hidden="true" />
                </button>
              )}
              <Stack gap="0px">
                <Stack direction="horizontal" gap="4px" alignItems="center">
                  {card?.imageUrl ? (
                    <img
                      src={card.imageUrl}
                      alt={card.cardTitle}
                      className={styles.cardHeaderImage}
                    />
                  ) : card?.cardIcon ? (
                    <Icon
                      icon={card.cardIcon}
                      fontSize="32"
                      className={css({ color: tokens.colorBrandBackground })}
                    />
                  ) : null}
                  <Stack gap="0px" alignItems="start">
                    <CustomTooltip
                      content={card.cardTitle}
                      relationship="label"
                    >
                      <div>
                        <TypographyControl
                          fontSize="m"
                          fontWeight="semibold"
                          numberOfLines={1}
                          truncate
                          block
                        >
                          {card.cardTitle}
                        </TypographyControl>
                      </div>
                    </CustomTooltip>
                    {card.cardDescription && (
                      <CustomTooltip
                        content={card.cardDescription}
                        relationship="label"
                      >
                        <div>
                          <TypographyControl
                            fontSize="xs"
                            color={tokens.colorNeutralForeground2}
                            numberOfLines={1}
                            truncate
                            block
                          >
                            {card.cardDescription}
                          </TypographyControl>
                        </div>
                      </CustomTooltip>
                    )}
                  </Stack>
                </Stack>
              </Stack>
            </Stack>
          }
          action={headerAction}
        />
        <div
          className={`${styles.chartContainer} ${styles.chartContainerInner}`}
        >
          {card.content}
        </div>
      </Card>
    </div>
  );
};
