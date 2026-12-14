import * as React from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import { DashboardEmptyState } from "./DashboardEmptyState";
import { SortableCard } from "./SortableCard";
import { useDashboardStyles } from "./useDashboardStyles";
import {
  useDashboardLayout,
  normalizeCanonicalSpan,
} from "./useDashboardLayout";
import type { IDashboardProps } from "./IDashboardProps";
import type { IDashboardCard, IDashboardCardSpan } from "./IDashboardCard";
import {
  getVisualOrder,
  packDashboardLayout,
  type IPlacedCard,
} from "./dashboardPacking";
import { usePackedDashboardDrag } from "./usePackedDashboardDrag";
import { PackedDashboardSensor } from "./PackedDashboardSensor";
import { Theme } from "@fluentui/react-components";

import { FluentUIProvider } from "../FluentUIProvider/FluentUIProvider";
import type { IDashboardGridStyle } from "./useDashboardStyles";
import { IDashboardResponsiveSizingProps } from "./IDashboardResponsiveSizingProps";

export const DEFAULT_DASHBOARD_MAX_SPAN_ROWS = 12;
export const DEFAULT_DASHBOARD_MIN_COLUMN_WIDTH = 350;
export const DEFAULT_DASHBOARD_ROW_HEIGHT = 120;
export const DEFAULT_DASHBOARD_GRID_GAP = 16;

const DEFAULT_CACHE_PREFIX = "dashboard";

type DashboardProps = IDashboardProps & IDashboardResponsiveSizingProps;

type CardSpanMap = Record<string, IDashboardCardSpan>;

const spansAreEqual = (
  first: IDashboardCardSpan | undefined,
  second: IDashboardCardSpan,
): boolean =>
  first?.spanCols === second.spanCols && first?.spanRows === second.spanRows;

const getSupportedColumnCount = (
  width: number,
  configuredMaxColumns: number,
  minColumnWidth: number,
  gridGap: number,
): number => {
  if (!Number.isFinite(width) || width <= 0) {
    return Math.max(1, configuredMaxColumns);
  }

  const supportedColumns = Math.floor(
    (width + gridGap) / (minColumnWidth + gridGap),
  );

  return Math.max(1, Math.min(configuredMaxColumns, supportedColumns));
};

export const Dashboard: React.FC<DashboardProps> = ({
  cards,
  containerWidth,
  containerHeight = "100%",
  maxSpanRows = DEFAULT_DASHBOARD_MAX_SPAN_ROWS,
  enableDragAndDrop = true,
  enableCache = true,
  enableSmartPacking = false,
  cacheKeyPrefix = DEFAULT_CACHE_PREFIX,
  onCardsReorder,
  onCardResize,
  theme,
  showBackgroundColor = true,
  minColumnWidth = DEFAULT_DASHBOARD_MIN_COLUMN_WIDTH,
  rowHeight = DEFAULT_DASHBOARD_ROW_HEIGHT,
  gridGap = DEFAULT_DASHBOARD_GRID_GAP,
  checkIfUserHasLicenseToRunActionFn,
}) => {
  const styles = useDashboardStyles();

  // Defensive normalization prevents invalid host values from breaking CSS Grid.
  const safeMinColumnWidth = Math.max(1, minColumnWidth);
  const safeRowHeight = Math.max(1, rowHeight);
  const safeGridGap = Math.max(0, gridGap);

  const layoutCacheKey = `${cacheKeyPrefix}-layout-settings`;
  const orderCacheKey = `${cacheKeyPrefix}-card-order`;

  /*
   * The parent web part persists the dashboard to the user's OneDrive when
   * callbacks are supplied. In that mode, OneDrive is the source of truth and
   * IndexedDB must not be allowed to restore an older competing layout.
   */
  const hasExternalPersistence = Boolean(onCardResize || onCardsReorder);

  /*
   * Smart packing only derives rendering positions from the canonical layout;
   * it never writes viewport-derived values. It therefore must not disable the
   * standalone IndexedDB cache, which stores canonical sizes and order only.
   */
  const useInternalCache = enableCache && !hasExternalPersistence;

  /*
   * The layout hook derives its canonical capacity from the *actual*
   * container width: a responsive device resize must never make the hook
   * rewrite or persist a temporary span (no containerWidth effect inside the
   * hook). The ResizeObserver below drives visual projection only.
   */
  const {
    cardList,
    setCardList,
    columns,
    showZoom,
    getSpan,
    handleResize,
    persistCardOrder,
  } = useDashboardLayout({
    cards,
    containerWidth,
    maxSpanRows,
    enableCache: useInternalCache,
    layoutCacheKey,
    orderCacheKey,

    // Never let internal layout effects persist responsive calculations.
    // The parent callback is invoked explicitly in handleUserResize only.
    onCardResize: undefined,
  });

  /*
   * Canonical spans represent the configuration loaded from OneDrive (or the
   * user's latest explicit resize). Responsive spans are derived later and are
   * never written into this map.
   */
  const [configuredSpans, setConfiguredSpans] = React.useState<CardSpanMap>(
    () => {
      const initial: CardSpanMap = {};
      for (const card of cardList) {
        initial[card.id] = getSpan(card.id);
      }
      return initial;
    },
  );

  // Synchronise when the parent reloads/replaces the OneDrive configuration or
  // when widgets are added/removed. Equality checks prevent unnecessary loops.
  React.useEffect(() => {
    setConfiguredSpans((current) => {
      const next: CardSpanMap = {};
      let changed = Object.keys(current).length !== cardList.length;

      for (const card of cardList) {
        const incomingSpan = getSpan(card.id);
        next[card.id] = incomingSpan;
        if (!spansAreEqual(current[card.id], incomingSpan)) changed = true;
      }

      return changed ? next : current;
    });
  }, [cardList, getSpan]);

  const getConfiguredSpan = React.useCallback(
    (cardId: string): IDashboardCardSpan =>
      configuredSpans[cardId] ?? getSpan(cardId),
    [configuredSpans, getSpan],
  );

  /*
   * This is the only resize path that persists. It is called by the user's
   * zoom/span selection, never by ResizeObserver or breakpoint changes.
   */
  const handleUserResize = React.useCallback(
    (cardId: string, nextSpan: IDashboardCardSpan) => {
      // Validate once so local state, the layout hook and the persistence
      // callback all observe the exact same canonical value.
      const canonicalSpan = normalizeCanonicalSpan(nextSpan, maxSpanRows);

      setConfiguredSpans((current) => ({
        ...current,
        [cardId]: canonicalSpan,
      }));

      // Update the dashboard hook's local canonical layout.
      handleResize(cardId, canonicalSpan);

      // Let the web part update MyWorkSpaceConfig.json in OneDrive.
      onCardResize?.(cardId, canonicalSpan);
    },
    [handleResize, maxSpanRows, onCardResize],
  );

  /*
   * Stable canonical grid capacity. Temporary mobile columns must not redefine
   * this value. A span equal to this capacity means full-width intent.
   */
  const configuredMaxColumns = React.useMemo(() => {
    const widestConfiguredCard = Object.values(configuredSpans).reduce(
      (max, span) => Math.max(max, span.spanCols),
      1,
    );

    return Math.max(1, columns, widestConfiguredCard);
  }, [columns, configuredSpans]);

  const dashboardRef = React.useRef<HTMLDivElement>(null);
  const [responsiveColumns, setResponsiveColumns] = React.useState(() =>
    Math.max(1, configuredMaxColumns),
  );
  const measuredColumns = React.useRef(responsiveColumns);

  const pack = React.useCallback(
    (order: IDashboardCard[]): IPlacedCard[] =>
      getVisualOrder(
        packDashboardLayout(
          order.map(({ id }) => ({ id, ...getConfiguredSpan(id) })),
          responsiveColumns,
        ),
      ),
    [getConfiguredSpan, responsiveColumns],
  );
  const packedLayout = React.useMemo(
    () => (enableSmartPacking ? pack(cardList) : undefined),
    [enableSmartPacking, pack, cardList],
  );
  const cardsById = React.useMemo(
    () => new Map(cardList.map((card) => [card.id, card])),
    [cardList],
  );

  const gridStyle = React.useMemo<IDashboardGridStyle>(
    () => ({
      responsiveColumns,
      rowHeight: safeRowHeight,
      gridGap: safeGridGap,
      containerHeight,
      showBackground: showBackgroundColor,
    }),
    [
      responsiveColumns,
      safeRowHeight,
      safeGridGap,
      containerHeight,
      showBackgroundColor,
    ],
  );

  const visualCards = React.useMemo(
    () =>
      packedLayout?.flatMap(({ id }) => cardsById.get(id) ?? []) ?? cardList,
    [packedLayout, cardsById, cardList],
  );
  const packedDrag = usePackedDashboardDrag(
    dashboardRef,
    gridStyle,
    packedLayout,
    visualCards,
  );
  const abortPackedDrag = packedDrag.abort;

  React.useLayoutEffect(() => {
    const element = dashboardRef.current;
    if (!element) return;

    const updateColumns = (width: number) => {
      const nextColumns = getSupportedColumnCount(
        width,
        configuredMaxColumns,
        safeMinColumnWidth,
        safeGridGap,
      );
      if (measuredColumns.current === nextColumns) return;
      measuredColumns.current = nextColumns;
      // Invalidate before React commits the new grid. A drop can arrive between
      // the observer callback and the render, or between two resize callbacks.
      abortPackedDrag();
      setResponsiveColumns(nextColumns);
    };

    updateColumns(element.getBoundingClientRect().width);

    if (typeof ResizeObserver === "undefined") {
      const handleWindowResize = () =>
        updateColumns(element.getBoundingClientRect().width);
      window.addEventListener("resize", handleWindowResize);
      return () => window.removeEventListener("resize", handleWindowResize);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) updateColumns(entry.contentRect.width);
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [abortPackedDrag, configuredMaxColumns, safeGridGap, safeMinColumnWidth]);

  const [activeId, setActiveId] = React.useState<string | null>(null);

  // Use the same input for preview and commit. Backfill can change the
  // preview's visual order, so persisting that projection can move cards again.
  const renderedLayout = React.useMemo(
    () =>
      packedDrag.previewOrder ? pack(packedDrag.previewOrder) : packedLayout,
    [packedDrag.previewOrder, pack, packedLayout],
  );
  const renderedCards =
    renderedLayout?.flatMap((placement) => {
      const card = cardsById.get(placement.id);
      return card ? [{ card, placement }] : [];
    }) ?? cardList.map((card) => ({ card, placement: undefined }));

  const classicSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const packedSensors = useSensors(
    useSensor(PackedDashboardSensor, {
      control: packedDrag.sensorControl,
      coordinateGetter: packedDrag.coordinateGetter,
    }),
  );

  const handleDragStart = (event: DragStartEvent): void => {
    if (enableSmartPacking) {
      packedDrag.start(event);
    } else {
      setActiveId(String(event.active.id));
    }
  };

  /*
   * Responsive reflow is performed by CSS Grid and never reaches this handler.
   * Therefore, reorder persistence happens only after a real drag operation.
   */
  const handleDragEnd = (event: DragEndEvent): void => {
    setActiveId(null);
    if (enableSmartPacking || packedDrag.isDragging) {
      const reordered = packedDrag.drop(event);
      if (
        reordered &&
        enableDragAndDrop &&
        reordered.some((card, index) => card.id !== cardList[index]?.id)
      ) {
        setCardList(reordered);
        persistCardOrder(reordered);
        onCardsReorder?.(reordered);
      }
      return;
    }

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = cardList.findIndex((card) => card.id === active.id);
    const newIndex = cardList.findIndex((card) => card.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(cardList, oldIndex, newIndex);
    setCardList(reordered);
    persistCardOrder(reordered);
    onCardsReorder?.(reordered);
  };

  const handleDragCancel = (): void => {
    packedDrag.cancel();
    setActiveId(null);
  };

  if (!cards || cards.length === 0) {
    return <DashboardEmptyState height={containerHeight} />;
  }

  const activeCard = activeId
    ? cardList.find((card) => card.id === activeId)
    : null;
  const sortableIds = renderedCards.map(({ card }) => card.id);

  return (
    <FluentUIProvider
      theme={theme as Theme}
      applicationName={"Dashboard"}
      applyStylesToPortals={true}
      styles={{ backgroundColor: "transparent" }}
    >
      <DndContext
        sensors={enableSmartPacking ? packedSensors : classicSensors}
        collisionDetection={
          enableSmartPacking ? packedDrag.collisionDetection : closestCenter
        }
        onDragStart={handleDragStart}
        onDragOver={enableSmartPacking ? packedDrag.over : undefined}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
          <div ref={dashboardRef} className={styles.dashboardGrid(gridStyle)}>
            {renderedCards.map(({ card, placement }) => (
              <SortableCard
                key={card.id}
                card={card}
                configuredSpan={getConfiguredSpan(card.id)}
                configuredMaxCols={configuredMaxColumns}
                availableCols={responsiveColumns}
                maxSpanRows={maxSpanRows}
                showZoomControl={showZoom}
                isDragEnabled={enableDragAndDrop}
                placement={placement}
                onResize={handleUserResize}
                checkIfUserHasLicenseToRunActionFn={
                  checkIfUserHasLicenseToRunActionFn
                }
              />
            ))}
          </div>
        </SortableContext>

        {!enableSmartPacking && (
          <DragOverlay>
            {activeCard ? (
              <SortableCard
                card={activeCard}
                configuredSpan={getConfiguredSpan(activeCard.id)}
                configuredMaxCols={configuredMaxColumns}
                availableCols={responsiveColumns}
                maxSpanRows={maxSpanRows}
                showZoomControl={false}
                isDragEnabled={false}
                onResize={() => undefined}
                checkIfUserHasLicenseToRunActionFn={
                  checkIfUserHasLicenseToRunActionFn
                }
              />
            ) : null}
          </DragOverlay>
        )}
      </DndContext>
    </FluentUIProvider>
  );
};
