/*     Hooks Showcase — Code Samples     */

export const useFluentEmojiCode = `import { useFluentEmoji } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { getEmoji, hasEmoji, getAvailableEmojis } = useFluentEmoji();

  // Get a Color emoji image URL by reaction type
  const heartUrl   = getEmoji('heart',   'Color');
  const likeUrl    = getEmoji('like',    'Color');
  const laughUrl   = getEmoji('laugh',   'Color');

  // Skin-tone variant
  const toneUrl    = getEmoji('thumbsup-tone2', '3D');

  // Check availability before rendering
  if (!hasEmoji('celebrate')) return null;

  // List every available emoji key
  const allKeys = getAvailableEmojis();

  return (
    <img src={heartUrl} alt="heart" width={32} height={32} />
  );
}`;

export const useIndexedDBCacheCode = `import { useIndexedDBCache } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { getCachedData, setCachedData, removeCachedData, clearCache } =
    useIndexedDBCache();

  const loadUsers = async () => {
    // Try cache first (expires after 60 minutes)
    const cached = await getCachedData<User[]>('users');
    if (cached) return cached;

    // Fetch and cache
    const data = await fetchUsersFromApi();
    await setCachedData('users', data, 60);
    return data;
  };

  const invalidate = async () => {
    await removeCachedData('users');
  };

  const resetAll = async () => {
    await clearCache();
  };
}`;

export const useIndexedDBCacheSetupCode = `import { useIndexedDBCache } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { getCachedData, setCachedData, removeCachedData, clearCache } =
    useIndexedDBCache<MyData>();

  // Values are stored in namespaced localStorage with optional TTL support.
}`;

export const useIndexedDBCacheCacheFirstCode = `import { useState } from 'react';
import { useIndexedDBCache } from '@spteck/spfx-react-controls';

interface UserProfile { id: number; name: string; email: string; }

function UserList() {
  const { getCachedData, setCachedData, removeCachedData } =
    useIndexedDBCache<UserProfile[]>();

  const [users, setUsers] = useState<UserProfile[] | null>(null);

  const load = async () => {
    const t0 = Date.now();

    // ── Step 1: try cache ──────────────────────────
    const cached = await getCachedData('users');
    if (cached) {
      setUsers(cached);
      void(\`Cache HIT in \${Date.now() - t0}ms\`);
      return;
    }

    // ── Step 2: fetch from API ─────────────────────
    const data = await fetchUsersFromAPI();          // your real fetch
    await setCachedData('users', data, 5);           // cache for 5 minutes
    setUsers(data);
    void(\`API response cached (\${Date.now() - t0}ms)\`);
  };

  const invalidate = () => removeCachedData('users');

  return (
    <div>
      <button onClick={load}>Load Users</button>
      <button onClick={invalidate}>Invalidate Cache</button>
      {users?.map((u) => <div key={u.id}>{u.name}</div>)}
    </div>
  );
}`;

export const useIndexedDBCacheFormDraftCode = `import { useState, useEffect, useRef } from 'react';
import { useIndexedDBCache } from '@spteck/spfx-react-controls';

interface Draft { name: string; email: string; message: string; }
const DRAFT_KEY = 'contact:draft';

function ContactForm() {
  const { getCachedData, setCachedData, removeCachedData } =
    useIndexedDBCache<Draft>();

  const [form, setForm]   = useState<Draft>({ name: '', email: '', message: '' });
  const timerRef          = useRef<ReturnType<typeof setTimeout>>();

  // Restore draft on mount
  useEffect(() => {
    getCachedData(DRAFT_KEY).then((saved) => {
      if (saved) setForm(saved);
    });
  }, []);

  // Debounced auto-save — 1.2 s after last keystroke
  const onChange = (field: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = { ...form, [field]: e.target.value };
    setForm(updated);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCachedData(DRAFT_KEY, updated), 1200);
  };

  const discard = async () => {
    await removeCachedData(DRAFT_KEY);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <form>
      <input value={form.name}    onChange={onChange('name')}    placeholder="Name" />
      <input value={form.email}   onChange={onChange('email')}   placeholder="Email" />
      <input value={form.message} onChange={onChange('message')} placeholder="Message" />
      <button type="button" onClick={discard}>Discard draft</button>
    </form>
  );
}`;

export const useIndexedDBCacheCartCode = `import { useState, useEffect } from 'react';
import { useIndexedDBCache } from '@spteck/spfx-react-controls';

interface CartItem { id: number; name: string; price: number; qty: number; }
const CART_KEY = 'shop:cart';

function ShoppingCart() {
  const { getCachedData, setCachedData, clearCache } =
    useIndexedDBCache<CartItem[]>();

  const [cart, setCart] = useState<CartItem[]>([]);

  // Hydrate cart from cache on mount (survives page reloads)
  useEffect(() => {
    getCachedData(CART_KEY).then((saved) => {
      if (saved) setCart(saved);
    });
  }, []);

  const persist = (items: CartItem[]) => {
    setCart(items);
    setCachedData(CART_KEY, items);   // no TTL → cart persists until cleared
  };

  const addItem = (product: Omit<CartItem, 'qty'>) => {
    const existing = cart.find((c) => c.id === product.id);
    persist(existing
      ? cart.map((c) => c.id === product.id ? { ...c, qty: c.qty + 1 } : c)
      : [...cart, { ...product, qty: 1 }]
    );
  };

  const removeItem = (id: number) =>
    persist(cart.filter((c) => c.id !== id));

  const emptyCart = async () => {
    await clearCache();
    setCart([]);
  };

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  return (
    <div>
      {cart.map((item) => (
        <div key={item.id}>
          {item.name} × {item.qty} = \${item.price * item.qty}
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <p>Total: \${total}</p>
      <button onClick={emptyCart}>Clear cart</button>
    </div>
  );
}`;

export const usePollingCode = `import { usePolling } from '@spteck/spfx-react-controls';

function StatusMonitor() {
  const [status, setStatus] = React.useState<string>('idle');

  const { startPolling, stopPolling, isPolling } = usePolling(
    async () => {
      const res  = await fetch('/api/health');
      const json = await res.json();
      setStatus(json.status);
    },
    5000,   // poll every 5 s
    false   // don't fire immediately — wait for startPolling()
  );

  return (
    <div>
      <p>Status: {status}</p>
      <p>Polling: {isPolling ? 'active' : 'stopped'}</p>
      <button onClick={startPolling}  disabled={isPolling}>Start</button>
      <button onClick={stopPolling}   disabled={!isPolling}>Stop</button>
    </div>
  );
}`;

export const useLoggingCode = `import { useLogging } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { log, warn, error, info, verbose } = useLogging();

  // Severity helpers
  info('Component mounted', { userId: 42 });
  warn('Slow response', { ms: 1500 });
  error('Request failed', new Error('Network timeout'));
  verbose('Debug trace', { payload });

  // Explicit level enum
  log('Custom message', LogLevel.Info, { extra: 'data' });

  // Entries are written through SPFx's native Log API.
}`;

export const useAppToastBasicCode = `import { useAppToast } from '@spteck/spfx-react-controls';

function MyComponent() {
  const {
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
    ToasterProvider,
  } = useAppToast({ position: 'top-end' });

  return (
    <div>
      <button onClick={() => showSuccessToast('Saved!', 'Your changes have been saved.')}>
        Success
      </button>
      <button onClick={() => showErrorToast('Error', 'Something went wrong. Please try again.')}>
        Error
      </button>
      <button onClick={() => showWarningToast('Warning', 'This action cannot be undone.')}>
        Warning
      </button>
      <button onClick={() => showInfoToast('Info', 'New updates are available.')}>
        Info
      </button>

      {/* Mount once at the root of your component */}
      <ToasterProvider />
    </div>
  );
}`;

export const useAppToastActionsCode = `import { useAppToast } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { showToast, ToasterProvider } = useAppToast({ position: 'bottom-end' });

  const handleDelete = () => {
    showToast(
      {
        title: 'Item deleted',
        body: 'The item has been removed from your list.',
        actions: [
          {
            label: 'Undo',
            appearance: 'primary',
            onClick: () => void('Undo delete'),
          },
          {
            label: 'Dismiss',
            appearance: 'subtle',
            onClick: () => {},
          },
        ],
      },
      { intent: 'warning', timeout: 8000 }
    );
  };

  return (
    <div>
      <button onClick={handleDelete}>Delete item</button>
      <ToasterProvider />
    </div>
  );
}`;

export const useAppToastDismissCode = `import { useAppToast } from '@spteck/spfx-react-controls';

function MyComponent() {
  const { showInfoToast, dismissToast, dismissAllToasts, ToasterProvider } =
    useAppToast({ position: 'top' });

  const handleLongTask = async () => {
    const id = showInfoToast('Processing…', 'Please wait while we process your request.', {
      timeout: -1, // keep open indefinitely
    });

    await runLongTask();

    dismissToast(id);
    showSuccessToast('Done!', 'Processing complete.');
  };

  return (
    <div>
      <button onClick={handleLongTask}>Start task</button>
      <button onClick={dismissAllToasts}>Clear all</button>
      <ToasterProvider />
    </div>
  );
}`;

// ─── useTimeZoneHelper ────────────────────────────────────────────────────────

export const useTimeZoneHelperBasicCode = `import { useTimeZoneHelper } from '@spteck/spfx-react-controls';

function MyComponent() {
  // timezone + locale are both optional
  // Falls back to browser timezone and 'en-US' when omitted
  const {
    formatInTimeZone,
    formatDate,
    getFormatRelative,
  } = useTimeZoneHelper('Europe/Paris', 'fr-FR');

  const now = new Date();

  // Format using date-fns-tz — DST-safe, displayed in the target tz
  const full  = formatInTimeZone(now, 'EEEE, MMMM d yyyy HH:mm:ss zzz');
  const short = formatInTimeZone(now, 'dd/MM/yyyy HH:mm');

  // Locale-aware absolute formatting (date-fns)
  const absolute = formatDate(now, 'PPpp');   // e.g. "29 avril 2026 à 14:32"
  const dateOnly = formatDate(now, 'PP');     // e.g. "29 avr. 2026"

  // Locale-aware relative time
  const relative = getFormatRelative(now);    // "il y a moins d'une minute"

  return <div>{full} · {relative}</div>;
}`;

export const useTimeZoneHelperConvertCode = `import { useTimeZoneHelper } from '@spteck/spfx-react-controls';

function MeetingScheduler() {
  const nycHelper = useTimeZoneHelper('America/New_York', 'en-US');
  const tokyoHelper = useTimeZoneHelper('Asia/Tokyo', 'ja-JP');

  // A UTC instant (e.g. from an API)
  const utcNow = new Date();

  // DST-safe conversion to each timezone
  const inNYC   = nycHelper.convertToUserTimeZone(utcNow);
  const inTokyo = tokyoHelper.convertToUserTimeZone(utcNow);

  // Format each in their local timezone
  const nycTime   = nycHelper.formatInTimeZone(inNYC,   'HH:mm zzz');
  const tokyoTime = tokyoHelper.formatInTimeZone(inTokyo, 'HH:mm zzz');

  // Round-trip back to UTC (lossless)
  const backToUTC = nycHelper.convertFromUserTimeZone(inNYC, 'America/New_York');
  void(backToUTC.toISOString()); // === utcNow.toISOString()

  // Browser offset
  const offsetMin = nycHelper.getTimezoneOffset();

  return (
    <div>
      <p>New York: {nycTime}</p>
      <p>Tokyo: {tokyoTime}</p>
      <p>Browser offset: {offsetMin} min</p>
    </div>
  );
}`;

export const useTimeZoneHelperLocaleCode = `import { useTimeZoneHelper } from '@spteck/spfx-react-controls';

// Relative time in any of the 80+ supported locales
function ActivityFeed({ items }: { items: { title: string; date: string }[] }) {
  const { getFormatRelative, formatDate } = useTimeZoneHelper(undefined, 'pt-BR');

  return (
    <ul>
      {items.map((item) => (
        <li key={item.title}>
          <strong>{item.title}</strong>
          {/* "há 2 horas" — locale-aware */}
          <span>{getFormatRelative(item.date)}</span>
          {/* "29 de abr. de 2026 às 14:32" */}
          <span>{formatDate(item.date, 'PPpp')}</span>
        </li>
      ))}
    </ul>
  );
}`;

export const useTimeZoneHelperWorldClockCode = `import { useTimeZoneHelper } from '@spteck/spfx-react-controls';

const CITIES = [
  { city: 'New York',  tz: 'America/New_York' },
  { city: 'London',    tz: 'Europe/London' },
  { city: 'Tokyo',     tz: 'Asia/Tokyo' },
  { city: 'Sydney',    tz: 'Australia/Sydney' },
];

function CityRow({ city, tz }: { city: string; tz: string }) {
  // One hook per city — each resolves its own timezone
  const { formatInTimeZone, convertToUserTimeZone } = useTimeZoneHelper(tz, 'en-US');

  const now   = new Date();
  const local = convertToUserTimeZone(now, tz);
  const isDay = local.getHours() >= 6 && local.getHours() < 18;

  return (
    <div>
      <span>{city}</span>
      <span>{formatInTimeZone(now, 'HH:mm:ss', tz)}</span>
      <span>{isDay ? '☀️' : '🌙'}</span>
    </div>
  );
}

function WorldClock() {
  return (
    <div>
      {CITIES.map((c) => <CityRow key={c.city} {...c} />)}
    </div>
  );
}`;
