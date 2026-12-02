export const emailCodeSamples = {
  basicCard: `import { EmailCard } from '@spteck/spfx-react-controls';
import type { IEmailItem } from '@spteck/spfx-react-controls';

const message: IEmailItem = {
  id: 'msg-001',
  subject: 'Q1 Performance Report — Action Required',
  preview: 'Please review the attached report before Friday\'s meeting.',
  from: { name: 'Alice Johnson', address: 'alice.johnson@contoso.com' },
  receivedDateTime: new Date().toISOString(),
  isRead: false,
  hasAttachments: true,
  importance: 'high',
  flagStatus: 'notFlagged',
  categories: ['Work', 'Finance'],
  webLink: 'https://outlook.office.com/mail/id/msg-001',
};

<EmailCard item={message} />`,

  unread: `// Unread card — isRead: false causes bold sender + subject and a blue left border.
<EmailCard
  item={{
    subject: 'New message from Alice',
    from: { name: 'Alice Johnson', address: 'alice@contoso.com' },
    receivedDateTime: new Date().toISOString(),
    isRead: false,
  }}
/>`,

  flagAndImportance: `// Flagged + high importance card
<EmailCard
  item={{
    subject: 'Security patch deployment',
    from: { name: 'IT Security', address: 'itsec@contoso.com' },
    receivedDateTime: new Date().toISOString(),
    isRead: false,
    isForward: true,
    importance: 'high',
    flagStatus: 'flagged',
    categories: ['IT', 'Urgent'],
  }}
  onFlagToggle={(item) => void('toggle flag', item.id)}
/>`,

  skeleton: `import { EmailCardSkeleton } from '@spteck/spfx-react-controls';
import { Stack } from '@spteck/spfx-react-controls';

// Show 5 skeleton cards while loading
<Stack direction="vertical" gap="s">
  <EmailCardSkeleton count={5} />
</Stack>`,

  emailList: `import { EmailList } from '@spteck/spfx-react-controls';
import type { IEmailItem } from '@spteck/spfx-react-controls';

<EmailList
  items={messages}
  selectedId={selectedId}
  locale="pt-PT"
  timeZone="Europe/Lisbon"
  onClick={(item) => setSelectedId(item.id)}
  onFlagToggle={(item) => toggleFlag(item.id)}
/>`,

  emailListInfiniteScroll: `import { EmailList } from '@spteck/spfx-react-controls';
import type { IEmailItem } from '@spteck/spfx-react-controls';

function InboxPage() {
  const [items, setItems] = React.useState<IEmailItem[]>(initialPage);
  const [hasNextPage, setHasNextPage] = React.useState(true);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const handleLoadMore = React.useCallback(async () => {
    setIsLoadingMore(true);
    const nextPage = await fetchNextPage();   // your data-fetching function
    setItems((prev) => [...prev, ...nextPage.items]);
    setHasNextPage(nextPage.hasNextPage);
    setIsLoadingMore(false);
  }, []);

  return (
    <EmailList
      items={items}
      enableInfiniteScroll
      hasNextPage={hasNextPage}
      isLoadingMore={isLoadingMore}
      onLoadMore={handleLoadMore}
      skeletonCount={3}
      virtualizedHeight={600}
    />
  );
}`,

  clickHandler: `<EmailCard
  item={message}
  onClick={(item) => {
    setSelectedEmail(item);
    markAsRead(item.id);
  }}
  onFlagToggle={(item) => {
    toggleFlag(item.id);
  }}
/>`,

  masterDetail: `import { EmailCard, Stack, TypographyControl } from '@spteck/spfx-react-controls';

function InboxView({ emails }) {
  const [selected, setSelected] = React.useState(null);

  return (
    <Stack direction="horizontal" style={{ height: '100vh' }}>
      {/* Email list — left pane */}
      <Stack
        direction="vertical"
        gap="s"
        style={{ width: 380, overflowY: 'auto', borderRight: '1px solid var(--colorNeutralStroke2)' }}
      >
        {emails.map((email) => (
          <EmailCard
            key={email.id}
            item={email}
            isSelected={selected?.id === email.id}
            onClick={setSelected}
          />
        ))}
      </Stack>

      {/* Detail — right pane */}
      <Stack direction="vertical" gap="m" paddingAll="l" style={{ flex: 1, overflowY: 'auto' }}>
        {selected ? (
          <>
            <TypographyControl variant="title3">{selected.subject ?? '(no subject)'}</TypographyControl>
            <TypographyControl variant="caption1">
              From: {selected.from?.name ?? selected.from?.address ?? 'Unknown'}
            </TypographyControl>
          </>
        ) : (
          <TypographyControl variant="body1">Select an email to read</TypographyControl>
        )}
      </Stack>
    </Stack>
  );
}`,

  graphIntegration: `import {
  EmailList,
  type IEmailItem,
  type IEmailAddress,
  type IEmailAttachment,
} from '@spteck/spfx-react-controls';

/** Map a raw MS Graph /me/messages item to IEmailItem */
function mapGraphMessage(msg: any): IEmailItem {
  const mapAddress = (ep: any): IEmailAddress => ({
    name: ep?.emailAddress?.name,
    address: ep?.emailAddress?.address ?? '',
  });

  return {
    id: msg.id,
    subject: msg.subject,
    preview: msg.bodyPreview,
    body: msg.body?.content,
    bodyType: msg.body?.contentType?.toLowerCase() === 'html' ? 'html' : 'text',
    from: msg.from ? mapAddress(msg.from) : undefined,
    toRecipients: msg.toRecipients?.map(mapAddress),
    ccRecipients: msg.ccRecipients?.map(mapAddress),
    receivedDateTime: msg.receivedDateTime,
    sentDateTime: msg.sentDateTime,
    isRead: msg.isRead,
    isDraft: msg.isDraft,
    isReply: msg.isReply,
    isForward: msg.isForward,
    flagStatus: msg.flag?.flagStatus ?? 'notFlagged',
    hasAttachments: msg.hasAttachments,
    attachments: msg.attachments?.map(
      (att: any): IEmailAttachment => ({
        id: att.id,
        name: att.name,
        contentType: att.contentType,
        size: att.size,
        contentBytes: att.contentBytes,
        contentId: att.contentId,
        isInline: att.isInline,
      }),
    ),
    importance: msg.importance,
    categories: msg.categories,
    conversationId: msg.conversationId,
    internetMessageId: msg.internetMessageId,
    webLink: msg.webLink,
  };
}

// Usage — map and render with EmailList
const graphMessages = await client.api('/me/messages').get();
const emails = graphMessages.value.map(mapGraphMessage);

<EmailList
  items={emails}
  enableInfiniteScroll
  hasNextPage={hasNextPage}
  isLoadingMore={isLoadingMore}
  onLoadMore={loadNextPage}
  virtualizedHeight={600}
/>`,
};
