import React, { useCallback, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Link,
  TableCellLayout,
} from "@fluentui/react-components";
import { PeopleTeam24Regular } from "@fluentui/react-icons";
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
import type { IGroupMembership } from "./IGroupMembership";
import { GroupType } from "./IGroupMembership";
import type { IUserGroupsProps } from "./IUserGroupsProps";
import { UserGroupsSkeleton } from "./UserGroupsSkeleton";
import { useUserGroupsStyles } from "./useUserGroupsStyles";
import { useUserGroupsStrings } from "../../hooks/useLocalizationStrings";

type GroupColumnKey = "displayName" | "groupType" | "mail";

interface IGroupSortState {
  columnKey: GroupColumnKey;
  isDescending: boolean;
}

const GROUP_COMPARATORS: Record<
  GroupColumnKey,
  (left: IGroupMembership, right: IGroupMembership) => number
> = {
  displayName: (left, right) =>
    (left.displayName ?? "").localeCompare(right.displayName ?? ""),
  groupType: (left, right) =>
    (left.groupType ?? "").localeCompare(right.groupType ?? ""),
  mail: (left, right) => (left.mail ?? "").localeCompare(right.mail ?? ""),
};

const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];
const GROUP_ROW_HEIGHT = 44;

/**
 * Standalone, data-agnostic component that displays a user's group memberships.
 *
 * The component renders nothing more than the grid and its states (loading,
 * error, empty).  All data and interaction callbacks are supplied via props —
 * there is no internal data-fetching or authentication logic.
 */
export const UserGroups: React.FC<IUserGroupsProps> = React.memo((props) => {
  const {
    groups,
    isLoading = false,
    isLoadingMore = false,
    hasNextPage = false,
    onLoadMore,
    onRowClick,
    error,
    virtualizedHeight = 600,
    className,
  } = props;

  const styles = useUserGroupsStyles();
  const strings = useUserGroupsStrings();
  const [sortState, setSortState] = useState<IGroupSortState>();

  const getGroupTypeColor = useCallback(
    (groupType?: string): "success" | "warning" | "danger" | "informative" => {
      if (!groupType) return "informative";
      if (groupType.includes(GroupType.Unified)) return "success";
      if (groupType.includes(GroupType.Security)) return "danger";
      if (groupType.includes(GroupType.DynamicMembership)) return "warning";
      return "informative";
    },
    [],
  );

  const handleRowClick = useCallback(
    (item: IGroupMembership) => {
      onRowClick?.(item);
    },
    [onRowClick],
  );

  const handleSort = useCallback((columnKey: GroupColumnKey): void => {
    setSortState((currentState) => ({
      columnKey,
      isDescending:
        currentState?.columnKey === columnKey
          ? !currentState.isDescending
          : false,
    }));
  }, []);

  const columns: IColumn<IGroupMembership>[] = useMemo(
    () => [
      {
        key: "displayName",
        name: strings.group,
        minWidth: 250,
        currentWidth: 250,
        isResizable: true,
        columnActionsMode: ColumnActionsMode.clickable,
        showSortIconWhenUnsorted: true,
        isSorted: sortState?.columnKey === "displayName",
        isSortedDescending:
          sortState?.columnKey === "displayName" && sortState.isDescending,
        onColumnClick: () => handleSort("displayName"),
        onRender: (item) => (
          <TableCellLayout>
            <Stack
              direction="horizontal"
              alignItems="center"
              gap="s"
              paddingTop="s"
              paddingBottom="s"
            >
              <Avatar
                color="colorful"
                shape="square"
                icon={<PeopleTeam24Regular />}
                size={32}
              />
              <Link onClick={() => handleRowClick(item)}>
                <TypographyControl fontWeight="semibold" block>
                  {item.displayName}
                </TypographyControl>
              </Link>
            </Stack>
          </TableCellLayout>
        ),
      },
      {
        key: "groupType",
        name: strings.groupType,
        minWidth: 150,
        currentWidth: 200,
        isResizable: true,
        columnActionsMode: ColumnActionsMode.clickable,
        showSortIconWhenUnsorted: true,
        isSorted: sortState?.columnKey === "groupType",
        isSortedDescending:
          sortState?.columnKey === "groupType" && sortState.isDescending,
        onColumnClick: () => handleSort("groupType"),
        onRender: (item) => (
          <TableCellLayout>
            <Badge
              appearance="outline"
              shape="circular"
              color={getGroupTypeColor(item.groupType)}
            >
              {item.groupType ?? strings.notAvailable}
            </Badge>
          </TableCellLayout>
        ),
      },
      {
        key: "mail",
        name: strings.email,
        minWidth: 200,
        currentWidth: 300,
        flexGrow: 1,
        isResizable: true,
        columnActionsMode: ColumnActionsMode.clickable,
        showSortIconWhenUnsorted: true,
        isSorted: sortState?.columnKey === "mail",
        isSortedDescending:
          sortState?.columnKey === "mail" && sortState.isDescending,
        onColumnClick: () => handleSort("mail"),
        onRender: (item) => (
          <TableCellLayout>
            <Stack className={styles.truncatedCell} marginRight="m">
              <TypographyControl>
                {item.mail ?? strings.notAvailable}
              </TypographyControl>
            </Stack>
          </TableCellLayout>
        ),
      },
    ],
    [
      getGroupTypeColor,
      handleRowClick,
      handleSort,
      sortState,
      strings.email,
      strings.group,
      strings.groupType,
      strings.notAvailable,
      styles.truncatedCell,
    ],
  );

  const sortedGroups = useMemo(() => {
    if (!sortState) {
      return groups;
    }
    const comparator = GROUP_COMPARATORS[sortState.columnKey];
    return [...groups].sort((left, right) => {
      const result = comparator(left, right);
      return sortState.isDescending ? -result : result;
    });
  }, [groups, sortState]);

  return (
    <Stack
      width="100%"
      height="100%"
      className={` ${className ? ` ${className}` : ""}`}
    >
      {/* Error state */}
      {error && (
        <ShowMessage message={error} messageType={EMessageType.ERROR} />
      )}

      {/* Initial loading skeleton */}
      {!error && isLoading && groups.length === 0 && (
        <UserGroupsSkeleton
          count={Math.round(virtualizedHeight / GROUP_ROW_HEIGHT)}
        />
      )}

      {/* Grid (shown once we have data OR loading is done) */}
      {!error && (!isLoading || groups.length > 0) && (
        <DetailsList<IGroupMembership>
          columns={columns}
          items={sortedGroups}
          getKey={(item) => item.id}
          height={virtualizedHeight}
          rowHeight={GROUP_ROW_HEIGHT}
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
              message={strings.noGroupsFound}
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

UserGroups.displayName = "UserGroups";
