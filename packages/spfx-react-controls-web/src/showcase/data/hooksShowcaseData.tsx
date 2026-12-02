import React from 'react';
import {
  Emoji24Regular,
  Database24Regular,
  ArrowSync24Regular,
  Bug24Regular,
} from '@fluentui/react-icons';

export interface HookEntry {
  name: string;
  icon: React.ReactNode;
  description: string;
  params: string[];
  returns: string;
  code: string;
}

export const hooks: HookEntry[] = [
  {
    name: 'useFluentEmoji',
    icon: <Emoji24Regular />,
    description:
      'Resolves a Teams/Graph reaction type (e.g. "yes", "heart", "yes-tone2") or raw Unicode glyph to a Fluent emoji image URL. Supports all 4 styles: 3D, Color, Flat, and HighContrast.',
    params: ['(no params — call the returned helpers)'],
    returns: '{ getEmoji, getAvailableEmojis, hasEmoji }',
    code: `import { useFluentEmoji } from '@spteck/spfx-react-controls';

const { getEmoji, hasEmoji, getAvailableEmojis } = useFluentEmoji();

// Get a Color emoji URL
const url = getEmoji('heart', 'Color');

// With skin tone
const toneUrl = getEmoji('thumbsup-tone2', '3D');

// Check availability
if (hasEmoji('like')) { ... }

// List all available emoji keys
const all = getAvailableEmojis();`,
  },
  {
    name: 'useIndexedDBCache',
    icon: <Database24Regular />,
    description:
      'Browser-storage-backed caching hook for offline-first data patterns. Supports get, set with optional expiration (in minutes), remove, and clear.',
    params: ['(no params)'],
    returns: '{ getCachedData, setCachedData, removeCachedData, clearCache }',
    code: `import { useIndexedDBCache } from '@spteck/spfx-react-controls';

const { getCachedData, setCachedData, removeCachedData, clearCache } = useIndexedDBCache();

// Store data (expires in 60 minutes)
await setCachedData('users', usersArray, 60);

// Retrieve
const cached = await getCachedData('users');

// Remove one key
await removeCachedData('users');

// Clear everything
await clearCache();`,
  },
  {
    name: 'usePolling',
    icon: <ArrowSync24Regular />,
    description:
      'Polls a callback at a fixed interval. Optionally fires immediately on mount. Returns start/stop controls and the current polling state.',
    params: [
      'callback: () => void | Promise<void>',
      'interval: number (ms)',
      'immediate?: boolean (default true)',
    ],
    returns: '{ startPolling, stopPolling, isPolling }',
    code: `import { usePolling } from '@spteck/spfx-react-controls';

const { startPolling, stopPolling, isPolling } = usePolling(
  async () => {
    const res = await fetch('/api/status');
    const data = await res.json();
    setStatus(data);
  },
  5000,   // poll every 5 seconds
  true    // fire immediately on mount
);

// Control polling manually
startPolling();
stopPolling();`,
  },
  {
    name: 'useLogging',
    icon: <Bug24Regular />,
    description:
      'Structured logging hook backed by the native SPFx Log API. An optional component name tags each entry.',
    params: ['componentName?: string'],
    returns: '{ log, error, warn, info, verbose, LogLevel, ErrorType }',
    code: `import { useLogging } from '@spteck/spfx-react-controls';

const { log, warn, error, info, verbose, LogLevel } = useLogging();

info('Component mounted', { userId: 42 });
warn('Slow response detected', { ms: 1500 });
error('Failed to load data', new Error('Network error'));
verbose('Debug trace', { payload });

// Use explicit level
log('Custom message', LogLevel.Info, { extra: 'data' });`,
  },
];
