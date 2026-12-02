import React, { useState, useEffect, useRef, useCallback } from 'react';
import { tokens, Badge, Button, Input, Select, Spinner } from '@fluentui/react-components';
import {
  DatabaseSearch24Regular,
  ArrowSync24Regular,
  Delete24Regular,
  Checkmark24Regular,
  Timer24Regular,
  DocumentEdit24Regular,
  Cart24Regular,
  Add24Regular,
  Subtract24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import {
  Stack,
  TypographyControl,
  useIndexedDBCache,
} from '@spteck/spfx-react-controls';
import {
  useIndexedDBCacheSetupCode,
  useIndexedDBCacheCacheFirstCode,
  useIndexedDBCacheFormDraftCode,
  useIndexedDBCacheCartCode,
} from '../../data/hooksShowcaseCodeSamples';
import {
  useIndexedDBCacheReturn,
  useCachedDataParams,
  useCachedDataReturn,
} from '../../data/hooksApiData';

/* ─────────────────────────────────────────
   Shared singleton provider (browser-safe)
───────────────────────────────────────── */
/* ─── API REFERENCE ──────────────────────── */
const METHODS = [
  { name: 'getCachedData<T>(key)', returns: 'Promise<T | undefined>', desc: 'Read a cached value by key. Returns undefined if missing or expired.' },
  { name: 'setCachedData(key, value, ttl?)', returns: 'Promise<void>', desc: 'Store a value. Optional TTL in minutes — omit for no expiry.' },
  { name: 'removeCachedData(key)', returns: 'Promise<void>', desc: 'Delete a single cache entry.' },
  { name: 'clearCache()', returns: 'Promise<void>', desc: 'Wipe all entries from the storage store.' },
];

const MethodReference: React.FC = () => (
  <Stack direction="vertical" gap="s">
    {METHODS.map((m) => (
      <Stack
        key={m.name}
        direction="vertical"
        gap="xs"
        style={{
          padding: '12px 16px',
          borderRadius: tokens.borderRadiusMedium,
          background: tokens.colorNeutralBackground3,
          borderLeft: `3px solid ${tokens.colorBrandBackground}`,
        }}
      >
        <Stack direction="horizontal" gap="s" alignItems="center" wrap>
          <Badge appearance="filled" color="brand" size="small"
            style={{ fontFamily: '"Cascadia Code", Consolas, monospace', whiteSpace: 'nowrap' }}>
            {m.name}
          </Badge>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            → {m.returns}
          </TypographyControl>
        </Stack>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2}>{m.desc}</TypographyControl>
      </Stack>
    ))}
  </Stack>
);

/* ─── DEMO 1: Cache-first Data Loader ───── */
interface UserProfile { id: number; name: string; email: string; department: string; }

const FAKE_USERS: UserProfile[] = [
  { id: 1, name: 'Alice Johnson', email: 'alice@contoso.com', department: 'Engineering' },
  { id: 2, name: 'Bob Martinez',  email: 'bob@contoso.com',   department: 'Design' },
  { id: 3, name: 'Clara Smith',   email: 'clara@contoso.com', department: 'Product' },
];

const fakeApiFetch = (): Promise<UserProfile[]> =>
  new Promise((resolve) => setTimeout(() => resolve(FAKE_USERS), 900));

const CacheFirstDemo: React.FC = () => {
  const { getCachedData, setCachedData, removeCachedData } = useIndexedDBCache<UserProfile[]>();
  const [users, setUsers]     = useState<UserProfile[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [log, setLog]         = useState<{ text: string; color: string }[]>([]);
  const [ttl, setTtl]         = useState('5');

  const addLog = (text: string, color: string) =>
    setLog((prev) => [{ text, color }, ...prev].slice(0, 6));

  const load = async () => {
    setLoading(true);
    const t0 = Date.now();
    const cached = await getCachedData('demo:users');
    if (cached) {
      setUsers(cached);
      addLog(`✓ Cache HIT — loaded in ${Date.now() - t0}ms`, tokens.colorPaletteGreenForeground1);
    } else {
      addLog('· Cache miss — fetching from API…', tokens.colorNeutralForeground3);
      const data = await fakeApiFetch();
      await setCachedData('demo:users', data, Number(ttl));
      setUsers(data);
      addLog(`✓ API response cached (TTL ${ttl} min) — ${Date.now() - t0}ms`, tokens.colorBrandForeground1);
    }
    setLoading(false);
  };

  const invalidate = async () => {
    await removeCachedData('demo:users');
    setUsers(null);
    addLog('✗ Cache invalidated', tokens.colorPaletteRedForeground1);
  };

  return (
    <Stack direction="vertical" gap="m">
      <Stack direction="horizontal" gap="s" alignItems="center" wrap>
        <Button appearance="primary" icon={<DatabaseSearch24Regular />} onClick={load} disabled={loading}>
          {loading ? 'Loading…' : 'Load Users'}
        </Button>
        <Button appearance="subtle" icon={<Delete24Regular />} onClick={invalidate}>
          Invalidate Cache
        </Button>
        <Stack direction="horizontal" gap="xs" alignItems="center">
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>TTL:</TypographyControl>
          <Select
            aria-label="TTL in minutes"
            title="TTL in minutes"
            value={ttl}
            onChange={(_, d) => setTtl(d.value)}
            style={{ width: 100 }}
          >
            <option value="1">1 min</option>
            <option value="5">5 min</option>
            <option value="60">60 min</option>
          </Select>
        </Stack>
      </Stack>

      {loading && (
        <Stack direction="horizontal" gap="s" alignItems="center">
          <Spinner size="tiny" />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Simulating API call (~900ms)…</TypographyControl>
        </Stack>
      )}

      {users && !loading && (
        <Stack direction="vertical" gap="xs">
          {users.map((u) => (
            <Stack
              key={u.id}
              direction="horizontal"
              gap="m"
              alignItems="center"
              style={{
                padding: '8px 12px',
                borderRadius: tokens.borderRadiusMedium,
                background: tokens.colorNeutralBackground3,
              }}
            >
              <Stack direction="vertical" gap="xs" style={{ flex: 1 }}>
                <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground1}>{u.name}</TypographyControl>
                <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>{u.email}</TypographyControl>
              </Stack>
              <Badge appearance="outline" size="small">{u.department}</Badge>
            </Stack>
          ))}
        </Stack>
      )}

      {log.length > 0 && (
        <Stack direction="vertical" gap="xs"
          style={{ padding: '10px 14px', borderRadius: tokens.borderRadiusMedium, background: tokens.colorNeutralBackground4 }}>
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>Activity log</TypographyControl>
          {log.map((l, i) => (
            <TypographyControl key={i} fontSize="xs" color={l.color}>{l.text}</TypographyControl>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

/* ─── DEMO 2: Form Draft Auto-Save ────── */
interface DraftForm { name: string; email: string; message: string; }
const DRAFT_KEY = 'demo:form_draft';

const FormDraftDemo: React.FC = () => {
  const { getCachedData, setCachedData, removeCachedData } = useIndexedDBCache<DraftForm>();
  const [form, setForm]       = useState<DraftForm>({ name: '', email: '', message: '' });
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore draft on mount
  useEffect(() => {
    getCachedData(DRAFT_KEY).then((draft) => {
      if (draft) { setForm(draft); setRestored(true); }
    }).catch(() => setRestored(false));
  }, []);

  const autoSave = useCallback((data: DraftForm) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      await setCachedData(DRAFT_KEY, data);
      setSavedAt(new Date().toLocaleTimeString());
    }, 1200);
  }, [setCachedData]);

  const onChange = (field: keyof DraftForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const updated = { ...form, [field]: e.target.value };
    setForm(updated);
    setRestored(false);
    autoSave(updated);
  };

  const discard = async () => {
    await removeCachedData(DRAFT_KEY);
    setForm({ name: '', email: '', message: '' });
    setSavedAt(null);
    setRestored(false);
  };

  return (
    <Stack direction="vertical" gap="m">
      {restored && (
        <Stack direction="horizontal" gap="s" alignItems="center"
          style={{ padding: '8px 14px', borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorPaletteTealBackground2, border: `1px solid ${tokens.colorPaletteTealBorderActive}` }}>
          <Checkmark24Regular style={{ color: tokens.colorPaletteTealForeground2, fontSize: 16 }} />
          <TypographyControl fontSize="xs" color={tokens.colorPaletteTealForeground2}>
            Draft restored from cache
          </TypographyControl>
        </Stack>
      )}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Name</TypographyControl>
        <Input value={form.name} onChange={onChange('name')} placeholder="Your name" />
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Email</TypographyControl>
        <Input value={form.email} onChange={onChange('email')} placeholder="your@email.com" />
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Message</TypographyControl>
        <textarea
          value={form.message}
          onChange={onChange('message')}
          placeholder="Write your message…"
          rows={3}
          style={{
            width: '100%', padding: '8px 12px', borderRadius: tokens.borderRadiusSmall,
            border: `1px solid ${tokens.colorNeutralStroke1}`,
            background: tokens.colorNeutralBackground1,
            color: tokens.colorNeutralForeground1,
            fontFamily: 'inherit', fontSize: 13, resize: 'vertical', boxSizing: 'border-box',
          }}
        />
      </Stack>
      <Stack direction="horizontal" gap="s" alignItems="center" wrap>
        <Button appearance="subtle" icon={<Delete24Regular />} onClick={discard}>
          Discard Draft
        </Button>
        {savedAt && (
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Draft auto-saved at {savedAt}
          </TypographyControl>
        )}
        {!savedAt && (form.name || form.email || form.message) && (
          <Stack direction="horizontal" gap="xs" alignItems="center">
            <Timer24Regular style={{ fontSize: 14, color: tokens.colorNeutralForeground3 }} />
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Saving…</TypographyControl>
          </Stack>
        )}
      </Stack>
    </Stack>
  );
};

/* ─── DEMO 3: Persistent Shopping Cart ── */
interface CartItem { id: number; name: string; price: number; qty: number; }
const CART_KEY = 'demo:cart';
const CATALOG: Omit<CartItem, 'qty'>[] = [
  { id: 1, name: 'React Controls Pro',   price: 49 },
  { id: 2, name: 'Design System Bundle', price: 129 },
  { id: 3, name: 'SPFx Starter Kit',     price: 79 },
];

const CartDemo: React.FC = () => {
  const { getCachedData, setCachedData, clearCache } = useIndexedDBCache<CartItem[]>();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getCachedData(CART_KEY).then((saved) => {
      if (saved) setCart(saved);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  const persist = (items: CartItem[]) => {
    setCart(items);
    setCachedData(CART_KEY, items).catch(() => undefined);
  };

  const addItem = (product: Omit<CartItem, 'qty'>) => {
    const existing = cart.find((c) => c.id === product.id);
    if (existing) {
      persist(cart.map((c) => c.id === product.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      persist([...cart, { ...product, qty: 1 }]);
    }
  };

  const changeQty = (id: number, delta: number) => {
    const updated = cart
      .map((c) => c.id === id ? { ...c, qty: c.qty + delta } : c)
      .filter((c) => c.qty > 0);
    persist(updated);
  };

  const clearAll = async () => {
    await clearCache();
    setCart([]);
  };

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  if (!loaded) return <Spinner size="tiny" />;

  return (
    <Stack direction="vertical" gap="m">
      {/* Catalog */}
      <Stack direction="vertical" gap="xs">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>CATALOG</TypographyControl>
        {CATALOG.map((p) => (
          <Stack key={p.id} direction="horizontal" gap="s" alignItems="center"
            style={{ padding: '8px 12px', borderRadius: tokens.borderRadiusMedium, background: tokens.colorNeutralBackground3 }}>
            <Stack direction="vertical" gap="xs" style={{ flex: 1 }}>
              <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground1}>{p.name}</TypographyControl>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>${p.price}</TypographyControl>
            </Stack>
            <Button size="small" appearance="primary" icon={<Add24Regular />} onClick={() => addItem(p)}>
              Add
            </Button>
          </Stack>
        ))}
      </Stack>

      {/* Cart */}
      {cart.length > 0 && (
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>CART (persisted in cache)</TypographyControl>
          {cart.map((item) => (
            <Stack key={item.id} direction="horizontal" gap="s" alignItems="center"
              style={{ padding: '8px 12px', borderRadius: tokens.borderRadiusMedium,
                background: tokens.colorPaletteTealBackground2, border: `1px solid ${tokens.colorPaletteTealBorderActive}` }}>
              <TypographyControl fontSize="xs" style={{ flex: 1 }} color={tokens.colorNeutralForeground1}>{item.name}</TypographyControl>
              <Stack direction="horizontal" gap="xs" alignItems="center">
                <Button size="small" appearance="subtle" icon={<Subtract24Regular />} onClick={() => changeQty(item.id, -1)} />
                <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground1}>{item.qty}</TypographyControl>
                <Button size="small" appearance="subtle" icon={<Add24Regular />} onClick={() => changeQty(item.id, 1)} />
              </Stack>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2} style={{ minWidth: 50, textAlign: 'right' }}>
                ${item.price * item.qty}
              </TypographyControl>
            </Stack>
          ))}
          <Stack direction="horizontal" gap="s" alignItems="center" style={{ paddingTop: 4 }}>
            <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground1} style={{ flex: 1 }}>
              Total: ${total}
            </TypographyControl>
            <Button size="small" appearance="subtle" icon={<Delete24Regular />} onClick={clearAll}>Clear cart</Button>
          </Stack>
        </Stack>
      )}

      {cart.length === 0 && loaded && (
        <Stack style={{ padding: '12px 16px', borderRadius: tokens.borderRadiusMedium, background: tokens.colorNeutralBackground3 }}>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Cart is empty — add items above. Refresh the page and items will be restored from cache.
          </TypographyControl>
        </Stack>
      )}
    </Stack>
  );
};

/* ─── Page ─── */
export const UseIndexedDBCacheShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
      <PageHeader
        title="useIndexedDBCache"
        description="Browser-storage-backed caching hook for offline-first data patterns, with async get, set (including optional TTL), remove, and clear operations."
        badge="hook"
      />

      <ShowcaseSection
        title="Basic Usage"
        description="Call the hook directly in a component. Values are stored in namespaced localStorage and can include an expiration time."
        code={useIndexedDBCacheSetupCode}
      >
        <MethodReference />
      </ShowcaseSection>

      <ShowcaseSection
        title="Cache-first Data Loading"
        description="Click 'Load Users' twice to see the cache HIT on the second call. Invalidate the cache to force a fresh API fetch. Adjust TTL before caching to control expiry."
        code={useIndexedDBCacheCacheFirstCode}
      >
        <CacheFirstDemo />
      </ShowcaseSection>

      <ShowcaseSection
        title="Form Draft Auto-Save"
        description="The form draft is saved to cache 1.2 s after you stop typing — no manual save required. Reload the page; the draft is restored automatically on mount."
        code={useIndexedDBCacheFormDraftCode}
      >
        <FormDraftDemo />
      </ShowcaseSection>

      <ShowcaseSection
        title="Persistent Shopping Cart"
        description="Cart state is written to cache on every change. Refresh the page — items survive because they are loaded back from cache on mount."
        code={useIndexedDBCacheCartCode}
      >
        <CartDemo />
      </ShowcaseSection>

      <ShowcaseSection
        title="API Reference — useIndexedDBCache() return type"
        description="useIndexedDBCache<T>() takes no parameters and returns the following async cache methods." code={''}     >
        <ControlProps properties={useIndexedDBCacheReturn} />
      </ShowcaseSection>

      <ShowcaseSection
        title="API Reference — useCachedData() parameters"
        description="useCachedData<T>(key, fetcher, expirationInMinutes?) is a higher-level hook that combines fetching and caching in one call." code={''}      >
        <ControlProps properties={useCachedDataParams} />
      </ShowcaseSection>

      <ShowcaseSection
        title="API Reference — useCachedData() return type"
        description="Properties returned by useCachedData()." code={''}     >
        <ControlProps properties={useCachedDataReturn} />
      </ShowcaseSection>
  </Stack>
);
