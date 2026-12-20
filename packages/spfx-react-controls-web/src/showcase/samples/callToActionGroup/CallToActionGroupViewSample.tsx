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
    id: 'cta-more',
    type: 'link',
    label: 'Learn more',
    url: 'https://learn.microsoft.com/sharepoint/',
  },
];

/** Read-only group: buttons forward actionId to the host resolver. */
export const CallToActionGroupViewSample: React.FC = () => (
  <CallToActionGroup
    items={VIEW_ITEMS}
    onAction={(actionId) => console.info('[showcase] onAction', actionId)}
  />
);