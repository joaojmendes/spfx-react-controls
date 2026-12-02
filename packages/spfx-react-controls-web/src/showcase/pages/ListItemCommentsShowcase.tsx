import * as React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { listItemCommentsProps } from '../data/componentProps';
import { ListItemCommentsThreadSample } from '../samples/listItemComments/ListItemCommentsThreadSample';
import { ListItemCommentsReadOnlySample } from '../samples/listItemComments/ListItemCommentsReadOnlySample';
import { ListItemCommentsHighlightedSample } from '../samples/listItemComments/ListItemCommentsHighlightedSample';
import threadCode from '../samples/listItemComments/ListItemCommentsThreadSample.tsx.raw';
import readOnlyCode from '../samples/listItemComments/ListItemCommentsReadOnlySample.tsx.raw';
import highlightedCode from '../samples/listItemComments/ListItemCommentsHighlightedSample.tsx.raw';

export const ListItemCommentsShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="ListItemComments"
      description="A modern comment thread for any SharePoint list item: composer with character counter, mention chips, likes, deletion with confirmation and infinite scroll. Built on the SharePoint REST Comments API through context.spHttpClient, so it works in SharePoint, Microsoft Teams and Outlook."
    />

    <ShowcaseSection
      title="Full comment thread"
      description="Post, like and delete comments. Mentions are stored as @mention placeholders and rendered as highlighted chips, while timestamps use relative formatting."
      properties={listItemCommentsProps}
      code={threadCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemCommentsThreadSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Read-only feed"
      description="Set allowComments, allowLikes and allowDelete to false for audit trails and announcement feeds. Pagination and refresh stay available."
      code={readOnlyCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemCommentsReadOnlySample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Deep link to a comment"
      description="highlightedCommentId scrolls the matching comment into view and outlines it — useful when linking from a notification. sortOrder controls the feed direction."
      code={highlightedCode}
      previewStyle={{ width: '100%' }}
    >
      <ListItemCommentsHighlightedSample />
    </ShowcaseSection>
  </Stack>
);
