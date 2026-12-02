import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import { ListItemAttachments, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  MOCK_LIST_ID,
  createListItemAttachmentsMockContext,
} from '../../data/listItemAttachmentsMockContext';

export const ListItemAttachmentsTilesSample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemAttachmentsMockContext(), []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            Project workspace
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            Tiles mode renders every attachment as a Fluent card with a file-type icon and
            hover actions for open, download and delete.
          </TypographyControl>
        </Stack>
        <ListItemAttachments
          context={context}
          listId={MOCK_LIST_ID}
          itemId={12}
          label="Attachments"
          description="Drag files here or browse to attach documents, images and more to this item."
          openAttachmentsInNewWindow
        />
      </Stack>
    </Card>
  );
};
