/*     Overlay Showcase — Code Samples     */

export const renderDialogCode = `import { RenderDialog, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Button, tokens } from '@fluentui/react-components';
import {
  Warning24Regular, Info24Regular,
  Checkmark24Regular, DismissCircle24Regular,
} from '@fluentui/react-icons';

const [open, setOpen] = useState(false);

<RenderDialog
  isOpen={open}
  dialogTitle={
    <Stack direction="horizontal" gap="s" alignItems="center">
      <Warning24Regular style={{ color: tokens.colorPaletteYellowForeground2 }} />
      <TypographyControl fontWeight="semibold" fontSize="l">
        Confirm Action
      </TypographyControl>
    </Stack>
  }
  maxWidth={520}
  dialogActions={
    <Stack paddingTop="m" direction="horizontal" gap="s"
      justifyContent="flex-end" style={{ width: '100%' }}>
      <Button appearance="secondary" icon={<DismissCircle24Regular />}
        onClick={() => setOpen(false)}>Cancel</Button>
      <Button appearance="primary" icon={<Checkmark24Regular />}
        onClick={() => setOpen(false)}>Yes, Continue</Button>
    </Stack>
  }
  onDismiss={() => setOpen(false)}
>
  <Stack direction="vertical" gap="l">
    <TypographyControl fontSize="s" style={{ lineHeight: '22px' }}>
      Are you sure you want to continue? This action cannot be undone
      and will permanently apply the changes.
    </TypographyControl>
    <Stack direction="horizontal" gap="s" alignItems="center" padding="m"
      style={{ borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
        border: \\\`1px solid \\\${tokens.colorNeutralStroke2}\\\` }}>
      <Info24Regular style={{ color: tokens.colorNeutralForeground3, flexShrink: 0 }} />
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        This dialog is rendered using RenderDialog from @spteck/spfx-react-controls.
      </TypographyControl>
    </Stack>
  </Stack>
</RenderDialog>`;

export const renderDrawerCode = `import { RenderDrawer, RenderHeader, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Button, Badge, tokens } from '@fluentui/react-components';
import { Dismiss24Regular, PanelRight24Regular } from '@fluentui/react-icons';

const [open, setOpen] = useState(false);
const [position, setPosition] = useState<'start' | 'end'>('end');
const [size, setSize] = useState<'small' | 'medium' | 'large' | 'full'>('medium');

<RenderDrawer
  isOpen={open}
  position={position}
  size={size}
  onOpenChange={(isOpen) => { if (!isOpen) setOpen(false); }}
  footerActions={
    <Button appearance="subtle" icon={<Dismiss24Regular />}
      onClick={() => setOpen(false)}>Close</Button>
  }
>
  <Stack direction="vertical" gap="m">
    <Stack direction="horizontal" gap="s" alignItems="center" width="100%">
      <RenderHeader title="Drawer Title" onDismiss={() => setOpen(false)} />
    </Stack>
    <TypographyControl>
      This is a RenderDrawer opened at position
      <Badge appearance="tint" size="small" style={{ margin: '0 4px' }}>{position}</Badge>
      with size
      <Badge appearance="tint" size="small" style={{ margin: '0 4px' }}>{size}</Badge>.
    </TypographyControl>
  </Stack>
  <Stack direction="horizontal" gap="s" justifyContent="flex-end" style={{ width: '100%' }}>
    <Button appearance="secondary" onClick={() => setOpen(false)}>Close</Button>
    <Button appearance="primary" onClick={() => setOpen(false)}>Save</Button>
  </Stack>
</RenderDrawer>`;

export const renderHeaderCode = `import { RenderHeader } from '@spteck/spfx-react-controls';

// Basic header with icon, title, description and close button
<RenderHeader
  icon="fluent:settings-24-regular"
  title="Settings"
  description="Manage your application preferences"
  showCloseButton
  onDismiss={() => void('close')}
/>

// Minimal header (title only, no close button)
<RenderHeader
  title="My Application"
  description="v2.3.4"
  onDismiss={() => {}}
/>`;

export const popupCode = `import { Popup, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Button, tokens } from '@fluentui/react-components';
import { Info24Regular } from '@fluentui/react-icons';

const [isOpen, setIsOpen] = useState(false);
const [anchor, setAnchor] = useState({ left: 0, top: 0 });
const btnRef = useRef<HTMLButtonElement>(null);

const open = () => {
  const rect = btnRef.current!.getBoundingClientRect();
  setAnchor({ left: rect.left, top: rect.bottom + 4 });
  setIsOpen(true);
};

<Button ref={btnRef} appearance="outline" icon={<Info24Regular />} onClick={open}>
  Show Popup
</Button>
<Popup
  anchorPoint={anchor}
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  excludeRefs={[btnRef]}
  theme={theme}
  className="popupCard"
  styles={{
    minWidth: 320,
    borderRadius: 12,
    border: '1px solid ' + tokens.colorNeutralStroke2,
  }}
>
  <Stack direction="vertical" gap="s" padding="m">
    <TypographyControl fontWeight="semibold">Contextual Information</TypographyControl>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      This popup is rendered using the Popup component from @spteck/spfx-react-controls.
    </TypographyControl>
    <Button appearance="subtle" size="small" onClick={() => setIsOpen(false)}>
      Close
    </Button>
  </Stack>
</Popup>`;

export const overlaySpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  RenderDialog,
  RenderDrawer,
  RenderHeader,
  Popup,
} from '@spteck/spfx-react-controls';
import { FluentProvider, webLightTheme, Button, Text } from '@fluentui/react-components';

export default class OverlayWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    const element = (
      <FluentProvider theme={webLightTheme}>
        <SPFxControlsProvider context={appContext}>
          <LocalizationProvider locale={locale}>
            <RenderHeader
              title={appContext.pageContext?.web?.title ?? 'My Web Part'}
              description="v2.0"
              onDismiss={() => void('close')}
            />
            <RenderDialog
              isOpen={dialogOpen}
              dialogTitle="Confirm Action"
              onDismiss={() => setDialogOpen(false)}
            >
              <Text>Are you sure you want to proceed?</Text>
            </RenderDialog>
            <RenderDrawer open={drawerOpen} position="end">
              <Text>Drawer content here</Text>
            </RenderDrawer>
          </LocalizationProvider>
        </SPFxControlsProvider>
      </FluentProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
