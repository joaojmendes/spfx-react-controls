import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import {
  AttachmentsDisplayMode,
  ListItemAttachments,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import {
  MOCK_LIST_ID,
  createListItemAttachmentsMockContext,
} from '../../data/listItemAttachmentsMockContext';

export const ListItemAttachmentsListSample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemAttachmentsMockContext(), []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            Compact list
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            The list modes expose name, size and last-modified columns — ideal for dense
            forms and property panes.
          </TypographyControl>
        </Stack>
        <ListItemAttachments
          context={context}
          listId={MOCK_LIST_ID}
          itemId={12}
          displayMode={AttachmentsDisplayMode.DetailsListCompact}
          openAttachmentsInNewWindow
        />
      </Stack>
    </Card>
  );
};
