/**
 * Builds a resolution-aware image URL for SharePoint / Graph thumbnail
 * endpoints so cards request a bitmap that matches their actual rendered
 * size (not a fixed low-res thumbnail stretched up by CSS).
 *
 * Handles two common SharePoint URL shapes:
 *  - `/_layouts/15/getpreview.ashx?...` (site page / news thumbnails)
 *  - Any URL that already has `width=`/`height=` query params
 *
 * For non-SharePoint URLs (e.g. a plain CDN image), the original URL is
 * returned unchanged — this is additive, never destructive.
 */
export const getResponsiveImageUrl = (
  src: string,
  targetWidthPx: number,
  targetHeightPx?: number,
): string => {
  if (!src) {
    return src;
  }

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  // Cap at 3x — beyond that the payload cost isn't worth the marginal sharpness.
  const scale = Math.min(dpr, 3);

  const resolvedWidth = Math.round(targetWidthPx * scale);
  const resolvedHeight = targetHeightPx ? Math.round(targetHeightPx * scale) : undefined;

  try {
    const url = new URL(src, window.location.origin);
    const params = url.searchParams;

    // SharePoint / Graph thumbnail conventions.
    const hasSizeParams =
      params.has('width') || params.has('maxwidth') || params.has('resizeimage');

    if (hasSizeParams) {
      if (params.has('width')) params.set('width', String(resolvedWidth));
      if (params.has('maxwidth')) params.set('maxwidth', String(resolvedWidth));
      if (resolvedHeight && params.has('height')) params.set('height', String(resolvedHeight));
      return url.toString();
    }

    // getpreview.ashx supports resizing even without pre-existing size params.
    if (url.pathname.toLowerCase().includes('getpreview.ashx')) {
      params.set('resizeimageto', String(resolvedWidth));
      return url.toString();
    }

    return src;
  } catch {
    // Relative/malformed URL — just return as-is rather than throwing.
    return src;
  }
};

/**
 * Builds a `srcSet` string offering 1x/2x/3x variants so the browser can
 * pick the best match for the viewport's actual device pixel ratio.
 */
export const getResponsiveSrcSet = (src: string, targetWidthPx: number): string | undefined => {
  if (!src) {
    return undefined;
  }

  try {
    const url = new URL(src, window.location.origin);
    const params = url.searchParams;

    const supportsResize =
      params.has('width') || params.has('maxwidth') || url.pathname.toLowerCase().includes('getpreview.ashx');

    if (!supportsResize) {
      return undefined;
    }

    const variants = [1, 2, 3].map((factor) => {
      const width = Math.round(targetWidthPx * factor);
      const variantUrl = new URL(src, window.location.origin);
      const variantParams = variantUrl.searchParams;

      if (variantParams.has('width')) variantParams.set('width', String(width));
      if (variantParams.has('maxwidth')) variantParams.set('maxwidth', String(width));
      if (variantUrl.pathname.toLowerCase().includes('getpreview.ashx')) {
        variantParams.set('resizeimageto', String(width));
      }

      return `${variantUrl.toString()} ${factor}x`;
    });

    return variants.join(', ');
  } catch {
    return undefined;
  }
};
