/* EventMiniList Showcase — Code Samples */

export const eventMiniListBasicCode = `import { EventMiniList } from '@spteck/spfx-react-controls';

<EventMiniList
  title="Upcoming Events"
  items={[
    {
      id: '1',
      title: 'SharePoint Hackathon 2026',
      startDate: new Date('2026-09-15T09:00:00'),
      endDate: new Date('2026-09-15T18:00:00'),
    },
    {
      id: '2',
      title: 'Microsoft Build 2026',
      startDate: new Date('2026-05-20T09:00:00'),
      endDate: new Date('2026-05-22T17:00:00'),
    },
    {
      id: '3',
      title: 'Weekly Team Sync',
      startDate: new Date('2026-07-14T10:00:00'),
      endDate: new Date('2026-07-14T10:30:00'),
    },
  ]}
/>`;

export const eventMiniListEmptyCode = `import { EventMiniList } from '@spteck/spfx-react-controls';

<EventMiniList
  items={[]}
  emptyStateTitle="No upcoming events"
  emptyStateDescription="When you add an event, it will show here where your readers can see it."
/>`;

export const eventMiniListClickableCode = `import { EventMiniList, IEventItem } from '@spteck/spfx-react-controls';

<EventMiniList
  title="Events"
  items={events}
  onClick={(item: IEventItem) => window.open(item.linkUrl, '_blank')}
/>`;

export const eventMiniCardCode = `import { EventMiniCard } from '@spteck/spfx-react-controls';

// With image thumbnail
<EventMiniCard
  item={{
    title: 'SharePoint Hackathon 2026',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-15T18:00:00'),
    imageUrl: 'https://picsum.photos/seed/spconf/90/90',
  }}
  linkUrl="https://example.com/event"
/>

// Without image — shows date badge
<EventMiniCard
  item={{
    title: 'Weekly Team Sync',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
  }}
/>`;

export const eventMiniListWithImagesCode = `import { EventMiniList } from '@spteck/spfx-react-controls';

<EventMiniList
  title="Upcoming Events"
  items={[
    {
      id: '1',
      title: 'SharePoint Hackathon 2026',
      startDate: new Date('2026-09-15T09:00:00'),
      endDate: new Date('2026-09-15T18:00:00'),
      imageUrl: 'https://picsum.photos/seed/spconf/90/90',
    },
    {
      id: '2',
      title: 'Microsoft Build 2026',
      startDate: new Date('2026-05-20T09:00:00'),
      endDate: new Date('2026-05-22T17:00:00'),
      imageUrl: 'https://picsum.photos/seed/msbuild/90/90',
    },
    {
      id: '3',
      title: 'Weekly Team Sync',
      startDate: new Date('2026-07-14T10:00:00'),
      endDate: new Date('2026-07-14T10:30:00'),
    },
  ]}
/>`;

