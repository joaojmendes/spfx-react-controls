# LocationPicker

A map-backed location picker. The user searches, clicks the map, or drags a pin, and the control returns a value with `[longitude, latitude]` coordinates plus a structured address. Built on MapLibre GL and `react-map-gl`, reusing the same map infrastructure as `MaplibreWorldMap`.

## Import

```tsx
import { LocationPicker, createMapTilerGeocoder } from '@spteck/spfx-react-controls';
import type { ILocationPickerValue } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/location-picker`.

> `maplibre-gl` and `react-map-gl` are dependencies of this package. The MapLibre CSS is
> injected into the page the first time a map renders.

## Basic usage

```tsx
const geocoder = createMapTilerGeocoder({ apiKey: 'YOUR_MAPTILER_KEY' });

const [location, setLocation] = useState<ILocationPickerValue>();

<LocationPicker
  label="Office location"
  required
  geocoder={geocoder}
  value={location}
  onChange={setLocation}
/>
```

## Requirements

- Does not need `SPFxControlsProvider` and calls no SharePoint or Microsoft Graph API.
- External services loaded at runtime:
  - Map style, tiles, and fonts from MapTiler (`https://api.maptiler.com/maps/topo-v2/style.json`)
    with an API key built into the library. Set `mapStyleUrl` to use your own style and key.
  - `createMapTilerGeocoder` calls the MapTiler Geocoding API
    (`https://api.maptiler.com/geocoding`) with the `apiKey` you supply. A custom
    `ILocationGeocoder` calls whatever service it implements.

## Behaviour

- The trigger shows the committed location: the formatted address, with the address parts as a secondary line.
- Opening the popover reveals a full-text place/address search box (only when a `geocoder` is supplied), the map, a coordinate/address readout, and **OK** / **Cancel** actions. Typing a city, address, postal area or country starts a debounced search; selecting a result centres or fits the map to that place.
- Map clicks, pin drags, and search results only update a **draft**. **OK** commits it through `onChange`; **Cancel** discards it.
- Reopening always starts from the committed value, so a cancelled edit never leaks into the next visit.
- Without a `geocoder` the control degrades to a pure map picker: no search box and no reverse geocoding.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `ILocationPickerValue` | — | Controlled value |
| `defaultValue` | `ILocationPickerValue` | — | Initial value for uncontrolled usage |
| `onChange` | `(value: ILocationPickerValue \| undefined) => void` | — | Called with the committed value, or `undefined` when cleared |
| `onDraftChange` | `(value: ILocationPickerValue \| undefined) => void` | — | Called on every draft change, before confirmation |
| `geocoder` | `ILocationGeocoder` | — | Enables search and reverse geocoding |
| `label` | `string` | — | Field label above the trigger |
| `required` | `boolean` | `false` | Appends `*` to the label |
| `disabled` | `boolean` | `false` | Disables the trigger and map interactions |
| `placeholder` | `string` | localized | Trigger text when nothing is selected |
| `mapStyleUrl` | `string` | MapTiler topo | MapLibre style URL |
| `initialCenter` | `LocationCoordinates` | `[0, 20]` | Map center before anything is picked |
| `initialZoom` | `number` | `1` | Map zoom before anything is picked |
| `selectionZoom` | `number` | `15` | Zoom applied when a location is picked |
| `mapHeight` | `number \| string` | `280` | Height of the map inside the popover |
| `popoverWidth` | `number \| string` | trigger width | Width of the popover surface. By default it matches the trigger, keeping the search field and map aligned. |
| `searchDebounceMs` | `number` | `300` | Delay before typed place/address searches run |
| `showCoordinates` | `boolean` | `true` | Shows the coordinate readout |
| `showAddress` | `boolean` | `true` | Shows the resolved address |
| `allowClear` | `boolean` | `true` | Renders a clear action on the trigger |
| `onError` | `(error: Error) => void` | — | Called when geocoding fails |
| `renderValue` | `(value) => ReactNode` | — | Custom trigger content |
| `className` | `string` | — | Extra class on the outer container |
| `style` | `CSSProperties` | — | Inline styles for the outer container |

## Types

```ts
type LocationCoordinates = [longitude: number, latitude: number];

interface ILocationPickerValue {
  coordinates: LocationCoordinates;
  address?: ILocationAddress;
  zoom?: number;
}

interface ILocationAddress {
  formatted: string;
  name?: string;
  street?: string;
  houseNumber?: string;
  postalCode?: string;
  city?: string;
  district?: string;
  region?: string;
  country?: string;
  countryCode?: string;
}

interface ILocationSuggestion {
  id: string;
  label: string;
  coordinates: LocationCoordinates;
  bbox?: [west: number, south: number, east: number, north: number];
  zoom?: number;
  address?: ILocationAddress;
}

interface ILocationGeocoder {
  search(query: string, signal?: AbortSignal): Promise<ILocationSuggestion[]>;
  reverseGeocode?(
    coordinates: LocationCoordinates,
    signal?: AbortSignal,
  ): Promise<ILocationAddress | undefined>;
}
```

## Custom geocoder

Any object implementing `ILocationGeocoder` works, so the control is not tied to MapTiler:

```tsx
const geocoder: ILocationGeocoder = {
  search: async (query, signal) => {
    const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, { signal });
    return response.json();
  },
  reverseGeocode: async ([lon, lat], signal) => {
    const response = await fetch(`/api/reverse?lon=${lon}&lat=${lat}`, { signal });
    return response.json();
  },
};
```

## MapTiler geocoder

```ts
const geocoder = createMapTilerGeocoder({
  apiKey: 'YOUR_MAPTILER_KEY',
  country: 'pt',      // optional ISO 3166-1 alpha-2 filter
  language: 'pt',     // optional result language
  limit: 5,           // optional result count
  types: ['poi', 'address', 'place', 'postal_code'], // optional index override
});
```

By default the geocoder includes every standard MapTiler place/address index
plus `poi`, so named schools, hospitals and other buildings are returned along
with cities and addresses.

## Utilities

`locationPickerUtils` exports the helpers used internally, which are handy when persisting or comparing values:

| Helper | Description |
| --- | --- |
| `clampLocationCoordinates` | Clamps to valid longitude/latitude ranges, returns `undefined` for malformed input |
| `formatLocationCoordinates` | Formats as `"48.85837, 2.29448"` (latitude first) |
| `isSameLocation` | Compares two pairs at a given precision |
| `createLocationValue` | Builds a value, dropping an address without a `formatted` line |
| `normalizeLocationValue` | Normalizes a host supplied value |
| `getLocationZoomForBounds` | Estimates a useful zoom from search-result bounds |
| `getLocationDisplayText` | Formatted address, falling back to coordinates |
| `getLocationSecondaryText` | Compact secondary address line |

## LocationPickerMap

The map surface used inside the popover is also exported. It is presentational: it never
stores a selection and reports clicks and pin drags through `onPick`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `mapStyleUrl` | `string` | — | **Required.** MapLibre style URL. |
| `initialCenter` | `LocationCoordinates` | — | **Required.** Center used when `coordinates` is undefined. |
| `initialZoom` | `number` | — | **Required.** Zoom used when `coordinates` is undefined. |
| `selectionZoom` | `number` | — | **Required.** Zoom applied when the user picks a point. |
| `height` | `number \| string` | — | **Required.** Height of the map surface. |
| `onPick` | `(coordinates: LocationCoordinates) => void` | — | **Required.** Called with the new position after a click or a pin drag. |
| `coordinates` | `LocationCoordinates` | — | Current draft position. |
| `selectedZoom` | `number` | — | Zoom restored for an existing value. |
| `bounds` | `[west: number, south: number, east: number, north: number]` | — | Search-result bounds used to frame the selected place. |
| `disabled` | `boolean` | `false` | Disables click and drag interactions. |

## Localization

Strings live in the `locationPicker` namespace and follow the active `LocalizationProvider`
locale, falling back to English. To change individual strings, pass `overrides` to
`LocalizationProvider`; overrides are merged over the built-in strings at runtime:

```tsx
import {
  LocalizationProvider,
  LocationPicker,
  type ILocationPickerStrings,
} from '@spteck/spfx-react-controls';

<LocalizationProvider
  overrides={{
    locationPicker: {
      placeholder: 'Choose an office',
      searchPlaceholder: 'Search for a Contoso office or address',
    } as ILocationPickerStrings,
  }}
>
  <LocationPicker label="Office location" />
</LocalizationProvider>;
```
