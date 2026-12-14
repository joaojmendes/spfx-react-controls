import { IBaseProps } from '../BaseComponentProps/IBaseProps';

export interface ICarouselProps extends IBaseProps {
    items:    JSX.Element[] ;  
    numberItensToShow?: number;
    title?: string;
}
       