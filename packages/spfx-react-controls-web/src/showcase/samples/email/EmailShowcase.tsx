import React, { useState, useCallback, useRef } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  EmailCard,
  EmailCardSkeleton,
  EmailList,
  Stack,
} from '@spteck/spfx-react-controls';
import { emailCardProps, emailListProps } from '../../data/componentProps';
import { emailCodeSamples } from '../../data/emailShowcaseCodeSamples';
import { emailSampleData } from '../../data/emailShowcaseData';
import type { IEmailItem } from '@spteck/spfx-react-controls';

const PAGE_SIZE = 4;

export const EmailShowcase: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | undefined>(emailSampleData[0].id);
  const [flags, setFlags] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const item of emailSampleData) {
      initial[item.id!] = item.flagStatus ?? 'notFlagged';
    }
    return initial;
  });

  // EmailList infinite-scroll demo state
  const [listPage, setListPage] = useState(1);
  const [listItems, setListItems] = useState<IEmailItem[]>(() => emailSampleData.slice(0, PAGE_SIZE));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [listSelectedId, setListSelectedId] = useState<string | undefined>();
  const isLoadingMoreRef = useRef(false);

  const handleItemClick = useCallback((item: IEmailItem) => {
    setSelectedId(item.id);
    return true;
  }, []);

  const handleFlagToggle = useCallback((item: IEmailItem) => {
    if (!item.id) return;
    setFlags((prev) => {
      const current = prev[item.id!];
      const next =
        current === 'flagged' ? 'notFlagged' : current === 'notFlagged' ? 'flagged' : 'notFlagged';
      return { ...prev, [item.id!]: next };
    });
  }, []);

  const handleListLoadMore = useCallback(() => {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setTimeout(() => {
      setListPage((prev) => {
        const nextPage = prev + 1;
        setListItems(emailSampleData.slice(0, nextPage * PAGE_SIZE));
        return nextPage;
      });
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }, 900);
  }, []);

  const patchedItems = (items: IEmailItem[]) =>
    items.map((item) => ({
      ...item,
      flagStatus: (flags[item.id!] as IEmailItem['flagStatus']) ?? item.flagStatus,
    }));

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Email"
        description="Compact email cards for inbox-style lists. Subject clicks open the existing message through webLink, or use onOpen for a custom handler. Includes skeleton loading state, unread indicators, flag toggle, importance icons, categories, and attachment indicators."
      />

      {/* ── Email card list ─────────────────────────────────────────────── */}
      <ShowcaseSection
        title="Email Cards"
        description="A list of EmailCard components covering read, unread, flagged, high importance, reply, forward, draft, with-attachments, and with-categories scenarios. Click any card to select it; click the flag icon to toggle the flag state."
        code={emailCodeSamples.emailList}
        properties={emailCardProps}
      >
        <Stack direction="vertical" gap="s" style={{ width: '100%' }}>
          {emailSampleData.map((item) => {
            const patched: IEmailItem = { ...item, flagStatus: (flags[item.id!] as IEmailItem['flagStatus']) ?? item.flagStatus };
            return (
              <EmailCard
                key={item.id}
                item={patched}
                isSelected={item.id === selectedId}
                onClick={handleItemClick}
                onFlagToggle={handleFlagToggle}
              />
            );
          })}
        </Stack>
      </ShowcaseSection>

      {/* ── Email List with infinite scroll ─────────────────────────────── */}
      <ShowcaseSection
        title="Email List"
        description="EmailList wraps EmailCard components in a scrollable container with built-in infinite scroll. onLoadMore fires near the end of the container when another page is available. Resize the container, scroll to the bottom, and watch the next page load."
        code={emailCodeSamples.emailListInfiniteScroll}
        properties={emailListProps}
      >
        <EmailList
          items={patchedItems(listItems)}
          selectedId={listSelectedId}
          onClick={(item) => {
            setListSelectedId(item.id);
            return true;
          }}
          onFlagToggle={handleFlagToggle}
          enableInfiniteScroll
          onLoadMore={handleListLoadMore}
          hasNextPage={listPage * PAGE_SIZE < emailSampleData.length}
          isLoadingMore={isLoadingMore}
          virtualizedHeight={480}
          style={{ width: '100%' }}
        />
      </ShowcaseSection>

      {/* ── Skeleton loading state ──────────────────────────────────────── */}
      <ShowcaseSection
        title="Skeleton Loading State"
        description="EmailCardSkeleton renders animated placeholder cards while emails are being fetched. Pass count to control how many are shown."
        code={emailCodeSamples.skeleton}
      >
        <Stack direction="vertical" gap="s" style={{ width: '100%' }}>
          <EmailCardSkeleton count={5} />
        </Stack>
      </ShowcaseSection>

      {/* ── MS Graph integration ────────────────────────────────────────── */}
      <ShowcaseSection
        title="Microsoft Graph Integration"
        description="Map Microsoft Graph /me/messages response directly to IEmailItem. All common properties align 1:1 with the Graph message schema. Cards with a webLink open the existing message in the web client."
        code={emailCodeSamples.graphIntegration} children={undefined}      />
    </Stack>
  );
};
