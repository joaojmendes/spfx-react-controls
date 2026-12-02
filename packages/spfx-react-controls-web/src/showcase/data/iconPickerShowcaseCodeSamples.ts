export const iconPickerIconifyUsageCode = `// 1. Install the peer dependency
// npm install @iconify/react

// 2. Import the Icon component
import { Icon } from '@iconify/react';

// 3. Render any Iconify icon by its full name  (collection:icon-name)
<Icon icon="fluent:star-20-regular" width={20} height={20} />
<Icon icon="fluent:home-20-filled" width={24} height={24} />
<Icon icon="lucide:rocket" width={20} height={20} />
<Icon icon="logos:react" width={32} height={32} />

// 4. Style with colour / Fluent tokens
<Icon
  icon="fluent:checkmark-circle-20-filled"
  width={20}
  height={20}
  style={{ color: tokens.colorPaletteGreenForeground1 }}
/>

// 5. Use the icon name returned by IconPicker
const [selectedIcon, setSelectedIcon] = useState('fluent:star-20-regular');

<IconPicker
  trigger={<Button>Pick icon</Button>}
  onIconSelect={setSelectedIcon}
/>

{/* Render the picked icon anywhere in your UI */}
<Icon icon={selectedIcon} width={24} height={24} />`;

export const iconPickerBasicCode = `import { useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, Stack, TypographyControl, getIconLabel } from '@spteck/spfx-react-controls';

const [basicIcon, setBasicIcon] = useState('');

<Stack direction="vertical" gap="m">
  <IconPicker
    trigger={<Button>Pick icon</Button>}
    onIconSelect={(icon) => setBasicIcon(icon)}
  />
  {basicIcon && (
    <Stack direction="horizontal" gap="s" alignItems="center">
      <Icon icon={basicIcon} width={32} height={32} />
      <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
        {getIconLabel(basicIcon)}
      </TypographyControl>
    </Stack>
  )}
</Stack>`;

export const iconPickerControlledCode = `import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, Stack, getIconLabel } from '@spteck/spfx-react-controls';

const [controlled, setControlled] = useState(false);
const [controlledIcon, setControlledIcon] = useState('fluent:star-20-regular');

<Stack direction="horizontal" gap="s" alignItems="center">
  <Button onClick={() => setControlled(true)}>Open picker externally</Button>
  <IconPicker
    open={controlled}
    onOpenChange={setControlled}
    trigger={
      <Button appearance="subtle" icon={<Icon icon={controlledIcon} width={20} height={20} />}>
        {getIconLabel(controlledIcon)}
      </Button>
    }
    onIconSelect={(icon) => {
      setControlledIcon(icon);
      setControlled(false);
    }}
  />
</Stack>`;

export const iconPickerCustomSizeCode = `import { Button } from '@fluentui/react-components';
import { IconPicker } from '@spteck/spfx-react-controls';

<IconPicker
  trigger={<Button appearance="outline">Icons (32 px) ↘</Button>}
  onIconSelect={() => undefined}
  iconSize={32}
  popoverWidth={380}
  maxGridHeight={300}
  searchPlaceholder="Find an icon…"
  positioning="below-end"
/>`;

export const iconPickerButtonCode = `import { useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, Stack, TypographyControl, getIconLabel } from '@spteck/spfx-react-controls';

const [buttonIcon, setButtonIcon] = useState('fluent:home-20-regular');

<Stack direction="vertical" gap="m">
  <IconPicker
    trigger={
      <Button
        appearance="outline"
        icon={<Icon icon={buttonIcon} width={20} height={20} />}
      >
        {getIconLabel(buttonIcon)}
      </Button>
    }
    onIconSelect={setButtonIcon}
  />
  <Stack direction="horizontal" gap="s" alignItems="center">
    <Icon icon={buttonIcon} width={28} height={28} style={{ color: tokens.colorBrandForeground1 }} />
    <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
      iconify name: <code>{buttonIcon}</code>
    </TypographyControl>
  </Stack>
</Stack>`;

export const iconPickerDefaultCollectionCode = `import { useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, Stack, TypographyControl, getIconLabel } from '@spteck/spfx-react-controls';

// Open the picker pre-set to a specific collection instead of "All icon sets".
const [icon, setIcon] = useState('');

<Stack direction="vertical" gap="m">
  <IconPicker
    trigger={<Button>Pick a Lucide icon</Button>}
    defaultCollection="lucide"
    onIconSelect={setIcon}
  />
  {icon && (
    <Stack direction="horizontal" gap="s" alignItems="center">
      <Icon icon={icon} width={32} height={32} />
      <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
        {getIconLabel(icon)} — <code>{icon}</code>
      </TypographyControl>
    </Stack>
  )}
</Stack>`;

export const iconPickerLogosCode = `import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, ICON_COLLECTIONS, Stack, TypographyControl, getIconLabel } from '@spteck/spfx-react-controls';

// Restrict the picker to a single collection by passing a filtered array.
const logosOnly = ICON_COLLECTIONS.filter(c => c.key === 'logos');

const [logoIcon, setLogoIcon] = useState('');

<Stack direction="vertical" gap="m">
  <IconPicker
    trigger={<Button appearance="outline">Pick a tech logo</Button>}
    collections={logosOnly}
    onIconSelect={(icon) => setLogoIcon(icon)}
  />
  {logoIcon && (
    <Stack direction="horizontal" gap="s" alignItems="center">
      <Icon icon={logoIcon} width={36} height={36} />
      <TypographyControl fontSize="s">{getIconLabel(logoIcon)}</TypographyControl>
    </Stack>
  )}
</Stack>`;

