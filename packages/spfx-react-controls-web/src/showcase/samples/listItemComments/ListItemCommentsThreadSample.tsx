import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import { ListItemComments, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  MOCK_COMMENTS_LIST_ID,
  createListItemCommentsMockContext,
} from '../../data/listItemCommentsMockContext';

export const ListItemCommentsThreadSample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemCommentsMockContext(), []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            Project discussion
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            Post, like and delete comments on a list item. Mentions render as highlighted
            chips and timestamps use relative formatting.
          </TypographyControl>
        </Stack>
        <ListItemComments
          context={context}
          listId={MOCK_COMMENTS_LIST_ID}
          itemId={12}
          label="Comments"
          currentUserEmail="you@contoso.com"
          numberCommentsPerPage={10}
        />
      </Stack>
    </Card>
  );
};
