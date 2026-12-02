# Aniversaries

A compact list of upcoming employee work anniversaries with avatar, name, job details, date and
years of service. Use it in intranet home pages and team sites to celebrate colleagues. The
component name is spelled `Aniversaries`.

## Features

- Sorts entries by their next anniversary date (from `today`) and shows up to `maxItems` rows.
- Calculates years of service from `startDate`, or uses `yearsOfService` when provided.
- Highlights the first row with a gradient, confetti and a "Next up" badge.
- Optional congratulate action per row and a "view all" action in the header.
- Rows become focusable buttons when `onItemClick` is set (Enter and Space activate them).
- Loading and empty states.
- Dates formatted with `Intl.DateTimeFormat` and `locale`. Built-in labels follow
  `LocalizationProvider` when present (English by default).

## Usage

```tsx
import { Aniversaries, type IAniversaryItem } from '@spteck/spfx-react-controls';

const items: IAniversaryItem[] = [
  {
    id: 'av-001',
    displayName: 'Megan Bowen',
    anniversaryDate: '2015-06-10',
    startDate: '2015-06-10',
    jobTitle: 'Marketing Manager',
    department: 'Marketing',
    photoUrl: '/_layouts/15/userphoto.aspx?size=M&accountname=MeganB@contoso.com',
  },
  {
    id: 'av-002',
    displayName: 'Alex Wilber',
    anniversaryDate: '2019-06-15',
    yearsOfService: 7,
    jobTitle: 'Marketing Assistant',
    department: 'Marketing',
  },
];

<Aniversaries items={items} description="Celebrate your colleagues' milestones" />;
```

Also available from the focused entry point `@spteck/spfx-react-controls/anniversaries`.

### Actions

```tsx
<Aniversaries
  items={items}
  title="Work anniversaries"
  onItemClick={(item) => console.log(`Open profile of ${item.displayName}`)}
  onCongratulate={(item) => console.log(`Congratulate ${item.displayName}`)}
  onViewAll={() => window.open('https://contoso.sharepoint.com/sites/hr/SitePages/Anniversaries.aspx')}
/>
```

### Compact variant

```tsx
<Aniversaries
  items={items}
  maxItems={3}
  showDetails={false}
  showDate={false}
  highlightFirst={false}
  showNextUpBadge={false}
/>
```

## Props

### `Aniversaries`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly IAniversaryItem[]` | — | **Required.** Anniversary entries. Entries with an invalid `anniversaryDate` are skipped. |
| `title` | `React.ReactNode` | `'Work anniversaries'` | Heading above the list. Pass an empty string to hide it. |
| `description` | `React.ReactNode` | — | Supporting text below the heading. |
| `maxItems` | `number` | `5` | Maximum number of rows. |
| `sortByUpcoming` | `boolean` | `true` | Sorts entries by their next anniversary date. When `false`, the input order is kept. |
| `highlightFirst` | `boolean` | `true` | Applies the gradient and confetti treatment to the first row. |
| `showNextUpBadge` | `boolean` | `true` | Shows the "Next up" badge on the highlighted first row. |
| `showDetails` | `boolean` | `true` | Shows the job title and department. |
| `showDate` | `boolean` | `true` | Shows the next anniversary date. |
| `showYears` | `boolean` | `true` | Shows the years-of-service badge when years can be determined. |
| `showCongratulateAction` | `boolean` | `true` | Shows the congratulate icon button when `onCongratulate` is set. |
| `loading` | `boolean` | `false` | Shows a spinner instead of the rows. |
| `emptyMessage` | `React.ReactNode` | `'No upcoming work anniversaries.'` | Text shown when there are no rows. |
| `locale` | `string` | browser locale | BCP 47 locale for the date format. |
| `today` | `Date` | `new Date()` | Reference date for the next-occurrence calculation. Useful for tests. |
| `rowClassName` | `string` | — | Extra class on every row. |
| `onItemClick` | `(item: IAniversaryItem) => void` | — | Called when a row is clicked or activated with the keyboard. |
| `onCongratulate` | `(item: IAniversaryItem) => void` | — | Called by the congratulate icon button. |
| `onViewAll` | `() => void` | — | Shows an arrow button in the header that calls this handler. |
| `viewAllAriaLabel` | `string` | `'View all anniversaries'` | Accessible label and tooltip of the header button. |
| `getCongratulateAriaLabel` | `(item: IAniversaryItem) => string` | `'Congratulate {displayName}'` | Builds the accessible label and tooltip of the congratulate button. |

`className` is part of `IAniversariesProps` but is currently not applied to the root element.

## Types

### `IAniversaryItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Stable key. |
| `displayName` | `string` | — | **Required.** Employee name, also used for the avatar initials. |
| `anniversaryDate` | `Date \| string` | — | **Required.** Date whose month and day define the anniversary. `YYYY-MM-DD` strings are read as local dates. |
| `startDate` | `Date \| string` | — | Employment start date, used to calculate years of service. |
| `yearsOfService` | `number` | — | Explicit years of service. Takes precedence over `startDate`. |
| `jobTitle` | `string` | — | Job title. |
| `department` | `string` | — | Department. |
| `photoUrl` | `string` | — | Avatar image URL. |
| `data` | `unknown` | — | Custom data returned unchanged in callbacks. |

`IAnniversaryItem` and `IAnniversariesProps` are exported as correctly spelled aliases of
`IAniversaryItem` and `IAniversariesProps`.
