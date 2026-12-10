import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  tokens,
} from '@fluentui/react-components';
import {
  Dashboard,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type { IDashboardCardSpan } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { dashboardProps } from '../../data/componentProps';
import {
  DASHBOARD_SHOWCASE_DIMENSIONS,
  createExecutiveDashboardCards,
  createOperationsDashboardCards,
  dashboardCode,
  dashboardStaticCode,
} from '../../data/dashboardShowcaseData';
import { useWebTheme } from '../../../providers/WebThemeContext';

const DEFAULT_CONTAINER_WIDTH = 800;
const LARGE_CARD_HEIGHT =
  DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight * 2 +
  DASHBOARD_SHOWCASE_DIMENSIONS.gridGap;

function useContainerWidth(): [
  React.RefObject<HTMLDivElement>,
  number,
] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_CONTAINER_WIDTH);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const updateWidth = (nextWidth: number): void => {
      if (nextWidth > 0) setWidth(nextWidth);
    };

    updateWidth(element.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') {
      const handleResize = (): void => {
        updateWidth(element.getBoundingClientRect().width);
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }

    const observer = new ResizeObserver(([entry]) => {
      if (entry) updateWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}

export const DashboardShowcase: React.FC = () => {
  const { theme } = useWebTheme();
  const [executiveRef, executiveWidth] = useContainerWidth();
  const [operationsRef, operationsWidth] = useContainerWidth();
  const [lastAction, setLastAction] = useState(
    'Drag a card or use its action menu to interact with the dashboard.',
  );

  const handleCardAction = useCallback(
    (action: string, cardId: string): void => {
      setLastAction(`${action} action on ${cardId}`);
    },
    [],
  );

  const handleReorder = useCallback((): void => {
    setLastAction('Dashboard card order updated.');
  }, []);

  const handleResize = useCallback(
    (cardId: string, span: IDashboardCardSpan): void => {
      setLastAction(
        `${cardId} resized to ${span.spanCols} columns × ${span.spanRows} rows.`,
      );
    },
    [],
  );

  const executiveCards = useMemo(
    () => createExecutiveDashboardCards(theme, handleCardAction),
    [handleCardAction, theme],
  );
  const operationsCards = useMemo(
    () => createOperationsDashboardCards(theme, handleCardAction),
    [handleCardAction, theme],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Dashboard"
        description="A responsive mixed-content dashboard for real KPI cards, charts, tables, task lists, and operational panels."
        badge="Updated"
      />

      <MessageBar intent="info" layout="multiline">
        <MessageBarBody>
          <MessageBarTitle>Dimension model</MessageBarTitle>
          <Stack direction="horizontal" gap="s" alignItems="center" wrap>
            <TypographyControl fontSize="s" wrap>
              This showcase uses a {DASHBOARD_SHOWCASE_DIMENSIONS.minColumnWidth}px
              minimum column, a {DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight}px row
              unit, and a {DASHBOARD_SHOWCASE_DIMENSIONS.gridGap}px gap.
            </TypographyControl>
            <Badge appearance="tint" color="informative">
              <TypographyControl fontSize="xs">
                1×1 KPI = {DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight}px high
              </TypographyControl>
            </Badge>
            <Badge appearance="tint" color="informative">
              <TypographyControl fontSize="xs">
                2×2 chart/list = {LARGE_CARD_HEIGHT}px high
              </TypographyControl>
            </Badge>
          </Stack>
        </MessageBarBody>
      </MessageBar>

      <ErrorBoundary>
        <ShowcaseSection
          title="Executive dashboard"
          description="A real mixed layout: an area chart (2×2), KPI cards (1×1), a doughnut chart (1×2), and an opportunity table (2×2). Cards remain draggable and resizable. Smart packing is off here: the classic span-based auto flow keeps drag-and-drop order fully deterministic."
          properties={dashboardProps}
          code={dashboardCode}
          previewStyle={{ width: '100%' }}
        >
          <Stack direction="vertical" gap="m" width="100%">
            <Stack
              ref={executiveRef}
              width="100%"
              padding="m"
              background={tokens.colorNeutralBackground2}
              style={{
                boxSizing: 'border-box',
                borderRadius: tokens.borderRadiusLarge,
              }}
            >
              <Dashboard
                cards={executiveCards}
                containerWidth={executiveWidth}
                containerHeight="auto"
                theme={theme}
                minColumnWidth={DASHBOARD_SHOWCASE_DIMENSIONS.minColumnWidth}
                rowHeight={DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight}
                gridGap={DASHBOARD_SHOWCASE_DIMENSIONS.gridGap}
                maxSpanRows={DASHBOARD_SHOWCASE_DIMENSIONS.maxSpanRows}
                enableCache={false}
                onCardsReorder={handleReorder}
                onCardResize={handleResize}
              />
            </Stack>
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              wrap
            >
              {lastAction}
            </TypographyControl>
          </Stack>
        </ShowcaseSection>
      </ErrorBoundary>

      <ErrorBoundary>
        <ShowcaseSection
          title="Operations dashboard"
          description="A static operations layout with a grouped bar chart, KPI cards, a priority queue list, and team-capacity cards. Dragging is disabled for read-only monitoring surfaces, so deterministic smart packing (enableSmartPacking) fills grid gaps without gaps in the visual order."
          code={dashboardStaticCode}
          previewStyle={{ width: '100%' }}
        >
          <Stack
            ref={operationsRef}
            width="100%"
            padding="m"
            background={tokens.colorNeutralBackground2}
            style={{
              boxSizing: 'border-box',
              borderRadius: tokens.borderRadiusLarge,
            }}
          >
            <Dashboard
              cards={operationsCards}
              containerWidth={operationsWidth}
              containerHeight="auto"
              theme={theme}
              minColumnWidth={DASHBOARD_SHOWCASE_DIMENSIONS.minColumnWidth}
              rowHeight={DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight}
              gridGap={DASHBOARD_SHOWCASE_DIMENSIONS.gridGap}
              maxSpanRows={DASHBOARD_SHOWCASE_DIMENSIONS.maxSpanRows}
              enableDragAndDrop={false}
              enableCache={false}
              enableSmartPacking
              onCardResize={handleResize}
            />
          </Stack>
        </ShowcaseSection>
      </ErrorBoundary>
    </Stack>
  );
};

export default DashboardShowcase;
