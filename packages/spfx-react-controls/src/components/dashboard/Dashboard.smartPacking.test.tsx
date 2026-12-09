import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { webLightTheme } from '@fluentui/react-components';

import { Dashboard } from './Dashboard';
import type { IDashboardCard } from './IDashboardCard';
import { packDashboardLayout } from './dashboardPacking';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';

const resizeObservers: ResizeObserverStub[] = [];

class ResizeObserverStub implements ResizeObserver {
  public readonly callback: ResizeObserverCallback;

  public constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    resizeObservers.push(this);
  }

  public observe(): void {
    /* tests drive updates through trigger() */
  }

  public unobserve(): void {
    /* no-op */
  }

  public disconnect(): void {
    const index = resizeObservers.indexOf(this);
    if (index >= 0) resizeObservers.splice(index, 1);
  }

  public trigger(width: number): void {
    this.callback(
      [{ contentRect: { width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    );
  }
}

let root: Root | null = null;
let containerWidth = 1600;
const container = document.createElement('div');

const makeCard = (
  id: string,
  spanCols: number,
  spanRows: number,
): IDashboardCard => ({
  id,
  cardTitle: id,
  content: <div>{id}</div>,
  defaultSpan: { spanCols, spanRows },
});

const cards: IDashboardCard[] = [
  makeCard('card-a', 2, 1),
  makeCard('card-b', 1, 2),
  makeCard('card-c', 3, 1),
  makeCard('card-d', 2, 2),
];

const themeContextValue = {
  theme: webLightTheme,
  isDarkTheme: false,
  isTeamsContext: false,
};

const renderDashboard = async (
  props: Partial<React.ComponentProps<typeof Dashboard>> = {},
): Promise<{
  onCardResize: ReturnType<typeof vi.fn>;
  onCardsReorder: ReturnType<typeof vi.fn>;
}> => {
  const onCardResize = vi.fn();
  const onCardsReorder = vi.fn();

  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      <SPFxThemeContext.Provider value={themeContextValue}>
        <Dashboard
          cards={cards}
          containerWidth={1600}
          containerHeight="800px"
          enableDragAndDrop={false}
          enableCache={false}
          onCardResize={onCardResize}
          onCardsReorder={onCardsReorder}
          {...props}
        />
      </SPFxThemeContext.Provider>,
    );
  });

  return { onCardResize, onCardsReorder };
};

/**
 * Emotion injects its rules as text inside <style> tags. happy-dom does not
 * resolve those rules through getComputedStyle, so declarations are read from
 * the stylesheet text for the element's own class names.
 */
const readDeclarations = (element: Element): Record<string, string> => {
  const classes = Array.from(element.classList);
  const declarations: Record<string, string> = {};

  for (const styleTag of Array.from(document.querySelectorAll('style'))) {
    const text = styleTag.textContent ?? '';
    for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = match[1].split(',').map((selector) => selector.trim());
      const ownsSelector = selectors.some((selector) =>
        classes.some((className) => selector === `.${className}`),
      );
      if (!ownsSelector) continue;

      for (const declaration of match[2].split(';')) {
        const separator = declaration.indexOf(':');
        if (separator === -1) continue;
        const property = declaration.slice(0, separator).trim();
        const value = declaration.slice(separator + 1).trim();
        if (property) declarations[property] = value;
      }
    }
  }

  return declarations;
};

const getGrid = (columns: number): HTMLElement => {
  const expected = `repeat(${columns}, minmax(0, 1fr))`;
  const grid = Array.from(
    container.querySelectorAll<HTMLElement>('[class*="css-"]'),
  ).find(
    (element) =>
      readDeclarations(element)['grid-template-columns'] === expected,
  );

  expect(grid, `expected a grid with ${columns} columns`).toBeDefined();
  return grid as HTMLElement;
};

const getCards = (grid: Element): HTMLElement[] =>
  Array.from(grid.children) as HTMLElement[];

const readPlacements = (grid: Element) =>
  getCards(grid).map((card) => {
    const declarations = readDeclarations(card);
    return {
      id:
        card
          .getAttribute('data-automation-id')
          ?.replace('dashboard-card-', '') ?? '',
      rowStart: Number(declarations['grid-row-start'] ?? 0),
      colStart: Number(declarations['grid-column-start'] ?? 0),
      spanCols: Number(
        (declarations['grid-column-end'] ?? '').replace(/[^\d]/g, '') || 0,
      ),
      spanRows: Number(
        (declarations['grid-row-end'] ?? '').replace(/[^\d]/g, '') || 0,
      ),
    };
  });

const resizeTo = async (width: number): Promise<void> => {
  containerWidth = width;
  const observer = resizeObservers[resizeObservers.length - 1];
  expect(observer, 'expected a ResizeObserver subscription').toBeDefined();
  await React.act(async () => observer.trigger(width));
};

describe('Dashboard smart packing', () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    document.body.replaceChildren(container);
    resizeObservers.length = 0;
    containerWidth = 1600;

    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          width: containerWidth,
          height: 800,
          top: 0,
          left: 0,
          right: containerWidth,
          bottom: 800,
        }) as DOMRect,
    );
  });

  afterEach(async () => {
    if (root) {
      await React.act(async () => root?.unmount());
      root = null;
    }
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('reflows desktop → mobile → desktop without persisting anything', async () => {
    const { onCardResize, onCardsReorder } = await renderDashboard({
      enableSmartPacking: true,
    });

    const desktopPlacements = readPlacements(getGrid(4));
    expect(desktopPlacements).toHaveLength(cards.length);
    expect(
      desktopPlacements.every((p) => p.rowStart > 0 && p.colStart > 0),
    ).toBe(true);

    await resizeTo(400);
    const mobilePlacements = readPlacements(getGrid(1));
    for (const placement of mobilePlacements) {
      expect(placement.colStart).toBe(1);
      expect(placement.spanCols).toBe(1);
    }

    await resizeTo(1600);
    expect(readPlacements(getGrid(4))).toEqual(desktopPlacements);

    // Viewport-driven reflow must never reach a persistence callback.
    expect(onCardResize).not.toHaveBeenCalled();
    expect(onCardsReorder).not.toHaveBeenCalled();
  });

  it('packs mixed spans deterministically without overlaps or overflow', async () => {
    await renderDashboard({ enableSmartPacking: true });

    await resizeTo(1200);
    const columns = 3;
    const rendered = readPlacements(getGrid(columns));

    const expected = packDashboardLayout(
      cards.map((c) => ({
        id: c.id,
        spanCols: c.defaultSpan?.spanCols ?? 1,
        spanRows: c.defaultSpan?.spanRows ?? 1,
      })),
      columns,
    );

    const byPosition = (
      a: { rowStart: number; colStart: number },
      b: { rowStart: number; colStart: number },
    ) =>
      a.rowStart === b.rowStart
        ? a.colStart - b.colStart
        : a.rowStart - b.rowStart;

    expect(
      [...rendered].sort(byPosition).map((p) => [p.id, p.rowStart, p.colStart]),
    ).toEqual(
      [...expected].sort(byPosition).map((p) => [p.id, p.rowStart, p.colStart]),
    );

    const occupied = new Set<string>();
    for (const placement of expected) {
      expect(
        placement.colStart + placement.spanCols - 1,
        `${placement.id} overflows ${columns} columns`,
      ).toBeLessThanOrEqual(columns);
      for (
        let row = placement.rowStart;
        row < placement.rowStart + placement.spanRows;
        row += 1
      ) {
        for (
          let col = placement.colStart;
          col < placement.colStart + placement.spanCols;
          col += 1
        ) {
          expect(occupied.has(`${row}:${col}`), `overlap at ${row}:${col}`).toBe(
            false,
          );
          occupied.add(`${row}:${col}`);
        }
      }
    }
  });

  it('keeps canonical spans when the dashboard first mounts on a narrow viewport', async () => {
    // Mounting narrow must not clamp the configured spans: the canonical
    // layout is configuration, not a projection of the current width.
    containerWidth = 400;
    await renderDashboard({ enableSmartPacking: true, containerWidth: 400 });

    const mobile = readPlacements(getGrid(1));
    expect(mobile.every((placement) => placement.spanCols === 1)).toBe(true);

    // Widening restores the configured spans. The grid capacity is bounded by
    // the widest configured card (3 columns), not by the narrow mount width.
    await resizeTo(1600);
    const desktop = readPlacements(getGrid(3));
    const cardA = desktop.find((placement) => placement.id === 'card-a');
    const cardC = desktop.find((placement) => placement.id === 'card-c');

    expect(cardA).toMatchObject({ spanCols: 2, spanRows: 1 });
    expect(cardC).toMatchObject({ spanCols: 3, spanRows: 1 });
  });

  it('preserves canonical spans across resizes and stays opt-in', async () => {
    await renderDashboard({ enableSmartPacking: true });

    await resizeTo(400);
    await resizeTo(1600);

    // Canonical spans survive the round trip: card-a is still 2x1 at 4 columns.
    const restored = readPlacements(getGrid(4));
    const cardA = restored.find((placement) => placement.id === 'card-a');
    expect(cardA).toMatchObject({ spanCols: 2, spanRows: 1 });

    // Without the opt-in prop, cards keep span-based auto flow (no explicit
    // start positions), preserving the previous rendering contract.
    if (root) {
      await React.act(async () => root?.unmount());
      root = null;
    }
    await renderDashboard();

    const autoFlow = readPlacements(getGrid(4));
    expect(autoFlow).toHaveLength(cards.length);
    for (const placement of autoFlow) {
      expect(placement.rowStart).toBe(0);
      expect(placement.colStart).toBe(0);
      expect(placement.spanCols).toBeGreaterThan(0);
    }
  });
});
