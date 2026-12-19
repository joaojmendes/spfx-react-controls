/*     ImageTextOverlay Showcase — Code Samples     */

export const imageTextOverlayBasicCode = `import { ImageTextOverlay } from '@spteck/spfx-react-controls';
// Focused entrypoint: import { ImageTextOverlay } from '@spteck/spfx-react-controls/image-text-overlay';

<ImageTextOverlay
  src="/siteassets/hero.jpg"
  alt="Office lobby"
  imageOpacity={0.85}
  scrimColor="#000000"
  scrimOpacity={0.35}
  contentPosition="bottom-left"
  defaultValue="<h2>Explore the new workspace</h2><p>Editable rich text lives directly on the image.</p>"
  onChange={({ html }) => save(html)}
/>`;

export const imageTextOverlayScrimCode = `// Independent image opacity, scrim, and content surface — one paint each.
<ImageTextOverlay src={photo} contentBackground="transparent" imageOpacity={0.6} />
<ImageTextOverlay src={photo} scrimColor="rgba(27, 58, 107, 0.55)" />
<ImageTextOverlay src={photo} scrimOpacity={0} contentBackground="rgba(0, 0, 0, 0.55)" />
<ImageTextOverlay
  src={photo}
  scrimColor="#0b1f3a"
  scrimOpacity={0.5}
  contentBackground="rgba(255, 255, 255, 0.12)"
  contentColor="#ffd166"
/>`;

export const imageTextOverlayPositionsCode = `type ImageTextOverlayContentPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

<ImageTextOverlay src={photo} contentPosition="top-right" />
<ImageTextOverlay src={photo} contentPosition="center" />`;

export const imageTextOverlayResponsiveCode = `// 65% content width on wide frames (>= 480px), 100% on narrow frames,
// always clamped with max-width: 100%. Override with contentWidth.
<ImageTextOverlay src={photo} contentPosition="center" />
<ImageTextOverlay src={photo} contentWidth="24rem" />`;

export const imageTextOverlayReadOnlyCode = `// Read-only hides the toolbar; the overlay layout stays stable.
<ImageTextOverlay
  src={photo}
  editable={false}
  contentPosition="center"
  defaultValue="<h2>Published announcement</h2><p>Rendered for every visitor.</p>"
/>`;