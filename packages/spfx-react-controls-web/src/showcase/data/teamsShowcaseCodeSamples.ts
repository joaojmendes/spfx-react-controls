export const teamsBasicCode = `
import React, { useState, useCallback, useEffect } from 'react';
import { Teams } from '@spteck/spfx-react-controls';
import type { ITeam } from '@spteck/spfx-react-controls';

const ALL_TEAMS: ITeam[] = [/* ... your teams data ... */];
const PAGE_SIZE = 10;

export const TeamsDemo: React.FC = () => {
  const [teams, setTeams] = useState<ITeam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Simulate initial data fetch
  useEffect(() => {
    const id = setTimeout(() => {
      setTeams(ALL_TEAMS.slice(0, PAGE_SIZE));
      setHasNextPage(ALL_TEAMS.length > PAGE_SIZE);
      setPage(1);
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  const handleLoadMore = useCallback(() => {
    setIsLoadingMore(true);
    setTimeout(() => {
      const nextPage = page + 1;
      setTeams(prev => [...prev, ...ALL_TEAMS.slice(page * PAGE_SIZE, nextPage * PAGE_SIZE)]);
      setHasNextPage(nextPage * PAGE_SIZE < ALL_TEAMS.length);
      setPage(nextPage);
      setIsLoadingMore(false);
    }, 1000);
  }, [page]);

  const handleRowClick = useCallback((team: ITeam) => {
    if (team.webUrl) {
      window.open(team.webUrl, '_blank', 'noopener,noreferrer');
    }
  }, []);

  return (
    <Teams
      teams={teams}
      isLoading={isLoading}
      isLoadingMore={isLoadingMore}
      hasNextPage={hasNextPage}
      onLoadMore={handleLoadMore}
      onRowClick={handleRowClick}
      virtualizedHeight={480}
    />
  );
};
`.trim();

export const teamsLoadingCode = `
import { Teams } from '@spteck/spfx-react-controls';

// Show skeleton while fetching the first page
<Teams groups={[]} isLoading virtualizedHeight={400} />
`.trim();

export const teamsErrorCode = `
import { Teams } from '@spteck/spfx-react-controls';

<Teams
  teams={[]}
  error="Failed to load teams. Please check your permissions and try again."
  virtualizedHeight={200}
/>
`.trim();

export const teamsEmptyCode = `
import { Teams } from '@spteck/spfx-react-controls';

// No loading, no error — built-in empty state is rendered
<Teams teams={[]} virtualizedHeight={240} />
`.trim();

export const teamsCompactCode = `
import { Teams } from '@spteck/spfx-react-controls';
import type { ITeam } from '@spteck/spfx-react-controls';

// When no team has a description the grid automatically uses compact row height
const teams: ITeam[] = [
  { id: 't1', displayName: 'Engineering Core', visibility: 'Private' },
  { id: 't2', displayName: 'Product Design',   visibility: 'Public'  },
  { id: 't3', displayName: 'DevOps & Cloud',   visibility: 'Private' },
];

<Teams teams={teams} virtualizedHeight={240} />
`.trim();
