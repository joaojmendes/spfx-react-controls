import React, { useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  IconPicker,
  ICON_COLLECTIONS,
  Stack,
  TypographyControl,
  getIconLabel,
} from '@spteck/spfx-react-controls';
import {
  iconPickerBasicCode,
  iconPickerControlledCode,
  iconPickerCustomSizeCode,
  iconPickerButtonCode,
  iconPickerDefaultCollectionCode,
  iconPickerLogosCode,
  iconPickerIconifyUsageCode,
} from '../../data/iconPickerShowcaseCodeSamples';
import { iconPickerProps } from '../../data/componentProps';

export const IconPickerShowcase: React.FC = () => {
  const [basicIcon, setBasicIcon] = useState('');
  const [controlled, setControlled] = useState(false);
  const [controlledIcon, setControlledIcon] = useState('fluent:star-20-regular');
  const [buttonIcon, setButtonIcon] = useState('fluent:home-20-regular');
  const [defaultCollectionIcon, setDefaultCollectionIcon] = useState('');
  const [logoIcon, setLogoIcon] = useState('');

  const logosOnly = React.useMemo(() => ICON_COLLECTIONS.filter(c => c.key === 'logos'), []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Icon Picker"
        description="A searchable icon picker powered by Iconify with access to 200 000+ icons across 44 collections. Opens in 'All icon sets' mode by default — type any keyword to search across every collection at once. Use the collection dropdown to focus on a specific set (Fluent, Fluent Color, Lucide, Material Symbols, Logos, and more). Supports controlled open state, category filtering, configurable icon size, and a flexible trigger slot."
      />

      {/* Rendering icons — @iconify/react */}
      <ShowcaseSection
        title="Rendering icons — @iconify/react"
        description="IconPicker returns an Iconify icon name string (e.g. fluent:star-20-regular). To render it you need the @iconify/react peer dependency. Install it with npm install @iconify/react, then use the Icon component anywhere in your app."
        code={iconPickerIconifyUsageCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="m" alignItems="center">
            <Icon icon="fluent:star-20-regular" width={24} height={24} />
            <Icon icon="fluent:home-20-filled" width={24} height={24} style={{ color: tokens.colorBrandForeground1 }} />
            <Icon icon="lucide:rocket" width={24} height={24} style={{ color: tokens.colorPalettePurpleForeground2 }} />
            <Icon icon="logos:react" width={28} height={28} />
            <Icon icon="fluent:checkmark-circle-20-filled" width={24} height={24} style={{ color: tokens.colorPaletteGreenForeground1 }} />
          </Stack>
          <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
            These icons are rendered with <code>&lt;Icon icon="…" /&gt;</code> from <code>@iconify/react</code>. The name string comes directly from <code>onIconSelect</code>.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Pass any element as the trigger. The selected Iconify icon name is returned via onIconSelect."
        code={iconPickerBasicCode}
        properties={iconPickerProps}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* Controlled */}
      <ShowcaseSection
        title="Controlled Open State"
        description="Drive open/close from the outside with the open and onOpenChange props. The trigger displays the currently selected icon."
        code={iconPickerControlledCode}
      >
        <Stack direction="vertical" gap="m">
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
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* Custom icon size */}
      <ShowcaseSection
        title="Custom Size & Dimensions"
        description="Use iconSize, popoverWidth, maxGridHeight, and positioning to adapt the picker to your layout. Here icons are rendered at 32px."
        code={iconPickerCustomSizeCode}
      >
        <IconPicker
          trigger={<Button appearance="outline">Icons (32 px) ↘</Button>}
          onIconSelect={() => undefined}
          iconSize={32}
          popoverWidth={380}
          maxGridHeight={300}
          searchPlaceholder="Find an icon…"
          positioning="below-end"
        />
      </ShowcaseSection>

      {/* Icon as trigger face */}
      <ShowcaseSection
        title="Icon as Trigger"
        description="The selected icon name is stored and used to render both the trigger button face and a preview label. getIconLabel() converts the Iconify name into a human-readable string."
        code={iconPickerButtonCode}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* Default collection */}
      <ShowcaseSection
        title="Default Collection"
        description="Use defaultCollection to open the picker pre-set to a specific collection instead of the global 'All icon sets' search. Any valid collection key works — e.g. 'lucide', 'fluent', 'material-symbols'."
        code={iconPickerDefaultCollectionCode}
      >
        <Stack direction="vertical" gap="m">
          <IconPicker
            trigger={<Button>Pick a Lucide icon</Button>}
            defaultCollection="lucide"
            onIconSelect={(icon) => setDefaultCollectionIcon(icon)}
          />
          {defaultCollectionIcon && (
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Icon icon={defaultCollectionIcon} width={32} height={32} />
              <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
                {getIconLabel(defaultCollectionIcon)} — <code>{defaultCollectionIcon}</code>
              </TypographyControl>
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* Logos only */}
      <ShowcaseSection
        title="Custom Collections — Logos Only"
        description="Pass a filtered collections array to restrict the picker to a specific set. Here only the colour Logos collection is shown \u2014 no switcher bar renders when only one collection is provided."
        code={iconPickerLogosCode}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* Props reference */}
      <ShowcaseSection title="Props reference" description="" code="">
        <Stack direction="vertical" gap="s">
          {([
            ['onIconSelect', '(iconName: string) => void', 'Required', 'Fired when the user clicks an icon. Receives the full Iconify name, e.g. "fluent:home-20-regular".'],
            ['trigger', 'React.ReactElement', 'Required', 'Element that opens the picker popover. Must accept a forwarded ref and an onClick handler.'],
            ['open', 'boolean', '—', 'Controls visibility in controlled mode. When omitted the component manages its own state.'],
            ['onOpenChange', '(open: boolean) => void', '—', 'Called when the popover open state should change. Required when open is provided.'],
            ['positioning', 'PopoverProps["positioning"]', '"below-start"', 'Fluent UI popover positioning strategy.'],
            ['popoverWidth', 'number', '320', 'Width of the picker panel in pixels.'],
            ['maxGridHeight', 'number', '240', 'Maximum height of the scrollable icon grid in pixels.'],
            ['iconSize', 'number', '28', 'Size (width & height) of each rendered icon in pixels.'],
            ['searchPlaceholder', 'string', '"Search icons…"', 'Placeholder text for the search input.'],
            ['collections', 'IIconCollection[]', 'all built-in', 'Icon collections available in the picker. Pass a subset of ICON_COLLECTIONS to restrict the sets.'],
            ['defaultCollection', 'string', 'first collection', 'Key of the collection active when the picker first opens.'],
            ['className', 'string', '—', 'Extra CSS class applied to the popover surface.'],
            ['style', 'React.CSSProperties', '—', 'Inline styles applied to the popover surface.'],
          ] as [string, string, string, string][]).map(([prop, type, def, desc]) => (
            <Stack
              key={prop}
              direction="horizontal"
              gap="m"
              alignItems="flex-start"
              style={{ borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: tokens.spacingVerticalS }}
            >
              <TypographyControl fontWeight="semibold" fontSize="s" style={{ minWidth: 160 }}>
                {prop}
              </TypographyControl>
              <TypographyControl fontSize="s" style={{ minWidth: 220, color: tokens.colorBrandForeground1, fontFamily: 'monospace' }}>
                {type}
              </TypographyControl>
              <TypographyControl fontSize="s" style={{ minWidth: 100, color: tokens.colorNeutralForeground3 }}>
                {def}
              </TypographyControl>
              <TypographyControl fontSize="s">{desc}</TypographyControl>
            </Stack>
          ))}
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
