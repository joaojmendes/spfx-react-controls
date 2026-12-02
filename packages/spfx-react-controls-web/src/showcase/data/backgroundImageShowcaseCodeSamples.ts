/*     BackgroundImage Showcase — Code Samples     */

export const backgroundImageBasicCode = `import { Title1, Body1 } from '@fluentui/react-components';
import { BackgroundImage, Stack } from '@spteck/spfx-react-controls';

<BackgroundImage src="https://picsum.photos/seed/bg1/800/400">
  <Stack direction="vertical" gap="s" style={{ padding: 40 }}>
    <Title1 style={{ color: '#fff' }}>Hero Section</Title1>
    <Body1 style={{ color: '#fff' }}>Content rendered on top of a background image.</Body1>
  </Stack>
</BackgroundImage>`;

export const backgroundImageRadiusCode = `import { Title3, Body1 } from '@fluentui/react-components';
import { BackgroundImage, Stack } from '@spteck/spfx-react-controls';

<BackgroundImage src="https://picsum.photos/seed/bg2/800/300" radius="large">
  <Stack direction="vertical" gap="s" style={{ padding: 32 }}>
    <Title3 style={{ color: '#fff' }}>Rounded Corners</Title3>
    <Body1 style={{ color: '#fff' }}>Use radius to apply border-radius to the background container.</Body1>
  </Stack>
</BackgroundImage>`;

export const backgroundImageOverlayCode = `import { Subtitle1, Body1 } from '@fluentui/react-components';
import { BackgroundImage, Stack } from '@spteck/spfx-react-controls';

<BackgroundImage src="https://picsum.photos/seed/bg3/800/300">
  <Stack direction="vertical" gap="s" style={{
    padding: 40,
    background: 'rgba(0,0,0,0.5)',
    minHeight: '100%',
  }}>
    <Subtitle1 style={{ color: '#fff' }}>With Dark Overlay</Subtitle1>
    <Body1 style={{ color: '#fff' }}>Wrap children in a semi-transparent layer for readability.</Body1>
  </Stack>
</BackgroundImage>`;

export const backgroundImageCardCode = `import { Subtitle2, Caption1 } from '@fluentui/react-components';
import { BackgroundImage, Stack } from '@spteck/spfx-react-controls';

<Stack direction="horizontal" gap="m" wrap>
  <BackgroundImage src="https://picsum.photos/seed/card1/400/250" radius="medium" style={{ flex: 1 }}>
    <Stack direction="vertical" gap="xs" style={{ padding: 24 }}>
      <Subtitle2 style={{ color: '#fff' }}>Card 1</Subtitle2>
      <Caption1 style={{ color: '#fff' }}>Description</Caption1>
    </Stack>
  </BackgroundImage>
  <BackgroundImage src="https://picsum.photos/seed/card2/400/250" radius="medium" style={{ flex: 1 }}>
    <Stack direction="vertical" gap="xs" style={{ padding: 24 }}>
      <Subtitle2 style={{ color: '#fff' }}>Card 2</Subtitle2>
      <Caption1 style={{ color: '#fff' }}>Description</Caption1>
    </Stack>
  </BackgroundImage>
</Stack>`;

export const backgroundImageEmptyCode = `import { BackgroundImage } from '@spteck/spfx-react-controls';

{/* No children — pure decorative background */}
<BackgroundImage
  src="https://picsum.photos/seed/bg4/800/200"
  radius="medium"
  style={{ height: 200 }}
/>`;
