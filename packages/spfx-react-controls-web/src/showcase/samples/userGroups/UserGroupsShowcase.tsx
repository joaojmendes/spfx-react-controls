import React, { useState, useCallback, useEffect } from 'react';
import { tokens } from '@fluentui/react-components';
import { CheckmarkCircle24Regular } from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TypographyControl, UserGroups } from '@spteck/spfx-react-controls';
import type { IGroupMembership } from '@spteck/spfx-react-controls';
import { userGroupsProps } from '../../data/componentProps';
import {
  userGroupsBasicCode,
  userGroupsLoadingCode,
  userGroupsErrorCode,
  userGroupsEmptyCode,
} from '../../data/userGroupsShowcaseCodeSamples';
import { ALL_GROUPS, PAGE_SIZE } from '../../data/userGroupsShowcaseData';

// ---------------------------------------------------------------------------
// Showcase component
// ---------------------------------------------------------------------------

const VIRTUALIZED_HEIGHT = 480;

export const UserGroupsShowcase: React.FC = () => {
  // ── Paged demo ───────────────────────────────────────────────────────────
  const [groups, setGroups] = useState<IGroupMembership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [lastClicked, setLastClicked] = useState<IGroupMembership | null>(null);

  // Simulate initial data fetch
  useEffect(() => {
    const id = setTimeout(() => {
      const firstPage = ALL_GROUPS.slice(0, PAGE_SIZE);
      setGroups(firstPage);
      setHasNextPage(ALL_GROUPS.length > PAGE_SIZE);
      setPage(1);
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      const nextPage = page + 1;
      const next = ALL_GROUPS.slice(page * PAGE_SIZE, nextPage * PAGE_SIZE);
      setGroups((prev) => [...prev, ...next]);
      setHasNextPage(nextPage * PAGE_SIZE < ALL_GROUPS.length);
      setPage(nextPage);
      setIsLoadingMore(false);
    }, 1000);
  }, [isLoadingMore, page]);

  const handleRowClick = useCallback((group: IGroupMembership) => {
    setLastClicked(group);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="User Groups"
        description="Displays a user's group memberships in a sortable, virtualized DetailsList. Fully data-agnostic — all data fetching and paging are handled by the caller via props. Supports infinite scroll, skeleton loading, error display, and row-click callbacks."
      />

      {/* ── Paged / Infinite Scroll demo ──────────────────────────────── */}
      <ShowcaseSection
        title="Infinite Scroll with Paging"
        description="Simulates an async initial load (1.5s) followed by paginated 'load more' calls (1s each). Scroll to the bottom of the grid to trigger the next page. Click any row to see the row-click callback in action."
        code={userGroupsBasicCode}
        properties={userGroupsProps}
      >
        <Stack direction="vertical" gap="s">
          <UserGroups
            groups={groups}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            hasNextPage={hasNextPage}
            onLoadMore={handleLoadMore}
            onRowClick={handleRowClick}
            virtualizedHeight={VIRTUALIZED_HEIGHT}
          />
          {lastClicked && (
            <Stack
              direction="horizontal"
              gap="xs"
              alignItems="center"
              style={{
                padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
                background: tokens.colorNeutralBackground3,
                borderRadius: tokens.borderRadiusMedium,
              }}
            >
              <CheckmarkCircle24Regular style={{ color: tokens.colorStatusSuccessForeground1, flexShrink: 0 }} />
              <TypographyControl fontSize="s">
                Row clicked: <strong>{lastClicked.displayName}</strong>
                {lastClicked.mail ? ` — ${lastClicked.mail}` : ''}
              </TypographyControl>
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* ── Loading (skeleton) state ───────────────────────────────────── */}
      <ShowcaseSection
        title="Loading State (Skeleton)"
        description="When isLoading is true and no groups have been passed yet, the component renders animated skeleton rows."
        code={userGroupsLoadingCode}
      >
        <UserGroups groups={[]} isLoading virtualizedHeight={300} />
      </ShowcaseSection>

      {/* ── Error state ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Error State"
        description="Pass an error string to replace the grid with a contextual error message."
        code={userGroupsErrorCode}
      >
        <UserGroups
          groups={[]}
          error="Failed to load group memberships. Please check your permissions and try again."
          virtualizedHeight={200}
        />
      </ShowcaseSection>

      {/* ── Empty state ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Empty State"
        description="When groups is an empty array with no error and no loading, the grid renders with its built-in empty state."
        code={userGroupsEmptyCode}
      >
        <UserGroups groups={[]} virtualizedHeight={240} />
      </ShowcaseSection>
    </Stack>
  );
};
