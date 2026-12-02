import React, { useState, useEffect, useCallback } from 'react';
import {
  tokens,
  Card,
  CardHeader,
  CardPreview,
  Avatar,
  Badge,
  Body1,
  Body1Strong,
  Caption1,
  Subtitle2,
  Button,
  Switch,
  Divider,
  Spinner,
} from '@fluentui/react-components';
import {
  PersonRegular,
  MailRegular,
  BriefcaseRegular,
  ChartMultiple24Regular,
  PeopleTeam24Regular,
  DocumentBulletList24Regular,
  ArrowClockwise20Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { skeletonLoaderProps } from '../../data/componentProps';
import {
  Stack,
  TypographyControl,
  SkeletonLoader,
} from '@spteck/spfx-react-controls';
import {
  skeletonBasicCode,
  skeletonCardCode,
  skeletonAnimationCode,
  skeletonStaggerCode,
  skeletonConfigCode,
  skeletonRegistryCode,
  skeletonFallbackCode,
} from '../../data/skeletonShowcaseCodeSamples';

/* ─── Realistic Fluent UI demo components ───────────────────── */

const PersonaListItem: React.FC<{ name: string; role: string; email: string }> = ({
  name,
  role,
  email,
}) => (
  <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 16px' }}>
    <Avatar name={name} size={40} color="colorful" />
    <div style={{ flex: 1, minWidth: 0 }}>
      <Body1Strong block>{name}</Body1Strong>
      <Caption1 block style={{ color: tokens.colorNeutralForeground3 }}>
        {role} · {email}
      </Caption1>
    </div>
    <Badge appearance="tint" size="small" color="informative">
      Active
    </Badge>
  </div>
);

const ProfileCard: React.FC<{
  name: string;
  title: string;
  bannerColor: string;
}> = ({ name, title, bannerColor }) => (
  <Card style={{ width: 280 }}>
    <CardPreview>
      <div
        style={{
          width: '100%',
          height: 100,
          background: bannerColor,
        }}
      />
    </CardPreview>
    <CardHeader
      image={<Avatar name={name} size={36} color="colorful" />}
      header={<Subtitle2>{name}</Subtitle2>}
      description={
        <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
          {title}
        </Caption1>
      }
    />
  </Card>
);

const InfoCard: React.FC<{
  icon: React.ReactElement;
  value: string;
  label: string;
}> = ({ icon, value, label }) => (
  <Card style={{ width: 200, textAlign: 'center', padding: '20px 16px' }}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <Avatar icon={icon} shape="square" size={48} color="brand" />
      <Body1Strong>{value}</Body1Strong>
      <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>{label}</Caption1>
    </div>
  </Card>
);

const ArticleBlock: React.FC = () => (
  <div style={{ maxWidth: 500, padding: 16 }}>
    <Body1Strong block style={{ marginBottom: 8 }}>
      Getting Started with SPFx React Controls
    </Body1Strong>
    <Body1 block style={{ color: tokens.colorNeutralForeground2, marginBottom: 8 }}>
      The library provides 65+ Fluent UI 9 components for building modern
      SharePoint and Teams applications. Install via npm and wrap the web-part
      React tree in SPFxControlsProvider to get started.
    </Body1>
    <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
      April 15, 2026 · 5 min read
    </Caption1>
  </div>
);

/* ─── Auto-load hook ────────────────────────────────────── */

function useAutoLoad(delayMs = 3000) {
  const [loading, setLoading] = useState(true);
  const replay = useCallback(() => {
    setLoading(true);
  }, []);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), delayMs);
    return () => clearTimeout(t);
  }, [loading, delayMs]);
  return { loading, replay };
}

/* ─── Showcase ─────────────────────────────────────────── */

export const SkeletonShowcase: React.FC = () => {
  const [basicLoading, setBasicLoading] = useState(true);
  const [cardLoading, setCardLoading] = useState(true);
  const [staggerLoading, setStaggerLoading] = useState(true);
  const autoLoad = useAutoLoad(3000);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Skeleton Loader"
        description="Auto-extracting skeleton screens — wraps your components and generates pixel-perfect loading placeholders from the real DOM."
      />

      {/* ─── Basic Usage ─── */}
      <ShowcaseSection
        title="Basic Usage"
        description="Wrap any content with SkeletonLoader and toggle the loading prop. Bones are automatically extracted from the rendered children on the first frame."
        properties={skeletonLoaderProps}
        code={skeletonBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <Switch
            label={basicLoading ? 'Loading' : 'Loaded'}
            checked={basicLoading}
            onChange={(_, d) => setBasicLoading(d.checked)}
          />
          <div
            style={{
              border: `1px solid ${tokens.colorNeutralStroke1}`,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            <SkeletonLoader loading={basicLoading}>
              <Stack direction="vertical">
                <PersonaListItem
                  name="Alex Johnson"
                  role="Software Engineer"
                  email="alex@contoso.com"
                />
                <Divider />
                <PersonaListItem
                  name="Maria Garcia"
                  role="Product Manager"
                  email="maria@contoso.com"
                />
                <Divider />
                <PersonaListItem
                  name="David Chen"
                  role="UX Designer"
                  email="david@contoso.com"
                />
              </Stack>
            </SkeletonLoader>
          </div>
        </Stack>
      </ShowcaseSection>

      {/* ─── Card Example ─── */}
      <ShowcaseSection
        title="Card Skeleton"
        description="SkeletonLoader works with Fluent UI Card — the skeleton shape matches the card layout exactly."
        code={skeletonCardCode}
      >
        <Stack direction="vertical" gap="m">
          <Switch
            label={cardLoading ? 'Loading' : 'Loaded'}
            checked={cardLoading}
            onChange={(_, d) => setCardLoading(d.checked)}
          />
          <Stack direction="horizontal" gap="l" wrap>
            <SkeletonLoader loading={cardLoading}>
              <ProfileCard
                name="Olivia Wilson"
                title="Senior Developer"
                bannerColor={tokens.colorBrandBackground}
              />
            </SkeletonLoader>
            <SkeletonLoader loading={cardLoading}>
              <ProfileCard
                name="James Miller"
                title="Team Lead"
                bannerColor={tokens.colorPalettePurpleBackground2}
              />
            </SkeletonLoader>
            <SkeletonLoader loading={cardLoading}>
              <ProfileCard
                name="Emma Davis"
                title="Architect"
                bannerColor={tokens.colorPaletteTealBackground2}
              />
            </SkeletonLoader>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ─── Animation Styles ─── */}
      <ShowcaseSection
        title="Animation Styles"
        description="Choose pulse (default), shimmer, or solid. Set animate to false to disable animation entirely."
        code={skeletonAnimationCode}
      >
        <Stack direction="horizontal" gap="l" wrap>
          {(['pulse', 'shimmer', 'solid'] as const).map((animStyle) => (
            <Stack
              key={animStyle}
              direction="vertical"
              gap="s"
              style={{ width: 300 }}
            >
              <Badge appearance="outline" size="small">
                {animStyle}
              </Badge>
              <div
                style={{
                  border: `1px solid ${tokens.colorNeutralStroke1}`,
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
              >
                <SkeletonLoader loading animate={animStyle}>
                  <PersonaListItem
                    name="Animation Demo"
                    role="Engineer"
                    email="demo@contoso.com"
                  />
                </SkeletonLoader>
              </div>
            </Stack>
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Stagger & Transition ─── */}
      <ShowcaseSection
        title="Stagger & Transition"
        description="Stagger makes bones appear one by one. Transition adds a smooth fade-out when loading ends."
        code={skeletonStaggerCode}
      >
        <Stack direction="vertical" gap="m">
          <Switch
            label={staggerLoading ? 'Loading (stagger)' : 'Loaded (transition)'}
            checked={staggerLoading}
            onChange={(_, d) => setStaggerLoading(d.checked)}
          />
          <Stack direction="horizontal" gap="l" wrap>
            <SkeletonLoader loading={staggerLoading} stagger transition={400}>
              <InfoCard
                icon={<ChartMultiple24Regular />}
                value="1,248"
                label="Total Views"
              />
            </SkeletonLoader>
            <SkeletonLoader loading={staggerLoading} stagger transition={400}>
              <InfoCard
                icon={<PeopleTeam24Regular />}
                value="342"
                label="Active Users"
              />
            </SkeletonLoader>
            <SkeletonLoader loading={staggerLoading} stagger transition={400}>
              <InfoCard
                icon={<DocumentBulletList24Regular />}
                value="89"
                label="Reports"
              />
            </SkeletonLoader>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ─── Auto-load Demo ─── */}
      <ShowcaseSection
        title="Auto-load Demo"
        description="Watch the skeleton transition to real content automatically after 3 seconds. Click Replay to see it again."
        code={skeletonBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="s" alignItems="center">
            <Button
              icon={<ArrowClockwise20Regular />}
              appearance="subtle"
              onClick={autoLoad.replay}
            >
              Replay
            </Button>
            <Badge
              appearance="filled"
              color={autoLoad.loading ? 'important' : 'success'}
              size="small"
            >
              {autoLoad.loading ? 'Loading…' : 'Loaded'}
            </Badge>
          </Stack>
          <div
            style={{
              border: `1px solid ${tokens.colorNeutralStroke1}`,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            <SkeletonLoader loading={autoLoad.loading} animate="shimmer" transition={500}>
              <ArticleBlock />
            </SkeletonLoader>
          </div>
        </Stack>
      </ShowcaseSection>

      {/* ─── Fallback Content ─── */}
      <ShowcaseSection
        title="Fallback Content"
        description="Provide a fallback element (e.g. a Fluent Spinner) shown while loading before bones are available."
        code={skeletonFallbackCode}
      >
        <Stack
          direction="vertical"
          gap="s"
          padding="m"
          style={{
            borderRadius: 8,
            background: tokens.colorNeutralBackground3,
          }}
        >
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            The <strong>fallback</strong> prop is rendered while{' '}
            <code>loading=true</code> and no bones have been extracted yet. Useful
            for first-render or SSR.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ─── Global Configuration ─── */}
      <ShowcaseSection
        title="Global Configuration"
        description="Use configureSkeletonLoader() to set defaults for all instances — colors, animation style, speed, stagger, and transition."
        code={skeletonConfigCode}
      >
        <Stack
          direction="vertical"
          gap="s"
          padding="m"
          style={{
            borderRadius: 8,
            background: tokens.colorNeutralBackground3,
          }}
        >
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Call <strong>configureSkeletonLoader()</strong> once at app startup to
            override defaults for every SkeletonLoader instance. Per-instance props
            still take priority.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ─── Registry ─── */}
      <ShowcaseSection
        title="Bone Registry"
        description="Pre-register bones (e.g. from a build step or JSON file) so SkeletonLoader can render instantly without a DOM snapshot."
        code={skeletonRegistryCode}
      >
        <Stack
          direction="vertical"
          gap="s"
          padding="m"
          style={{
            borderRadius: 8,
            background: tokens.colorNeutralBackground3,
          }}
        >
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Use <strong>registerBones()</strong> to store named bone sets. When a
            SkeletonLoader matches by <code>name</code>, it renders the
            pre-registered bones immediately — no DOM extraction needed.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
