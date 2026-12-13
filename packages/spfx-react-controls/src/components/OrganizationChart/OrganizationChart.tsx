// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from "react";

import { Divider, Spinner } from "@fluentui/react-components";
import { mergeClasses } from "@fluentui/react-components";

import { ShowError } from "../ShowError";
import { StackV2 as Stack } from "../Stack";
import { PeoplePicker } from "../../people-picker";
import { RenderDirectReports } from "./RenderDirectReports";
import { RenderManagers } from "./RenderManagers";
import { RenderPeers } from "./RenderPeers";
import { RenderSelectedUser } from "./RenderSelectedUser";
import { useOrganizationChartStyles } from "./useOrganizationChartStyles";
import { useOrganizationChartData } from "../../hooks/useOrganizationChartData";
import { useOrganizationChartGraphAPI } from "../../hooks/useOrganizationChartGraphAPI";
import { useOrganizationChartStrings } from "../../hooks/useLocalizationStrings";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { resolvePeopleDataMode } from "../../utils/peopleDataMode";
import type { IPerson } from "../../models/IPerson";
import type { IOrganizationChartProps } from "../../models/IOrganizationChartProps";
import type { IOrganizationChartStrings } from "../../models/IOrganizationChartStrings";
import type { IPeoplePickerOption } from "../PeoplePicker/IPeoplePickerOption";
import type {
  IPeopleSearchPage,
  IPeopleSearchPageItem,
} from "../PeoplePicker/IPeopleSearchPage";

/** Directory search page size (source widget `UserPicker`). */
const PICKER_PAGE_SIZE = 20;

/** Projects a chart person onto the PeoplePicker option shape. */
function toPeoplePickerItem(person: IPerson): IPeopleSearchPageItem {
  return {
    id: person.id,
    displayName: person.displayName,
    mail: person.mail,
    userPrincipalName: person.userPrincipalName,
    jobTitle: person.jobTitle,
    department: person.department,
    imageUrl: person.photoUrl,
  };
}

/**
 * OrganizationChart control (source widget `OrganizationChart`): focal
 * person card with the manager chain above and paginated direct reports /
 * peers below, plus an employee picker to change the focal person.
 *
 * Data comes from `useOrganizationChartData` (automatic Graph, static or
 * custom modes). The picker is the shared `PeoplePicker` control and
 * follows the data mode: automatic mode searches the directory through
 * `useOrganizationChartGraphAPI` (and requires a resolvable SPFx context),
 * static mode searches the supplied `people` collection in memory, and
 * custom mode has no directory source so the picker is not rendered.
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
  const providerContext = useSPFxContext();
  const graph = useOrganizationChartGraphAPI({ context: props.context });

  // The automatic-mode picker needs a resolvable SPFx context (prop or
  // provider); without one every Graph operation fails with the typed
  // `contextUnavailable` error, so the picker is not rendered.
  const hasGraphContext = Boolean(props.context ?? providerContext);

  const [selectedPickerOptions, setSelectedPickerOptions] = React.useState<
    IPeoplePickerOption[]
  >([]);

  // Static-mode picker source: in-memory search/paging over `people`
  // (no Graph dependency).
  const staticPeople = React.useMemo(() => props.people ?? [], [props.people]);

  const staticSearchPeople = React.useCallback(
    async (
      query: string,
      from: number,
      size: number,
    ): Promise<IPeopleSearchPage> => {
      const term = query.trim().toLowerCase();
      const matches = term
        ? staticPeople.filter((candidate) =>
            [candidate.displayName, candidate.userPrincipalName, candidate.mail]
              .filter(Boolean)
              .some((value) => String(value).toLowerCase().startsWith(term)),
          )
        : staticPeople;
      const people = matches.slice(from, from + size).map(toPeoplePickerItem);
      return {
        people,
        hasMore: from + size < matches.length,
        consumedHits: people.length,
        total: matches.length,
      };
    },
    [staticPeople],
  );

  const { getUsers, searchUsers } = graph;
  const graphSearchPeople = React.useMemo(() => {
    let directory: { nextPageToken?: string } | undefined;

    return async (query: string, from: number, size: number): Promise<IPeopleSearchPage> => {
      if (query.trim()) {
        directory = undefined;
        const people = (await searchUsers(query.trim(), size)).map(toPeoplePickerItem);
        return { people, hasMore: false, consumedHits: people.length };
      }

      // The shared picker signals a fresh browse with zero. Graph owns every
      // subsequent page position through the opaque continuation URL.
      if (from === 0) directory = {};
      const session = directory;
      if (!session || (from !== 0 && !session.nextPageToken)) {
        return { people: [], hasMore: false, consumedHits: 0 };
      }

      const token = session.nextPageToken;
      const page = await getUsers(token, size);
      const hasMore = page.hasMore && Boolean(page.nextPageToken && page.nextPageToken !== token);
      session.nextPageToken = hasMore ? page.nextPageToken : undefined;
      return {
        people: page.users.map(toPeoplePickerItem),
        hasMore,
        // A page of removed entries can still advance via the continuation URL.
        consumedHits: page.users.length || Number(hasMore),
        total: page.totalCount,
      };
    };
  }, [getUsers, searchUsers]);

  // Signed-in user id for "current user" highlighting (source: global state
  // `aadUserId` from `pageContext.aadInfo.userId._guid`).
  const currentUserId = React.useMemo(() => {
    const aadUserId = props.context?.pageContext?.aadInfo?.userId;
    return typeof aadUserId === "string" ? aadUserId : aadUserId?._guid;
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
  const selectedPickerOptionsRef = React.useRef(selectedPickerOptions);
  selectedPickerOptionsRef.current = selectedPickerOptions;
  React.useEffect(() => {
    if (person && person.id !== selectedPickerOptionsRef.current[0]?.id) {
      setSelectedPickerOptions([
        {
          ...toPeoplePickerItem(person),
          value: person.id,
          text: person.displayName,
        },
      ]);
    }
  }, [person]);

  const handleSelectionChange = React.useCallback(
    (options: IPeoplePickerOption[]) => {
      setSelectedPickerOptions(options);

      if (options.length > 0) {
        // Most recently selected user becomes the focal person.
        const selected = options[options.length - 1];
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
        style={{ minHeight: "700px" }}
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
      {showPicker && mode === "automatic" && hasGraphContext && (
        <Stack
          direction="horizontal"
          justifyContent="center"
          paddingTop="20px"
          paddingBottom="35px"
          paddingLeft="15px"
          paddingRight="15px"
        >
          <PeoplePicker
            width="400px"
            context={props.context ?? providerContext}
            selectedOptions={selectedPickerOptions}
            onSelectionChange={handleSelectionChange}
            placeholder={strings.searchEmployeePlaceholder}
            maxSelectedOptions={1}
            pageSize={PICKER_PAGE_SIZE}
            searchPeople={graphSearchPeople}
          />
        </Stack>
      )}
      {showPicker && mode === "static" && (
        <Stack
          direction="horizontal"
          justifyContent="center"
          paddingTop="20px"
          paddingBottom="35px"
          paddingLeft="15px"
          paddingRight="15px"
        >
          <PeoplePicker
            width="400px"
            selectedOptions={selectedPickerOptions}
            onSelectionChange={handleSelectionChange}
            placeholder={strings.searchEmployeePlaceholder}
            maxSelectedOptions={1}
            pageSize={PICKER_PAGE_SIZE}
            searchPeople={staticSearchPeople}
          />
        </Stack>
      )}
      <Stack
        padding="medium"
        justifyContent="center"
        alignItems="center"
        width="100%"
      >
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
          mode === "automatic" ? graph.getTotalDirectReports : undefined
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
