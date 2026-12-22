import * as React from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import {
  CallToActionGroup,
  type CallToActionGroupAlignment,
  type ICallToActionItem,
} from '@spteck/spfx-react-controls';

const ALIGNMENTS: CallToActionGroupAlignment[] = ['start', 'center', 'end'];

const buildItems = (suffix: string): ICallToActionItem[] => [
  {
    id: `cta-primary-${suffix}`,
    type: 'button',
    label: 'Primary',
    appearance: 'primary',
    size: 'medium',
    actionId: `align-primary-${suffix}`,
  },
  {
    id: `cta-subtle-${suffix}`,
    type: 'button',
    label: 'Subtle small',
    appearance: 'subtle',
    size: 'small',
    actionId: `align-subtle-${suffix}`,
  },
  {
    id: `cta-window-${suffix}`,
    type: 'link',
    label: 'Open docs in a new window',
    url: 'https://learn.microsoft.com/sharepoint/',
    openInNewWindow: true,
  },
];

const groupStack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.spacingVerticalL,
  width: '100%',
});

const alignmentLabel = css({
  fontSize: tokens.fontSizeBase200,
  fontWeight: tokens.fontWeightSemibold,
  color: tokens.colorNeutralForeground2,
  marginBottom: tokens.spacingVerticalXS,
  display: 'block',
});

/**
 * All three alignments with mixed sizes/appearances and a new-window link.
 * Colors come only from theme tokens, so the sample follows the light and
 * dark showcase themes automatically.
 */
export const CallToActionGroupAlignmentSample: React.FC = () => (
  <div className={groupStack}>
    {ALIGNMENTS.map((alignment) => (
      <div key={alignment}>
        <span className={alignmentLabel}>{`alignment="${alignment}"`}</span>
        <CallToActionGroup
          items={buildItems(alignment)}
          alignment={alignment}
          onAction={(actionId) => console.info('[showcase] onAction', actionId)}
        />
      </div>
    ))}
  </div>
);