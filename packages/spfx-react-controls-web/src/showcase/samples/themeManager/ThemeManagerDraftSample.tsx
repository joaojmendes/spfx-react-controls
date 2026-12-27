import React from 'react';
import { Button, Switch, tokens } from '@fluentui/react-components';
import { ThemeManager, type IThemeConfiguration } from '@spteck/spfx-react-controls/theme-manager';

const initialConfiguration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: 'showcase-app',
  selection: { source: 'preset', themeId: 'ocean', appearance: 'light' },
  customThemes: [],
  allowPersonalAppearance: false,
};

/**
 * Edit-mode sample: the host owns the draft and the Apply/Cancel semantics.
 * Gallery interactions emit drafts through onChange; Apply commits the draft
 * and Cancel discards it. Nothing is persisted here — SharePoint storage
 * arrives with T4.
 */
export const ThemeManagerDraftSample: React.FC = () => {
  const [draft, setDraft] = React.useState<IThemeConfiguration>(initialConfiguration);
  const [applied, setApplied] = React.useState<IThemeConfiguration>(initialConfiguration);
  const [previewDark, setPreviewDark] = React.useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(applied);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalM }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, flexWrap: 'wrap' }}>
        <Button size="small" appearance="primary" disabled={!dirty} onClick={() => setApplied(draft)}>
          Apply draft
        </Button>
        <Button size="small" disabled={!dirty} onClick={() => setDraft(applied)}>
          Cancel changes
        </Button>
        <Switch
          checked={previewDark}
          onChange={(_, data) => setPreviewDark(data.checked)}
          label="Preview dark variant"
        />
        <span style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3 }}>
          {dirty ? 'Unsaved draft changes' : 'Draft matches applied configuration'}
        </span>
      </div>

      {/* The draft drives the gallery; the applied configuration is shown as
          JSON below so Cancel is observably reversible. */}
      <ThemeManager
        value={draft}
        canEdit
        previewAppearance={previewDark ? 'dark' : undefined}
        onChange={setDraft}
      />

      <div style={{ borderTop: `1px solid ${tokens.colorNeutralStroke2}`, paddingTop: tokens.spacingVerticalS }}>
        <strong style={{ fontSize: tokens.fontSizeBase200 }}>Applied configuration</strong>
        <pre style={{ fontSize: tokens.fontSizeBase100, overflow: 'auto' }}>
          {JSON.stringify(applied, null, 2)}
        </pre>
      </div>
    </div>
  );
};