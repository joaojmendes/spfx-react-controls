import React, { useState, useCallback } from 'react';
import { tokens, Badge, Select, Input, Button, Divider } from '@fluentui/react-components';
import {
  ArrowSync24Regular,
} from '@fluentui/react-icons';
import { useTimeZoneHelper } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  useTimeZoneHelperBasicCode,
  useTimeZoneHelperConvertCode,
  useTimeZoneHelperLocaleCode,
  useTimeZoneHelperWorldClockCode,
} from '../../data/hooksShowcaseCodeSamples';
import { useTimeZoneHelperParams, useTimeZoneHelperReturn } from '../../data/hooksApiData';

// ─── Demo 1 — Format date in timezone ────────────────────────────────────────

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'America/Chicago',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney',
  'Pacific/Auckland',
];

const LOCALES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'pt-PT', label: 'Portuguese (Portugal)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'it-IT', label: 'Italian' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ko-KR', label: 'Korean' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'zh-TW', label: 'Chinese (Traditional)' },
  { code: 'ar-SA', label: 'Arabic (Saudi)' },
  { code: 'ru-RU', label: 'Russian' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'tr-TR', label: 'Turkish' },
  { code: 'pl-PL', label: 'Polish' },
  { code: 'nl-NL', label: 'Dutch' },
  { code: 'sv-SE', label: 'Swedish' },
  { code: 'nb-NO', label: 'Norwegian' },
];

const FormatDemo: React.FC = () => {
  const [tz, setTz] = useState('Europe/Paris');
  const [locale, setLocale] = useState('fr-FR');
  const now = new Date();
  const { formatInTimeZone, formatDate, getFormatRelative } = useTimeZoneHelper(tz, locale);

  const results = [
    { label: 'formatInTimeZone (full)', value: formatInTimeZone(now, 'EEEE, MMMM d yyyy HH:mm:ss zzz') },
    { label: 'formatInTimeZone (short)', value: formatInTimeZone(now, 'dd/MM/yyyy HH:mm') },
    { label: 'formatDate (PPpp)', value: formatDate(now) },
    { label: 'formatDate (PP)', value: formatDate(now, 'PP') },
    { label: 'getFormatRelative', value: getFormatRelative(now) },
  ];

  return (
    <Stack direction="vertical" gap="l">
      <Stack direction="horizontal" gap="m" wrap alignItems="flex-end">
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Timezone</TypographyControl>
          <Select value={tz} onChange={(_, d) => setTz(d.value)} style={{ minWidth: 200 }} aria-label="Timezone" title="Timezone">
            {TIMEZONES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </Stack>
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Locale</TypographyControl>
          <Select value={locale} onChange={(_, d) => setLocale(d.value)} style={{ minWidth: 200 }} aria-label="Locale" title="Locale">
            {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </Select>
        </Stack>
      </Stack>

      <Stack direction="vertical" gap="s">
        {results.map((r) => (
          <Stack
            key={r.label}
            direction="horizontal"
            gap="m"
            alignItems="center"
            style={{
              padding: '10px 14px',
              borderRadius: tokens.borderRadiusMedium,
              background: tokens.colorNeutralBackground3,
              borderLeft: `3px solid ${tokens.colorBrandBackground}`,
            }}
          >
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              style={{ minWidth: 190, flexShrink: 0 }}
            >
              {r.label}
            </TypographyControl>
            <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorNeutralForeground1}>
              {r.value}
            </TypographyControl>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
};

// ─── Demo 2 — Timezone conversions ───────────────────────────────────────────

const ConvertDemo: React.FC = () => {
  const [sourceTz, setSourceTz] = useState('America/New_York');
  const [targetTz, setTargetTz] = useState('Asia/Tokyo');
  const { convertToUserTimeZone, convertFromUserTimeZone, formatInTimeZone, getTimezoneOffset } =
    useTimeZoneHelper(sourceTz, 'en-US');
  const { formatInTimeZone: formatTarget } = useTimeZoneHelper(targetTz, 'en-US');

  const now = new Date();
  const inSource = convertToUserTimeZone(now, sourceTz);
  const backToUTC = convertFromUserTimeZone(inSource, sourceTz);
  const inTarget = convertToUserTimeZone(now, targetTz);

  return (
    <Stack direction="vertical" gap="l">
      <Stack direction="horizontal" gap="m" wrap alignItems="flex-end">
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Source timezone</TypographyControl>
          <Select value={sourceTz} onChange={(_, d) => setSourceTz(d.value)} style={{ minWidth: 200 }} aria-label="Source timezone" title="Source timezone">
            {TIMEZONES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </Stack>
        <Stack direction="vertical" gap="xs">
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Target timezone</TypographyControl>
          <Select value={targetTz} onChange={(_, d) => setTargetTz(d.value)} style={{ minWidth: 200 }} aria-label="Target timezone" title="Target timezone">
            {TIMEZONES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </Stack>
      </Stack>

      <Stack direction="vertical" gap="s">
        {[
          {
            label: 'UTC now',
            value: formatInTimeZone(now, 'yyyy-MM-dd HH:mm:ss', 'UTC'),
            color: tokens.colorPaletteRoyalBlueBorderActive,
          },
          {
            label: `In ${sourceTz}`,
            value: formatInTimeZone(inSource, 'yyyy-MM-dd HH:mm:ss'),
            color: tokens.colorPaletteGreenBorderActive,
          },
          {
            label: `In ${targetTz}`,
            value: formatTarget(inTarget, 'yyyy-MM-dd HH:mm:ss'),
            color: tokens.colorPalettePurpleBorderActive,
          },
          {
            label: 'Round-trip → UTC',
            value: backToUTC.toISOString(),
            color: tokens.colorPaletteDarkOrangeBorderActive,
          },
          {
            label: 'Browser offset (min)',
            value: String(getTimezoneOffset()),
            color: tokens.colorPaletteSteelBorderActive,
          },
        ].map((row) => (
          <Stack
            key={row.label}
            direction="horizontal"
            gap="m"
            alignItems="center"
            style={{
              padding: '10px 14px',
              borderRadius: tokens.borderRadiusMedium,
              background: tokens.colorNeutralBackground3,
              borderLeft: `3px solid ${row.color}`,
            }}
          >
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              style={{ minWidth: 190, flexShrink: 0 }}
            >
              {row.label}
            </TypographyControl>
            <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorNeutralForeground1}>
              {row.value}
            </TypographyControl>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
};

// ─── Demo 3 — Relative time & locale playground ───────────────────────────────

const PAST_OFFSETS = [
  { label: '30 seconds ago', ms: 30_000 },
  { label: '5 minutes ago', ms: 5 * 60_000 },
  { label: '2 hours ago', ms: 2 * 3600_000 },
  { label: '3 days ago', ms: 3 * 86400_000 },
  { label: '2 weeks ago', ms: 14 * 86400_000 },
  { label: '6 months ago', ms: 180 * 86400_000 },
  { label: '2 years ago', ms: 730 * 86400_000 },
];

const LocalePlayground: React.FC = () => {
  const [locale, setLocale] = useState('en-US');
  const { getFormatRelative, formatDate } = useTimeZoneHelper(undefined, locale);

  const now = Date.now();

  return (
    <Stack direction="vertical" gap="l">
      <Stack direction="vertical" gap="xs">
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Choose locale</TypographyControl>
        <Select value={locale} onChange={(_, d) => setLocale(d.value)} style={{ minWidth: 240 }} aria-label="Locale" title="Locale">
          {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </Select>
      </Stack>

      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          getFormatRelative — relative strings in <Badge appearance="tint" color="brand" size="small">{locale}</Badge>
        </TypographyControl>
        {PAST_OFFSETS.map((offset) => {
          const date = new Date(now - offset.ms);
          return (
            <Stack
              key={offset.label}
              direction="horizontal"
              gap="m"
              alignItems="center"
              style={{
                padding: '8px 14px',
                borderRadius: tokens.borderRadiusMedium,
                background: tokens.colorNeutralBackground3,
                borderLeft: `3px solid ${tokens.colorBrandBackground}`,
              }}
            >
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
                style={{ minWidth: 130, flexShrink: 0 }}
              >
                {offset.label}
              </TypographyControl>
              <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorNeutralForeground1}>
                {getFormatRelative(date)}
              </TypographyControl>
            </Stack>
          );
        })}
      </Stack>

      <Divider />

      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          formatDate — absolute strings
        </TypographyControl>
        {[
          { label: 'PPpp (default)', fmt: 'PPpp' },
          { label: 'PP (date only)', fmt: 'PP' },
          { label: 'p (time only)', fmt: 'p' },
          { label: 'EEEE, MMMM d', fmt: 'EEEE, MMMM d' },
          { label: 'MMM d, yyyy', fmt: 'MMM d, yyyy' },
        ].map((row) => (
          <Stack
            key={row.label}
            direction="horizontal"
            gap="m"
            alignItems="center"
            style={{
              padding: '8px 14px',
              borderRadius: tokens.borderRadiusMedium,
              background: tokens.colorNeutralBackground3,
              borderLeft: `3px solid ${tokens.colorPalettePurpleBorderActive}`,
            }}
          >
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              style={{ minWidth: 160, flexShrink: 0, fontFamily: '"Cascadia Code", Consolas, monospace' }}
            >
              {row.fmt}
            </TypographyControl>
            <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorNeutralForeground1}>
              {formatDate(new Date(), row.fmt)}
            </TypographyControl>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
};

// ─── Demo 4 — World clock ─────────────────────────────────────────────────────

const WORLD_CITIES = [
  { city: 'New York',  tz: 'America/New_York',   flag: '🇺🇸' },
  { city: 'London',    tz: 'Europe/London',       flag: '🇬🇧' },
  { city: 'Paris',     tz: 'Europe/Paris',        flag: '🇫🇷' },
  { city: 'Dubai',     tz: 'Asia/Dubai',          flag: '🇦🇪' },
  { city: 'Mumbai',    tz: 'Asia/Kolkata',        flag: '🇮🇳' },
  { city: 'Singapore', tz: 'Asia/Singapore',     flag: '🇸🇬' },
  { city: 'Tokyo',     tz: 'Asia/Tokyo',          flag: '🇯🇵' },
  { city: 'Sydney',    tz: 'Australia/Sydney',    flag: '🇦🇺' },
  { city: 'São Paulo', tz: 'America/Sao_Paulo',  flag: '🇧🇷' },
  { city: 'Los Angeles', tz: 'America/Los_Angeles', flag: '🇺🇸' },
];

const CityRow: React.FC<{ city: string; tz: string; flag: string }> = ({ city, tz, flag }) => {
  const { formatInTimeZone, convertToUserTimeZone } = useTimeZoneHelper(tz, 'en-US');
  const now = new Date();
  const local = convertToUserTimeZone(now, tz);
  const time = formatInTimeZone(now, 'HH:mm:ss', tz);
  const date = formatInTimeZone(now, 'EEE, MMM d', tz);
  // Day/night: 6–18 = day
  const hour = local.getHours();
  const isDay = hour >= 6 && hour < 18;

  return (
    <Stack
      direction="horizontal"
      gap="m"
      alignItems="center"
      style={{
        padding: '12px 16px',
        borderRadius: tokens.borderRadiusMedium,
        background: tokens.colorNeutralBackground3,
        borderLeft: `3px solid ${isDay ? tokens.colorPaletteGoldBorderActive : tokens.colorPaletteRoyalBlueBorderActive}`,
      }}
    >
      <span style={{ fontSize: 22 }}>{flag}</span>
      <Stack direction="vertical" gap="xs" style={{ flex: 1 }}>
        <TypographyControl fontSize="s" fontWeight="semibold" color={tokens.colorNeutralForeground1}>
          {city}
        </TypographyControl>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          {tz} · {date}
        </TypographyControl>
      </Stack>
      <Stack direction="vertical" gap="xs" alignItems="flex-end">
        <TypographyControl
          fontSize="l"
          fontWeight="semibold"
          color={isDay ? tokens.colorPaletteGoldForeground2 : tokens.colorPaletteRoyalBlueForeground2}
          style={{ fontFamily: '"Cascadia Code", Consolas, monospace' }}
        >
          {time}
        </TypographyControl>
        <Badge
          appearance="tint"
          color={isDay ? 'warning' : 'informative'}
          size="small"
        >
          {isDay ? '☀️ Day' : '🌙 Night'}
        </Badge>
      </Stack>
    </Stack>
  );
};

const WorldClockDemo: React.FC = () => {
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  return (
    <Stack direction="vertical" gap="l">
      <Stack direction="horizontal" gap="m" alignItems="center">
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          Real-time world clock using <code>convertToUserTimeZone</code> + <code>formatInTimeZone</code> per city.
        </TypographyControl>
        <Button
          appearance="subtle"
          icon={<ArrowSync24Regular />}
          onClick={refresh}
          size="small"
        >
          Refresh
        </Button>
      </Stack>
      <Stack direction="vertical" gap="s" key={tick}>
        {WORLD_CITIES.map((c) => (
          <CityRow key={c.city} {...c} />
        ))}
      </Stack>
    </Stack>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export const UseTimeZoneHelperShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="useTimeZoneHelper"
      description="Unified timezone conversion and locale-aware date formatting hook. Combines DST-safe conversions (date-fns-tz) with locale-aware relative/absolute formatting (date-fns) in a single API."
      badge="hook"
    />

    {/* API reference */}
    <ShowcaseSection
      title="API Reference — Parameters"
      description="Arguments passed to useTimeZoneHelper(timezone?, locale?)." code={''}     >
      <ControlProps properties={useTimeZoneHelperParams} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — Return type"
      description="Methods and values returned by useTimeZoneHelper()." code={''}     >
      <ControlProps properties={useTimeZoneHelperReturn} />
    </ShowcaseSection>

    {/* Demo 1 — Format in timezone */}
    <ShowcaseSection
      title="Format date in timezone"
      description="Choose a timezone and locale — see the same instant formatted in multiple ways using formatInTimeZone, formatDate, and getFormatRelative."
      code={useTimeZoneHelperBasicCode}
    >
      <FormatDemo />
    </ShowcaseSection>

    {/* Demo 2 — DST-safe conversions */}
    <ShowcaseSection
      title="DST-safe timezone conversions"
      description="Convert a UTC instant to any timezone and back, verifying the round-trip is lossless. Powered by date-fns-tz toZonedTime / fromZonedTime."
      code={useTimeZoneHelperConvertCode}
    >
      <ConvertDemo />
    </ShowcaseSection>

    {/* Demo 3 — Locale playground */}
    <ShowcaseSection
      title="Locale playground"
      description="Switch locale to see relative and absolute dates rendered in 20 languages — from Arabic to Japanese to Russian."
      code={useTimeZoneHelperLocaleCode}
    >
      <LocalePlayground />
    </ShowcaseSection>

    {/* Demo 4 — World clock */}
    <ShowcaseSection
      title="World clock"
      description="Live world clock across 10 cities. Each row is an independent useTimeZoneHelper(tz) call, showing day/night state from the local hour."
      code={useTimeZoneHelperWorldClockCode}
    >
      <WorldClockDemo />
    </ShowcaseSection>
  </Stack>
);
