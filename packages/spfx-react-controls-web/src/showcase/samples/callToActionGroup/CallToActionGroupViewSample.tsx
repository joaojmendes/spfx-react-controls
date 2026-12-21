import * as React from 'react';
import {
  CallToActionGroup,
  type ICallToActionItem,
} from '@spteck/spfx-react-controls';

const VIEW_ITEMS: ICallToActionItem[] = [
  {
    id: 'cta-buy',
    type: 'button',
    label: 'Buy now',
    appearance: 'primary',
    size: 'medium',
    actionId: 'buy',
  },
  {
    id: 'cta-guide',
    type: 'button',
    label: 'Read the guide',
    appearance: 'outline',
    size: 'medium',
    icon: 'fluent:book-question-mark-20-regular',
    // A button can navigate: rendered as a semantic anchor, never a host action.
    url: 'https://learn.microsoft.com/sharepoint/dev/spfx/toolchain/',
  },
  {
    id: 'cta-more',
    type: 'link',
    label: 'Learn more',
    url: 'https://learn.microsoft.com/sharepoint/',
  },
];

/**
 * Read-only group: buttons with a host `actionId` forward the opaque id to
 * the resolver (never derived from the id or URL); items with a `url` —
 * including the button-styled one — navigate via semantic anchors.
 */
export const CallToActionGroupViewSample: React.FC = () => (
  <CallToActionGroup
    items={VIEW_ITEMS}
    onAction={(actionId) => console.info('[showcase] onAction', actionId)}
  />
);
