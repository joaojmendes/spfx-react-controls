import React from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { ChevronDownRegular } from '@fluentui/react-icons';
import type { IAccordionItemButtonProps } from './IAccordionProps';
import { useAccordionContext } from './AccordionContext';
import { useAccordionItemContext } from './AccordionItemContext';

const AccordionItemButtonBase: React.FC<IAccordionItemButtonProps> = ({
  children,
  className,
  style,
}) => {
  const accordion = useAccordionContext();
  const item = useAccordionItemContext();
  const styles = accordion?.styles;

  if (!item) {
    throw new Error(
      'AccordionItemButton must be rendered inside an <AccordionItem> element.',
    );
  }

  return (
    <button
      type="button"
      id={item.buttonId}
      className={mergeClasses(styles?.button, className)}
      style={style}
      aria-expanded={item.expanded}
      aria-controls={item.panelId}
      aria-disabled={item.disabled || undefined}
      disabled={item.disabled}
      onClick={item.toggle}
    >
      <span className={styles?.buttonLabel}>{children}</span>
      <span
        className={mergeClasses(
          styles?.buttonIcon,
          item.expanded && styles?.buttonIconExpanded,
        )}
        aria-hidden="true"
      >
        <ChevronDownRegular />
      </span>
    </button>
  );
};

AccordionItemButtonBase.displayName = 'AccordionItemButton';

export const AccordionItemButton = AccordionItemButtonBase;
