import * as React from 'react';
import { useState, useMemo, useCallback } from 'react';

import { SpotlightRoot } from './SpotlightRoot';
import { SpotlightSearch } from './SpotlightSearch';
import { SpotlightAction } from './SpotlightAction';
import { SpotlightActionsGroup } from './SpotlightActionsGroup';
import { SpotlightActionsList } from './SpotlightActionsList';
import { SpotlightEmpty } from './SpotlightEmpty';
import { SpotlightFooter } from './SpotlightFooter';
import { defaultSpotlightFilter, isActionsGroup, limitActions } from './defaultSpotlightFilter';
import { spotlightStore } from './useSpotlight';
import { useSpotlightStrings } from '../../hooks/useLocalizationStrings';
import type { ISpotlightProps } from './ISpotlightProps';

/**
 * Spotlight — an overlay command center for your application.
 *
 * Provides a modal search interface with filterable actions, keyboard
 * navigation, and grouped results. Activated via `mod+K` (customizable).
 *

 */
export const Spotlight: React.FC<ISpotlightProps> & {
  Root: typeof SpotlightRoot;
  Search: typeof SpotlightSearch;
  Action: typeof SpotlightAction;
  ActionsGroup: typeof SpotlightActionsGroup;
  ActionsList: typeof SpotlightActionsList;
  Empty: typeof SpotlightEmpty;
  Footer: typeof SpotlightFooter;
} = ({
  searchProps,
  actions,
  filter = defaultSpotlightFilter,
  nothingFound,
  highlightQuery = false,
  limit = Infinity,
  query: queryProp,
  onQueryChange: onQueryChangeProp,
  store = spotlightStore,
  ...rootProps
}) => {
  const strings = useSpotlightStrings();
  const [uncontrolledQuery, setUncontrolledQuery] = useState('');

  const isControlled = typeof queryProp === 'string';
  const _query = (isControlled ? queryProp : uncontrolledQuery) ?? '';

  const handleQueryChange = useCallback(
    (q: string) => {
      if (!isControlled) setUncontrolledQuery(q);
      onQueryChangeProp?.(q);
    },
    [isControlled, onQueryChangeProp]
  );

  const filteredActions = useMemo(
    () => limitActions(filter(_query, actions), limit),
    [_query, actions, filter, limit]
  );

  const resolvedNothingFound = nothingFound ?? strings.nothingFound;

  const renderedActions = useMemo(
    () =>
      filteredActions.map((item) => {
        if (isActionsGroup(item)) {
          const items = item.actions.map(({ id, ...actionData }) => (
            <SpotlightAction key={id} highlightQuery={highlightQuery} {...actionData} />
          ));
          return (
            <SpotlightActionsGroup key={item.group} label={item.group}>
              {items}
            </SpotlightActionsGroup>
          );
        }
        return (
          <SpotlightAction key={item.id} highlightQuery={highlightQuery} {...item} />
        );
      }),
    [filteredActions, highlightQuery]
  );

  return (
    <SpotlightRoot
      {...rootProps}
      store={store}
      query={_query}
      onQueryChange={handleQueryChange}
    >
      <SpotlightSearch {...searchProps} />
      {renderedActions.length > 0 && (
        <SpotlightActionsList>{renderedActions}</SpotlightActionsList>
      )}
      {renderedActions.length === 0 && resolvedNothingFound && (
        <SpotlightEmpty>{resolvedNothingFound}</SpotlightEmpty>
      )}
    </SpotlightRoot>
  );
};

// Attach sub-components for compound usage
Spotlight.Root = SpotlightRoot;
Spotlight.Search = SpotlightSearch;
Spotlight.Action = SpotlightAction;
Spotlight.ActionsGroup = SpotlightActionsGroup;
Spotlight.ActionsList = SpotlightActionsList;
Spotlight.Empty = SpotlightEmpty;
Spotlight.Footer = SpotlightFooter;
