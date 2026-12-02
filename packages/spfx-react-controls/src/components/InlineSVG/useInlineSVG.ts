import { useEffect, useRef } from 'react';
import { atom, useAtomValue, useSetAtom } from 'jotai';

/* Types  */

export type InlineSVGStatus = 'idle' | 'loading' | 'loaded' | 'failed' | 'unsupported';

interface InlineSVGState {
  content: string;
  isCached: boolean;
  status: InlineSVGStatus;
}

/*  Jotai Atoms  */

const INITIAL_STATE: InlineSVGState = { content: '', isCached: false, status: 'idle' };

/** Factory — each hook instance gets its own atom so multiple InlineSVGs are independent */
const createSVGStateAtom = () => atom<InlineSVGState>(INITIAL_STATE);

/*  In-memory SVG Cache  */

const svgCache = new Map<string, string>();

/** Clear the in-memory SVG cache */
export const clearInlineSVGCache = (): void => {
  svgCache.clear();
};

/* Hook */

export interface UseInlineSVGOptions {
  src: string;
  cacheRequests: boolean;
  fetchOptions?: RequestInit;
  onError?: (error: Error) => void;
}

export const useInlineSVG = ({ src, cacheRequests, fetchOptions, onError }: UseInlineSVGOptions) => {
  const onErrorRef = useRef(onError);
  const fetchOptionsRef = useRef(fetchOptions);
  onErrorRef.current = onError;
  fetchOptionsRef.current = fetchOptions;

  const stateAtomRef = useRef(createSVGStateAtom());
  const state = useAtomValue(stateAtomRef.current);
  const setState = useSetAtom(stateAtomRef.current);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setState({ content: '', isCached: false, status: 'unsupported' });
      return;
    }

    if (!src) {
      setState({ content: '', isCached: false, status: 'failed' });
      onErrorRef.current?.(new Error('Missing src'));
      return;
    }

    // ── Data URI ─────────────────────────────────────────────
    const dataURI = /^data:image\/svg[^,]*?(;base64)?,(.*)/.exec(src);

    if (dataURI) {
      try {
        const decoded = dataURI[1]
          ? window.atob(dataURI[2])
          : decodeURIComponent(dataURI[2]);
        setState({ content: decoded, isCached: false, status: 'loaded' });
      } catch {
        setState({ content: '', isCached: false, status: 'failed' });
        onErrorRef.current?.(new Error('Invalid data URI'));
      }
      return;
    }

    // ── Raw SVG string ───────────────────────────────────────
    if (src.includes('<svg')) {
      setState({ content: src, isCached: false, status: 'loaded' });
      return;
    }

    // ── Memory cache ─────────────────────────────────────────
    if (cacheRequests && svgCache.has(src)) {
      setState({ content: svgCache.get(src)!, isCached: true, status: 'loaded' });
      return;
    }

    // ── Fetch from URL ───────────────────────────────────────
    setState({ content: '', isCached: false, status: 'loading' });
    const controller = new AbortController();

    fetch(src, { ...fetchOptionsRef.current, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch SVG: ${response.status}`);
        }

        const contentType = response.headers.get('content-type') ?? '';
        const [fileType] = contentType.split(/ ?; ?/);

        if (
          fileType &&
          !['image/svg+xml', 'text/plain', 'application/xml'].some((t) => fileType.includes(t))
        ) {
          throw new Error(`Invalid content type: ${fileType}`);
        }

        const text = await response.text();

        if (cacheRequests) {
          svgCache.set(src, text);
        }

        setState({ content: text, isCached: false, status: 'loaded' });
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') {
          setState({ content: '', isCached: false, status: 'failed' });
          onErrorRef.current?.(error);
        }
      });

    return () => controller.abort();
  }, [src, cacheRequests]);

  return state;
};

/* ─── SVG Processing Utilities ───────────────────────────────────── */

const randomString = (length: number): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
};

/** Remove script tags, foreignObject, event handlers, and javascript: URIs */
const sanitizeSVGElement = (root: Element): void => {
  root.querySelectorAll('script').forEach((el) => el.remove());
  root.querySelectorAll('foreignObject').forEach((el) => el.remove());

  const elements = [root, ...Array.from(root.querySelectorAll('*'))];

  for (const el of elements) {
    for (const attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name) || /^\s*javascript\s*:/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    }
  }
};

/** Append a hash to all IDs and update references to avoid collisions */
const uniquifySVGIDs = (svg: SVGSVGElement, hash: string, baseURL: string): void => {
  const serialized = new XMLSerializer().serializeToString(svg);
  const idMatches = [...serialized.matchAll(/\bid=["']([^"']+)["']/g)];
  const ids = [...new Set(idMatches.map((m) => m[1]))];

  if (!ids.length) return;

  ids.sort((a, b) => b.length - a.length);

  const allElements = [svg, ...Array.from(svg.querySelectorAll('*'))];

  for (const el of allElements) {
    for (const attr of Array.from(el.attributes)) {
      let value = attr.value;
      let changed = false;

      for (const id of ids) {
        const newId = `${id}__${hash}`;
        const escaped = id.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&');

        if (attr.name === 'id' && value === id) {
          value = newId;
          changed = true;
        }

        const urlPattern = new RegExp(
          `url\\((['"]?)#${escaped}\\1\\)`,
          'g',
        );

        if (urlPattern.test(value)) {
          value = value.replace(urlPattern, `url($1${baseURL}#${newId}$1)`);
          changed = true;
        }

        if (['href', 'xlink:href'].includes(attr.name) && value === `#${id}`) {
          value = `${baseURL}#${newId}`;
          changed = true;
        }
      }

      if (changed) el.setAttribute(attr.name, value);
    }
  }
};

export interface ProcessSVGOptions {
  content: string;
  preProcessor?: (code: string) => string;
  title?: string | null;
  description?: string;
  uniquifyIDs?: boolean;
  uniqueHash?: string;
  baseURL?: string;
  width?: number | string;
  height?: number | string;
}

/** Parse, sanitize, and transform SVG content — returns serialized SVG string or null */
export const processSVG = (options: ProcessSVGOptions): string | null => {
  const {
    content,
    preProcessor,
    title,
    description,
    uniquifyIDs = false,
    uniqueHash,
    baseURL = '',
    width,
    height,
  } = options;

  const processed = preProcessor ? preProcessor(content) : content;

  const parser = new DOMParser();
  const doc = parser.parseFromString(processed, 'image/svg+xml');

  if (doc.querySelector('parsererror')) return null;

  const svg = doc.querySelector('svg');

  if (!svg) return null;

  // Security: sanitize the SVG
  sanitizeSVGElement(svg);

  // Title
  if (typeof title !== 'undefined') {
    const existing = svg.querySelector('title');

    if (existing) existing.remove();

    if (title) {
      const el = doc.createElementNS('http://www.w3.org/2000/svg', 'title');
      el.textContent = title;
      svg.prepend(el);
    }
  }

  // Description
  if (description) {
    const existing = svg.querySelector('desc');

    if (existing) existing.remove();

    const el = doc.createElementNS('http://www.w3.org/2000/svg', 'desc');
    el.textContent = description;

    const titleEl = svg.querySelector('title');
    titleEl ? titleEl.after(el) : svg.prepend(el);
  }

  // Width / Height
  if (width !== undefined) svg.setAttribute('width', String(width));
  if (height !== undefined) svg.setAttribute('height', String(height));

  // Unique IDs
  if (uniquifyIDs) {
    uniquifySVGIDs(svg, uniqueHash || randomString(8), baseURL);
  }

  return new XMLSerializer().serializeToString(svg);
};
