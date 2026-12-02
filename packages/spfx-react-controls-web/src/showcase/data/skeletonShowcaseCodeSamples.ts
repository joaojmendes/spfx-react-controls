/*     Skeleton Showcase — Code Samples     */

export const skeletonBasicCode = `import { SkeletonLoader } from '@spteck/spfx-react-controls';

const [loading, setLoading] = useState(true);

<SkeletonLoader loading={loading}>
  <div style={{ display: 'flex', gap: 12, padding: 16 }}>
    <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e0e0e0' }} />
    <div style={{ flex: 1 }}>
      <div style={{ width: '60%', height: 16, background: '#e0e0e0', borderRadius: 4 }} />
      <div style={{ width: '90%', height: 14, marginTop: 8, background: '#e0e0e0', borderRadius: 4 }} />
    </div>
  </div>
</SkeletonLoader>`;

export const skeletonCardCode = `import { SkeletonLoader } from '@spteck/spfx-react-controls';
import { Card, CardHeader, CardPreview, Text } from '@fluentui/react-components';

const [loading, setLoading] = useState(true);

<SkeletonLoader loading={loading} name="profile-card">
  <Card style={{ width: 320 }}>
    <CardPreview>
      <img src="https://picsum.photos/320/180" alt="Preview" style={{ width: '100%' }} />
    </CardPreview>
    <CardHeader
      image={<div style={{ width: 32, height: 32, borderRadius: '50%', background: '#bbb' }} />}
      header={<Text weight="semibold">Card Title</Text>}
      description={<Text size={200}>Description text</Text>}
    />
  </Card>
</SkeletonLoader>`;

export const skeletonAnimationCode = `import { SkeletonLoader } from '@spteck/spfx-react-controls';

{/* Pulse animation (default) */}
<SkeletonLoader loading={true} animate="pulse">
  <MyComponent />
</SkeletonLoader>

{/* Shimmer animation */}
<SkeletonLoader loading={true} animate="shimmer">
  <MyComponent />
</SkeletonLoader>

{/* Solid — no animation */}
<SkeletonLoader loading={true} animate="solid">
  <MyComponent />
</SkeletonLoader>`;

export const skeletonStaggerCode = `import { SkeletonLoader } from '@spteck/spfx-react-controls';

{/* Stagger: bones fade in one by one (80ms default) */}
<SkeletonLoader loading={true} stagger>
  <MyComponent />
</SkeletonLoader>

{/* Custom stagger delay */}
<SkeletonLoader loading={true} stagger={120}>
  <MyComponent />
</SkeletonLoader>

{/* Fade-out transition when loading ends */}
<SkeletonLoader loading={loading} transition={400}>
  <MyComponent />
</SkeletonLoader>`;

export const skeletonConfigCode = `import { configureSkeletonLoader } from '@spteck/spfx-react-controls';

// Set global defaults for all SkeletonLoader instances
configureSkeletonLoader({
  color: '#e5e5e5',
  darkColor: '#2a2a2a',
  animate: 'shimmer',
  shimmerColor: '#ebebeb',
  darkShimmerColor: '#333333',
  speed: '2s',
  shimmerAngle: 110,
  stagger: 80,
  transition: 300,
});`;

export const skeletonRegistryCode = `import { registerBones, SkeletonLoader } from '@spteck/spfx-react-controls';
import profileBones from './bones/profile-card.bones.json';

// Register pre-generated bones (e.g. from a build step)
registerBones({
  'profile-card': profileBones,
});

// SkeletonLoader auto-resolves by name
<SkeletonLoader loading={loading} name="profile-card">
  <ProfileCard />
</SkeletonLoader>`;

export const skeletonFallbackCode = `import { SkeletonLoader } from '@spteck/spfx-react-controls';
import { Spinner } from '@fluentui/react-components';

{/* Show a Fluent Spinner while no bones are available */}
<SkeletonLoader
  loading={true}
  fallback={<Spinner label="Loading..." />}
>
  <MyComponent />
</SkeletonLoader>`;

export const skeletonSpfxCode = `
import {
  SPFxControlsProvider,
  SkeletonLoader,
  Stack,
} from '@spteck/spfx-react-controls';

export default class DashboardWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;

    const element = (
      <SPFxControlsProvider context={appContext}>
        <SkeletonLoader loading={isLoading} animate="shimmer">
          <Stack direction="vertical" gap="m">
            <DashboardContent data={data} />
          </Stack>
        </SkeletonLoader>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
