import * as React from 'react';
import {
  CallToActionGroup,
  type ICallToActionItem,
} from '@spteck/spfx-react-controls';
import { Text } from '@fluentui/react-components';

const INITIAL_ITEMS: ICallToActionItem[] = [
  {
    id: 'cta-save',
    type: 'button',
    label: 'Save draft',
    appearance: 'primary',
    size: 'medium',
    actionId: 'save-draft',
  },
  {
    id: 'cta-preview',
    type: 'button',
    label: 'Preview',
    appearance: 'outline',
    size: 'medium',
    icon: 'fluent:eye-20-regular',
    actionId: 'preview',
  },
  {
    id: 'cta-docs',
    type: 'link',
    label: 'Read the docs',
    url: 'https://learn.microsoft.com/sharepoint/dev/spfx/toolchain/',
    openInNewWindow: true,
  },
];

/** Editable group: add/edit/remove chrome with host-owned action resolution. */
export const CallToActionGroupEditableSample: React.FC = () => {
  const [items, setItems] = React.useState<ICallToActionItem[]>(INITIAL_ITEMS);
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <CallToActionGroup
        items={items}
        editable
        onChange={setItems}
        onAction={(actionId) => setLastAction(actionId)}
      />
      {lastAction ? <Text size={200}>Last action: {lastAction}</Text> : null}
    </div>
  );
};