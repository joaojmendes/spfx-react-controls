import * as React from 'react';
// Explicit focused package entrypoint: consumes only the CallToActionGroup
// slice of the library instead of the root barrel.
import { CallToActionGroup } from '@spteck/spfx-react-controls/call-to-action-group';
import type { ICallToActionItem } from '@spteck/spfx-react-controls/call-to-action-group';
import { Text } from '@fluentui/react-components';

const INITIAL_ITEMS: ICallToActionItem[] = [
  {
    id: 'cta-save',
    type: 'button',
    label: 'Save draft',
    appearance: 'primary',
    size: 'medium',
    // Editing keeps the host-owned actionId; the control never infers it.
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
    type: 'button',
    label: 'Install guide',
    appearance: 'subtle',
    icon: 'fluent:book-open-20-regular',
    // URL navigation for a button renders a semantic anchor in Fluent-button clothing.
    url: 'https://learn.microsoft.com/sharepoint/dev/spfx/toolchain/',
  },
  {
    id: 'cta-toolchain',
    type: 'link',
    label: 'Read the docs',
    url: 'https://learn.microsoft.com/sharepoint/dev/spfx/toolchain/',
    openInNewWindow: true,
  },
];

/** Editable group: host-owned action resolution plus URL navigation. */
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
