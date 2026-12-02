import type { data as MapData } from '@spteck/spfx-react-controls';

const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const portugalFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="13" height="20" fill="#046a38"/>
    <rect x="13" width="19" height="20" fill="#da291c"/>
    <circle cx="13" cy="10" r="3.2" fill="#ffcc29"/>
  </svg>
`);

const usaFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#ffffff"/>
    <g fill="#b22234">
      <rect width="32" height="2"/>
      <rect y="3" width="32" height="2"/>
      <rect y="6" width="32" height="2"/>
      <rect y="9" width="32" height="2"/>
      <rect y="12" width="32" height="2"/>
      <rect y="15" width="32" height="2"/>
      <rect y="18" width="32" height="2"/>
    </g>
    <rect width="14" height="10" fill="#3c3b6e"/>
  </svg>
`);

const brazilFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#009b3a"/>
    <polygon points="16,2 28,10 16,18 4,10" fill="#ffdf00"/>
    <circle cx="16" cy="10" r="4.5" fill="#002776"/>
  </svg>
`);

const japanFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#ffffff"/>
    <circle cx="16" cy="10" r="5" fill="#bc002d"/>
  </svg>
`);

const australiaFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#012169"/>
    <rect width="14" height="8" fill="#012169"/>
    <path d="M0 0 L14 8 M14 0 L0 8" stroke="#ffffff" stroke-width="2"/>
    <path d="M7 0 V8 M0 4 H14" stroke="#ffffff" stroke-width="3"/>
    <path d="M7 0 V8 M0 4 H14" stroke="#c8102e" stroke-width="1.5"/>
    <circle cx="24" cy="12" r="2.2" fill="#ffffff"/>
  </svg>
`);

const indiaFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#ffffff"/>
    <rect width="32" height="6.66" fill="#ff9933"/>
    <rect y="13.33" width="32" height="6.67" fill="#138808"/>
    <circle cx="16" cy="10" r="2.5" fill="none" stroke="#000080" stroke-width="1"/>
  </svg>
`);

const germanyFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#ffce00"/>
    <rect width="32" height="13.33" fill="#dd0000"/>
    <rect width="32" height="6.66" fill="#000000"/>
  </svg>
`);

const southAfricaFlag = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">
    <rect width="32" height="20" fill="#002395"/>
    <rect width="32" height="10" fill="#de3831"/>
    <path d="M0 0 L14 10 L0 20 Z" fill="#000000"/>
    <path d="M0 2 L12 10 L0 18 Z" fill="#ffb612"/>
    <path d="M0 4 L10 10 L0 16 Z" fill="#007a4d"/>
    <path d="M10 8 L32 0 V4 L14 10 L32 16 V20 L10 12 Z" fill="#ffffff"/>
    <path d="M11 8.7 L32 1.8 V3.3 L15 10 L32 16.7 V18.2 L11 11.3 Z" fill="#007a4d"/>
  </svg>
`);

export const sampleCountries: MapData[] = [
  { id: 'portugal', name: 'Portugal', imageUrl: portugalFlag, link: 'https://en.wikipedia.org/wiki/Portugal', coordinates: [-8.2245, 39.3999] },
  { id: 'usa', name: 'United States', imageUrl: usaFlag, link: 'https://en.wikipedia.org/wiki/United_States', coordinates: [-95.7129, 37.0902] },
  { id: 'brazil', name: 'Brazil', imageUrl: brazilFlag, link: 'https://en.wikipedia.org/wiki/Brazil', coordinates: [-51.9253, -14.235] },
  { id: 'japan', name: 'Japan', imageUrl: japanFlag, link: 'https://en.wikipedia.org/wiki/Japan', coordinates: [138.2529, 36.2048] },
  { id: 'australia', name: 'Australia', imageUrl: australiaFlag, link: 'https://en.wikipedia.org/wiki/Australia', coordinates: [133.7751, -25.2744] },
  { id: 'india', name: 'India', imageUrl: indiaFlag, link: 'https://en.wikipedia.org/wiki/India', coordinates: [78.9629, 20.5937] },
  { id: 'germany', name: 'Germany', imageUrl: germanyFlag, link: 'https://en.wikipedia.org/wiki/Germany', coordinates: [10.4515, 51.1657] },
  { id: 'southafrica', name: 'South Africa', imageUrl: southAfricaFlag, link: 'https://en.wikipedia.org/wiki/South_Africa', coordinates: [22.9375, -30.5595] },
];
