import React from 'react';

export interface IInlineSVGProps {
  /** The SVG source — URL, data URI (base64 or URL-encoded), or raw SVG string */
  src: string;
  /** Cache remote SVG requests in memory @default true */
  cacheRequests?: boolean;
  /** Title for the SVG — overrides existing <title> tag, pass null to remove */
  title?: string | null;
  /** Description for the SVG — overrides existing <desc> tag */
  description?: string;
  /** Create unique IDs to prevent collisions when rendering the same SVG multiple times @default false */
  uniquifyIDs?: boolean;
  /** Custom hash string for uniquifyIDs @default random 8-char string */
  uniqueHash?: string;
  /** Base URL to prepend to url() references when using uniquifyIDs */
  baseURL?: string;
  /** Pre-process the SVG string before parsing — must return a string */
  preProcessor?: (code: string) => string;
  /** Custom options for the fetch request */
  fetchOptions?: RequestInit;
  /** Content shown while the SVG is loading */
  loader?: React.ReactNode;
  /** Fallback content on fetch error or unsupported browser */
  children?: React.ReactNode;
  /** Ref to the rendered SVG element — not available on initial render */
  innerRef?: React.Ref<SVGSVGElement | null>;
  /** Called when the SVG loads successfully */
  onLoad?: (src: string, isCached: boolean) => void;
  /** Called when loading the SVG fails */
  onError?: (error: Error) => void;
  /** SVG width — overrides the SVG's width attribute */
  width?: number | string;
  /** SVG height — overrides the SVG's height attribute */
  height?: number | string;
  /** Additional CSS class */
  className?: string;
  /** Inline style overrides */
  style?: React.CSSProperties;
}
