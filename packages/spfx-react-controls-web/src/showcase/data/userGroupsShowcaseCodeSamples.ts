export const userGroupsBasicCode = `import React, { useState, useCallback } from 'react';
import { UserGroups, IGroupMembership } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 10;

// Simulate a paginated API — replace with real fetching logic
const fetchPage = (page: number): IGroupMembership[] =>
  ALL_GROUPS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

export const MyUserGroups: React.FC = () => {
  const [groups, setGroups] = useState<IGroupMembership[]>(() => fetchPage(0));
  const [page, setPage] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const totalPages = Math.ceil(ALL_GROUPS.length / PAGE_SIZE);

  const handleLoadMore = useCallback(async () => {
    const nextPage = page + 1;
    if (nextPage >= totalPages) return;
    setIsLoadingMore(true);
    // Simulate async delay
    await new Promise<void>((r) => setTimeout(r, 800));
    setGroups((prev) => [...prev, ...fetchPage(nextPage)]);
    setPage(nextPage);
    setIsLoadingMore(false);
  }, [page, totalPages]);

  const handleRowClick = useCallback((group: IGroupMembership) => {
    if (group.groupType?.includes('Unified')) {
      window.open(
        \`https://teams.microsoft.com/l/team/\${group.id}/conversations?groupId=\${group.id}\`,
        '_blank'
      );
    } else {
      window.open(
        \`https://portal.azure.com/#blade/Microsoft_AAD_IAM/GroupDetailsMenuBlade/Overview/groupId/\${group.id}\`,
        '_blank'
      );
    }
  }, []);

  return (
    <UserGroups
      groups={groups}
      isLoadingMore={isLoadingMore}
      hasNextPage={page + 1 < totalPages}
      onLoadMore={handleLoadMore}
      onRowClick={handleRowClick}
      virtualizedHeight={480}
    />
  );
};`;

export const userGroupsLoadingCode = `import React from 'react';
import { UserGroups } from '@spteck/spfx-react-controls';

export const LoadingDemo: React.FC = () => (
  <UserGroups groups={[]} isLoading virtualizedHeight={400} />
);`;

export const userGroupsErrorCode = `import React from 'react';
import { UserGroups } from '@spteck/spfx-react-controls';

export const ErrorDemo: React.FC = () => (
  <UserGroups
    groups={[]}
    error="Failed to fetch groups. Please check your connection and try again."
    virtualizedHeight={200}
  />
);`;

export const userGroupsEmptyCode = `import React from 'react';
import { UserGroups } from '@spteck/spfx-react-controls';

export const EmptyDemo: React.FC = () => (
  <UserGroups groups={[]} virtualizedHeight={300} />
);`;
