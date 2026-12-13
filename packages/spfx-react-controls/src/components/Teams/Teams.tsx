import React, { useCallback, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Link,
  TableCellLayout,
  tokens,
} from "@fluentui/react-components";
import { Archive24Regular, PeopleTeam24Regular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { ShowMessage } from "../ShowMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import {
  CheckboxVisibility,
  ColumnActionsMode,
  DetailsList,
  SelectionMode,
} from "../DetailsList";
import type { IColumn } from "../DetailsList";
import type { ITeam } from "./ITeam";
import type { ITeamsProps } from "./ITeamsProps";
import { TeamsSkeleton } from "./TeamsSkeleton";
import { useTeamsStyles } from "./useTeamsStyles";
import { useTeamsStrings } from "../../hooks/useLocalizationStrings";

type TeamColumnKey = "displayName" | "visibility";

interface ITeamSortState {
  columnKey: TeamColumnKey;
  isDescending: boolean;
}

const TEAM_COMPARATORS: Record<
  TeamColumnKey,
  (left: ITeam, right: ITeam) => number
> = {
  displayName: (left, right) =>
    (left.displayName ?? "").localeCompare(right.displayName ?? ""),
  visibility: (left, right) =>
    (left.visibility ?? "").localeCompare(right.visibility ?? ""),
};

const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];

/**
 * Standalone, data-agnostic component that displays a user's Teams memberships.
 *
 * The component renders only the grid and its states (loading, error, empty).
 * All data, paging, and navigation callbacks are supplied via props.
 */
export const Teams: React.FC<ITeamsProps> = React.memo((props) => {
  const {
    teams,
    isLoading = false,
    isLoadingMore = false,
    hasNextPage = false,
    onLoadMore,
    onRowClick,
    error,
    virtualizedHeight = 600,
    className,
  } = props;

  const styles = useTeamsStyles();
  const strings = useTeamsStrings();
  const [sortState, setSortState] = useState<ITeamSortState>();

  const rowItemSize = useMemo(
    () => (teams.some((t) => t.description) ? 64 : 44),
    [teams],
  );

  const handleRowClick = useCallback(
    (item: ITeam) => {
      onRowClick?.(item);
    },
    [onRowClick],
  );

  const handleSort = useCallback((columnKey: TeamColumnKey): void => {
    setSortState((currentState) => ({
      columnKey,
      isDescending:
        currentState?.columnKey === columnKey
          ? !currentState.isDescending
          : false,
    }));
  }, []);

  const columns: IColumn<ITeam>[] = useMemo(
    () => [
      {
        key: "displayName",
        name: strings.team,
        minWidth: 200,
        currentWidth: 250,
        isResizable: true,
        columnActionsMode: ColumnActionsMode.clickable,
        showSortIconWhenUnsorted: true,
        isSorted: sortState?.columnKey === "displayName",
        isSortedDescending:
          sortState?.columnKey === "displayName" && sortState.isDescending,
        onColumnClick: () => handleSort("displayName"),
        onRender: (item) => (
          <TableCellLayout
            media={
              item.isArchived ? (
                <Archive24Regular
                  style={{
                    color: tokens.colorNeutralForeground3,
                    width: 32,
                    height: 32,
                  }}
                />
              ) : (
                <Avatar
                  color="colorful"
                  name={item.displayName}
                  icon={<PeopleTeam24Regular />}
                  size={32}
                />
              )
            }
          >
            <Stack
              direction="vertical"
              gap="2px"
              paddingTop={item.description ? "s" : "xs"}
              paddingBottom={item.description ? "s" : "xs"}
            >
              <Stack direction="horizontal" alignItems="center" gap="xs">
                <Link onClick={() => handleRowClick(item)}>
                  <TypographyControl fontWeight="semibold">
                    {item.displayName}
                  </TypographyControl>
                </Link>
                {item.isArchived && (
                  <Badge appearance="filled" color="warning" size="small">
                    {strings.archived}
                  </Badge>
                )}
              </Stack>
              {item.description && (
                <TypographyControl
                  fontSize="xs"
                  className={styles.truncatedDescription}
                >
                  {item.description}
                </TypographyControl>
              )}
            </Stack>
          </TableCellLayout>
        ),
      },
      {
        key: "visibility",
        name: strings.visibility,
        minWidth: 100,
        currentWidth: 120,
        isResizable: true,
        columnActionsMode: ColumnActionsMode.clickable,
        showSortIconWhenUnsorted: true,
        isSorted: sortState?.columnKey === "visibility",
        isSortedDescending:
          sortState?.columnKey === "visibility" && sortState.isDescending,
        onColumnClick: () => handleSort("visibility"),
        onRender: (item) => (
          <TableCellLayout>
            <Badge
              appearance="outline"
              shape="circular"
              color={item.visibility === "Private" ? "danger" : "success"}
            >
              {item.visibility ?? strings.public}
            </Badge>
          </TableCellLayout>
        ),
      },
    ],
    [
      handleRowClick,
      handleSort,
      sortState,
      strings.archived,
      strings.public,
      strings.team,
      strings.visibility,
      styles.truncatedDescription,
    ],
  );

  const sortedTeams = useMemo(() => {
    if (!sortState) {
      return teams;
    }
    const comparator = TEAM_COMPARATORS[sortState.columnKey];
    return [...teams].sort((left, right) => {
      const result = comparator(left, right);
      return sortState.isDescending ? -result : result;
    });
  }, [sortState, teams]);

  return (
    <Stack width="100%" height="100%" className={className ?? ""}>
      {/* Error state */}
      {error && (
        <ShowMessage message={error} messageType={EMessageType.ERROR} />
      )}

      {/* Initial loading skeleton */}
      {!error && isLoading && teams.length === 0 && (
        <TeamsSkeleton count={Math.round(virtualizedHeight / rowItemSize)} />
      )}

      {/* Grid (shown once we have data OR initial loading is done) */}
      {!error && (!isLoading || teams.length > 0) && (
        <DetailsList<ITeam>
          columns={columns}
          items={sortedTeams}
          getKey={(item) => item.id}
          height={virtualizedHeight}
          rowHeight={rowItemSize}
          selectionMode={onRowClick ? SelectionMode.single : SelectionMode.none}
          checkboxVisibility={CheckboxVisibility.hidden}
          selectedKeys={EMPTY_SELECTED_KEYS}
          onSelectionChanged={({ selectedItems }) => {
            const selectedItem = selectedItems[0];
            if (selectedItem) {
              handleRowClick(selectedItem);
            }
          }}
          emptyState={
            <ShowMessage
              message={strings.noTeamsFound}
              messageType={EMessageType.INFO}
            />
          }
          enableInfiniteScroll
          onLoadMore={onLoadMore}
          hasNextPage={hasNextPage}
          isLoadingMore={isLoadingMore}
        />
      )}
    </Stack>
  );
});

Teams.displayName = "Teams";
