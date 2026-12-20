/**
 * Locally generated landscape-style image so showcase and e2e runs never
 * depend on the network. The gradient makes clipping, opacity, and scrim
 * configuration observable without external assets.
 */
export const OVERLAY_DEMO_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#1b3a6b"/><stop offset="1" stop-color="#7fd1ae"/>' +
      '</linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#g)"/>' +
      '<circle cx="980" cy="140" r="90" fill="#ffd166"/>' +
      '<path d="M0 460 L300 300 L520 430 L760 260 L1200 470 L1200 600 L0 600 Z" fill="#12263f" opacity="0.55"/>' +
      '</svg>',
  );