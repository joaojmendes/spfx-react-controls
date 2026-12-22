import * as React from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import {
  CallToActionGroup,
  CALL_TO_ACTION_GROUP_MAX_URL_LENGTH,
  sanitizeCallToActionItems,
  type ICallToActionItem,
} from '@spteck/spfx-react-controls';

const buildTwelve = (): ICallToActionItem[] =>
  Array.from({ length: 12 }, (_, i) => ({
    id: `cta-limit-${i}`,
    type: 'button' as const,
    label: `Action ${i + 1}`,
    appearance: 'subtle' as const,
    size: 'small' as const,
    actionId: `limit-${i}`,
  }));

/** Injects an oversized URL and malformed entries the sanitizer must drop. */
const buildHostile = (): unknown[] => [
  ...buildTwelve().slice(0, 2),
  {
    id: 'cta-oversize',
    type: 'link',
    label: 'Oversized URL',
    url: `https://example.com/${'x'.repeat(CALL_TO_ACTION_GROUP_MAX_URL_LENGTH)}`,
  },
  { id: 'cta-script', type: 'link', label: 'JS URL', url: 'javascript:alert(1)' },
  { id: 'cta-no-destination', type: 'button', label: 'No destination' },
  'not-an-object',
  null,
];

const note = css({
  fontSize: tokens.fontSizeBase200,
  color: tokens.colorNeutralForeground3,
  marginTop: tokens.spacingVerticalXS,
});

const MAX = 12;

/**
 * Resilience: exactly 12 items render, and hostile persisted entries
 * (oversized URLs, `javascript:` protocol, missing destinations, malformed
 * JSON shapes) are sanitized away without throwing. Try editing this sample
 * to see the add button disabled at the collection limit.
 */
export const CallToActionGroupLimitsSample: React.FC = () => {
  const [items, setItems] = React.useState<ICallToActionItem[]>(() =>
    // The hostile payload simulates malformed persisted JSON; the sanitizer
    // tolerates unknown shapes, so the cast is intentional.
    sanitizeCallToActionItems(buildHostile() as unknown as ICallToActionItem[]),
  );

  return (
    <React.Fragment>
      <CallToActionGroup
        items={items}
        editable
        onChange={setItems}
        onAction={(actionId) => console.info('[showcase] onAction', actionId)}
      />
      <p className={note}>
        {`Persisted payload contained oversized URLs, javascript: links, missing destinations and malformed entries — all sanitized away on load. The editable chrome is capped at ${MAX} actions (add stops at the limit).`}
      </p>
    </React.Fragment>
  );
};