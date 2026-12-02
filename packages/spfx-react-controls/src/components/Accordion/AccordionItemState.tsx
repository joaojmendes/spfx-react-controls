import React from 'react';
import type { IAccordionItemStateProps } from './IAccordionProps';
import { useAccordionItemContext } from './AccordionItemContext';

const AccordionItemStateBase: React.FC<IAccordionItemStateProps> = ({ children }) => {
  const item = useAccordionItemContext();

  if (!item) {
    throw new Error(
      'AccordionItemState must be rendered inside an <AccordionItem> element.',
    );
  }

  return <>{children({ expanded: item.expanded, disabled: item.disabled })}</>;
};

AccordionItemStateBase.displayName = 'AccordionItemState';

export const AccordionItemState = AccordionItemStateBase;
