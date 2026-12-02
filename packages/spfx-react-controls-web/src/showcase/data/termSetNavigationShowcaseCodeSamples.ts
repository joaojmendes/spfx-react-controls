export const termSetNavigationBasicCode = `import { useState } from 'react';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import {
  TermSetNavigation,
  type TermSetNavigationTerm,
} from '@spteck/spfx-react-controls';

export const TermSetNavigationDemo = () => {
  const [selected, setSelected] = useState<TermSetNavigationTerm>();

  return (
    <TermSetNavigation
      termSetId="289180a0-4a8b-4f08-ae6e-ea3fb1b669e2"
      label="Navigation"
      showContextMenu
      contextMenuItems={[
        { key: 'add', text: 'Add', icon: <AddRegular /> },
        { key: 'edit', text: 'Edit', icon: <EditRegular /> },
        { key: 'remove', text: 'Remove', icon: <DeleteRegular /> },
      ]}
      onSelected={setSelected}
      onSelectedTermAction={(term, action) =>
        console.log(action, term.id, selected?.id)
      }
    />
  );
};`;
