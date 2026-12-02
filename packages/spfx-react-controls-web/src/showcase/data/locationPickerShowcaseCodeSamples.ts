/*     LocationPicker Showcase — Code Samples     */

export const locationPickerBasicCode = `import { LocationPicker, createMapTilerGeocoder } from '@spteck/spfx-react-controls';
import type { ILocationPickerValue } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const geocoder = createMapTilerGeocoder({ apiKey: 'YOUR_MAPTILER_KEY' });

const [location, setLocation] = useState<ILocationPickerValue>();

<LocationPicker
  label="Office location"
  required
  geocoder={geocoder}
  value={location}
  onChange={setLocation}
/>`;

export const locationPickerControlledCode = `import { LocationPicker, createMapTilerGeocoder } from '@spteck/spfx-react-controls';
import type { ILocationPickerValue } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const geocoder = createMapTilerGeocoder({ apiKey: 'YOUR_MAPTILER_KEY' });

const [location, setLocation] = useState<ILocationPickerValue>({
  coordinates: [-9.1393, 38.7223],
  address: { formatted: 'Lisbon, Portugal', city: 'Lisbon', country: 'Portugal' },
  zoom: 12,
});

<LocationPicker
  label="Headquarters"
  geocoder={geocoder}
  value={location}
  onChange={setLocation}
/>`;

export const locationPickerCustomGeocoderCode = `import { LocationPicker } from '@spteck/spfx-react-controls';
import type { ILocationGeocoder, ILocationPickerValue } from '@spteck/spfx-react-controls';
import { useState } from 'react';

// Any object with search (and optionally reverseGeocode) works.
const geocoder: ILocationGeocoder = {
  search: async (query) => [
    {
      id: 'lisbon',
      label: 'Lisbon, Portugal',
      coordinates: [-9.1393, 38.7223],
      address: { formatted: 'Lisbon, Portugal', city: 'Lisbon' },
    },
  ].filter((place) => place.label.toLowerCase().includes(query.toLowerCase())),
  reverseGeocode: async ([lon, lat]) => ({
    formatted: \`Picked \${lat.toFixed(4)}, \${lon.toFixed(4)}\`,
  }),
};

const [location, setLocation] = useState<ILocationPickerValue>();

<LocationPicker
  label="Pick a demo city"
  geocoder={geocoder}
  value={location}
  onChange={setLocation}
  selectionZoom={10}
/>`;

export const locationPickerNoGeocoderCode = `import { LocationPicker } from '@spteck/spfx-react-controls';
import type { ILocationPickerValue } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [location, setLocation] = useState<ILocationPickerValue>();

{/* No geocoder: no search box, no reverse geocoding. */}
<LocationPicker
  label="Coordinates only"
  value={location}
  onChange={setLocation}
  showAddress={false}
  mapHeight={240}
/>`;
