import React from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { IAccordionItemHeadingProps } from './IAccordionProps';
import { useAccordionContext } from './AccordionContext';

const AccordionItemHeadingBase: React.FC<IAccordionItemHeadingProps> = ({
  children,
  'aria-level': ariaLevel = 3,
  className,
  style,
}) => {
  const accordion = useAccordionContext();
  const styles = accordion?.styles;

  return (
    <div
      role="heading"
      aria-level={ariaLevel}
      className={mergeClasses(styles?.heading, className)}
      style={style}
    >
      {children}
    </div>
  );
};

AccordionItemHeadingBase.displayName = 'AccordionItemHeading';

export const AccordionItemHeading = AccordionItemHeadingBase;
