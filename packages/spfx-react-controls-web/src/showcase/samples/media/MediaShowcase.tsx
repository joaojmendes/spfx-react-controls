import React from 'react';
import { tokens, Badge } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { videoPlayerProps, maplibreWorldMapProps } from '../../data/componentProps';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { VideoPlayer, MaplibreWorldMap } from '@spteck/spfx-react-controls';
import type { MapLocationSearchOptions } from '@spteck/spfx-react-controls';
import { sampleCountries } from '../../data/mediaShowcaseData';
import {
  videoPlayerCode,
  videoPlayerDirectCode,
  maplibreWorldMapCode,
} from '../../data/mediaShowcaseCodeSamples';

const demoLocations = new Map<string, [longitude: number, latitude: number]>([
  ['lisbon', [-9.1393, 38.7223]],
  ['new york', [-74.006, 40.7128]],
  ['tokyo', [139.6917, 35.6895]],
]);

const searchDemoLocation: MapLocationSearchOptions['search'] = async (query, signal) => {
  if (signal.aborted) return undefined;

  const coordinates = demoLocations.get(query.trim().toLowerCase());
  return coordinates ? { coordinates } : undefined;
};

export const MediaShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Media"
        description="Media playback and mapping components — VideoPlayer supports YouTube, Vimeo, and direct file URLs; MaplibreWorldMap supports markers, camera controls, and location search."
      />

      {/* VideoPlayer — YouTube */}
      <ShowcaseSection
        title="VideoPlayer"
        description="React-Player wrapper supporting YouTube, Vimeo, file playback, and more."
        properties={videoPlayerProps}
        code={videoPlayerCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 640, borderRadius: 12, overflow: 'hidden' }}>
          <VideoPlayer
            url="https://www.youtube.com/watch?v=LXb3EKWsInQ"
            controls
            width="100%"
            height="360px"
            light
          />
        </Stack>
      </ShowcaseSection>

      {/* VideoPlayer — Direct File */}
      <ShowcaseSection
        title="VideoPlayer — Direct URL"
        description="Play a direct MP4 file URL."
        properties={videoPlayerProps}
        code={videoPlayerDirectCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 640, borderRadius: 12, overflow: 'hidden' }}>
          <VideoPlayer
            url="https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4"
            controls
            width="100%"
            height="360px"
            loop
          />
        </Stack>
      </ShowcaseSection>

      {/* WorldMap — MapLibre GL */}
      <ShowcaseSection
        title="WorldMap (MaplibreWorldMap)"
        description="Interactive MapLibre GL world map with country flag markers. Sample points use country centroids in [longitude, latitude] order. Click any flag to trigger an event. Uses MapTiler vector tiles."
        properties={maplibreWorldMapProps}
        code={maplibreWorldMapCode}
      >
        <Stack direction="vertical" style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }}>
          <MaplibreWorldMap
            data={sampleCountries}
            onClick={() => undefined}
            style={{ width: '100%', height: 500 }}
            fitPadding={40}
            camera={{ pitch: 35, bearing: -8, dragRotate: true }}
            locationSearch={{
              search: searchDemoLocation,
              placeholder: 'Try Lisbon, New York, or Tokyo',
              zoom: 12,
              camera: { pitch: 45, bearing: 0 },
            }}
          />
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
