import * as React from 'react';
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Textarea,
  Tooltip,
} from '@fluentui/react-components';
import {
  ArrowSyncRegular,
  ChatRegular,
  CommentRegular,
  DeleteRegular,
  DismissRegular,
  SendRegular,
  ThumbLikeFilled,
  ThumbLikeRegular,
} from '@fluentui/react-icons';
import { useListItemCommentsStrings } from '../../hooks/useLocalizationStrings';
import {
  CommentsSortOrder,
  type IListItemComment,
  type IListItemCommentsHandle,
  type IListItemCommentsProps,
  type IListItemCommentsStrings,
} from './IListItemCommentsProps';
import { useListItemComments } from './useListItemComments';
import { useListItemCommentsStyles } from './useListItemCommentsStyles';

const DEFAULT_MAX_LENGTH = 2000;

/** Replaces `{0}`, `{1}`, … placeholders in a localized string. */
const format = (template: string, ...values: Array<string | number>): string =>
  values.reduce<string>(
    (result, value, index) => result.replace(new RegExp(`\\{${index}\\}`, 'g'), String(value)),
    template,
  );

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
  ['second', 1],
];

/** Formats an ISO date as a localized relative time ("3 hours ago"). */
export const formatRelativeTime = (value: string, locale?: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const deltaSeconds = (date.getTime() - Date.now()) / 1000;
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  for (const [unit, seconds] of RELATIVE_UNITS) {
    if (Math.abs(deltaSeconds) >= seconds || unit === 'second') {
      return formatter.format(Math.round(deltaSeconds / seconds), unit);
    }
  }

  return '';
};

/** Builds the SharePoint user photo URL for an account. */
export const buildUserPhotoUrl = (webUrl: string, account: string): string =>
  webUrl && account
    ? `${webUrl.replace(/\/$/, '')}/_layouts/15/userphoto.aspx?size=M&accountname=${encodeURIComponent(
        account,
      )}`
    : '';

/** Returns the initials of a display name, used as avatar fallback. */
export const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

/**
 * Splits a comment body into plain text and mention segments.
 *
 * SharePoint stores mentions as `@mention{index}` placeholders that map to the
 * `mentions` array of the comment.
 */
export const splitCommentText = (
  text: string,
  mentions: IListItemComment['mentions'],
): Array<{ type: 'text' | 'mention'; value: string }> => {
  const pattern = /@mention\{(\d+)\}/g;
  const segments: Array<{ type: 'text' | 'mention'; value: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const mention = mentions?.[Number(match[1])];
    segments.push({ type: 'mention', value: mention?.name ?? match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments;
};

/**
 * Lists, posts, likes and deletes the comments of a SharePoint list item.
 *
 * Built with Fluent UI 9 and the SharePoint REST `Comments` API, so it works in
 * SharePoint, Microsoft Teams and Outlook without extra permissions.
 *
 * @example
 * ```tsx
 * <ListItemComments listId="b1f2…" itemId={42} label="Comments" />
 * ```
 */
export const ListItemComments = React.forwardRef<
  IListItemCommentsHandle,
  IListItemCommentsProps
>((props, ref) => {
  const {
    context,
    listId,
    itemId,
    webUrl,
    label,
    numberCommentsPerPage = 10,
    highlightedCommentId,
    sortOrder = CommentsSortOrder.Newest,
    disabled = false,
    allowComments = true,
    allowLikes = true,
    allowDelete = true,
    maxLength = DEFAULT_MAX_LENGTH,
    currentUserEmail,
    onCommentAdded,
    onCommentDeleted,
    onError,
    strings: stringOverrides,
    className,
    style,
  } = props;

  const styles = useListItemCommentsStyles();
  const libraryStrings = useListItemCommentsStrings();
  const strings: IListItemCommentsStrings = React.useMemo(
    () => ({ ...libraryStrings, ...stringOverrides }),
    [libraryStrings, stringOverrides],
  );

  const {
    comments,
    isLoading,
    isLoadingMore,
    isBusy,
    hasMore,
    error,
    reload,
    loadMore,
    addComment,
    deleteComment,
    toggleLike,
    clearError,
  } = useListItemComments({
    context,
    listId,
    itemId,
    webUrl,
    numberCommentsPerPage,
    onCommentAdded,
    onCommentDeleted,
    onError,
  });

  const [draft, setDraft] = React.useState('');
  const [pendingDelete, setPendingDelete] = React.useState<IListItemComment | undefined>();
  const sentinelRef = React.useRef<HTMLDivElement>(null);

  const absoluteWebUrl = React.useMemo(
    () => webUrl ?? context?.pageContext?.web?.absoluteUrl ?? '',
    [webUrl, context],
  );

  React.useImperativeHandle(
    ref,
    () => ({
      refresh: reload,
      addComment: async (text: string) => {
        await addComment(text);
      },
    }),
    [reload, addComment],
  );

  const orderedComments = React.useMemo(() => {
    if (sortOrder === CommentsSortOrder.Oldest) {
      return [...comments].reverse();
    }
    return comments;
  }, [comments, sortOrder]);

  const canSubmit = draft.trim().length > 0 && !isBusy && !disabled;

  const handleDraftInput = React.useCallback(
    (event: React.FormEvent<HTMLTextAreaElement>) => {
      setDraft(event.currentTarget.value);
    },
    [],
  );

  const handleSubmit = React.useCallback(async () => {
    if (!canSubmit) {
      return;
    }
    const text = draft;
    setDraft('');
    await addComment(text);
  }, [canSubmit, draft, addComment]);

  const confirmDelete = React.useCallback(async () => {
    const target = pendingDelete;
    setPendingDelete(undefined);
    if (target) {
      await deleteComment(target.id);
    }
  }, [pendingDelete, deleteComment]);

  // Infinite scroll: fetch the next page when the sentinel becomes visible.
  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMore();
        }
      },
      { rootMargin: '120px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const renderAvatar = (name: string, account: string | undefined, className: string) => {
    const photo = account ? buildUserPhotoUrl(absoluteWebUrl, account) : '';
    return (
      <Avatar
        className={className}
        name={name}
        initials={getInitials(name) || undefined}
        image={photo ? { src: photo } : undefined}
        size={32}
        color="colorful"
      />
    );
  };

  const renderComment = (comment: IListItemComment) => {
    const isHighlighted = Boolean(highlightedCommentId) && highlightedCommentId === comment.id;
    const segments = splitCommentText(comment.text, comment.mentions);
    const likeCount = comment.likeCount ?? 0;

    return (
      <div
        key={comment.id}
        className={`${styles.comment} ${isHighlighted ? styles.commentHighlighted : ''}`}
        data-comment-id={comment.id}
      >
        {renderAvatar(
          comment.author?.name ?? '',
          comment.author?.email ?? comment.author?.loginName,
          styles.commentAvatar,
        )}
        <div className={styles.commentBody}>
          <div className={styles.commentHeader}>
            <span className={styles.commentAuthor}>{comment.author?.name}</span>
            <span className={styles.commentMeta}>
              {formatRelativeTime(comment.createdDate)}
            </span>
          </div>
          <div className={styles.commentText}>
            {segments.map((segment, index) =>
              segment.type === 'mention' ? (
                <span key={index} className={styles.commentMention}>
                  @{segment.value}
                </span>
              ) : (
                <React.Fragment key={index}>{segment.value}</React.Fragment>
              ),
            )}
          </div>
          <div className={styles.commentActions}>
            {allowLikes && (
              <Tooltip
                content={comment.isLikedByUser ? strings.unlikeComment : strings.likeComment}
                relationship="label"
              >
                <Button
                  appearance="subtle"
                  size="small"
                  disabled={disabled || isBusy}
                  className={comment.isLikedByUser ? styles.likeButtonActive : styles.likeButton}
                  icon={comment.isLikedByUser ? <ThumbLikeFilled /> : <ThumbLikeRegular />}
                  aria-label={comment.isLikedByUser ? strings.unlikeComment : strings.likeComment}
                  aria-pressed={Boolean(comment.isLikedByUser)}
                  onClick={() => void toggleLike(comment)}
                >
                  {likeCount > 0 ? likeCount : undefined}
                </Button>
              </Tooltip>
            )}
            {allowDelete && (
              <Tooltip content={strings.deleteComment} relationship="label">
                <Button
                  appearance="subtle"
                  size="small"
                  disabled={disabled || isBusy}
                  icon={<DeleteRegular />}
                  aria-label={strings.deleteComment}
                  onClick={() => setPendingDelete(comment)}
                />
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')} style={style}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <CommentRegular />
          <span>{label ?? strings.commentsLabel}</span>
          {comments.length > 0 && (
            <Badge className={styles.countBadge} appearance="tint" size="small" color="brand">
              {format(strings.commentCount, comments.length)}
            </Badge>
          )}
        </div>
        <div className={styles.headerActions}>
          <Tooltip content={strings.refresh} relationship="label">
            <Button
              appearance="subtle"
              size="small"
              icon={<ArrowSyncRegular />}
              aria-label={strings.refresh}
              disabled={isLoading || isBusy}
              onClick={() => void reload()}
            />
          </Tooltip>
        </div>
      </div>

      {error && (
        <MessageBar className={styles.messageBar} intent="error">
          <MessageBarBody>
            <MessageBarTitle>{strings.errorTitle}</MessageBarTitle>
            {error.message}
          </MessageBarBody>
          <Button
            appearance="transparent"
            size="small"
            icon={<DismissRegular />}
            aria-label={strings.dismiss}
            onClick={clearError}
          />
        </MessageBar>
      )}

      {allowComments && (
        <div className={styles.composer}>
          {renderAvatar('', currentUserEmail, styles.composerAvatar)}
          <div className={styles.composerBody}>
            <Textarea
              value={draft}
              placeholder={strings.composerPlaceholder}
              aria-label={strings.composerLabel}
              resize="vertical"
              rows={2}
              maxLength={maxLength}
              disabled={disabled || isBusy}
              onInput={handleDraftInput}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
            />
            <div className={styles.composerFooter}>
              <span className={styles.composerHint}>
                {format(strings.composerHint, draft.length, maxLength)}
              </span>
              <Button
                appearance="primary"
                size="small"
                icon={isBusy ? <Spinner size="tiny" /> : <SendRegular />}
                disabled={!canSubmit}
                onClick={() => void handleSubmit()}
              >
                {strings.postComment}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.list} role="list" aria-label={strings.commentsLabel}>
        {isLoading ? (
          <div className={styles.spinner}>
            <Spinner size="small" label={strings.loading} />
          </div>
        ) : orderedComments.length === 0 ? (
          <div className={styles.placeholder}>
            <div className={styles.placeholderIcon}>
              <ChatRegular fontSize={24} />
            </div>
            <span className={styles.placeholderTitle}>{strings.placeholderTitle}</span>
            <span className={styles.placeholderDescription}>
              {strings.placeholderDescription}
            </span>
          </div>
        ) : (
          orderedComments.map(renderComment)
        )}
      </div>

      {hasMore && !isLoading && (
        <div className={styles.loadMore}>
          {isLoadingMore ? (
            <Spinner size="tiny" label={strings.loadingMore} />
          ) : (
            <Button appearance="subtle" size="small" onClick={() => void loadMore()}>
              {strings.loadMore}
            </Button>
          )}
        </div>
      )}
      <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />

      <Dialog
        open={Boolean(pendingDelete)}
        onOpenChange={(_event, data) => {
          if (!data.open) {
            setPendingDelete(undefined);
          }
        }}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{strings.deleteDialogTitle}</DialogTitle>
            <DialogContent>{strings.deleteDialogMessage}</DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={() => setPendingDelete(undefined)}>
                {strings.deleteDialogCancel}
              </Button>
              <Button appearance="primary" onClick={() => void confirmDelete()}>
                {strings.deleteDialogConfirm}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
});

ListItemComments.displayName = 'ListItemComments';

export default ListItemComments;
