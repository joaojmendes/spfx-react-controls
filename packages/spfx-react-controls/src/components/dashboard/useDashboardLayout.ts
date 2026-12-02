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
export const GRID_GAP = 13;
export const CONTAINER_PADDING = 20;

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
    useIndexedDBCache<LayoutCacheData>();
  const { getCachedData: getOrder, setCachedData: saveOrder } =
    useIndexedDBCache<string[]>();

  const [cardList, setCardList] = React.useState<IDashboardCard[]>([]);
  const [sizes, setSizes] = React.useState<LayoutCacheData>({});
  const initializedCardIdsRef = React.useRef('');

  const cardIdsKey = React.useMemo(
    () => cards.map(c => c.id).sort().join('|'),
    [cards],
  );

  React.useEffect(() => {
    if (initializedCardIdsRef.current === cardIdsKey && cardList.length > 0) {
      return;
    }

    const init = async (): Promise<void> => {
      try {
        if (enableCache) {
          const [cachedSizes, cachedOrder] = await Promise.all([
            getSizes(layoutCacheKey),
            getOrder(orderCacheKey),
          ]);
          const ordered =
            cachedOrder && cachedOrder.length > 0
              ? applyCardOrder(cards, cachedOrder)
              : cards;
          setCardList(ordered);
          setSizes(buildInitialSizes(cards, cachedSizes));
        } else {
          setCardList(cards);
          setSizes(buildInitialSizes(cards));
        }

        initializedCardIdsRef.current = cardIdsKey;
      } catch (err) {
        warn('Dashboard: failed to load cache', err);
        setCardList(cards);
        setSizes(buildInitialSizes(cards));
        initializedCardIdsRef.current = cardIdsKey;
      }
    };
    void init();
  }, [cardIdsKey, cardList.length, cards, enableCache, layoutCacheKey, orderCacheKey, warn]);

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

  React.useEffect(() => {
    if (!enableCache || Object.keys(sizes).length === 0) return;
    void saveSizes(layoutCacheKey, sizes, CACHE_EXPIRATION_MINUTES).catch(
      err => warn('Dashboard: failed to save layout', err)
    );
  }, [sizes, enableCache, layoutCacheKey, saveSizes]);

  React.useEffect(() => {
    if (!enableCache || cardList.length === 0) return;
    void saveOrder(
      orderCacheKey,
      cardList.map(c => c.id),
      CACHE_EXPIRATION_MINUTES
    ).catch(err => warn('Dashboard: failed to save order', err));
  }, [cardList, enableCache, orderCacheKey, saveOrder]);

  React.useEffect(() => {
    if (containerWidth > MINIMUM_DASHBOARD_WIDTH) return;
    setSizes(() =>
      Object.fromEntries(cardList.map(c => [c.id, { spanCols: 1, spanRows: 1 }]))
    );
  }, [containerWidth, cardList]);

  const innerWidth = containerWidth - CONTAINER_PADDING * 2;
  const columns = React.useMemo(
    () => Math.max(Math.floor((innerWidth + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP)), 1),
    [innerWidth]
  );
  const showZoom = containerWidth > MINIMUM_DASHBOARD_WIDTH;

  const defaultSpans = React.useMemo<LayoutCacheData>(
    () =>
      Object.fromEntries(
        cardList.map(c => [
          c.id,
          {
            spanCols: Math.min(c.defaultSpan?.spanCols ?? 1, columns),
            spanRows: c.defaultSpan?.spanRows ?? 1,
          },
        ])
      ),
    [cardList, columns]
  );

  const getSpan = (id: string): IDashboardCardSpan =>
    sizes[id] ?? defaultSpans[id] ?? { spanCols: 1, spanRows: 1 };

  const handleResize = React.useCallback(
    (cardId: string, span: IDashboardCardSpan): void => {
      const next: ICardSize = {
        spanCols: Math.min(Math.max(span.spanCols, 1), columns),
        spanRows: Math.min(Math.max(span.spanRows, 1), maxSpanRows),
      };
      setSizes(prev => ({ ...prev, [cardId]: next }));
      onCardResize?.(cardId, next);
    },
    [columns, maxSpanRows, onCardResize]
  );

  return { cardList, setCardList, columns, showZoom, getSpan, handleResize };
};
