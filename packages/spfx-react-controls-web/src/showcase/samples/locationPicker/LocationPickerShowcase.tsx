import React, { useCallback, useState } from 'react';
import { Badge, Button, Card, tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  LocationPicker,
  Stack,
  TypographyControl,
  createMapTilerGeocoder,
} from '@spteck/spfx-react-controls';
import type {
  ILocationPickerValue,
  ILocationSuggestion,
  LocationCoordinates,
} from '@spteck/spfx-react-controls';
import { locationPickerProps } from '../../data/componentProps';
import {
  locationPickerBasicCode,
  locationPickerControlledCode,
  locationPickerCustomGeocoderCode,
  locationPickerNoGeocoderCode,
} from '../../data/locationPickerShowcaseCodeSamples';

const MAPTILER_KEY = 'fYK99t1qjkKbINH0saMD';

const geocoder = createMapTilerGeocoder({ apiKey: MAPTILER_KEY });

const valueStyle: React.CSSProperties = {
  margin: 0,
  padding: tokens.spacingVerticalS,
  borderRadius: tokens.borderRadiusMedium,
  backgroundColor: tokens.colorNeutralBackground3,
  color: tokens.colorNeutralForeground2,
  fontFamily: tokens.fontFamilyMonospace,
  fontSize: tokens.fontSizeBase200,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
};

const formatValue = (value: ILocationPickerValue | undefined): string =>
  value ? JSON.stringify(value, null, 2) : 'undefined';

/**
 * Offline geocoder used by the "custom geocoder" sample so the demo works
 * without a network round trip.
 */
const createLocalGeocoder = () => {
  const places: ILocationSuggestion[] = [
    {
      id: 'lisbon',
      label: 'Lisbon, Portugal',
      coordinates: [-9.1393, 38.7223] as LocationCoordinates,
      address: { formatted: 'Lisbon, Portugal', city: 'Lisbon', country: 'Portugal' },
    },
    {
      id: 'porto',
      label: 'Porto, Portugal',
      coordinates: [-8.6109, 41.1579] as LocationCoordinates,
      address: { formatted: 'Porto, Portugal', city: 'Porto', country: 'Portugal' },
    },
    {
      id: 'paris',
      label: 'Paris, France',
      coordinates: [2.3522, 48.8566] as LocationCoordinates,
      address: { formatted: 'Paris, France', city: 'Paris', country: 'France' },
    },
  ];

  return {
    search: async (query: string): Promise<ILocationSuggestion[]> => {
      const needle = query.trim().toLowerCase();
      if (!needle) return [];
      return places.filter((place) => place.label.toLowerCase().includes(needle));
    },
    reverseGeocode: async (coordinates: LocationCoordinates) => ({
      formatted: `Custom geocoder @ ${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}`,
    }),
  };
};

const localGeocoder = createLocalGeocoder();

export const LocationPickerShowcase: React.FC = () => {
  const [basic, setBasic] = useState<ILocationPickerValue | undefined>();
  const [controlled, setControlled] = useState<ILocationPickerValue | undefined>({
    coordinates: [-9.1393, 38.7223],
    address: { formatted: 'Lisbon, Portugal', city: 'Lisbon', country: 'Portugal' },
    zoom: 12,
  });
  const [custom, setCustom] = useState<ILocationPickerValue | undefined>();
  const [mapOnly, setMapOnly] = useState<ILocationPickerValue | undefined>();

  const handleReset = useCallback(() => setControlled(undefined), []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="LocationPicker"
        description="Pick a location on a MapLibre map and get back coordinates plus a structured address. Search, click or drag the pin, then confirm with OK."
        badge="New"
      />

      <ShowcaseSection
        title="Search, click and drag"
        description="The MapTiler geocoder starts a debounced full-text search while you type an address, city, region or country. Selecting a result frames its bounds on the map; clicks and pin drags only update a draft until you press OK."
        properties={locationPickerProps}
        code={locationPickerBasicCode}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            <LocationPicker
              label="Office location"
              required
              geocoder={geocoder}
              value={basic}
              onChange={setBasic}
            />
            <pre style={valueStyle}>{formatValue(basic)}</pre>
          </Stack>
        </Card>
      </ShowcaseSection>

      <ShowcaseSection
        title="Controlled value with a preset"
        description="Pass a value to start from a known place. The trigger shows the formatted address and the picker restores the stored zoom when reopened."
        code={locationPickerControlledCode}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            <LocationPicker
              label="Headquarters"
              geocoder={geocoder}
              value={controlled}
              onChange={setControlled}
            />
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Button appearance="secondary" onClick={handleReset}>
                Reset to empty
              </Button>
              <Badge appearance="tint" color="informative">
                {controlled ? 'value set' : 'no value'}
              </Badge>
            </Stack>
            <pre style={valueStyle}>{formatValue(controlled)}</pre>
          </Stack>
        </Card>
      </ShowcaseSection>

      <ShowcaseSection
        title="Custom geocoder"
        description="Any object with search and reverseGeocode works. This sample uses an in-memory list so it runs without network access."
        code={locationPickerCustomGeocoderCode}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            <LocationPicker
              label="Pick a demo city"
              geocoder={localGeocoder}
              value={custom}
              onChange={setCustom}
              selectionZoom={10}
            />
            <pre style={valueStyle}>{formatValue(custom)}</pre>
          </Stack>
        </Card>
      </ShowcaseSection>

      <ShowcaseSection
        title="Map only"
        description="Without a geocoder the search box and reverse geocoding are skipped, leaving a pure map picker."
        code={locationPickerNoGeocoderCode}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            <LocationPicker
              label="Coordinates only"
              value={mapOnly}
              onChange={setMapOnly}
              showAddress={false}
              mapHeight={240}
            />
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
              The readout shows the raw coordinates because no address can be resolved.
            </TypographyControl>
            <pre style={valueStyle}>{formatValue(mapOnly)}</pre>
          </Stack>
        </Card>
      </ShowcaseSection>
    </Stack>
  );
};

export default LocationPickerShowcase;
