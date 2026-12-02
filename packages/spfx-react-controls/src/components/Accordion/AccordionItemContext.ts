import { createContext, useContext } from 'react';

export interface IAccordionItemContextValue {
  /** Uuid of the owning item. */
  uuid: string;
  /** Whether the item is expanded. */
  expanded: boolean;
  /** Whether the item is disabled (own flag or accordion-level flag). */
  disabled: boolean;
  /** Id of the button element, referenced by the panel's `aria-labelledby`. */
  buttonId: string;
  /** Id of the panel element, referenced by the button's `aria-controls`. */
  panelId: string;
  /** Toggles the item. */
  toggle: () => void;
}

export const AccordionItemContext = createContext<IAccordionItemContextValue | undefined>(
  undefined,
);

export const useAccordionItemContext = (): IAccordionItemContextValue | undefined =>
  useContext(AccordionItemContext);

/** Thrown when an item sub-component is rendered outside an `AccordionItem`. */
export const ACCORDION_ITEM_CONTEXT_ERROR =
  'AccordionItem sub-components must be rendered inside an <AccordionItem> element.';
