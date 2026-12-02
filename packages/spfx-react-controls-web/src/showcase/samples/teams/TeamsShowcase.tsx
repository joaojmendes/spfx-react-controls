import React, { useState, useCallback, useEffect } from 'react';
import { tokens } from '@fluentui/react-components';
import { CheckmarkCircle24Regular } from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TypographyControl, Teams } from '@spteck/spfx-react-controls';
import type { ITeam } from '@spteck/spfx-react-controls';
import { teamsProps } from '../../data/componentProps';
import {
  teamsBasicCode,
  teamsLoadingCode,
  teamsErrorCode,
  teamsEmptyCode,
  teamsCompactCode,
} from '../../data/teamsShowcaseCodeSamples';
import { ALL_TEAMS, PAGE_SIZE } from '../../data/teamsShowcaseData';

// ---------------------------------------------------------------------------
// Showcase component
// ---------------------------------------------------------------------------

const VIRTUALIZED_HEIGHT = 480;

export const TeamsShowcase: React.FC = () => {
  // ── Paged demo ───────────────────────────────────────────────────────────
  const [teams, setTeams] = useState<ITeam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [lastClicked, setLastClicked] = useState<ITeam | null>(null);

  // Simulate initial data fetch
  useEffect(() => {
    const id = setTimeout(() => {
      const firstPage = ALL_TEAMS.slice(0, PAGE_SIZE);
      setTeams(firstPage);
      setHasNextPage(ALL_TEAMS.length > PAGE_SIZE);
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
      const next = ALL_TEAMS.slice(page * PAGE_SIZE, nextPage * PAGE_SIZE);
      setTeams((prev) => [...prev, ...next]);
      setHasNextPage(nextPage * PAGE_SIZE < ALL_TEAMS.length);
      setPage(nextPage);
      setIsLoadingMore(false);
    }, 1000);
  }, [isLoadingMore, page]);

  const handleRowClick = useCallback((team: ITeam) => {
    setLastClicked(team);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Teams"
        description="Displays a user's Microsoft Teams memberships in a sortable, virtualized DetailsList. Fully data-agnostic — all data fetching, paging, and navigation are handled by the caller via props. Supports infinite scroll, skeleton loading, archived team indicators, and row-click callbacks."
      />

      {/* ── Paged / Infinite Scroll demo ──────────────────────────────── */}
      <ShowcaseSection
        title="Infinite Scroll with Paging"
        description="Simulates an async initial load (1.5s) followed by paginated 'load more' calls (1s each). Scroll to the bottom of the grid to trigger the next page. Archived teams are displayed with a distinct icon and badge. Click any row to see the row-click callback."
        code={teamsBasicCode}
        properties={teamsProps}
      >
        <Stack direction="vertical" gap="s">
          <Teams
            teams={teams}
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
              <CheckmarkCircle24Regular
                style={{ color: tokens.colorStatusSuccessForeground1, flexShrink: 0 }}
              />
              <TypographyControl fontSize="s">
                Row clicked: <strong>{lastClicked.displayName}</strong>
                {lastClicked.visibility ? ` — ${lastClicked.visibility}` : ''}
                {lastClicked.isArchived ? ' (Archived)' : ''}
              </TypographyControl>
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* ── Loading (skeleton) state ───────────────────────────────────── */}
      <ShowcaseSection
        title="Loading State (Skeleton)"
        description="When isLoading is true and no teams have been passed yet, the component renders animated skeleton rows."
        code={teamsLoadingCode}
      >
        <Teams teams={[]} isLoading virtualizedHeight={300} />
      </ShowcaseSection>

      {/* ── Error state ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Error State"
        description="Pass an error string to replace the grid with a contextual error message."
        code={teamsErrorCode}
      >
        <Teams
          teams={[]}
          error="Failed to load teams. Please check your permissions and try again."
          virtualizedHeight={200}
        />
      </ShowcaseSection>

      {/* ── Compact rows (no descriptions) ──────────────────────────── */}
      <ShowcaseSection
        title="Compact Rows (no description)"
        description="When none of the teams have a description the grid automatically switches to compact row height (44 px instead of 64 px)."
        code={teamsCompactCode}
      >
        <Teams
          teams={[
            { id: 'c1', displayName: 'Engineering Core', visibility: 'Private' },
            { id: 'c2', displayName: 'Product Design',   visibility: 'Public'  },
            { id: 'c3', displayName: 'DevOps & Cloud',   visibility: 'Private' },
            { id: 'c4', displayName: 'Security Champions', visibility: 'Private' },
            { id: 'c5', displayName: 'Data & Analytics', visibility: 'Private' },
            { id: 'c6', displayName: 'All Company',      visibility: 'Public'  },
          ]}
          virtualizedHeight={280}
        />
      </ShowcaseSection>

      {/* ── Empty state ───────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Empty State"
        description="When teams is an empty array with no error and no loading, the grid renders its built-in empty state."
        code={teamsEmptyCode}
      >
        <Teams teams={[]} virtualizedHeight={240} />
      </ShowcaseSection>
    </Stack>
  );
};
