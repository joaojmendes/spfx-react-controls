import * as React from 'react';
import { Button, Card, tokens } from '@fluentui/react-components';
import {
  ListItemAttachments,
  Stack,
  TypographyControl,
  type IListItemAttachmentsHandle,
} from '@spteck/spfx-react-controls';
import {
  MOCK_LIST_ID,
  createListItemAttachmentsMockContext,
} from '../../data/listItemAttachmentsMockContext';

export const ListItemAttachmentsNewItemSample = (): React.ReactElement => {
  const context = React.useMemo(() => createListItemAttachmentsMockContext([]), []);
  const attachmentsRef = React.useRef<IListItemAttachmentsHandle>(null);
  const [savedItemId, setSavedItemId] = React.useState<number | undefined>(undefined);

  const handleSave = React.useCallback(async () => {
    const newItemId = 12;
    await attachmentsRef.current?.uploadAttachments(newItemId);
    setSavedItemId(newItemId);
  }, []);

  return (
    <Card appearance="outline" size="large" style={{ width: '100%' }}>
      <Stack direction="vertical" gap="m">
        <Stack direction="vertical" gap="xs">
          <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
            New item flow
          </TypographyControl>
          <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground3}>
            Without an <code>itemId</code> the control stages files locally. Saving the form
            calls <code>uploadAttachments(itemId)</code> through the imperative handle.
          </TypographyControl>
        </Stack>
        <ListItemAttachments
          ref={attachmentsRef}
          context={context}
          listId={MOCK_LIST_ID}
          label="Attachments"
          description="Pick the files now — they are uploaded when the item is saved."
        />
        <Stack direction="horizontal" gap="s" alignItems="center">
          <Button appearance="primary" onClick={() => void handleSave()}>
            Save item
          </Button>
          {savedItemId !== undefined && (
            <TypographyControl as="span" fontSize="s" color={tokens.colorNeutralForeground3}>
              Item {savedItemId} saved — pending files uploaded.
            </TypographyControl>
          )}
        </Stack>
      </Stack>
    </Card>
  );
};
