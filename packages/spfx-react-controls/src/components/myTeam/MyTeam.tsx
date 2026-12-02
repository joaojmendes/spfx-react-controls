import React, { useCallback, useRef } from "react";
import {
  Card,
  CardHeader,
  Divider,
  mergeClasses,
  Spinner,
  tokens,
} from "@fluentui/react-components";
import { PeopleRegular, PersonArrowRightRegular } from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type { IMyTeamProps } from "./IMyTeamProps";
import type { ITeamMember } from "./ITeamMember";
import { useMyTeamStyles } from "./useMyTeamStyles";
import { MyTeamSkeleton } from "./MyTeamSkeleton";
import { MemberCardHeader } from "./MemberCardHeader";
import { MemberCardActions } from "./MemberCardActions";
import { useMyTeamStrings } from "../../hooks/useLocalizationStrings";
const SCROLL_THRESHOLD = 0.8;

export const MyTeam: React.FC<IMyTeamProps> = ({
  currentUser,
  manager,
  directReports = [],
  peers = [],
  isLoading = false,
  isLoadingMore = false,
  hasNextPage = false,
  onLoadMore,
  isLoadingMorePeers = false,
  hasNextPagePeers = false,
  onLoadMorePeers,
  peersMaxHeight = "400px",
  onMemberClick,
  onEmail,
  onTeamsChat,
  onTeamsCall,
  onTeamsVideo,
  renderMemberHeader,
  noDirectReportsMessage,
  noPeersMessage,
  skeletonCount = 6,
  directReportsMaxHeight = "400px",
  totalDirectReports,
  className,
  style,
}) => {
  const styles = useMyTeamStyles();
  const strings = useMyTeamStrings();
  const scrollGuardRef = useRef(false);
  const peersScrollGuardRef = useRef(false);

  const handlePeersScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (
        !hasNextPagePeers ||
        isLoadingMorePeers ||
        peersScrollGuardRef.current
      )
        return;
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if ((scrollTop + clientHeight) / scrollHeight >= SCROLL_THRESHOLD) {
        peersScrollGuardRef.current = true;
        onLoadMorePeers?.();
        setTimeout(() => {
          peersScrollGuardRef.current = false;
        }, 500);
      }
    },
    [hasNextPagePeers, isLoadingMorePeers, onLoadMorePeers],
  );

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (!hasNextPage || isLoadingMore || scrollGuardRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if ((scrollTop + clientHeight) / scrollHeight >= SCROLL_THRESHOLD) {
        scrollGuardRef.current = true;
        onLoadMore?.();
        setTimeout(() => {
          scrollGuardRef.current = false;
        }, 500);
      }
    },
    [hasNextPage, isLoadingMore, onLoadMore],
  );

  const renderMemberCard = useCallback(
    (
      member: ITeamMember,
      isLarge = false,
      isFocal = false,
    ): React.ReactNode => {
      const isClickable = !isLarge && !!onMemberClick;
      const hasActions =
        !isLarge && !!(onEmail || onTeamsChat || onTeamsCall || onTeamsVideo);
      const userId = member.userPrincipalName || member.mail || member.id;

      const headerSlot = renderMemberHeader ? (
        renderMemberHeader({
          userId,
          displayName: member.displayName,
          jobTitle: member.jobTitle,
          avatarSize: isLarge ? 56 : 48,
        })
      ) : (
        <MemberCardHeader
          userId={userId}
          displayName={member.displayName}
          jobTitle={member.jobTitle}
          avatarSize={isLarge ? 56 : 48}
          countLabel={
            isLarge && totalDirectReports !== undefined
              ? `(${totalDirectReports})`
              : undefined
          }
        />
      );

      return (
        <Card
          key={member.id}
          className={[
            styles.personCard,
            isFocal ? styles.personCardManager : undefined,
            isClickable ? styles.personCardClickable : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={isClickable ? () => onMemberClick!(member) : undefined}
        >
          <CardHeader
            header={headerSlot as React.ReactElement}
            action={
              hasActions ? (
                <MemberCardActions
                  member={member}
                  onEmail={onEmail}
                  onTeamsChat={onTeamsChat}
                  onTeamsCall={onTeamsCall}
                  onTeamsVideo={onTeamsVideo}
                />
              ) : undefined
            }
          />
        </Card>
      );
    },
    [
      styles,
      renderMemberHeader,
      onMemberClick,
      onEmail,
      onTeamsChat,
      onTeamsCall,
      onTeamsVideo,
    ],
  );

  if (isLoading) {
    return <MyTeamSkeleton count={skeletonCount} />;
  }

  if (!currentUser) {
    return (
      <Stack justifyContent="center" alignItems="center" padding="xl">
        <TypographyControl color={tokens.colorNeutralForeground3}>
          {strings.noUser}
        </TypographyControl>
      </Stack>
    );
  }

  return (
    <Stack
      className={mergeClasses(styles.root, className)}
      style={style}
      padding="m"
    >
      {/* ── Manager + Current user hierarchy ── */}
      <Stack alignItems="center"  >
        {manager && (
          <>
            <div className={styles.hierarchyCardWrapper}>
              {renderMemberCard(manager, false, true)}
            </div>
            <Divider
              vertical
              style={{ height: "20px", flexGrow: 0 }}
              className={styles.divider}
            />
          </>
        )}
        <div className={styles.hierarchyCardWrapper}>
          {renderMemberCard(currentUser, true, false)}
        </div>
      </Stack>
      <Divider
        vertical
        style={{ height: "20px", flexGrow: 0 }}
        className={styles.divider}
      />
      <Divider className={styles.divider} />

      {/* ── Peers ── */}
      <>
        <Stack
          direction="horizontal"
          alignItems="center"
          gap="xs"
          paddingTop="m"
          marginBottom="m"
        >
          <PeopleRegular className={styles.sectionIcon} />
          <TypographyControl
            fontSize="s"
            fontWeight="semibold"
            className={styles.sectionLabel}
          >
            {strings.peers}
          </TypographyControl>
          <TypographyControl fontSize="s" className={styles.countBadge}>
            ({peers.length})
          </TypographyControl>
        </Stack>

        {peers.length > 0 ? (
          onLoadMorePeers ? (
            <div
              className={styles.scrollArea}
              style={{ maxHeight: peersMaxHeight }}
              onScroll={handlePeersScroll}
            >
              <div className={styles.grid}>
                {peers.map((m) => renderMemberCard(m))}
                {isLoadingMorePeers && (
                  <div className={styles.loadingMoreCell}>
                    <Spinner size="small" label={strings.loadingMore} />
                  </div>
                )}
              </div>
              {!hasNextPagePeers && !isLoadingMorePeers && (
                <Stack justifyContent="center" paddingTop="s">
                  <TypographyControl fontSize="xs" className={styles.endOfList}>
                    {strings.allPeersLoaded}
                  </TypographyControl>
                </Stack>
              )}
            </div>
          ) : (
            <div className={styles.grid}>
              {peers.map((m) => renderMemberCard(m))}
            </div>
          )
        ) : (
          <TypographyControl
            fontSize="s"
            color={tokens.colorNeutralForeground3}
          >
            {noPeersMessage ?? strings.noPeers}
          </TypographyControl>
        )}
      </>

      <Divider
        style={{ marginTop: tokens.spacingVerticalXL }}
        className={styles.divider}
      />

      {/* ── Direct reports ── */}
      <>
        <Stack
          direction="horizontal"
          alignItems="center"
          gap="xs"
          marginTop="m"
          marginBottom="m"
        >
          <PersonArrowRightRegular className={styles.sectionIcon} />
          <TypographyControl
            fontSize="s"
            fontWeight="semibold"
            className={styles.sectionLabel}
          >
            {strings.directReports}
          </TypographyControl>
          <TypographyControl fontSize="s" className={styles.countBadge}>
            ({directReports.length}
            {hasNextPage ? "+" : ""})
          </TypographyControl>
        </Stack>

        {directReports.length > 0 ? (
          <div
            className={styles.scrollArea}
            style={{ maxHeight: directReportsMaxHeight }}
            onScroll={handleScroll}
          >
            <div className={styles.grid}>
              {directReports.map((m) => renderMemberCard(m))}
              {isLoadingMore && (
                <div className={styles.loadingMoreCell}>
                  <Spinner size="small" label={strings.loadingMore} />
                </div>
              )}
            </div>
            {!hasNextPage && !isLoadingMore && (
              <Stack justifyContent="center" paddingTop="s">
                <TypographyControl fontSize="xs" className={styles.endOfList}>
                  {strings.allLoaded}
                </TypographyControl>
              </Stack>
            )}
          </div>
        ) : (
          <TypographyControl
            fontSize="s"
            color={tokens.colorNeutralForeground3}
          >
            {noDirectReportsMessage ?? strings.noDirectReports}
          </TypographyControl>
        )}
      </>
    </Stack>
  );
};
