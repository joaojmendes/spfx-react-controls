import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import {
  CommentsSortOrder,
  ListItemComments,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import {
  MOCK_COMMENTS_LIST_ID,
  createListItemCommentsMockContext,
} from '../../data/listItemCommentsMockContext';

export const ListItemCommentsHighlightedSample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemCommentsMockContext(), []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            Highlighted comment
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            Pass <code>highlightedCommentId</code> to deep-link from a notification. The
            matching comment is scrolled into view and outlined, and the feed is ordered
            oldest first.
          </TypographyControl>
        </Stack>
        <ListItemComments
          context={context}
          listId={MOCK_COMMENTS_LIST_ID}
          itemId={12}
          label="Comments"
          highlightedCommentId="2"
          sortOrder={CommentsSortOrder.Oldest}
          currentUserEmail="you@contoso.com"
        />
      </Stack>
    </Card>
  );
};
