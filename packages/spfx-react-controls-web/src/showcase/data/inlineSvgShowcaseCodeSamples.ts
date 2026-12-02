export const inlineSvgBasicCode = `import { InlineSVG } from '@spteck/spfx-react-controls';

const svg = \`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="4" />
  <circle cx="60" cy="60" r="30" fill="currentColor" opacity="0.2" />
  <circle cx="60" cy="60" r="12" fill="currentColor" />
</svg>
\`;

<InlineSVG src={svg} />`;

export const inlineSvgSizesCode = `import { InlineSVG } from '@spteck/spfx-react-controls';

const svg = \`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect x="10" y="10" width="80" height="80" rx="16" fill="currentColor" opacity="0.15" />
  <rect x="25" y="25" width="50" height="50" rx="8" fill="currentColor" opacity="0.3" />
  <rect x="38" y="38" width="24" height="24" rx="4" fill="currentColor" />
</svg>
\`;

<InlineSVG src={svg} width={48} height={48} />
<InlineSVG src={svg} width={80} height={80} />
<InlineSVG src={svg} width={120} height={120} />`;

export const inlineSvgAccessibilityCode = `import { InlineSVG } from '@spteck/spfx-react-controls';

const svg = \`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <polygon points="50,10 90,90 10,90" fill="currentColor" opacity="0.3" />
  <polygon points="50,30 75,80 25,80" fill="currentColor" />
</svg>
\`;

<InlineSVG
  src={svg}
  title="Warning triangle"
  description="A triangle icon used to indicate a warning state"
/>`;

export const inlineSvgPreProcessorCode = `import { InlineSVG } from '@spteck/spfx-react-controls';

const svg = \`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <circle cx="50" cy="50" r="40" fill="#ff0000" />
  <circle cx="50" cy="50" r="25" fill="#00ff00" />
  <circle cx="50" cy="50" r="12" fill="#0000ff" />
</svg>
\`;

// Replace hardcoded fills with currentColor to inherit CSS color
const replaceColors = (code: string) =>
  code.replace(/fill="#[a-fA-F0-9]{6}"/g, 'fill="currentColor"');

<InlineSVG
  src={svg}
  preProcessor={replaceColors}
  style={{ color: tokens.colorBrandForeground1 }}
/>`;

export const inlineSvgUniqueIDsCode = `import { InlineSVG } from '@spteck/spfx-react-controls';

const svgWithGradient = \`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="80" height="80">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0078d4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#50e6ff;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="40" fill="url(#grad)" />
</svg>
\`;

{/* Without uniquifyIDs, both would share the same gradient ID */}
<InlineSVG src={svgWithGradient} uniquifyIDs />
<InlineSVG src={svgWithGradient} uniquifyIDs />`;

export const inlineSvgStatesCode = `import { InlineSVG } from '@spteck/spfx-react-controls';
import { Spinner, Text } from '@fluentui/react-components';

{/* Loading state with a custom loader */}
<InlineSVG
  src="https://example.com/icon.svg"
  loader={<Spinner size="small" label="Loading SVG..." />}
>
  <Text>Failed to load the SVG.</Text>
</InlineSVG>`;
