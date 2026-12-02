import {
  Body1Strong,
  Button,
  Caption1,
  Card,
  CardHeader,
  Divider,
  Persona,
  Spinner,
} from '@fluentui/react-components';
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { GraphUser, MensionsProps } from './IMensionsProps';
import { Popup } from '../Popup';
import getCaretCoordinates from 'textarea-caret';
import { useMensionsStyles } from './useMensionsStyles';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { useCommonStrings, useMensionsStrings, useUserCardStrings } from '../../localization';
import { findActiveMention, getOptionId } from './Mensions.helpers';
import { useMensionsData } from './useMensionsData';

interface MenuPosition {
  top: number;
  left: number;
}

const INITIAL_POSITION: MenuPosition = { top: 0, left: 0 };

/**
 * Resolves the popup anchor for the caret of the host input.
 *
 * Textareas use the caret coordinates so the popup follows the typed mention;
 * every other element anchors below its bounding box.
 */
function calculateMenuPosition(
  parentElement: HTMLElement | null,
  mentionPos: number,
): MenuPosition {
  if (!parentElement) return INITIAL_POSITION;

  if (parentElement.tagName === 'TEXTAREA') {
    const textarea = parentElement as HTMLTextAreaElement;
    const caret = getCaretCoordinates(textarea, mentionPos);
    const rect = textarea.getBoundingClientRect();
    return { top: rect.top + caret.top + 22, left: rect.left + caret.left + 16 };
  }

  const rect = parentElement.getBoundingClientRect();
  return { top: rect.bottom + 5, left: rect.left };
}

/**
 * Mention autocomplete for a host input or textarea.
 *
 * Typing a trigger character opens a popup listing Microsoft Graph users. The
 * list is debounced, keyboard navigable and resilient to stale responses: a
 * response for an outdated query can never overwrite a newer one.
 */
export const Mensions: React.FC<MensionsProps> = ({
  context: providedContext,
  inputValue,
  parentRef,
  mentionChars,
  onUserSelect,
  theme,
  suggestionsHeader,
  maxSuggestions,
  userFilter,
}) => {
  const contextFromProvider = useSPFxContext();
  const context = providedContext ?? contextFromProvider;
  const mensionsStrings = useMensionsStrings();
  const userCardStrings = useUserCardStrings();
  const commonStrings = useCommonStrings();
  const styles = useMensionsStyles();
  const listId = useId();

  const { suggestions, isLoading, error, hasSearched, search, reset, retry } = useMensionsData({
    context,
    maxSuggestions,
    userFilter,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>(INITIAL_POSITION);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [activeQuery, setActiveQuery] = useState('');

  /** Latest mention, readable from the key handler without stale closures. */
  const mentionCharRef = useRef('');
  /** Latest input value, readable from callbacks without stale closures. */
  const inputValueRef = useRef(inputValue);
  inputValueRef.current = inputValue;
  /**
   * Input value at the moment the popup was dismissed. While the value is
   * unchanged the popup stays closed, so Escape and selection are not undone
   * by the analysis effect re-detecting the same mention.
   */
  const dismissedRef = useRef<string | null>(null);

  const closeMenu = useCallback((): void => {
    dismissedRef.current = inputValueRef.current;
    setIsOpen(false);
    setActiveIndex(-1);
    reset();
  }, [reset]);

  const selectUser = useCallback(
    (user: GraphUser): void => {
      onUserSelect(user, mentionCharRef.current);
      closeMenu();
    },
    [closeMenu, onUserSelect],
  );

  // Track the mention being typed. The popup opens as soon as a trigger is
  // detected so the loading state is visible instead of the popup flashing
  // open and closed while the request is in flight.
  useEffect(() => {
    const mention = findActiveMention(inputValue, mentionChars);

    if (!mention) {
      dismissedRef.current = null;
      if (isOpen) closeMenu();
      return;
    }

    // The user dismissed this exact value; wait for further typing.
    if (dismissedRef.current === inputValue) return;
    dismissedRef.current = null;

    mentionCharRef.current = mention.mentionChar;
    setActiveQuery(mention.query);
    setMenuPosition(calculateMenuPosition(parentRef.current, mention.start));
    setIsOpen(true);
    setActiveIndex(-1);
    search(mention.query);
  }, [inputValue, mentionChars, parentRef, search, isOpen, closeMenu]);

  // Keep the highlighted option inside the list bounds as results change.
  useEffect(() => {
    setActiveIndex((current) => (current >= suggestions.length ? -1 : current));
  }, [suggestions.length]);

  // Keyboard navigation is handled on the host input so focus never leaves it.
  useEffect(() => {
    const element = parentRef.current;
    if (!element || !isOpen) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (suggestions.length === 0) return;

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        setActiveIndex((current) => {
          const next = current + delta;
          if (next < 0) return suggestions.length - 1;
          if (next >= suggestions.length) return 0;
          return next;
        });
        return;
      }

      if (event.key === 'Enter' && activeIndex >= 0) {
        const user = suggestions[activeIndex];
        if (user) {
          event.preventDefault();
          selectUser(user);
        }
      }
    };

    element.addEventListener('keydown', handleKeyDown);
    return () => element.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, closeMenu, isOpen, parentRef, selectUser, suggestions]);

  const handleOptionMouseDown = useCallback((event: React.MouseEvent): void => {
    // Keep focus in the host input so the popup does not close on blur.
    event.preventDefault();
  }, []);

  const handleOptionClick = useCallback(
    (user: GraphUser): void => {
      selectUser(user);
    },
    [selectUser],
  );

  const activeDescendant = useMemo(() => {
    const user = suggestions[activeIndex];
    return user ? getOptionId(listId, user.id) : undefined;
  }, [activeIndex, listId, suggestions]);

  const renderBody = (): React.ReactNode => {
    if (isLoading) {
      return (
        <div className={styles.loading}>
          <Spinner size="tiny" label={commonStrings.loading} />
        </div>
      );
    }

    if (error) {
      return (
        <div className={styles.error} role="alert">
          <Caption1>{error}</Caption1>
          <Button size="small" appearance="secondary" onClick={retry}>
            {commonStrings.retry}
          </Button>
        </div>
      );
    }

    if (hasSearched && suggestions.length === 0) {
      return (
        <Caption1 className={styles.noResults}>
          {activeQuery ? `${mensionsStrings.noResults} "${activeQuery}"` : mensionsStrings.noResults}
        </Caption1>
      );
    }

    return (
      <div
        id={listId}
        className={styles.listContainer}
        role="listbox"
        aria-label={mensionsStrings.userSuggestions}
        aria-activedescendant={activeDescendant}
      >
        {suggestions.map((user, index) => (
          <Card
            key={user.id}
            id={getOptionId(listId, user.id)}
            appearance="subtle"
            role="option"
            aria-selected={index === activeIndex}
            className={[
              styles.option,
              index === activeIndex ? styles.optionActive : '',
              index === activeIndex ? styles.optionSelected : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onMouseDown={handleOptionMouseDown}
            onClick={() => handleOptionClick(user)}
          >
            <Persona
              name={user.displayName || userCardStrings.unknownUser}
              secondaryText={user.mail || user.userPrincipalName || ''}
              avatar={{ image: { src: user.avatar } }}
            />
          </Card>
        ))}
      </div>
    );
  };

  return (
    <Popup
      theme={theme}
      anchorPoint={menuPosition}
      isOpen={isOpen}
      onClose={closeMenu}
      excludeRefs={parentRef ? [parentRef] : []}
    >
      <CardHeader
        header={
          <Body1Strong className={styles.suggestionsHeader}>
            {suggestionsHeader ?? mensionsStrings.userSuggestions}
          </Body1Strong>
        }
      />
      <Divider />
      {renderBody()}
    </Popup>
  );
};

export default Mensions;
