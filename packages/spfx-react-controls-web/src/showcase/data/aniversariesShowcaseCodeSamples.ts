export const aniversariesCodeSamples = {
  basic: `import { Aniversaries } from '@spteck/spfx-react-controls';
import type { IAniversaryItem } from '@spteck/spfx-react-controls';

const items: IAniversaryItem[] = [
  {
    id: 'av-001',
    displayName: 'Sophie Leclerc',
    anniversaryDate: '2015-06-10',
    startDate: '2015-06-10',
    jobTitle: 'Senior Software Engineer',
    department: 'Engineering',
  },
  {
    id: 'av-002',
    displayName: 'Carlos Ruiz',
    anniversaryDate: '2018-06-15',
    startDate: '2018-06-15',
    jobTitle: 'Product Manager',
    department: 'Product',
  },
  // more items...
];

<Aniversaries items={items} />`,

  withHeader: `import { Aniversaries } from '@spteck/spfx-react-controls';
import type { IAniversaryItem } from '@spteck/spfx-react-controls';

<Aniversaries
  items={items}
  title="Work Anniversaries"
  description="Celebrate your colleagues' milestones"
  onViewAll={() => void('View all clicked')}
/>`,

  withActions: `import { Aniversaries } from '@spteck/spfx-react-controls';
import type { IAniversaryItem } from '@spteck/spfx-react-controls';
import { useState, useCallback } from 'react';

const [lastCongratulated, setLastCongratulated] = useState<string>();

const handleCongratulate = useCallback((item: IAniversaryItem) => {
  setLastCongratulated(item.displayName);
  // e.g. open a Teams chat or send a congratulatory message
}, []);

const handleItemClick = useCallback((item: IAniversaryItem) => {
  void('Clicked:', item.displayName);
}, []);

<Aniversaries
  items={items}
  title="Work Anniversaries"
  onCongratulate={handleCongratulate}
  onItemClick={handleItemClick}
/>`,

  customOptions: `import { Aniversaries } from '@spteck/spfx-react-controls';

// Hide extra metadata — great for compact side panels
<Aniversaries
  items={items}
  title="Work Anniversaries"
  showDetails={false}
  showDate={false}
  showYears={false}
  showNextUpBadge={false}
  highlightFirst={false}
/>`,

  loading: `import { Aniversaries } from '@spteck/spfx-react-controls';

// Show a spinner while fetching data from your API
<Aniversaries
  items={[]}
  title="Work Anniversaries"
  loading
/>`,

  empty: `import { Aniversaries } from '@spteck/spfx-react-controls';

// Customise the message shown when no items are available
<Aniversaries
  items={[]}
  title="Work Anniversaries"
  emptyMessage="No upcoming work anniversaries."
/>`,
};
