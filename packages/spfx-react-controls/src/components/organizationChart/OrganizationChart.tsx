// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';

import { Divider, Spinner } from '@fluentui/react-components';
import { mergeClasses } from '@fluentui/react-components';

import { ShowError } from '../showError';
import { StackV2 as Stack } from '../stack';
import { RenderDirectReports } from './RenderDirectReports';
import { RenderManagers } from './RenderManagers';
import { RenderPeers } from './RenderPeers';
import { RenderSelectedUser } from './RenderSelectedUser';
import { UserPicker } from './UserPicker';
import { useOrganizationChartStyles } from './useOrganizationChartStyles';
import { useOrganizationChartData } from '../../hooks/useOrganizationChartData';
import { useOrganizationChartGraphAPI } from '../../hooks/useOrganizationChartGraphAPI';
import { useOrganizationChartStrings } from '../../hooks/useLocalizationStrings';
import { resolvePeopleDataMode } from '../../utils/peopleDataMode';
import type { IPerson } from '../../models/IPerson';
import type { IOrganizationChartProps } from '../../models/IOrganizationChartProps';
import type { IOrganizationChartStrings } from '../../models/IOrganizationChartStrings';

/**
 * OrganizationChart control (source widget `OrganizationChart`): focal
 * person card with the manager chain above and paginated direct reports /
 * peers below, plus an employee picker to change the focal person.
 *
 * Data comes from `useOrganizationChartData` (automatic Graph, static or
 * custom modes); the picker searches the directory through
 * `useOrganizationChartGraphAPI` and is only rendered in automatic mode.
 */
export const OrganizationChart: React.FunctionComponent<
  React.PropsWithChildren<IOrganizationChartProps>
> = (props) => {
  const {
    initialUserId,
    defaultPageSize = 20,
    showManagerChain = true,
    showPeers = true,
    showPicker = true,
    height,
    className,
    renderPersonCard,
    onUserSelect,
    actions,
    strings: stringOverrides,
    onError,
  } = props;

  const libraryStrings = useOrganizationChartStrings();
  const strings: IOrganizationChartStrings = {
    ...libraryStrings,
    ...stringOverrides,
  };

  const styles = useOrganizationChartStyles();
  const data = useOrganizationChartData(props);
  const {
    person,
    organizationTree,
    isLoading,
    error,
    selectUser,
    loadMoreDirectReports,
    loadMorePeers,
  } = data;

  const mode = resolvePeopleDataMode(props);
  const graph = useOrganizationChartGraphAPI({ context: props.context });

  const [selectedPickerUsers, setSelectedPickerUsers] = React.useState<
    IPerson[]
  >([]);

  // Signed-in user id for "current user" highlighting (source: global state
  // `aadUserId` from `pageContext.aadInfo.userId._guid`).
  const currentUserId = React.useMemo(() => {
    const aadUserId = props.context?.pageContext?.aadInfo?.userId;
    return typeof aadUserId === 'string' ? aadUserId : aadUserId?._guid;
  }, [props.context]);

  // Initial focus (source: `fetchUserData(aadUserId)` on mount).
  const initialUserIdRef = React.useRef(initialUserId);
  const selectUserRef = React.useRef(selectUser);
  selectUserRef.current = selectUser;
  React.useEffect(() => {
    selectUserRef.current(initialUserIdRef.current).catch(() => {
      // Errors surface through the `error` state / `onError`.
    });
  }, []);

  // Surface typed errors to the host.
  React.useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  // Notify the host about focal-person changes (source: global state
  // `selectedUser`).
  React.useEffect(() => {
    onUserSelect?.(person);
  }, [person, onUserSelect]);

  // Keep the picker in sync when the focal person changes elsewhere
  // (source: clears the picker when the selected user differs).
  const selectedPickerUsersRef = React.useRef(selectedPickerUsers);
  selectedPickerUsersRef.current = selectedPickerUsers;
  React.useEffect(() => {
    if (person && person.id !== selectedPickerUsersRef.current[0]?.id) {
      setSelectedPickerUsers([person]);
    }
  }, [person]);

  const handleSelectionChange = React.useCallback(
    (users: IPerson[]) => {
      setSelectedPickerUsers(users);

      if (users.length > 0) {
        // Most recently selected user becomes the focal person.
        const selected = users[users.length - 1];
        selectUser(selected.id).catch(() => {
          // Errors surface through the `error` state / `onError`.
        });
      } else {
        // No users selected: return to the default focus.
        selectUser(undefined).catch(() => {
          // Errors surface through the `error` state / `onError`.
        });
      }
    },
    [selectUser],
  );

  const handlePersonSelect = React.useCallback(
    (selected: IPerson) => {
      selectUser(selected.id).catch(() => {
        // Errors surface through the `error` state / `onError`.
      });
    },
    [selectUser],
  );

  if (isLoading) {
    return (
      <Stack
        justifyContent="center"
        alignItems="center"
        className={styles.loadingContainer}
        style={{ minHeight: '700px' }}
      >
        <Spinner />
      </Stack>
    );
  }

  if (error) {
    return <ShowError message={error.message} />;
  }

  const focalPerson = organizationTree ?? person;

  return (
    <Stack
      width="100%"
      id="conatiner-org"
      style={{ height }}
      className={mergeClasses(styles.organizationCHartContainer, className)}
    >
      {showPicker && mode === 'automatic' && (
        <Stack
          direction="horizontal"
          justifyContent="center"
          paddingTop="20px"
          paddingBottom="35px"
          paddingLeft="15px"
          paddingRight="15px"
        >
          <UserPicker
            width="400px"
            context={props.context}
            selectedUsers={selectedPickerUsers}
            onSelectionChange={handleSelectionChange}
            placeholder={strings.searchEmployeePlaceholder}
            maxSelectedOptions={1}
            strings={strings}
            searchUsers={graph.searchUsers}
            getUsers={graph.getUsers}
          />
        </Stack>
      )}
      <Stack padding="medium" justifyContent="center" alignItems="center" width="100%">
        {showManagerChain && (
          <RenderManagers
            managers={data.managers}
            currentUserId={currentUserId}
            onSelect={handlePersonSelect}
            actions={actions}
            strings={strings}
            context={props.context}
            renderPersonCard={renderPersonCard}
          />
        )}
        <RenderSelectedUser
          person={focalPerson}
          currentUserId={currentUserId}
          onSelect={handlePersonSelect}
          actions={actions}
          strings={strings}
          context={props.context}
          renderPersonCard={renderPersonCard}
        />
      </Stack>
      <Divider className={styles.divider} />

      <RenderDirectReports
        userId={focalPerson?.id}
        pageSize={defaultPageSize}
        loadMoreDirectReports={loadMoreDirectReports}
        getTotalDirectReports={
          mode === 'automatic' ? graph.getTotalDirectReports : undefined
        }
        currentUserId={currentUserId}
        onSelect={handlePersonSelect}
        actions={actions}
        strings={strings}
        context={props.context}
      />

      {showPeers && (
        <RenderPeers
          userId={focalPerson?.id}
          displayName={focalPerson?.displayName}
          pageSize={defaultPageSize}
          loadMorePeers={loadMorePeers}
          currentUserId={currentUserId}
          onSelect={handlePersonSelect}
          actions={actions}
          strings={strings}
          context={props.context}
        />
      )}
    </Stack>
  );
};

export default OrganizationChart;