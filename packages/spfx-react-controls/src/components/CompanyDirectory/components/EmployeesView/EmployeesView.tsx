import * as React from 'react';

import {
  Body1Strong,
  Divider,
  Field,
  ProgressBar,
} from '@fluentui/react-components';
import { Elayout, GridButtons } from '../GridButtons';
import { useCallback, useState } from 'react';

import { GridView } from '../GridView/GridView';

import { ListView } from '../ListView';

import { SearchControl } from '../../../SearchControl';
import { Stack as Stack } from '../../../Stack';
import { appGlobalStateAtom } from '../../atoms/appGlobalState';
import { useAtom } from 'jotai';
import { useEmployeesViewStyles } from './useEmployeesViewStyles';

import { IUserProfile } from '../../model/IUserData';
import { useCompanyDirectoryStrings } from '../../../../hooks/useLocalizationStrings';

export interface IEmployeesViewProps {
  onUserSelect?: (user: IUserProfile) => void;
}

export const EmployeesView: React.FunctionComponent<IEmployeesViewProps> = ({
  onUserSelect,
}) => {
  const strings = useCompanyDirectoryStrings();
  const [appGlobalState] = useAtom(appGlobalStateAtom);
  const { context,   } = appGlobalState;

  const { containerStyles, toolbarStyles, toolbarDividerStyles } =
    useEmployeesViewStyles();

  const [currentLayout, setCurrentLayout] = useState<Elayout>(Elayout.Grid);

  const [searchInput, setSearchInput] = useState<string>('');
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState<string>('');
  const [searchDescription, setSearchDescription] = useState<string>('');
  const [isSearchStarted, setIsSearchStarted] = useState<boolean>(false);
  const isSearchMode = Boolean(submittedSearchQuery);

  const handleLayoutChange = useCallback((layout: Elayout) => {
    setCurrentLayout(layout);
  }, []);

  const clearSearch = useCallback((): void => {
    setSearchInput('');
    setSubmittedSearchQuery('');
    setSearchDescription('');
    setIsSearchStarted(false);
  }, []);

  const handleSearchChange = useCallback((value: string): void => {
    setSearchInput(value);
  }, []);

  const handleSearch = useCallback(
    (value: string): void => {
      const nextSearchQuery = value.trim();

      if (!nextSearchQuery) {
        clearSearch();
        return;
      }

      setSearchInput(nextSearchQuery);
      setSearchDescription(nextSearchQuery);

      if (nextSearchQuery === submittedSearchQuery) {
        return;
      }

      setIsSearchStarted(true);
      setSubmittedSearchQuery(nextSearchQuery);
    },
    [clearSearch, submittedSearchQuery]
  );

  const RenderIsSearching = React.useCallback(() => {
    if (isSearchStarted) {
      return (
        <Field validationMessage={strings.searching} validationState="none">
          <ProgressBar />
        </Field>
      );
    }
    return null;
  }, [isSearchStarted]);

  if (!context) {
    return null;
  }

  return (

      <div className={containerStyles}>
        {/* Toolbar with AI Search and Layout Buttons */}
        <Stack
          justifyContent="end"
          direction="horizontal"
          className={toolbarStyles}
          gap="10px"
        >
          <SearchControl
            width={350}
            shape="circular"
            placeholder={strings.searchEmployees}
            value={searchInput}
            onChange={handleSearchChange}
            onSearch={handleSearch}
            onClear={clearSearch}
          />
          <Divider vertical className={toolbarDividerStyles} />
          <GridButtons
            currentLayout={currentLayout}
            onLayoutChange={handleLayoutChange}
          />
        </Stack>
        {
          <Stack paddingLeft="15px" paddingBottom="20px" paddingRight="15px">
            {isSearchStarted && <RenderIsSearching />}
          </Stack>
        }

        {/* Search mode indicator */}
        {isSearchMode && (
          <Stack paddingLeft="15px" paddingBottom="20px" paddingRight="15px">
            <Body1Strong>
              {strings.showingSearchResultsFor} &ldquo;{searchDescription}&rdquo;
            </Body1Strong>
          </Stack>
        )}

        {/* Conditional rendering based on layout */}
        <Stack
          paddingLeft="12px"
          paddingBottom="20px"
          paddingRight="12px"
          overflow="hidden"
        >
          {currentLayout === Elayout.Grid ? (
            <GridView
              onUserSelect={onUserSelect}
              searchQuery={submittedSearchQuery}
              isSearchMode={isSearchMode}
              onSearchStartedChange={setIsSearchStarted}
            />
          ) : (
            <ListView
              onUserSelect={onUserSelect}
              searchQuery={submittedSearchQuery}
              isSearchMode={isSearchMode}
              onSearchStartedChange={setIsSearchStarted}
            />
          )}
        </Stack>
      </div>

  );
};
