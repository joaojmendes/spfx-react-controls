import React, { useCallback, useEffect, useId, useMemo, useRef } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { IAccordionItemProps } from './IAccordionProps';
import { useAccordionContext } from './AccordionContext';
import {
  AccordionItemContext,
  type IAccordionItemContextValue,
} from './AccordionItemContext';

let autoUuidCounter = 0;

/** Resets the auto-generated uuid counter. Intended for tests and SSR. */
export const resetNextUuid = (): void => {
  autoUuidCounter = 0;
};

const nextAutoUuid = (): string => {
  autoUuidCounter += 1;
  return `accordion-item-${autoUuidCounter}`;
};

const AccordionItemBase: React.FC<IAccordionItemProps> = React.memo(
  ({ children, uuid, dangerouslySetExpanded, disabled = false, className, style }) => {
    const accordion = useAccordionContext();
    const generatedUuidRef = useRef<string | undefined>(undefined);
    if (generatedUuidRef.current === undefined) {
      generatedUuidRef.current = nextAutoUuid();
    }

    const resolvedUuid = uuid === undefined ? generatedUuidRef.current : String(uuid);
    const reactId = useId();
    const buttonId = `${reactId}-button`;
    const panelId = `${reactId}-panel`;

    const isDisabled = disabled || Boolean(accordion?.disabled);
    const isExpandedByAccordion = accordion?.expandedUuids.has(resolvedUuid) ?? false;
    const expanded =
      dangerouslySetExpanded === undefined ? isExpandedByAccordion : dangerouslySetExpanded;

    const toggleItem = accordion?.toggleItem;
    const unregisterItem = accordion?.unregisterItem;

    useEffect(() => {
      if (!unregisterItem) return undefined;
      return () => unregisterItem(resolvedUuid);
    }, [unregisterItem, resolvedUuid]);

    const toggle = useCallback(() => {
      if (isDisabled || !toggleItem) return;
      toggleItem(resolvedUuid);
    }, [isDisabled, toggleItem, resolvedUuid]);

    const contextValue = useMemo<IAccordionItemContextValue>(
      () => ({
        uuid: resolvedUuid,
        expanded,
        disabled: isDisabled,
        buttonId,
        panelId,
        toggle,
      }),
      [resolvedUuid, expanded, isDisabled, buttonId, panelId, toggle],
    );

    const styles = accordion?.styles;

    return (
      <AccordionItemContext.Provider value={contextValue}>
        <div
          className={mergeClasses(
            styles?.item,
            expanded && styles?.itemExpanded,
            isDisabled && styles?.itemDisabled,
            className,
          )}
          style={style}
          data-expanded={expanded || undefined}
          data-disabled={isDisabled || undefined}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  },
);

AccordionItemBase.displayName = 'AccordionItem';

export const AccordionItem = AccordionItemBase;
