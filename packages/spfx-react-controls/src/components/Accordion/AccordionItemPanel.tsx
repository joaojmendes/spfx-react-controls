import React from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { IAccordionItemPanelProps } from './IAccordionProps';
import { useAccordionContext } from './AccordionContext';
import { useAccordionItemContext } from './AccordionItemContext';

const AccordionItemPanelBase: React.FC<IAccordionItemPanelProps> = ({
  children,
  className,
  style,
}) => {
  const accordion = useAccordionContext();
  const item = useAccordionItemContext();
  const styles = accordion?.styles;

  if (!item) {
    throw new Error(
      'AccordionItemPanel must be rendered inside an <AccordionItem> element.',
    );
  }

  return (
    <div
      id={item.panelId}
      role="region"
      aria-labelledby={item.buttonId}
      hidden={!item.expanded}
      className={mergeClasses(styles?.panel, className)}
      style={style}
    >
      <div className={styles?.panelInner}>{children}</div>
    </div>
  );
};

AccordionItemPanelBase.displayName = 'AccordionItemPanel';

export const AccordionItemPanel = AccordionItemPanelBase;
