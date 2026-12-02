import React from 'react';
import {
  Badge,
  Divider,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  tokens,
} from '@fluentui/react-components';
import {
  CheckmarkCircle24Regular,
  Globe24Regular,
  LockClosed24Regular,
  Open24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { spFilePickerProps } from '../../data/componentProps';
import {
  spFilePickerBasicCode,
  spFilePickerHookCode,
} from '../../data/spFilePickerShowcaseCodeSamples';
import pickerPreview from '../../assets/sp-file-picker-preview.png';

const captionStyle: React.CSSProperties = {
  color: tokens.colorNeutralForeground3,
  fontSize: tokens.fontSizeBase200,
};

const panelStyle: React.CSSProperties = {
  padding: tokens.spacingVerticalL,
  borderRadius: tokens.borderRadiusMedium,
  border: `1px solid ${tokens.colorNeutralStroke2}`,
  backgroundColor: tokens.colorNeutralBackground1,
};

const figureStyle: React.CSSProperties = {
  margin: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.spacingVerticalS,
};

const imageStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  height: 'auto',
  borderRadius: tokens.borderRadiusMedium,
  border: `1px solid ${tokens.colorNeutralStroke2}`,
};

/**
 * The real `SPFilePicker` embeds the Microsoft-hosted picker (v8) in an iframe
 * and authenticates with a bearer token for the target SharePoint web, so it
 * cannot run outside a tenant. This page therefore shows a real screenshot of
 * the picker in action and points users at the SPFx web part for a live demo.
 */
export const SPFilePickerShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="SPFilePicker"
        description="Opens the Microsoft-hosted SharePoint / OneDrive file picker inside a modal iframe or popup window. It requires a real SharePoint web URL and a bearer token, so it only runs inside a tenant."
      />

      <MessageBar intent="info" layout="multiline">
        <MessageBarBody style={{ minWidth: 0 }}>
          <MessageBarTitle>Live demo lives in the SPFx web part</MessageBarTitle>
          The picker is served by Microsoft and authenticates against your tenant, so it cannot run
          in this standalone web app. To see it working, open the{' '}
          <strong>spfx-showcase-webpart</strong> sample in a SharePoint workbench or site page.
        </MessageBarBody>
      </MessageBar>

      <ShowcaseSection
        title="In action"
        description="The Microsoft-hosted picker rendered by SPFilePicker inside a SharePoint tenant."
        properties={spFilePickerProps}
        code={spFilePickerBasicCode}
      >
        <figure style={figureStyle}>
          <img
            src={pickerPreview}
            alt="SPFilePicker dialog showing the Documents library with folders and files, a search box, New folder and Upload actions, and Select and Cancel buttons."
            style={imageStyle}
          />
          <figcaption style={captionStyle}>
            Screenshot from the SPFx showcase web part: browsing a document library, with
            breadcrumb navigation, quick access sites and multi-select enabled.
          </figcaption>
        </figure>
      </ShowcaseSection>

      <ShowcaseSection
        title="Hook usage"
        description="useSPFilePicker exposes the same workflow without the built-in trigger, for fully custom surfaces."
        code={spFilePickerHookCode}
      >
        <div style={panelStyle}>
          <Stack direction="vertical" gap="s">
            <TypographyControl style={captionStyle}>
              const {'{ open, isOpen, items, error }'} = useSPFilePicker({'{'} baseUrl {'}'});
            </TypographyControl>
            <Stack direction="horizontal" gap="s" wrap>
              <Badge appearance="tint" color="informative">
                iframe target
              </Badge>
              <Badge appearance="tint" color="informative">
                token auth
              </Badge>
              <Badge appearance="tint" color="informative">
                single / multi select
              </Badge>
            </Stack>
          </Stack>
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Requirements"
        description="What the real component needs from the host."
      >
        <div style={panelStyle}>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Globe24Regular />
              <TypographyControl>
                A SharePoint web URL (baseUrl) used as the picker host and token resource.
              </TypographyControl>
            </Stack>
            <Divider />
            <Stack direction="horizontal" gap="s" alignItems="center">
              <LockClosed24Regular />
              <TypographyControl>
                A bearer token for {'{resource}'}/.default, resolved from the SPFx
                aadTokenProviderFactory or a custom getToken resolver.
              </TypographyControl>
            </Stack>
            <Divider />
            <Stack direction="horizontal" gap="s" alignItems="center">
              <CheckmarkCircle24Regular />
              <TypographyControl>
                A Microsoft first-party origin when authMode=&quot;cookie&quot; is used; token auth
                works from any origin such as localhost.
              </TypographyControl>
            </Stack>
            <Divider />
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Open24Regular />
              <TypographyControl>
                Run the spfx-showcase-webpart sample to try the picker against a real tenant.
              </TypographyControl>
            </Stack>
          </Stack>
        </div>
      </ShowcaseSection>
    </Stack>
  );
};
