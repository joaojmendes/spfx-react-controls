import * as React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { listItemAttachmentsProps } from '../data/componentProps';
import { ListItemAttachmentsTilesSample } from '../samples/listItemAttachments/ListItemAttachmentsTilesSample';
import { ListItemAttachmentsListSample } from '../samples/listItemAttachments/ListItemAttachmentsListSample';
import { ListItemAttachmentsNewItemSample } from '../samples/listItemAttachments/ListItemAttachmentsNewItemSample';
import tilesCode from '../samples/listItemAttachments/ListItemAttachmentsTilesSample.tsx.raw';
import listCode from '../samples/listItemAttachments/ListItemAttachmentsListSample.tsx.raw';
import newItemCode from '../samples/listItemAttachments/ListItemAttachmentsNewItemSample.tsx.raw';

export const ListItemAttachmentsShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="ListItemAttachments"
      description="List, upload and remove the attachments of a SharePoint list item with Fluent UI 9 tiles or compact lists. Built on the SharePoint REST API through context.spHttpClient, so it works in SharePoint, Microsoft Teams and Outlook."
    />

    <ShowcaseSection
      title="Tiles with hover actions"
      description="File-type icons, size metadata and Fluent hover actions for open, download and delete. Deletions are confirmed in a dialog before the attachment is recycled."
      properties={listItemAttachmentsProps}
      code={tilesCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemAttachmentsTilesSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Compact list mode"
      description="AttachmentsDisplayMode.DetailsListCompact renders name, size and last-modified columns for dense layouts."
      code={listCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemAttachmentsListSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="New item flow with staged uploads"
      description="Omit itemId to stage files locally, then call uploadAttachments(itemId) through the imperative handle once the item exists."
      code={newItemCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemAttachmentsNewItemSample />
    </ShowcaseSection>
  </Stack>
);
