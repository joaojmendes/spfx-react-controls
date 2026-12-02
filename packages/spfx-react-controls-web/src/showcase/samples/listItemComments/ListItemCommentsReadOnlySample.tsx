import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import { ListItemComments, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  MOCK_COMMENTS_LIST_ID,
  createListItemCommentsMockContext,
} from '../../data/listItemCommentsMockContext';

export const ListItemCommentsReadOnlySample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemCommentsMockContext(), []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            Read-only feed
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            Disable the composer, likes and deletion for audit or announcement scenarios.
            The feed still paginates and refreshes.
          </TypographyControl>
        </Stack>
        <ListItemComments
          context={context}
          listId={MOCK_COMMENTS_LIST_ID}
          itemId={12}
          label="Activity"
          allowComments={false}
          allowLikes={false}
          allowDelete={false}
          numberCommentsPerPage={5}
        />
      </Stack>
    </Card>
  );
};
