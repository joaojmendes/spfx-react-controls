# WorldMap

An interactive world map component with clickable country markers, flag icons, tooltips, and theme support. Built on MapLibre GL and react-map-gl.

## Import

```tsx
import { WorldMap } from '@spteck/react-controls-v2';
```

> Note: WorldMap requires `maplibre-gl` as a peer dependency. Install it separately:
> ```bash
> npm install maplibre-gl
> ```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| title | string | Yes | — | Accessible title for the map |
| description | string | Yes | — | Description of the map content |
| isDarkTheme | boolean | Yes | — | Use dark map style |
| hasTeamsContext | boolean | Yes | — | Adapts styling for Microsoft Teams |
| theme | Theme | No | — | Fluent UI theme object |
| mapStyleUrl | string | No | — | Custom MapLibre style URL |
| fitPadding | number | No | 20 | Viewport padding when fitting bounds |
| styles | React.CSSProperties | No | — | Custom container styles |
| className | string | No | — | Additional CSS class |

## Country Data Type

```typescript
interface CountryMarker {
  id: string;           // Unique identifier
  name: string;         // Country/location name
  imageUrl: string;     // Flag or marker image URL
  link: string;         // URL opened when marker is clicked
  coordinates: [longitude: number, latitude: number];  // [longitude, latitude]
}
```

## Examples

### Basic world map

```tsx
<WorldMap
  title="Global Offices"
  description="Contoso office locations worldwide"
  isDarkTheme={false}
  hasTeamsContext={false}
/>
```

### Dark theme with custom size

```tsx
<WorldMap
  title="Customer Locations"
  description="Customers by country"
  isDarkTheme={true}
  hasTeamsContext={false}
  styles={{ height: 600, borderRadius: 8 }}
/>
```

### With custom map style (MapTiler)

```tsx
<WorldMap
  title="Office Locations"
  description="Our global presence"
  isDarkTheme={false}
  hasTeamsContext={false}
  mapStyleUrl="https://api.maptiler.com/maps/streets/style.json?key=YOUR_MAPTILER_KEY"
  fitPadding={40}
  styles={{ height: 500 }}
/>
```

### SPFx web part integration

```tsx
export const WorldMapWebPart: React.FC<IWorldMapWebPartProps> = (props) => {
  return (
    <WorldMap
      title={props.title}
      description={props.description}
      isDarkTheme={props.isDarkTheme}
      hasTeamsContext={props.hasTeamsContext}
      theme={props.themeVariant}
      styles={{ height: props.mapHeight || 400 }}
    />
  );
};
```

## Notes

- Requires `maplibre-gl` peer dependency. Install it via `npm install maplibre-gl`.
- Country markers include clickable flag icons that open the associated link URL.
- Hovering over a marker shows a tooltip with the country name.
- Coordinates must be provided in `[longitude, latitude]` order, not `[latitude, longitude]`.
- For country markers, use a representative point such as a centroid or capital city.
- The default map style is a built-in OpenStreetMap-based style. For premium styles (satellite, custom), provide a mapStyleUrl from MapTiler or Mapbox.
- Dark/light theme is applied automatically based on isDarkTheme prop.
