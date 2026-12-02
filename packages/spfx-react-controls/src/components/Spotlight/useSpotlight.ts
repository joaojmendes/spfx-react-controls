import { useCallback, useEffect, useState } from 'react';
import { atom, createStore } from 'jotai';
import type { ISpotlightState, SpotlightStore, SpotlightControlActions } from './ISpotlightProps';

// ─── Jotai Atoms ────────────────────────────────────────────────────────

/** Atom: whether the spotlight is open */
export const openedAtom = atom(false);
/** Atom: index of the currently selected action */
export const selectedAtom = atom(-1);
/** Atom: ID of the actions list element */
export const listIdAtom = atom('');
/** Atom: current search query */
export const queryAtom = atom('');
/** Atom: set of registered action IDs */
export const registeredActionsAtom = atom<Set<string>>(new Set<string>());
/** Atom: whether clicking an action closes the spotlight */
export const closeOnActionTriggerAtom = atom(true);
/** Atom: callback invoked when query changes (set by SpotlightRoot) */
export const onQueryChangeCallbackAtom = atom<((query: string) => void) | undefined>(undefined);

// ─── Store Factory ──────────────────────────────────────────────────────

/** Creates a new spotlight store (Jotai store instance) */
export function createSpotlightStore(): SpotlightStore {
  return createStore();
}

/** Default singleton spotlight store */
export const spotlightStore = createSpotlightStore();

// ─── Helper: read full state from a store ───────────────────────────────

function getState(store: SpotlightStore): ISpotlightState {
  return {
    opened: store.get(openedAtom),
    selected: store.get(selectedAtom),
    listId: store.get(listIdAtom),
    query: store.get(queryAtom),
    registeredActions: store.get(registeredActionsAtom),
  };
}

// ─── Store actions (operate on any Jotai store) ─────────────────────────

export const spotlightActions = {
  open(store: SpotlightStore) {
    store.set(openedAtom, true);
    store.set(selectedAtom, -1);
  },

  close(store: SpotlightStore) {
    store.set(openedAtom, false);
  },

  toggle(store: SpotlightStore) {
    const opened = store.get(openedAtom);
    if (opened) {
      store.set(openedAtom, false);
    } else {
      store.set(openedAtom, true);
      store.set(selectedAtom, -1);
    }
  },

  setQuery(query: string, store: SpotlightStore) {
    const callback = store.get(onQueryChangeCallbackAtom);
    callback?.(query);
    store.set(queryAtom, query);
    // Reset selection when query changes
    Promise.resolve().then(() => {
      spotlightActions.selectAction(0, store);
    });
  },

  setListId(id: string, store: SpotlightStore) {
    store.set(listIdAtom, id);
  },

  selectAction(index: number, store: SpotlightStore): number {
    const listId = store.get(listIdAtom);
    const actionsList = listId ? document.getElementById(listId) : null;
    const selected = actionsList?.querySelector<HTMLButtonElement>('[data-spotlight-selected]');
    const actions = actionsList?.querySelectorAll<HTMLButtonElement>('[data-spotlight-action]') ?? [];

    if (actions.length === 0) {
      store.set(selectedAtom, -1);
      return -1;
    }

    const nextIndex = index < 0 ? actions.length - 1 : index >= actions.length ? 0 : index;
    const clampedIndex = Math.max(0, Math.min(nextIndex, actions.length - 1));

    selected?.removeAttribute('data-spotlight-selected');
    actions[clampedIndex]?.scrollIntoView({ block: 'nearest' });
    actions[clampedIndex]?.setAttribute('data-spotlight-selected', 'true');
    store.set(selectedAtom, clampedIndex);

    return clampedIndex;
  },

  selectNextAction(store: SpotlightStore) {
    return spotlightActions.selectAction(store.get(selectedAtom) + 1, store);
  },

  selectPreviousAction(store: SpotlightStore) {
    return spotlightActions.selectAction(store.get(selectedAtom) - 1, store);
  },

  triggerSelectedAction(store: SpotlightStore) {
    const listId = store.get(listIdAtom);
    const selected = listId
      ? document.querySelector<HTMLButtonElement>(`#${listId} [data-spotlight-selected]`)
      : null;
    selected?.click();
  },

  clearState(options: { clearQuery: boolean }, store: SpotlightStore) {
    store.set(selectedAtom, -1);
    if (options.clearQuery) {
      store.set(queryAtom, '');
    }
  },
};

// ─── Convenience actions bound to the default store ─────────────────────

/** Default spotlight control actions (for single-instance usage) */
export const spotlight: SpotlightControlActions = {
  open: () => spotlightActions.open(spotlightStore),
  close: () => spotlightActions.close(spotlightStore),
  toggle: () => spotlightActions.toggle(spotlightStore),
};

export const openSpotlight = spotlight.open;
export const closeSpotlight = spotlight.close;
export const toggleSpotlight = spotlight.toggle;

// ─── Factory for multiple instances ─────────────────────────────────────

/** Create a new spotlight store + actions pair */
export function createSpotlight(): [SpotlightStore, SpotlightControlActions] {
  const store = createSpotlightStore();
  const actions: SpotlightControlActions = {
    open: () => spotlightActions.open(store),
    close: () => spotlightActions.close(store),
    toggle: () => spotlightActions.toggle(store),
  };
  return [store, actions];
}

// ─── React Hook ─────────────────────────────────────────────────────────

/** Hook to subscribe to spotlight state via Jotai atoms */
export function useSpotlight(store: SpotlightStore = spotlightStore): ISpotlightState {
  const [state, setState] = useState<ISpotlightState>(() => getState(store));

  useEffect(() => {
    const update = () => setState(getState(store));

    // Subscribe to all Jotai atoms
    const unsubs = [
      store.sub(openedAtom, update),
      store.sub(selectedAtom, update),
      store.sub(listIdAtom, update),
      store.sub(queryAtom, update),
      store.sub(registeredActionsAtom, update),
    ];

    // Sync on mount
    update();

    return () => unsubs.forEach((fn) => fn());
  }, [store]);

  return state;
}

// ─── Keyboard Shortcut Hook ─────────────────────────────────────────────

/** Parse a shortcut string like 'mod+K' into { key, ctrlKey, metaKey, shiftKey, altKey } */
function parseShortcut(shortcut: string): {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
} {
  const parts = shortcut.toLowerCase().split('+').map((p) => p.trim());
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);

  return {
    key: parts[parts.length - 1],
    ctrlKey: parts.includes('ctrl') || (!isMac && parts.includes('mod')),
    metaKey: parts.includes('meta') || (isMac && parts.includes('mod')),
    shiftKey: parts.includes('shift'),
    altKey: parts.includes('alt'),
  };
}

/** Hook to attach keyboard shortcut listener */
export function useSpotlightShortcut(
  shortcut: string | string[] | null | undefined,
  store: SpotlightStore = spotlightStore,
  tagsToIgnore: string[] = ['INPUT', 'TEXTAREA', 'SELECT']
): void {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!shortcut) return;

      const target = event.target as HTMLElement;
      if (tagsToIgnore.includes(target.tagName)) return;
      if (target.isContentEditable) return;

      const shortcuts = Array.isArray(shortcut) ? shortcut : [shortcut];

      for (const sc of shortcuts) {
        const parsed = parseShortcut(sc);
        if (
          event.key.toLowerCase() === parsed.key &&
          event.ctrlKey === parsed.ctrlKey &&
          event.metaKey === parsed.metaKey &&
          event.shiftKey === parsed.shiftKey &&
          event.altKey === parsed.altKey
        ) {
          event.preventDefault();
          spotlightActions.toggle(store);
          return;
        }
      }
    },
    [shortcut, store, tagsToIgnore]
  );

  useEffect(() => {
    if (!shortcut) return;
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcut, handleKeyDown]);
}
