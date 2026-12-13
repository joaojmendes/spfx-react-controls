import * as React from 'react';
import { useIndexedDBCache } from '../../hooks/useIndexedDB';
import { useLogging } from '../../hooks/useLogging';
import type { IDashboardCard, IDashboardCardSpan } from './IDashboardCard';

interface ICardSize {
  spanCols: number;
  spanRows: number;
}

type LayoutCacheData = Record<string, ICardSize>;

const MINIMUM_DASHBOARD_WIDTH = 600;
const CACHE_EXPIRATION_MINUTES = 30 * 24 * 60;
export const MIN_CARD_WIDTH = 350;
// Must match Dashboard's DEFAULT_DASHBOARD_GRID_GAP so both layers derive
// identical column counts from the same measured width.
export const GRID_GAP = 16;
export const CONTAINER_PADDING = 0;

interface IUseDashboardLayoutOptions {
  cards: IDashboardCard[];
  containerWidth: number;
  maxSpanRows: number;
  enableCache: boolean;
  layoutCacheKey: string;
  orderCacheKey: string;
  onCardResize?: (cardId: string, span: IDashboardCardSpan) => void;
}

export interface IUseDashboardLayoutResult {
  cardList: IDashboardCard[];
  setCardList: React.Dispatch<React.SetStateAction<IDashboardCard[]>>;
  columns: number;
  showZoom: boolean;
  getSpan: (id: string) => IDashboardCardSpan;
  handleResize: (cardId: string, span: IDashboardCardSpan) => void;
  persistCardOrder: (order: IDashboardCard[]) => void;
}

/**
 * Validates a user-defined span without consulting the viewport.
 *
 * Canonical spans are the user's intent and must survive a narrow viewport, so
 * `spanCols` is only floored at 1. Responsive column adaptation happens in the
 * rendering projection (Dashboard/SortableCard/packer), never here.
 */
export function normalizeCanonicalSpan(
  span: IDashboardCardSpan,
  maxSpanRows: number
): ICardSize {
  return {
    spanCols: Math.max(1, Math.floor(span.spanCols)),
    spanRows: Math.min(Math.max(1, Math.floor(span.spanRows)), Math.max(1, maxSpanRows)),
  };
}

function buildInitialSizes(
  cards: IDashboardCard[],
  cachedSizes?: LayoutCacheData | null
): LayoutCacheData {
  return Object.fromEntries(
    cards.map(c => {
      const cached = cachedSizes?.[c.id];
      return [
        c.id,
        {
          spanCols: cached?.spanCols ?? c.defaultSpan?.spanCols ?? 1,
          spanRows: cached?.spanRows ?? c.defaultSpan?.spanRows ?? 1,
        },
      ];
    })
  );
}

function applyCardOrder(
  cards: IDashboardCard[],
  cachedOrder: string[]
): IDashboardCard[] {
  const map = new Map(cards.map(c => [c.id, c]));
  const valid = cachedOrder.filter(id => map.has(id));
  const missing = cards.filter(c => !cachedOrder.includes(c.id));
  return [...valid.map(id => map.get(id)!), ...missing];
}

export const useDashboardLayout = ({
  cards,
  containerWidth,
  maxSpanRows,
  enableCache,
  layoutCacheKey,
  orderCacheKey,
  onCardResize,
}: IUseDashboardLayoutOptions): IUseDashboardLayoutResult => {
  const { warn } = useLogging();
  const { getCachedData: getSizes, setCachedData: saveSizes } =
    useIndexedDBCache<LayoutCacheData>({ deleteExpiredOnRead: false });
  const { getCachedData: getOrder, setCachedData: saveOrder } =
    useIndexedDBCache<string[]>({ deleteExpiredOnRead: false });

  const [cardList, setCardList] = React.useState<IDashboardCard[]>([]);
  const [sizes, setSizes] = React.useState<LayoutCacheData>({});
  const latestSizes = React.useRef(sizes);
  const initializedCardIdsRef = React.useRef('');

  const replaceSizes = React.useCallback((next: LayoutCacheData): void => {
    latestSizes.current = next;
    setSizes(next);
  }, []);

  const cardIdsKey = React.useMemo(
    () => cards.map(c => c.id).sort().join('|'),
    [cards],
  );

  React.useEffect(() => {
    if (initializedCardIdsRef.current === cardIdsKey && cardList.length > 0) {
      return;
    }

    let active = true;
    const init = async (): Promise<void> => {
      try {
        if (enableCache) {
          const [cachedSizes, cachedOrder] = await Promise.all([
            getSizes(layoutCacheKey),
            getOrder(orderCacheKey),
          ]);
          if (!active) return;
          const ordered =
            cachedOrder && cachedOrder.length > 0
              ? applyCardOrder(cards, cachedOrder)
              : cards;
          setCardList(ordered);
          replaceSizes({ ...cachedSizes, ...buildInitialSizes(cards, cachedSizes) });
        } else {
          setCardList(cards);
          replaceSizes(buildInitialSizes(cards));
        }

        initializedCardIdsRef.current = cardIdsKey;
      } catch (err) {
        if (!active) return;
        warn('Dashboard: failed to load cache', err);
        setCardList(cards);
        replaceSizes(buildInitialSizes(cards));
        initializedCardIdsRef.current = cardIdsKey;
      }
    };
    void init();
    return () => { active = false; };
  }, [cardIdsKey, cardList.length, cards, enableCache, getOrder, getSizes, layoutCacheKey, orderCacheKey, replaceSizes, warn]);

  React.useEffect(() => {
    if (cardList.length === 0) return;

    const incomingCards = new Map(cards.map((card) => [card.id, card]));
    setCardList((current) => {
      const synchronized = current
        .map((card) => incomingCards.get(card.id) ?? card)
        .filter((card) => incomingCards.has(card.id));
      const synchronizedIds = new Set(synchronized.map((card) => card.id));
      const addedCards = cards.filter((card) => !synchronizedIds.has(card.id));
      return [...synchronized, ...addedCards];
    });
  }, [cards, cardList.length]);

  const persistCardOrder = React.useCallback((order: IDashboardCard[]): void => {
    if (!enableCache || order.length === 0) return;
    void saveOrder(
      orderCacheKey,
      order.map(c => c.id),
      CACHE_EXPIRATION_MINUTES
    ).catch(err => warn('Dashboard: failed to save order', err));
  }, [enableCache, orderCacheKey, saveOrder, warn]);

  /*
   * Responsive projection (narrow containers) must never rewrite canonical
   * sizes: viewport-induced changes are transient and must not reach
   * persistence. Column adaptation is derived in Dashboard from the
   * measured container width instead.
   */

  const innerWidth = containerWidth - CONTAINER_PADDING * 2;
  const columns = React.useMemo(
    () => Math.max(Math.floor((innerWidth + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP)), 1),
    [innerWidth]
  );
  const showZoom = containerWidth > MINIMUM_DASHBOARD_WIDTH;

  /*
   * Canonical spans come from the card configuration only. They are never
   * clamped by the current column count: clamping is a rendering concern
   * handled by the responsive projection, so a narrow viewport can never
   * rewrite (and later persist) a user-configured span.
   */
  const defaultSpans = React.useMemo<LayoutCacheData>(
    () =>
      Object.fromEntries(
        cardList.map(c => [
          c.id,
          {
            spanCols: Math.max(1, c.defaultSpan?.spanCols ?? 1),
            spanRows: Math.max(1, c.defaultSpan?.spanRows ?? 1),
          },
        ])
      ),
    [cardList]
  );

  const getSpan = React.useCallback(
    (id: string): IDashboardCardSpan => sizes[id] ?? defaultSpans[id] ?? { spanCols: 1, spanRows: 1 },
    [sizes, defaultSpans],
  );

  const handleResize = React.useCallback(
    (cardId: string, span: IDashboardCardSpan): void => {
      const next: ICardSize = normalizeCanonicalSpan(span, maxSpanRows);
      // Multiple resize events before the next render must build on the last write.
      const nextSizes = { ...latestSizes.current, [cardId]: next };
      replaceSizes(nextSizes);
      if (enableCache) {
        void saveSizes(layoutCacheKey, nextSizes, CACHE_EXPIRATION_MINUTES).catch(
          err => warn('Dashboard: failed to save layout', err),
        );
      }
      onCardResize?.(cardId, next);
    },
    [enableCache, layoutCacheKey, maxSpanRows, onCardResize, replaceSizes, saveSizes, warn]
  );

  return { cardList, setCardList, columns, showZoom, getSpan, handleResize, persistCardOrder };
};
