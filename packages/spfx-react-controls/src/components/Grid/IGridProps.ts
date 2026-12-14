import { IBaseProps } from '../BaseComponentProps/IBaseProps';

export interface IGridProps extends IBaseProps{ 
    cols?: number;
    styles?: React.CSSProperties   
    gridItemAutoFlow?:   "fit" | "fill"  
    minItemWidth?: number;
    enableInfiniteScroll?: boolean;
    onScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
 }