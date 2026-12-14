# EmailList and EmailCard

`EmailCard` renders one email message as a compact card with sender avatar, subject, preview,
status icons, flag, categories, and a received or sent date. `EmailList` renders a scrollable list
of email cards with loading, empty, and infinite-scroll states. The message model is
provider-agnostic and maps directly from Microsoft Graph messages.

## Features

- Unread treatment (dot and bold text) unless `isRead` is `true`.
- Sender avatar from `from.imageUrl`, or initials with a color derived from the sender;
  `onRenderAvatar` replaces it. Drafts show a localized "Draft" label as the sender.
- Icons for attachments, reply, forward, draft, and high or low importance.
- Follow-up flag: flagged and complete states are always shown; the flag is clickable, and an
  empty flag appears on unflagged messages, only when `onFlagToggle` is set.
- Preview from `preview`, or the first 300 characters of `body` with HTML tags removed.
- Colored category chips.
- Date: time for today, weekday for the last seven days, short date otherwise, formatted with
  `locale` and `timeZone`; `dateFormatter` overrides it.
- Clicking the subject calls `onOpen`, or opens `webLink` in a new tab when `onOpen` is omitted.

## Usage

```tsx
import * as React from 'react';
import { EmailList, type IEmailItem } from '@spteck/spfx-react-controls';

const messages: IEmailItem[] = [
  {
    id: 'AAMkAGI2THVSAAA=',
    subject: 'Q1 performance report - action required',
    preview: "Please review the attached report before Friday's meeting.",
    from: { name: 'Megan Bowen', address: 'megan.bowen@contoso.com' },
    receivedDateTime: '2026-12-02T09:15:00Z',
    isRead: false,
    hasAttachments: true,
    importance: 'high',
    flagStatus: 'flagged',
    categories: ['Finance'],
    webLink: 'https://outlook.office.com/mail/inbox/id/AAMkAGI2THVSAAA%3D',
  },
  {
    id: 'AAMkAGI2THVTAAA=',
    subject: 'Team offsite agenda',
    preview: 'Here is the draft agenda for next week.',
    from: { name: 'Alex Wilber', address: 'alex.wilber@contoso.com' },
    receivedDateTime: '2026-11-30T16:40:00Z',
    isRead: true,
    isReply: true,
  },
];

export const Inbox: React.FC = () => {
  const [selectedId, setSelectedId] = React.useState<string>();

  return (
    <EmailList
      items={messages}
      selectedId={selectedId}
      onClick={(item) => {
        setSelectedId(item.id);
        return true;
      }}
      onFlagToggle={(item) => console.log('Toggle flag', item.id)}
      virtualizedHeight={480}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/email`.

`onClick` must return a `boolean`; the card doesn't use the value.

### Single card

```tsx
import { EmailCard } from '@spteck/spfx-react-controls';

<EmailCard item={messages[0]} isSelected locale="en-GB" timeZone="Europe/London" />;
```

### Infinite scroll

```tsx
<EmailList
  items={items}
  virtualizedHeight={600}
  enableInfiniteScroll
  hasNextPage={hasNextPage}
  isLoadingMore={isLoadingMore}
  onLoadMore={loadNextPage}
  skeletonCount={3}
/>;
```

`onLoadMore` is called when the list is scrolled past 80%. With `virtualizedHeight` set, the list
also calls it when the loaded items don't fill the container yet.

### Loading data from Microsoft Graph

`GET /me/messages` returns the signed-in user's messages. The least-privileged delegated
permission is `Mail.ReadBasic`, which doesn't return `body`, `bodyPreview`, or attachments; request
`Mail.Read` if you want previews. Follow `@odata.nextLink` for the next page.

```tsx
import type { IEmailAddress, IEmailItem } from '@spteck/spfx-react-controls';

interface IGraphRecipient {
  emailAddress?: { name?: string; address?: string };
}

interface IGraphMessage {
  id: string;
  subject?: string;
  bodyPreview?: string;
  from?: IGraphRecipient;
  receivedDateTime?: string;
  isRead?: boolean;
  isDraft?: boolean;
  hasAttachments?: boolean;
  importance?: 'low' | 'normal' | 'high';
  flag?: { flagStatus?: 'notFlagged' | 'flagged' | 'complete' };
  categories?: string[];
  webLink?: string;
}

const toAddress = (recipient?: IGraphRecipient): IEmailAddress | undefined =>
  recipient?.emailAddress?.address
    ? { name: recipient.emailAddress.name, address: recipient.emailAddress.address }
    : undefined;

const toEmailItem = (message: IGraphMessage): IEmailItem => ({
  id: message.id,
  subject: message.subject,
  preview: message.bodyPreview,
  from: toAddress(message.from),
  receivedDateTime: message.receivedDateTime,
  isRead: message.isRead,
  isDraft: message.isDraft,
  hasAttachments: message.hasAttachments,
  importance: message.importance,
  flagStatus: message.flag?.flagStatus,
  categories: message.categories,
  webLink: message.webLink,
});

// const client = await context.msGraphClientFactory.getClient('3');
// const page = await client
//   .api('/me/messages')
//   .select('id,subject,bodyPreview,from,receivedDateTime,isRead,isDraft,hasAttachments,importance,flag,categories,webLink')
//   .top(25)
//   .get();
// setItems(page.value.map(toEmailItem));
```

## Props

### `EmailList`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IEmailItem[]` | — | **Required.** Messages to render. |
| `selectedId` | `string` | — | ID of the highlighted message. |
| `onClick` | `(item: IEmailItem) => boolean` | — | Called when a card is clicked. The return value isn't used. |
| `onOpen` | `(item: IEmailItem) => void` | — | Called when a subject is clicked. When omitted, the subject opens `webLink` in a new tab. |
| `onFlagToggle` | `(item: IEmailItem) => void` | — | Makes the flag icon clickable on every card. |
| `isLoadingData` | `boolean` | `false` | Shows the loading state while `items` is empty. |
| `isLoadingDataMessage` | `string` | Localized text | Text next to the spinner in the loading state. |
| `loadingSkeleton` | `React.ReactNode` | — | Rendered instead of the spinner in the loading state. |
| `noItemsMessage` | `string \| React.ReactNode` | Localized "No emails" | Empty-state content. A string is shown with an icon; other nodes are rendered as-is. |
| `enableInfiniteScroll` | `boolean` | `false` | Enables `onLoadMore`. |
| `onLoadMore` | `() => void` | — | Called to load the next page when `hasNextPage` is `true`. |
| `hasNextPage` | `boolean` | `false` | More messages can be loaded. |
| `isLoadingMore` | `boolean` | `false` | Shows skeleton cards below the list. |
| `skeletonCount` | `number` | `3` | Skeleton cards shown while `isLoadingMore` is `true`. |
| `onRenderAvatar` | `(from: IEmailAddress \| undefined, displayName: string) => React.ReactNode` | — | Custom sender avatar, forwarded to every card. |
| `showPreview` | `boolean` | `true` | Shows the preview text on every card. |
| `showCategories` | `boolean` | `true` | Shows category chips on every card. |
| `locale` | `string` | Browser language | Locale used to format dates. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format dates. |
| `dateFormatter` | `(date: Date) => string` | — | Custom date formatter, forwarded to every card. |
| `virtualizedHeight` | `number \| string` | — | Fixed height of the scroll container. Needed for infinite scroll. |
| `className` | `string` | — | CSS class applied to the scroll container. |
| `style` | `React.CSSProperties` | — | Inline style applied to the scroll container. |

### `EmailCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `IEmailItem` | — | **Required.** Message to render. |
| `isSelected` | `boolean` | `false` | Renders the card as selected. |
| `onClick` | `(item: IEmailItem) => boolean` | — | Called when the card is clicked. The return value isn't used. |
| `onOpen` | `(item: IEmailItem) => void` | — | Called when the subject is clicked. When omitted, the subject opens `webLink` in a new tab. |
| `onFlagToggle` | `(item: IEmailItem) => void` | — | Makes the flag icon clickable. When omitted, the flag is read-only and hidden for unflagged messages. |
| `onRenderAvatar` | `(from: IEmailAddress \| undefined, displayName: string) => React.ReactNode` | — | Custom sender avatar. |
| `showPreview` | `boolean` | `true` | Shows the preview text. |
| `showCategories` | `boolean` | `true` | Shows category chips. |
| `locale` | `string` | Browser language | Locale used to format the date. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format the date. |
| `dateFormatter` | `(date: Date) => string` | — | Formats `receivedDateTime` (or `sentDateTime`). Overrides `locale` and `timeZone`. |
| `className` | `string` | — | CSS class applied to the card. |

### `EmailCardSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `5` | Number of skeleton cards. |

## Types

### `IEmailItem`

All properties are optional.

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Message identifier, used for `selectedId` and as the list key. |
| `subject` | `string` | Subject line. |
| `preview` | `string` | Preview text. When omitted, the preview is built from `body`. |
| `body` | `string` | Message body, used only to build the preview. |
| `bodyType` | `EmailBodyType` | `'text'` uses `body` as-is for the preview; otherwise HTML tags are removed. |
| `from` | `IEmailAddress` | Sender. |
| `toRecipients`, `ccRecipients`, `bccRecipients`, `replyTo` | `IEmailAddress[]` | Not displayed; carried with the item. |
| `receivedDateTime` | `string \| Date` | Date shown on the card. |
| `sentDateTime` | `string \| Date` | Shown when `receivedDateTime` is missing. |
| `isRead` | `boolean` | `true` removes the unread treatment. |
| `isDraft` | `boolean` | Shows the draft icon and the "Draft" sender label. |
| `isReply` | `boolean` | Shows the reply icon. |
| `isForward` | `boolean` | Shows the forward icon. |
| `flagStatus` | `EmailFlagStatus` | Follow-up flag state. Defaults to `'notFlagged'`. |
| `hasAttachments` | `boolean` | Shows the attachment icon. |
| `attachments` | `IEmailAttachment[]` | A non-empty list also shows the attachment icon. |
| `importance` | `EmailImportance` | `'high'` and `'low'` show an icon. |
| `categories` | `string[]` | Category chips. |
| `conversationId`, `internetMessageId` | `string` | Not displayed; carried with the item. |
| `webLink` | `string` | Opened when the subject is clicked and no `onOpen` is set. |

### `IEmailAddress`

| Property | Type | Description |
| --- | --- | --- |
| `address` | `string` | **Required.** SMTP address. |
| `name` | `string` | Display name. |
| `imageUrl` | `string` | Avatar image URL. |

### `IEmailAttachment`

| Property | Type | Description |
| --- | --- | --- |
| `name` | `string` | **Required.** File name. |
| `id` | `string` | Attachment identifier. |
| `contentType` | `string` | MIME type. |
| `size` | `number` | Size in bytes. |
| `contentBytes` | `string` | Base64 content. |
| `contentId` | `string` | Content ID for inline images. |
| `isInline` | `boolean` | Whether the attachment is embedded in the body. |

### Union types

| Type | Values |
| --- | --- |
| `EmailImportance` | `'low'`, `'normal'`, `'high'` |
| `EmailBodyType` | `'html'`, `'text'` |
| `EmailFlagStatus` | `'notFlagged'`, `'flagged'`, `'complete'` |
