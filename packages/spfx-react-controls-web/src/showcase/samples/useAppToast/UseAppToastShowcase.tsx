import React, { useState } from 'react';
import { tokens, Badge, Button, Divider, Select } from '@fluentui/react-components';
import {
  CheckmarkCircle24Regular,
  DismissCircle24Regular,
  Warning24Regular,
  Info24Regular,
  Delete24Regular,
  Dismiss24Regular,
  Megaphone24Regular,
} from '@fluentui/react-icons';
import { useAppToast } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  useAppToastBasicCode,
  useAppToastActionsCode,
  useAppToastDismissCode,
} from '../../data/hooksShowcaseCodeSamples';
import { useAppToastParams, useAppToastReturn } from '../../data/hooksApiData';

/* ─────────────────────────────────────────────
   Positions
───────────────────────────────────────────── */
type Position = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

const POSITIONS: Position[] = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'];

/* ─────────────────────────────────────────────
   Demo 1 — Basic intents
───────────────────────────────────────────── */
const BasicDemo: React.FC = () => {
  const [position, setPosition] = useState<Position>('top-end');

  const { showSuccessToast, showErrorToast, showWarningToast, showInfoToast, ToasterProvider } =
    useAppToast({ toasterId: 'demo-basic', position });

  const BUTTONS = [
    {
      label: 'Success',
      icon: <CheckmarkCircle24Regular />,
      color: tokens.colorPaletteGreenForeground1,
      bg: tokens.colorPaletteGreenBackground1,
      action: () => showSuccessToast('Saved!', 'Your changes have been saved successfully.'),
    },
    {
      label: 'Error',
      icon: <DismissCircle24Regular />,
      color: tokens.colorPaletteRedForeground1,
      bg: tokens.colorPaletteRedBackground1,
      action: () => showErrorToast('Upload failed', 'The file could not be uploaded. Please try again.'),
    },
    {
      label: 'Warning',
      icon: <Warning24Regular />,
      color: tokens.colorPaletteDarkOrangeForeground1,
      bg: tokens.colorPaletteDarkOrangeBackground1,
      action: () => showWarningToast('Low storage', 'You are using 95% of your storage quota.'),
    },
    {
      label: 'Info',
      icon: <Info24Regular />,
      color: tokens.colorPaletteRoyalBlueForeground2,
      bg: tokens.colorPaletteRoyalBlueBackground2,
      action: () => showInfoToast('Update available', 'A new version of the app is ready to install.'),
    },
  ];

  return (
    <Stack direction="vertical" gap="l">
      {/* Position picker */}
      <Stack direction="horizontal" gap="m" alignItems="center">
        <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
          Toast position:
        </TypographyControl>
        <Select
          value={position}
          onChange={(_, d) => setPosition(d.value as Position)}
          style={{ width: 160 }}
        >
          {POSITIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </Select>
      </Stack>

      {/* Intent buttons */}
      <Stack direction="horizontal" gap="m" wrap>
        {BUTTONS.map((btn) => (
          <div
            key={btn.label}
            role="button"
            tabIndex={0}
            onClick={btn.action}
            onKeyDown={(e) => e.key === 'Enter' && btn.action()}
            style={{ cursor: 'pointer' }}
          >
          <Stack
            direction="vertical"
            gap="xs"
            alignItems="center"
            style={{
              padding: '20px 28px',
              borderRadius: tokens.borderRadiusMedium,
              background: btn.bg,
              border: `1px solid ${tokens.colorNeutralStroke2}`,
              minWidth: 120,
            }}
          >
            <span style={{ color: btn.color, fontSize: 28 }}>{btn.icon}</span>
            <TypographyControl fontSize="s" fontWeight="semibold" color={btn.color}>
              {btn.label}
            </TypographyControl>
          </Stack>
          </div>
        ))}
      </Stack>
      <ToasterProvider />
    </Stack>
  );
};

/* ─────────────────────────────────────────────
   Demo 2 — Toast with action buttons
───────────────────────────────────────────── */
const ActionsDemo: React.FC = () => {
  const { showToast, showSuccessToast, ToasterProvider } = useAppToast({ toasterId: 'demo-actions', position: 'bottom-end' });

  const handleDelete = () => {
    showToast(
      {
        title: 'Item deleted',
        body: '1 item was permanently removed from your list.',
        actions: [
          {
            label: 'Undo',
            appearance: 'primary',
            onClick: () => showSuccessToast('Restored!', 'The item has been restored.'),
          },
          { label: 'Dismiss', appearance: 'subtle', onClick: () => {} },
        ],
      },
      { intent: 'warning', timeout: 8000 }
    );
  };

  const handleSave = () => {
    showToast(
      {
        title: 'Draft saved',
        body: 'Your draft has been saved. Ready to publish?',
        actions: [
          {
            label: 'Publish now',
            appearance: 'primary',
            onClick: () => showSuccessToast('Published!', 'Your content is now live.'),
          },
          { label: 'Later', appearance: 'subtle', onClick: () => {} },
        ],
      },
      { intent: 'info', timeout: 10000 }
    );
  };

  const handleInvite = () => {
    showToast(
      {
        title: 'Invitation sent',
        body: 'joao@spteck.com has been invited to the workspace.',
        actions: [
          {
            label: 'Resend',
            appearance: 'subtle',
            onClick: () => showSuccessToast('Resent!', 'A new invitation email has been dispatched.'),
          },
        ],
      },
      { intent: 'success', timeout: 6000 }
    );
  };

  return (
    <Stack direction="vertical" gap="m">
      <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
        Each toast includes one or more action buttons. Click an action to trigger a follow-up toast.
      </TypographyControl>
      <Stack direction="horizontal" gap="m" wrap>
        <Button appearance="primary" icon={<Delete24Regular />} onClick={handleDelete}>
          Delete item
        </Button>
        <Button appearance="secondary" onClick={handleSave}>
          Save draft
        </Button>
        <Button appearance="outline" onClick={handleInvite}>
          Send invite
        </Button>
      </Stack>
      <ToasterProvider />
    </Stack>
  );
};

/* ─────────────────────────────────────────────
   Demo 3 — Dismiss control
───────────────────────────────────────────── */
const DismissDemo: React.FC = () => {
  const [toastId, setToastId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const { showInfoToast, showSuccessToast, dismissToast, dismissAllToasts, ToasterProvider } =
    useAppToast({ toasterId: 'demo-dismiss', position: 'top' });

  const handleStart = () => {
    setRunning(true);
    const id = showInfoToast(
      'Processing…',
      'Running a long task. You can dismiss it manually or wait for completion.',
      { timeout: -1 }
    );
    setToastId(id);

    setTimeout(() => {
      dismissToast(id);
      setToastId(null);
      setRunning(false);
      showSuccessToast('Done!', 'The task completed successfully.');
    }, 4000);
  };

  const handleDismissManual = () => {
    if (toastId) {
      dismissToast(toastId);
      setToastId(null);
      setRunning(false);
    }
  };

  return (
    <Stack direction="vertical" gap="m">
      <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
        The persistent toast stays open until the task finishes (4 s) or you dismiss it manually.
      </TypographyControl>
      <Stack direction="horizontal" gap="m" wrap alignItems="center">
        <Button
          appearance="primary"
          onClick={handleStart}
          disabled={running}
        >
          {running ? 'Running…' : 'Start long task'}
        </Button>
        <Button
          appearance="outline"
          onClick={handleDismissManual}
          disabled={!running}
        >
          Dismiss toast
        </Button>
        <Divider vertical style={{ height: 24 }} />
        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          onClick={() => { dismissAllToasts(); setToastId(null); setRunning(false); }}
        >
          Clear all
        </Button>
      </Stack>
      <ToasterProvider />
    </Stack>
  );
};

/* ─────────────────────────────────────────────
   Demo 4 — Custom content (icon + subtitle)
───────────────────────────────────────────── */
const CustomContentDemo: React.FC = () => {
  const { showToast, ToasterProvider } = useAppToast({ toasterId: 'demo-custom', position: 'bottom-start' });

  const handleCustom = () => {
    showToast(
      {
        title: (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Megaphone24Regular style={{ fontSize: 18 }} />
            Announcement
          </span>
        ),
        subtitle: 'System notification',
        body: 'Scheduled maintenance is planned for Sunday 02:00–04:00 UTC. Services may be unavailable.',
      },
      { intent: 'info', timeout: 8000 }
    );
  };

  const handleRichBody = () => {
    showToast(
      {
        title: 'New message from João',
        body: (
          <Stack direction="vertical" gap="xs">
            <TypographyControl fontSize="s" color={tokens.colorNeutralForeground2}>
              "Hey, the PR is ready for review — please take a look when you get a chance!"
            </TypographyControl>
            <Badge appearance="tint" color="informative" size="small">PR #247</Badge>
          </Stack>
        ),
        actions: [
          { label: 'View PR', appearance: 'primary', onClick: () => {} },
          { label: 'Later', appearance: 'subtle', onClick: () => {} },
        ],
      },
      { intent: 'info', timeout: 10000 }
    );
  };

  return (
    <Stack direction="vertical" gap="m">
      <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
        Titles, subtitles, and body content accept any React node — icons, badges, rich text.
      </TypographyControl>
      <Stack direction="horizontal" gap="m" wrap>
        <Button appearance="secondary" icon={<Megaphone24Regular />} onClick={handleCustom}>
          System announcement
        </Button>
        <Button appearance="outline" onClick={handleRichBody}>
          Rich message toast
        </Button>
      </Stack>
      <ToasterProvider />
    </Stack>
  );
};

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
export const UseAppToastShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="useAppToast"
        description="A consolidated toast hook built on FluentUI 9's Toaster. Provides typed methods for success, error, warning, and info toasts — with action buttons, dismiss control, and rich content support. Mount ToasterProvider once in your component tree."
        badge="hook"
      />

      {/* API badges */}
      <Stack direction="horizontal" gap="xs" wrap>
        {[
          'showSuccessToast', 'showErrorToast', 'showWarningToast', 'showInfoToast',
          'showToast', 'dismissToast', 'dismissAllToasts', 'updateToast', 'ToasterProvider',
        ].map((m) => (
          <Badge key={m} appearance="tint" color="brand" size="medium">{m}</Badge>
        ))}
      </Stack>

      {/* 1 — Basic intents */}
      <ShowcaseSection
        title="Intent variants"
        description="Four convenience methods map to the four FluentUI toast intents. Pick a position and fire any intent."
        code={useAppToastBasicCode}
      >
        <BasicDemo />
      </ShowcaseSection>

      {/* 2 — Action buttons */}
      <ShowcaseSection
        title="Action buttons"
        description="Pass an actions array to showToast to render clickable buttons inside the toast footer."
        code={useAppToastActionsCode}
      >
        <ActionsDemo />
      </ShowcaseSection>

      {/* 3 — Dismiss control */}
      <ShowcaseSection
        title="Dismiss control"
        description="showToast returns a string ID you can use with dismissToast to close it programmatically, or call dismissAllToasts to wipe the stack."
        code={useAppToastDismissCode}
      >
        <DismissDemo />
      </ShowcaseSection>

      {/* 4 — Custom / rich content */}
      <ShowcaseSection
        title="Rich content"
        description="title, subtitle, and body accept any React node — icons, badges, or fully custom markup."
        code={useAppToastBasicCode}
      >
        <CustomContentDemo />
      </ShowcaseSection>

      {/* 5 — API reference */}
      <ShowcaseSection
        title="API Reference — Parameters"
        description="Optional configuration passed to useAppToast(config?). All fields belong to IAppToasterConfig." code={''}         >
        <ControlProps properties={useAppToastParams} />
      </ShowcaseSection>

      <ShowcaseSection
        title="API Reference — Return type"
        description="Methods and components returned by useAppToast()." code={''}        >
        <ControlProps properties={useAppToastReturn} />
      </ShowcaseSection>
    </Stack>
  );
};
