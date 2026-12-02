import * as React from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { Provider } from 'jotai';

import {
  Dialog,
  DialogSurface,
  DialogBody,
} from '@fluentui/react-components';

import {
  spotlightStore,
  spotlightActions,
  useSpotlight,
  useSpotlightShortcut,
  queryAtom,
  closeOnActionTriggerAtom,
  onQueryChangeCallbackAtom,
} from './useSpotlight';
import { useSpotlightStyles } from './useSpotlightStyles';
import type { ISpotlightRootProps } from './ISpotlightProps';
import { useSpotlightStrings } from '../../hooks/useLocalizationStrings';

/** Root wrapper providing the Jotai Provider and Spotlight modal overlay */
export const SpotlightRoot: React.FC<ISpotlightRootProps> = ({
  store = spotlightStore,
  query,
  onQueryChange,
  clearQueryOnClose = true,
  shortcut = 'mod+K',
  tagsToIgnore = ['INPUT', 'TEXTAREA', 'SELECT'],
  disabled = false,
  onSpotlightOpen,
  onSpotlightClose,
  forceOpened = false,
  closeOnActionTrigger = true,
  maxWidth = 600,
  yOffset = 80,
  maxHeight = 400,
  scrollable = true,
  children,
  className,
}) => {
  const styles = useSpotlightStyles();
  const strings = useSpotlightStrings();
  const { opened } = useSpotlight(store);
  const prevOpenedRef = useRef(opened);

  // Sync config atoms into the Jotai store
  useEffect(() => {
    store.set(closeOnActionTriggerAtom, closeOnActionTrigger);
  }, [store, closeOnActionTrigger]);

  useEffect(() => {
    store.set(onQueryChangeCallbackAtom, onQueryChange);
  }, [store, onQueryChange]);

  // Sync controlled query prop into the store
  useEffect(() => {
    if (typeof query === 'string') {
      store.set(queryAtom, query);
    }
  }, [store, query]);

  // Register keyboard shortcut
  useSpotlightShortcut(shortcut, store, tagsToIgnore);

  // Fire open/close callbacks
  useEffect(() => {
    if (prevOpenedRef.current !== opened) {
      prevOpenedRef.current = opened;
      if (opened) {
        onSpotlightOpen?.();
      } else {
        onSpotlightClose?.();
        if (clearQueryOnClose) {
          spotlightActions.setQuery('', store);
        }
        spotlightActions.clearState({ clearQuery: clearQueryOnClose }, store);
      }
    }
  }, [opened, onSpotlightOpen, onSpotlightClose, clearQueryOnClose, store]);

  const handleBackdropClick = useCallback(() => {
    spotlightActions.close(store);
  }, [store]);

  if (disabled) return null;

  const isOpen = opened || forceOpened;

  const surfaceStyle: React.CSSProperties = {
    position: 'fixed',
    top: typeof yOffset === 'number' ? `${yOffset}px` : yOffset,
    left: '50%',
    transform: 'translateX(-50%)',
    maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
    width: '100%',
    zIndex: 1000000,
    maxHeight: scrollable
      ? `calc(100vh - ${typeof yOffset === 'number' ? `${yOffset * 2}px` : yOffset})`
      : undefined,
    display: 'flex',
    flexDirection: 'column',
  };

  const bodyStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    maxHeight: scrollable
      ? typeof maxHeight === 'number'
        ? `${maxHeight}px`
        : maxHeight
      : undefined,
    gap: 0,
    padding: 0,
  };

  return (
    <Provider store={store}>
      {isOpen && (
        <>
          {/* Backdrop overlay — click to dismiss */}
          <div
            className={styles.backdrop}
            onClick={handleBackdropClick}
            aria-hidden="true"
          />
          <Dialog
            open
            modalType="non-modal"
            onOpenChange={(_event, data) => {
              if (!data.open) {
                spotlightActions.close(store);
              }
            }}
          >
            <DialogSurface
              className={`${styles.surface}${className ? ` ${className}` : ''}`}
              style={surfaceStyle}
              aria-label={strings.searchAriaLabel}
            >
              <DialogBody style={bodyStyle}>
                {children}
              </DialogBody>
            </DialogSurface>
          </Dialog>
        </>
      )}
    </Provider>
  );
};
