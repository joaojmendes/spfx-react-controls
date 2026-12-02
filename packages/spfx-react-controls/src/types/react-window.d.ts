// Minimal declaration to satisfy TypeScript for react-window usage.
declare module 'react-window' {
  export interface ListOnItemsRenderedProps {
    overscanStartIndex: number;
    overscanStopIndex: number;
    visibleStartIndex: number;
    visibleStopIndex: number;
  }
  export interface FixedSizeListProps {
    height: number;
    itemCount: number;
    itemSize: number;
    width: number | string;
    onItemsRendered?: (props: ListOnItemsRenderedProps) => void;
  }
  export interface FixedSizeList {
    scrollToItem: (index: number, align?: 'auto' | 'smart' | 'center' | 'start' | 'end') => void;
  }
}
