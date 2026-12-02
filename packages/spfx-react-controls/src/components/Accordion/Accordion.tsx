import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import type { IAccordionProps } from './IAccordionProps';
import { AccordionContext, type IAccordionContextValue } from './AccordionContext';
import { useAccordionStyles } from './useAccordionStyles';

const toUuidSet = (uuids: readonly (string | number)[]): Set<string> =>
  new Set(uuids.map((uuid) => String(uuid)));

const AccordionBase: React.FC<IAccordionProps> = React.memo(
  ({
    children,
    allowMultipleExpanded = false,
    allowZeroExpanded = false,
    preExpanded,
    onChange,
    appearance = 'card',
    size = 'medium',
    disabled = false,
    className,
    style,
  }) => {
    const styles = useAccordionStyles({ appearance, size });

    const [expandedUuids, setExpandedUuids] = useState<ReadonlySet<string>>(() =>
      toUuidSet(preExpanded ?? []),
    );

    // Keeps the latest callbacks reachable from the stable `toggleItem` identity.
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const optionsRef = useRef({ allowMultipleExpanded, allowZeroExpanded });
    optionsRef.current = { allowMultipleExpanded, allowZeroExpanded };

    const toggleItem = useCallback((uuid: string) => {
      const { allowMultipleExpanded: multiple, allowZeroExpanded: zero } = optionsRef.current;

      setExpandedUuids((current) => {
        const next = new Set(current);
        const isExpanded = next.has(uuid);

        if (isExpanded) {
          if (!zero && next.size === 1) return current;
          next.delete(uuid);
        } else {
          if (!multiple) next.clear();
          next.add(uuid);
        }

        return next;
      });
    }, []);

    // Notify outside the state updater: React may invoke updaters during render,
    // and calling a parent setState from there triggers a render-phase warning.
    const isFirstRender = useRef(true);
    useEffect(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      onChangeRef.current?.(Array.from(expandedUuids));
    }, [expandedUuids]);

    const unregisterItem = useCallback((uuid: string) => {
      setExpandedUuids((current) => {
        if (!current.has(uuid)) return current;
        const next = new Set(current);
        next.delete(uuid);
        return next;
      });
    }, []);

    const contextValue = useMemo<IAccordionContextValue>(
      () => ({
        expandedUuids,
        toggleItem,
        unregisterItem,
        appearance,
        size,
        disabled,
        styles,
      }),
      [expandedUuids, toggleItem, unregisterItem, appearance, size, disabled, styles],
    );

    return (
      <AccordionContext.Provider value={contextValue}>
        <div className={mergeClasses(styles.root, className)} style={style}>
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);

AccordionBase.displayName = 'Accordion';

export const Accordion = AccordionBase;
