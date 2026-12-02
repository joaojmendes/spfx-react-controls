import React, { useState, useCallback, useRef } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { MyTeam, MyTeamSkeleton, Stack } from '@spteck/spfx-react-controls';
import type { ITeamMember } from '@spteck/spfx-react-controls';
import {
  myTeamBasicCode,
  myTeamWithActionsCode,
  myTeamInfiniteScrollCode,
  myTeamSkeletonCode,
} from '../../data/myTeamShowcaseCodeSamples';
import { myTeamProps } from '../../data/componentProps';
import {
  sampleCurrentUser,
  sampleManager,
  samplePeers,
  sampleDirectReports,
} from '../../data/myTeamShowcaseData';

const PAGE_SIZE = 13;
const PEERS_PAGE_SIZE = 13;

export const MyTeamShowcase: React.FC = () => {
  const [clicked, setClicked] = useState<string | undefined>();

  // Infinite-scroll demo — direct reports
  const [page, setPage] = useState(1);
  const [pagedReports, setPagedReports] = useState<ITeamMember[]>(() =>
    sampleDirectReports.slice(0, PAGE_SIZE)
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const isLoadingMoreRef = useRef(false);
  const hasNextPage = pagedReports.length < sampleDirectReports.length;

  const handleLoadMore = useCallback(() => {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setTimeout(() => {
      setPage((prev) => {
        const nextPage = prev + 1;
        setPagedReports(sampleDirectReports.slice(0, nextPage * PAGE_SIZE));
        return nextPage;
      });
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }, 800);
  }, []);

  // Infinite-scroll demo — peers
  const [peersPage, setPeersPage] = useState(1);
  const [pagedPeers, setPagedPeers] = useState<ITeamMember[]>(() =>
    samplePeers.slice(0, PEERS_PAGE_SIZE)
  );
  const [isLoadingMorePeers, setIsLoadingMorePeers] = useState(false);
  const isLoadingMorePeersRef = useRef(false);
  const hasNextPagePeers = pagedPeers.length < samplePeers.length;

  const handleLoadMorePeers = useCallback(() => {
    if (isLoadingMorePeersRef.current) return;
    isLoadingMorePeersRef.current = true;
    setIsLoadingMorePeers(true);
    setTimeout(() => {
      setPeersPage((prev) => {
        const nextPage = prev + 1;
        setPagedPeers(samplePeers.slice(0, nextPage * PEERS_PAGE_SIZE));
        return nextPage;
      });
      setIsLoadingMorePeers(false);
      isLoadingMorePeersRef.current = false;
    }, 800);
  }, []);

  const handleEmail = useCallback(
    (member: ITeamMember) =>
      window.open(`mailto:${member.mail}`, '_blank'),
    []
  );
  const handleTeamsChat = useCallback(
    (member: ITeamMember) =>
      window.open(
        `https://teams.microsoft.com/l/chat/0/0?users=${member.mail}`,
        '_blank'
      ),
    []
  );
  const handleTeamsCall = useCallback(
    (member: ITeamMember) =>
      window.open(
        `https://teams.microsoft.com/l/call/0/0?users=${member.mail}`,
        '_blank'
      ),
    []
  );
  const handleTeamsVideo = useCallback(
    (member: ITeamMember) =>
      window.open(
        `https://teams.microsoft.com/l/call/0/0?users=${member.mail}&withVideo=true`,
        '_blank'
      ),
    []
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="My Team"
        description="Display the current user alongside their peers and direct reports. Supports action buttons for email and Teams, click-to-select, infinite scroll for large direct-reports lists, and a matching skeleton loading state."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Shows the current user, peers, and direct reports with default styling and no action buttons."
        code={myTeamBasicCode}
        properties={myTeamProps}
      >
        <Stack style={{ maxWidth: 900 }}>
          <MyTeam
            currentUser={sampleCurrentUser}
            manager={sampleManager}
            totalDirectReports={sampleDirectReports.slice(0, 6).length}
            peers={samplePeers.slice(0, 6)}
            directReports={sampleDirectReports.slice(0, 6)}
            onMemberClick={(m) => setClicked(m.displayName)}
          />
          {clicked && (
            <Stack paddingTop="s">
              <span style={{ fontSize: 12, color: '#888' }}>
                Last clicked: {clicked}
              </span>
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* With action buttons */}
      <ShowcaseSection
        title="With Action Buttons"
        description="Action buttons for email and Teams chat, call, and video appear on each member card. Clicking a button opens the appropriate link."
        code={myTeamWithActionsCode}
      >
        <Stack style={{ maxWidth: 900 }}>
          <MyTeam
            currentUser={sampleCurrentUser}
            totalDirectReports={sampleDirectReports.slice(0, 6).length}
            peers={samplePeers.slice(0, 6)}
            directReports={sampleDirectReports.slice(0, 6)}
            onEmail={handleEmail}
            onTeamsChat={handleTeamsChat}
            onTeamsCall={handleTeamsCall}
            onTeamsVideo={handleTeamsVideo}
          />
        </Stack>
      </ShowcaseSection>

      {/* Infinite scroll */}
      <ShowcaseSection
        title="Infinite Scroll"
        description="Both peers and direct-reports load progressively as the user scrolls. Scroll to the bottom of each section to trigger the next page. A spinner appears while loading."
        code={myTeamInfiniteScrollCode}
      >
        <Stack style={{ maxWidth: 900 }}>
          <MyTeam
            currentUser={sampleCurrentUser}
            totalDirectReports={sampleDirectReports.length}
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
        </Stack>
      </ShowcaseSection>

      {/* Skeleton */}
      <ShowcaseSection
        title="Skeleton"
        description="Loading skeleton shown while initial data is being fetched. Pass isLoading={true} to MyTeam or render MyTeamSkeleton directly."
        code={myTeamSkeletonCode}
      >
        <Stack style={{ maxWidth: 900 }}>
          <MyTeamSkeleton count={6} />
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
