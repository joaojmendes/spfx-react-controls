import { createContext, useContext } from 'react';
import type { AccordionAppearance, AccordionSize } from './IAccordionProps';
import type { IAccordionStyles } from './useAccordionStyles';

export interface IAccordionContextValue {
  /** Uuids of the currently expanded items. */
  expandedUuids: ReadonlySet<string>;
  /** Toggles an item, honouring `allowMultipleExpanded` / `allowZeroExpanded`. */
  toggleItem: (uuid: string) => void;
  /** Removes an item from the accordion state when it unmounts. */
  unregisterItem: (uuid: string) => void;
  /** Resolved appearance shared by every item. */
  appearance: AccordionAppearance;
  /** Resolved density shared by every item. */
  size: AccordionSize;
  /** Whether the whole accordion is disabled. */
  disabled: boolean;
  /** Styles resolved once by the root accordion and shared by every item. */
  styles: IAccordionStyles;
}

export const AccordionContext = createContext<IAccordionContextValue | undefined>(undefined);

export const useAccordionContext = (): IAccordionContextValue | undefined =>
  useContext(AccordionContext);

/** Thrown when an accordion sub-component is rendered outside an `Accordion`. */
export const ACCORDION_CONTEXT_ERROR =
  'Accordion sub-components must be rendered inside an <Accordion> element.';
