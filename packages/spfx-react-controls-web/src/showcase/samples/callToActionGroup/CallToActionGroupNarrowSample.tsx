import * as React from 'react';
import {
  CallToActionGroup,
  type ICallToActionItem,
} from '@spteck/spfx-react-controls';
import { Field } from '@fluentui/react-components';

const NARROW_ITEMS: ICallToActionItem[] = [
  {
    id: 'cta-a',
    type: 'button',
    label: 'Confirm changes',
    appearance: 'primary',
    actionId: 'confirm-changes',
  },
  {
    id: 'cta-b',
    type: 'button',
    label: 'Discard',
    appearance: 'outline',
    actionId: 'discard-changes',
  },
  {
    id: 'cta-c',
    type: 'link',
    label: 'Open the full documentation',
    url: 'https://learn.microsoft.com/',
  },
];

/**
 * Container-aware demo: drag the slider to shrink the container below the
 * 480px threshold — items stack and stretch to full width without any
 * horizontal overflow.
 */
export const CallToActionGroupNarrowSample: React.FC = () => {
  const [width, setWidth] = React.useState(720);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Field label={`Container width: ${width}px`}>
        <input
          data-test-id="cta-narrow-width"
          type="range"
          min={240}
          max={960}
          step={20}
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
        />
      </Field>
      <div
        data-test-id="cta-narrow-container"
        style={{
          width,
          maxWidth: '100%',
          border: '1px dashed rgba(0,0,0,0.2)',
          padding: 12,
          boxSizing: 'border-box',
        }}
      >
        <CallToActionGroup items={NARROW_ITEMS} />
      </div>
    </div>
  );
};
