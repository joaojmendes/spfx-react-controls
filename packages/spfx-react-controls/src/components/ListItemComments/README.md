# ListItemComments

Shows the comments of a SharePoint list item and lets users post, like, and delete
comments through the SharePoint REST `Comments` API. Use it next to list item forms or
item detail panels.

## Features

- Comment feed with author avatar, relative time ("3 hours ago"), like count, and
  highlighted `@mention` names.
- Composer with a character counter. Post with the button or `Ctrl`/`Cmd` + `Enter`.
- Like and unlike comments; delete comments after a confirmation dialog.
- Loads `numberCommentsPerPage` comments at a time. The next page loads with the
  "Load more" button or automatically when the end of the list scrolls into view.
- Refresh button in the header.
- Highlights one comment, for example the target of a "Go to comment" notification link.
- Shows errors in a dismissible message bar and reports them through `onError`.

## Usage

```tsx
import * as React from 'react';
import { ListItemComments } from '@spteck/spfx-react-controls';

export const ProjectDiscussion: React.FC = () => (
  <ListItemComments
    listId="6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21"
    itemId={12}
    label="Comments"
    currentUserEmail="megan.bowen@contoso.com"
    numberCommentsPerPage={10}
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/list-item-comments`.

### Highlighted comment and sort order

```tsx
import { CommentsSortOrder, ListItemComments } from '@spteck/spfx-react-controls';

const commentId = new URLSearchParams(window.location.search).get('commentId') ?? undefined;

<ListItemComments
  listId="6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21"
  itemId={12}
  highlightedCommentId={commentId}
  sortOrder={CommentsSortOrder.Oldest}
/>;
```

The matching comment is outlined when it is among the loaded comments.
`CommentsSortOrder.Oldest` reverses the order of the comments already loaded.

### Read-only feed

```tsx
<ListItemComments
  listId="6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21"
  itemId={12}
  allowComments={false}
  allowLikes={false}
  allowDelete={false}
/>
```

### Posting from the host

The ref exposes `refresh()` and `addComment(text)`:

```tsx
const commentsRef = React.useRef<IListItemCommentsHandle>(null);

<ListItemComments ref={commentsRef} listId={listId} itemId={itemId} />;

await commentsRef.current?.addComment('Approved for the Q3 budget review.');
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`.
- SharePoint REST calls run as the signed-in user and need no API permission request.
  SharePoint applies the user's permissions, so a delete that the user is not allowed to
  perform fails and is reported through `onError`.

| Request | Delegated permission |
| --- | --- |
| `GET {webUrl}/_api/web/lists(@a1)/GetItemById(@a2)/Comments()?$top={numberCommentsPerPage}`, then `@odata.nextLink` | None (SharePoint REST) |
| `POST {webUrl}/_api/web/lists(@a1)/GetItemById(@a2)/Comments()` | None (SharePoint REST) |
| `POST {webUrl}/_api/web/lists(@a1)/GetItemById(@a2)/Comments(@a3)` with `X-HTTP-Method: DELETE` | None (SharePoint REST) |
| `POST {webUrl}/_api/web/lists(@a1)/GetItemById(@a2)/Comments(@a3)/like` and `/unlike` | None (SharePoint REST) |

- Avatars load from `{webUrl}/_layouts/15/userphoto.aspx` when the `webUrl` or `context`
  prop is set; otherwise they show initials.

## Props

### `ListItemComments`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `listId` | `string` | — | **Required.** GUID of the list that owns the item. |
| `itemId` | `number \| string` | — | **Required.** Id of the list item whose comments are shown. |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `webUrl` | `string` | `pageContext.web.absoluteUrl` | Absolute URL of the site that owns the list. |
| `label` | `string` | localized | Heading shown above the comments. |
| `numberCommentsPerPage` | `5 \| 10 \| 15 \| 20` | `10` | Number of comments fetched per page. |
| `highlightedCommentId` | `string` | — | Id of the comment to outline. |
| `sortOrder` | `CommentsSortOrder` | `CommentsSortOrder.Newest` | Order of the loaded comments. |
| `disabled` | `boolean` | `false` | Disables the composer and every action. |
| `allowComments` | `boolean` | `true` | Shows the composer. |
| `allowLikes` | `boolean` | `true` | Shows the like action. |
| `allowDelete` | `boolean` | `true` | Shows the delete action. |
| `maxLength` | `number` | `2000` | Maximum number of characters accepted by the composer. |
| `currentUserEmail` | `string` | — | Email of the signed-in user, used for the composer avatar. |
| `onCommentAdded` | `(comment: IListItemComment) => void` | — | Called after a comment is posted. |
| `onCommentDeleted` | `(commentId: string) => void` | — | Called after a comment is deleted. |
| `onError` | `(error: Error) => void` | — | Called when loading, posting, deleting, or liking fails. |
| `strings` | `Partial<IListItemCommentsStrings>` | — | Overrides for the localized strings. |
| `className` | `string` | — | Extra class applied to the root element. |
| `style` | `React.CSSProperties` | — | Inline styles applied to the root element. |
| `ref` | `React.Ref<IListItemCommentsHandle>` | — | Imperative handle. |

## Types

### `CommentsSortOrder`

| Member | Value | Description |
| --- | --- | --- |
| `Newest` | `'newest'` | Most recent comment first. |
| `Oldest` | `'oldest'` | Oldest comment first. |

### `IListItemCommentsHandle`

| Member | Type | Description |
| --- | --- | --- |
| `refresh` | `() => Promise<void>` | Reloads the first page of comments. |
| `addComment` | `(text: string) => Promise<void>` | Posts a comment and reloads the list. |

### `IListItemComment`

The shape matches the SharePoint REST `Comments` payload.

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Comment id. |
| `text` | `string` | Comment body. Mentions are stored as `@mention{index}` placeholders. |
| `author` | `IListItemCommentAuthor` | Author `name`, plus optional `email`, `loginName`, `id`, `jobTitle`, and `isActive`. |
| `createdDate` | `string` | ISO creation date. |
| `likeCount` | `number` | Number of likes. |
| `isLikedByUser` | `boolean` | `true` when the current user liked the comment. |
| `mentions` | `IListItemCommentMention[]` | Mentioned users (`name`, `email`, optional `loginName` and `id`). |
| `isReply` | `boolean` | `true` when the comment is a reply. |
| `parentId` | `string` | Id of the parent comment, `"0"` for top-level comments. |
| `replyCount` | `number` | Number of replies. |
| `listId` | `string` | Id of the list that owns the comment. |
| `itemId` | `number` | Id of the item that owns the comment. |
