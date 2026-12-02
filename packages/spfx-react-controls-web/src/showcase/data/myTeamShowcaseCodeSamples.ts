export const myTeamBasicCode = `import { MyTeam } from '@spteck/spfx-react-controls';

const currentUser = {
  id: 'u-001',
  displayName: 'Alex Johnson',
  jobTitle: 'Senior Engineering Manager',
  mail: 'alex.johnson@contoso.com',
};

const peers = [
  { id: 'p-001', displayName: 'Maria Garcia', jobTitle: 'Product Manager', mail: 'maria.garcia@contoso.com' },
  { id: 'p-002', displayName: 'James Wilson',  jobTitle: 'UX Design Lead',   mail: 'james.wilson@contoso.com'  },
];

const directReports = [
  { id: 'd-001', displayName: 'Sophie Leclerc', jobTitle: 'Senior Software Engineer', mail: 'sophie.leclerc@contoso.com' },
  { id: 'd-002', displayName: 'Carlos Ruiz',    jobTitle: 'Software Engineer II',      mail: 'carlos.ruiz@contoso.com'    },
];

<MyTeam
  currentUser={currentUser}
  totalDirectReports={directReports.length}
  peers={peers}
  directReports={directReports}
  onMemberClick={(member) => void('Clicked:', member.displayName)}
/>`;

export const myTeamWithActionsCode = `import { MyTeam, ITeamMember } from '@spteck/spfx-react-controls';

const handleEmail = (member: ITeamMember) =>
  window.open(\`mailto:\${member.mail}\`, '_blank');

const handleTeamsChat = (member: ITeamMember) =>
  window.open(\`https://teams.microsoft.com/l/chat/0/0?users=\${member.mail}\`, '_blank');

const handleTeamsCall = (member: ITeamMember) =>
  window.open(\`https://teams.microsoft.com/l/call/0/0?users=\${member.mail}\`, '_blank');

const handleTeamsVideo = (member: ITeamMember) =>
  window.open(\`https://teams.microsoft.com/l/call/0/0?users=\${member.mail}&withVideo=true\`, '_blank');

<MyTeam
  currentUser={currentUser}
  totalDirectReports={directReports.length}
  peers={peers}
  directReports={directReports}
  onEmail={handleEmail}
  onTeamsChat={handleTeamsChat}
  onTeamsCall={handleTeamsCall}
  onTeamsVideo={handleTeamsVideo}
/>`;

export const myTeamInfiniteScrollCode = `import { MyTeam, ITeamMember } from '@spteck/spfx-react-controls';
import { useState, useCallback, useRef } from 'react';

const PAGE_SIZE = 13;
const PEERS_PAGE_SIZE = 13;

const MyTeamContainer = () => {
  // direct reports paging
  const [pagedReports, setPagedReports] = useState<ITeamMember[]>(() =>
    allDirectReports.slice(0, PAGE_SIZE)
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadingRef = useRef(false);
  const hasNextPage = pagedReports.length < allDirectReports.length;

  const handleLoadMore = useCallback(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setIsLoadingMore(true);
    setTimeout(() => {
      setPagedReports((prev) =>
        allDirectReports.slice(0, prev.length + PAGE_SIZE)
      );
      setIsLoadingMore(false);
      loadingRef.current = false;
    }, 800);
  }, []);

  // peers paging
  const [pagedPeers, setPagedPeers] = useState<ITeamMember[]>(() =>
    allPeers.slice(0, PEERS_PAGE_SIZE)
  );
  const [isLoadingMorePeers, setIsLoadingMorePeers] = useState(false);
  const loadingPeersRef = useRef(false);
  const hasNextPagePeers = pagedPeers.length < allPeers.length;

  const handleLoadMorePeers = useCallback(() => {
    if (loadingPeersRef.current) return;
    loadingPeersRef.current = true;
    setIsLoadingMorePeers(true);
    setTimeout(() => {
      setPagedPeers((prev) =>
        allPeers.slice(0, prev.length + PEERS_PAGE_SIZE)
      );
      setIsLoadingMorePeers(false);
      loadingPeersRef.current = false;
    }, 800);
  }, []);

  const handleEmail = (member: ITeamMember) =>
    window.open(\`mailto:\${member.mail}\`, '_blank');
  const handleTeamsChat = (member: ITeamMember) =>
    window.open(\`https://teams.microsoft.com/l/chat/0/0?users=\${member.mail}\`, '_blank');
  const handleTeamsCall = (member: ITeamMember) =>
    window.open(\`https://teams.microsoft.com/l/call/0/0?users=\${member.mail}\`, '_blank');
  const handleTeamsVideo = (member: ITeamMember) =>
    window.open(\`https://teams.microsoft.com/l/call/0/0?users=\${member.mail}&withVideo=true\`, '_blank');

  return (
    <MyTeam
      currentUser={currentUser}
      totalDirectReports={allDirectReports.length}
      peers={pagedPeers}
      isLoadingMorePeers={isLoadingMorePeers}
      hasNextPagePeers={hasNextPagePeers}
      onLoadMorePeers={handleLoadMorePeers}
      peersMaxHeight="350px"
      directReports={pagedReports}
      isLoadingMore={isLoadingMore}
      hasNextPage={hasNextPage}
      onLoadMore={handleLoadMore}
      directReportsMaxHeight="350px"
      onEmail={handleEmail}
      onTeamsChat={handleTeamsChat}
      onTeamsCall={handleTeamsCall}
      onTeamsVideo={handleTeamsVideo}
    />
  );
};`;

export const myTeamSkeletonCode = `import { MyTeamSkeleton } from '@spteck/spfx-react-controls';

// Skeleton state shown while fetching initial SPFx data
<MyTeamSkeleton count={6} />`;
