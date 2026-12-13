import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDndMonitor } from '@dnd-kit/core';
import { webLightTheme } from '@fluentui/react-components';

import { Dashboard, DEFAULT_DASHBOARD_GRID_GAP, DEFAULT_DASHBOARD_ROW_HEIGHT } from './Dashboard';
import type { IDashboardCard } from './IDashboardCard';
import { getVisualOrder, packDashboardLayout } from './dashboardPacking';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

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

const dragHandle = (id: string): HTMLButtonElement => {
  const handle = container.querySelector<HTMLButtonElement>(
    `[data-automation-id="dashboard-card-${id}"] button[aria-roledescription="sortable"]`,
  );
  if (!handle) throw new Error(`Missing drag handle for ${id}`);
  return handle;
};

const dispatchKey = (target: EventTarget, code: string, repeat = false): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { code, repeat, bubbles: true, cancelable: true }));
};

const press = async (target: EventTarget, code: string, repeat = false): Promise<void> => {
  await React.act(async () => {
    dispatchKey(target, code, repeat);
  });
};

const pointer = async (
  target: EventTarget, type: string, clientX: number, clientY: number,
): Promise<void> => {
  await React.act(async () => {
    target.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      isPrimary: true,
      clientX,
      clientY,
    }));
  });
};

const dragSpans = [
  { id: 'a', spanCols: 1, spanRows: 1 },
  { id: 'b', spanCols: 1, spanRows: 3 },
  { id: 'c', spanCols: 2, spanRows: 2 },
  { id: 'd', spanCols: 1, spanRows: 2 },
  { id: 'e', spanCols: 1, spanRows: 1 },
];
const startVisualIds = ['a', 'b', 'd', 'e', 'c'];
const dropOrderIds = ['a', 'd', 'e', 'c', 'b'];
const expectedDrop = getVisualOrder(packDashboardLayout(
  dropOrderIds.map((id) => {
    const span = dragSpans.find((item) => item.id === id);
    if (!span) throw new Error(`Missing span for ${id}`);
    return span;
  }),
  3,
));

const makeDragCards = (): IDashboardCard[] =>
  dragSpans.map(({ id, spanCols, spanRows }) => makeCard(id, spanCols, spanRows));

const mockPackedGeometry = (): void => {
  vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
    const declarations = readDeclarations(this);
    const row = Number(declarations['grid-row-start']);
    const column = Number(declarations['grid-column-start']);
    if (!row || !column) return new DOMRect(0, 0, containerWidth, 800);

    const gap = DEFAULT_DASHBOARD_GRID_GAP;
    const rowPitch = DEFAULT_DASHBOARD_ROW_HEIGHT + gap;
    const columnCount = Number(readDeclarations(this.parentElement ?? this)['grid-template-columns']
      ?.match(/^repeat\((\d+)/)?.[1]);
    const columnPitch = (containerWidth + gap) / columnCount;
    const cols = Number(declarations['grid-column-end'].replace('span ', ''));
    const rows = Number(declarations['grid-row-end'].replace('span ', ''));
    return new DOMRect(
      (column - 1) * columnPitch,
      (row - 1) * rowPitch,
      cols * columnPitch - gap,
      rows * rowPitch - gap,
    );
  });
};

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

  it('uses the visual order for pointer sorting and commits the exact packed preview', async () => {
    containerWidth = 1200;
    const mounted = vi.fn();
    const unmounted = vi.fn();
    const Widget = ({ id }: { id: string }) => {
      const [text, setText] = React.useState(id);
      React.useEffect(() => {
        mounted(id);
        return () => { unmounted(id); };
      }, [id]);
      return <button data-widget={id} onClick={() => setText('customized')}>{text}</button>;
    };
    const dragCards = makeDragCards().map((card) => ({ ...card, content: <Widget id={card.id} /> }));
    mockPackedGeometry();
    const { onCardsReorder, onCardResize } = await renderDashboard({
      cards: dragCards,
      containerWidth,
      enableDragAndDrop: true,
      enableSmartPacking: true,
    });
    const grid = getGrid(3);
    expect(dragCards.map(({ id }) => id)).not.toEqual(startVisualIds);
    expect(readPlacements(grid).map(({ id }) => id)).toEqual(startVisualIds);

    const widgets = getCards(grid);
    const active = widgets[1];
    const rect = active.getBoundingClientRect();
    const target = widgets[4].getBoundingClientRect();
    await React.act(async () => active.querySelector<HTMLButtonElement>('[data-widget="b"]')?.click());
    await pointer(dragHandle('b'), 'pointerdown', rect.left + 5, rect.top + 5);
    await pointer(document, 'pointermove', target.left + 5, target.top + 5);

    const preview = readPlacements(grid);
    expect(preview).toEqual(expectedDrop);
    expect(onCardsReorder).not.toHaveBeenCalled();
    expect(onCardResize).not.toHaveBeenCalled();
    expect(mounted).toHaveBeenCalledTimes(dragCards.length);
    expect(unmounted).not.toHaveBeenCalled();
    expect(active.querySelector('[data-widget="b"]')?.textContent).toBe('customized');

    const repackedVisualOrder = getVisualOrder(packDashboardLayout(preview, 3));
    expect(repackedVisualOrder).not.toEqual(preview);

    await pointer(document, 'pointermove', target.left + 6, target.top + 6);
    expect(readPlacements(grid)).toEqual(preview);
    await pointer(document, 'pointerup', target.left + 6, target.top + 6);

    expect(onCardsReorder).toHaveBeenCalledExactlyOnceWith(
      dropOrderIds.map((id) => dragCards.find((card) => card.id === id)),
    );
    expect(readPlacements(grid)).toEqual(preview);
    expect(mounted).toHaveBeenCalledTimes(dragCards.length);
    expect(unmounted).not.toHaveBeenCalled();
    expect(getCards(grid)).toContain(active);
    expect(active.querySelector('[data-widget="b"]')?.textContent).toBe('customized');
    expect(onCardResize).not.toHaveBeenCalled();

    await resizeTo(400);
    expect(readPlacements(getGrid(1)).map(({ id }) => id)).toEqual(dropOrderIds);
    await resizeTo(1200);
    expect(readPlacements(getGrid(3))).toEqual(preview);
    expect(onCardsReorder).toHaveBeenCalledTimes(1);
    expect(onCardResize).not.toHaveBeenCalled();
    expect(unmounted).not.toHaveBeenCalled();
  });

  it('emits sensor movement for batched arrows and commits the exact keyboard preview', async () => {
    containerWidth = 1200;
    const dragCards = makeDragCards();
    const onDragMove = vi.fn();
    const Monitor = () => {
      useDndMonitor({ onDragMove });
      return null;
    };
    dragCards[0] = { ...dragCards[0], content: <Monitor /> };
    mockPackedGeometry();
    const { onCardsReorder } = await renderDashboard({
      cards: dragCards,
      containerWidth,
      enableDragAndDrop: true,
      enableSmartPacking: true,
    });
    const grid = getGrid(3);
    const initial = readPlacements(grid);
    const handle = dragHandle('b');

    handle.focus();
    await press(handle, 'Space');
    expect(readPlacements(grid)).toEqual(initial);
    onDragMove.mockClear();
    await press(handle, 'Space', true);
    expect(handle.getAttribute('aria-pressed')).toBe('true');

    await React.act(async () => {
      dispatchKey(handle, 'ArrowRight');
      dispatchKey(handle, 'ArrowDown');
      dispatchKey(handle, 'ArrowUp');
      dispatchKey(handle, 'ArrowLeft');
    });
    expect(readPlacements(grid)).toEqual(initial);
    expect(handle.getAttribute('aria-pressed')).toBe('true');

    await React.act(async () => {
      dispatchKey(handle, 'ArrowRight');
      dispatchKey(handle, 'ArrowDown');
      dispatchKey(handle, 'ArrowRight');
    });
    expect(readPlacements(grid)).toEqual(expectedDrop);
    expect(onDragMove).toHaveBeenLastCalledWith(expect.objectContaining({
      collisions: [{ id: 'c' }],
      delta: expect.objectContaining({ y: expect.any(Number) }),
    }));
    expect(onDragMove.mock.lastCall?.[0].delta.y).not.toBe(0);
    expect(onCardsReorder).not.toHaveBeenCalled();

    handle.blur();
    await press(document, 'Enter');
    expect(readPlacements(grid)).toEqual(expectedDrop);
    expect(document.activeElement).toBe(handle);
    expect(onCardsReorder).toHaveBeenCalledExactlyOnceWith(
      dropOrderIds.map((id) => dragCards.find((card) => card.id === id)),
    );
  });

  it.each(['Escape', 'Tab'])('cancels the keyboard preview with %s and restores the handle', async (code) => {
    containerWidth = 1200;
    mockPackedGeometry();
    const { onCardsReorder } = await renderDashboard({
      cards: makeDragCards(),
      containerWidth,
      enableDragAndDrop: true,
      enableSmartPacking: true,
    });
    const grid = getGrid(3);
    const initial = readPlacements(grid);
    const handle = dragHandle('b');
    handle.focus();
    await press(handle, 'Enter');
    await press(handle, 'ArrowRight');
    expect(readPlacements(grid)).not.toEqual(initial);
    expect(document.activeElement).toBe(handle);
    handle.blur();
    await press(document, code);

    expect(readPlacements(grid)).toEqual(initial);
    expect(handle.getAttribute('aria-pressed')).toBeNull();
    expect(document.activeElement).toBe(handle);
    await press(document, 'Enter');
    expect(onCardsReorder).not.toHaveBeenCalled();
  });

  it('discards the preview when the grid changes column count during a drag', async () => {
    containerWidth = 1200;
    mockPackedGeometry();
    const { onCardsReorder, onCardResize } = await renderDashboard({
      cards: makeDragCards(),
      containerWidth,
      enableDragAndDrop: true,
      enableSmartPacking: true,
    });
    const grid = getGrid(3);
    const initial = readPlacements(grid);
    const handle = dragHandle('b');
    const widgets = getCards(grid);
    const active = widgets[1].getBoundingClientRect();
    const target = widgets[4].getBoundingClientRect();
    await pointer(handle, 'pointerdown', active.left + 5, active.top + 5);
    await pointer(document, 'pointermove', target.left + 5, target.top + 5);
    expect(readPlacements(grid)).toEqual(expectedDrop);

    await resizeTo(400);
    expect(readPlacements(getGrid(1)).map(({ id }) => id)).toEqual(dragSpans.map(({ id }) => id));
    expect(handle.getAttribute('aria-pressed')).toBeNull();
    await pointer(document, 'pointermove', target.left + 5, target.top + 5);
    await pointer(document, 'pointerup', target.left + 5, target.top + 5);
    await resizeTo(1200);
    expect(readPlacements(getGrid(3))).toEqual(initial);
    expect(onCardsReorder).not.toHaveBeenCalled();
    expect(onCardResize).not.toHaveBeenCalled();
  });

  it('cancels a keyboard session on a batched column round trip before a late drop', async () => {
    containerWidth = 1200;
    mockPackedGeometry();
    const { onCardsReorder } = await renderDashboard({
      cards: makeDragCards(),
      containerWidth,
      enableDragAndDrop: true,
      enableSmartPacking: true,
    });
    const grid = getGrid(3);
    const resizeObserver = resizeObservers[resizeObservers.length - 1];
    const initial = readPlacements(grid);
    const handle = dragHandle('b');
    handle.focus();
    await press(handle, 'Space');
    await press(handle, 'ArrowRight');
    expect(readPlacements(grid)).not.toEqual(initial);
    handle.blur();

    await React.act(async () => {
      resizeObserver.trigger(400);
      resizeObserver.trigger(1200);
      dispatchKey(document, 'Enter');
    });

    expect(readPlacements(grid)).toEqual(initial);
    expect(handle.getAttribute('aria-pressed')).toBeNull();
    expect(document.activeElement).toBe(handle);
    expect(onCardsReorder).not.toHaveBeenCalled();

    await press(handle, 'Space');
    await press(handle, 'ArrowLeft');
    await press(handle, 'Enter');
    expect(onCardsReorder).toHaveBeenCalledOnce();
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
