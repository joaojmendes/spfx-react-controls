import * as React from "react";
import { Button } from "@fluentui/react-components";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type { ILocationSuggestion } from "./ILocationPickerProps";
import type { LocationPickerStyles } from "./useLocationPickerStyles";

export interface ILocationSuggestionsProps {
  suggestions: ILocationSuggestion[];
  isSearching: boolean;
  hasSearched: boolean;
  query: string;
  label: string;
  noResultsMessage: string;
  styles: LocationPickerStyles;
  onSelect: (suggestion: ILocationSuggestion) => void;
}

export const LocationSuggestions: React.FC<ILocationSuggestionsProps> = ({
  suggestions,
  isSearching,
  hasSearched,
  query,
  label,
  noResultsMessage,
  styles,
  onSelect,
}) => {
  if (suggestions.length > 0) {
    return (
      <ul
        className={styles.suggestionList}
        aria-label={label}
      >
        {suggestions.map((suggestion) => (
          <li key={suggestion.id} className={styles.suggestionItem}>
            <Button
              appearance="subtle"
              className={styles.suggestionButton}
              onClick={() => onSelect(suggestion)}
            >
              {suggestion.label}
            </Button>
          </li>
        ))}
      </ul>
    );
  }

  if (!isSearching && hasSearched && query.trim().length > 0) {
    return (
      <Stack padding="s" className={styles.suggestionEmpty} role="status">
        <TypographyControl fontSize="s" color="inherit">
          {noResultsMessage}
        </TypographyControl>
      </Stack>
    );
  }

  return null;
};

LocationSuggestions.displayName = "LocationSuggestions";
