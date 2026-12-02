# Carousel

A horizontally scrollable carousel for images, cards, or any JSX content. Built on embla-carousel with navigation controls and a title bar.

## Import

```tsx
import { Carousel } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/carousel`.

## Props

### ICarouselProps (extends IBaseProps)

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | `JSX.Element[]` | Yes | — | Array of items to display in the carousel. Each item is rendered in its own slide |
| title | `string` | No | — | Title displayed above the carousel. Also used as the carousel's accessible label |
| className | `string` | No | — | Additional CSS class |
| numberItensToShow | `number` | No | — | Declared on the props interface but currently not used. The number of visible slides is derived from the container width |

All [IBaseProps](../baseComponentProps/README.md) spacing and sizing props are also inherited (width, height, padding, margin, background, styles, etc.).

## Examples

### Image gallery

```tsx
const images = [
  <img key="1" src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/photo1.jpg" alt="Photo 1" style={{ width: '100%', height: 200, objectFit: 'cover' }} />,
  <img key="2" src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/photo2.jpg" alt="Photo 2" style={{ width: '100%', height: 200, objectFit: 'cover' }} />,
  <img key="3" src="https://contoso.sharepoint.com/sites/marketing/SiteAssets/photo3.jpg" alt="Photo 3" style={{ width: '100%', height: 200, objectFit: 'cover' }} />,
];

<Carousel items={images} title="Photo Gallery" />
```

### Card carousel

```tsx
import { Card, Carousel } from '@spteck/spfx-react-controls';

const employees = [
  { id: '1', name: 'Megan Bowen', title: 'Marketing Manager', department: 'Marketing' },
  { id: '2', name: 'Adele Vance', title: 'Retail Manager', department: 'Retail' },
  { id: '3', name: 'Alex Wilber', title: 'Marketing Assistant', department: 'Marketing' },
];

const cards = employees.map((emp) => (
  <Card
    key={emp.id}
    cardHeader={emp.name}
    cardHeaderDescription={emp.title}
    cardBody={<p>{emp.department}</p>}
    width={220}
  />
));

<Carousel items={cards} title="Team Members" />
```

### News articles carousel

```tsx
const newsItems = [
  {
    id: '1',
    title: 'Contoso opens new Lisbon office',
    summary: 'The new office hosts 200 employees.',
    thumbnail: 'https://contoso.sharepoint.com/sites/news/SiteAssets/lisbon.jpg',
  },
  {
    id: '2',
    title: 'Q3 town hall recap',
    summary: 'Highlights from the quarterly town hall.',
    thumbnail: 'https://contoso.sharepoint.com/sites/news/SiteAssets/townhall.jpg',
  },
];

const articles = newsItems.map((article) => (
  <div key={article.id} style={{ padding: 16, background: '#f5f5f5', borderRadius: 8, minWidth: 280 }}>
    <img src={article.thumbnail} alt={article.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 4 }} />
    <h4 style={{ margin: '8px 0 4px' }}>{article.title}</h4>
    <p style={{ fontSize: 13, color: '#666' }}>{article.summary}</p>
  </div>
));

<Carousel items={articles} title="Latest News" />
```

## Notes

- Uses embla-carousel for smooth touch and mouse-drag scrolling.
- Navigation arrows (previous/next) are always rendered and are disabled when the carousel cannot scroll further in that direction.
- Uses a ResizeObserver to adapt to container width changes. Slide width follows container-width breakpoints, from one slide on narrow containers up to six slides on wide ones.
- For auto-playing slides, consider wrapping items in a custom timer.
