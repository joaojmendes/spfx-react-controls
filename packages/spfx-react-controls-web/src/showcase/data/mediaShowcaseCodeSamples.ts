/*     Media Showcase — Code Samples     */

export const videoPlayerCode = `import { VideoPlayer } from '@spteck/spfx-react-controls';

<VideoPlayer
  url="https://www.youtube.com/watch?v=LXb3EKWsInQ"
  controls
  width="100%"
  height="360px"
  light
/>`;

export const videoPlayerDirectCode = `<VideoPlayer
  url="https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4"
  controls
  width="100%"
  height="360px"
  loop
/>`;

export const maplibreWorldMapCode = `import { MaplibreWorldMap } from '@spteck/spfx-react-controls';
import type { data, MapLocationSearchOptions } from '@spteck/spfx-react-controls';

// Coordinates must be [longitude, latitude].
const countries: data[] = [
  { id: 'portugal', name: 'Portugal', imageUrl: 'https://flagcdn.com/pt.svg',
    link: 'https://en.wikipedia.org/wiki/Portugal', coordinates: [-8.2245, 39.3999] },
  { id: 'usa', name: 'United States', imageUrl: 'https://flagcdn.com/us.svg',
    link: 'https://en.wikipedia.org/wiki/United_States', coordinates: [-95.7129, 37.0902] },
  { id: 'brazil', name: 'Brazil', imageUrl: 'https://flagcdn.com/br.svg',
    link: 'https://en.wikipedia.org/wiki/Brazil', coordinates: [-51.9253, -14.235] },
  { id: 'japan', name: 'Japan', imageUrl: 'https://flagcdn.com/jp.svg',
    link: 'https://en.wikipedia.org/wiki/Japan', coordinates: [138.2529, 36.2048] },
  { id: 'australia', name: 'Australia', imageUrl: 'https://flagcdn.com/au.svg',
    link: 'https://en.wikipedia.org/wiki/Australia', coordinates: [133.7751, -25.2744] },
  { id: 'india', name: 'India', imageUrl: 'https://flagcdn.com/in.svg',
    link: 'https://en.wikipedia.org/wiki/India', coordinates: [78.9629, 20.5937] },
  { id: 'germany', name: 'Germany', imageUrl: 'https://flagcdn.com/de.svg',
    link: 'https://en.wikipedia.org/wiki/Germany', coordinates: [10.4515, 51.1657] },
  { id: 'southafrica', name: 'South Africa', imageUrl: 'https://flagcdn.com/za.svg',
    link: 'https://en.wikipedia.org/wiki/South_Africa', coordinates: [22.9375, -30.5595] },
];

const searchLocation: MapLocationSearchOptions['search'] = async (query, signal) => {
  const response = await fetch(
    \`/api/geocode?query=\${encodeURIComponent(query)}\`,
    { signal },
  );
  if (!response.ok) return undefined;

  const result = await response.json();
  return result ? { coordinates: [result.longitude, result.latitude] } : undefined;
};

<MaplibreWorldMap
  data={countries}
  onClick={(c) => void('Clicked', c.name)}
  style={{ width: '100%', height: 500 }}
  fitPadding={40}
  camera={{ pitch: 35, bearing: -8, dragRotate: true }}
  locationSearch={{
    search: searchLocation,
    placeholder: 'Search for a location',
    zoom: 14,
    camera: { pitch: 45, bearing: 0 },
  }}
/>`;

export const mediaSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  VideoPlayer,
  MaplibreWorldMap,
} from '@spteck/spfx-react-controls';

export default class MediaWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    // Video URL from web part properties or SharePoint list
    const videoUrl = this.properties.videoUrl;

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <VideoPlayer url={videoUrl} controls width="100%" height="360px" />
          <MaplibreWorldMap
            data={officeLocations}
            onClick={(loc) => void('Clicked:', loc.name)}
            style={{ width: '100%', height: 400 }}
          />
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
