import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ICallToActionItem } from '@spteck/spfx-react-controls';
// The control ships from the focused entrypoint (public contract).
import { CallToActionGroup } from '@spteck/spfx-react-controls/call-to-action-group';

// Exactly 80 visible characters (the contract maximum): wraps to multiple
// lines at 280, 320 and 390px containers.
const LONG_LABEL = 'Learn how to configure call to action groups for your tenant and deploy today';

/**
 * One navigating item (semantic anchor, Fluent button look), one host-action
 * button and one plain link — all with long labels so narrow-width wrapping
 * and multiline growth can be asserted in a real browser.
 */
const buildItems = (): ICallToActionItem[] => [
  {
    id: 'cta-e2e-nav',
    type: 'button',
    label: LONG_LABEL,
    url: 'https://example.com/guide',
  },
  {
    id: 'cta-e2e-action',
    type: 'button',
    label: LONG_LABEL,
    actionId: 'e2e-action',
  },
  {
    id: 'cta-e2e-link',
    type: 'link',
    label: LONG_LABEL,
    url: 'https://example.com/docs',
  },
];

interface CallToActionGroupE2EHarnessProps {
  searchParams: URLSearchParams;
}

const CallToActionGroupE2EHarness: React.FC<
  CallToActionGroupE2EHarnessProps
> = ({ searchParams }) => {
  const [items, setItems] = React.useState<ICallToActionItem[]>(buildItems);
  const [dispatches, setDispatches] = React.useState(0);

  // Editable and interactionDisabled are independent modes seeded from the
  // query so tests can verify each contract without a page reload.
  const editable = searchParams.get('editable') === 'true';
  const interactionDisabled = searchParams.get('interactionDisabled') === 'true';

  // Optional fixed harness container width so narrow layout is measured
  // against a real width independently of the shell layout.
  const containerWidthRaw = searchParams.get('containerWidth');
  const containerWidth =
    containerWidthRaw !== null && containerWidthRaw !== ''
      ? Number.parseFloat(containerWidthRaw)
      : undefined;

  return (
    <div
      data-testid="call-to-action-group-e2e-page"
      style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}
    >
      <div
        data-testid="harness-viewport"
        style={{
          width: containerWidth !== undefined && Number.isFinite(containerWidth)
            ? containerWidth
            : '100%',
          maxWidth: '100%',
          minWidth: 0,
        }}
      >
        <CallToActionGroup
          items={items}
          editable={editable}
          interactionDisabled={interactionDisabled}
          onChange={setItems}
          onAction={() => setDispatches((count) => count + 1)}
        />
      </div>
      <div data-testid="dispatch-count">{String(dispatches)}</div>
    </div>
  );
};

/** Standalone page for the Playwright harness (no shell chrome). */
export const CallToActionGroupE2EPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  return (
    <main style={{ padding: 0, minWidth: 0, maxWidth: '100%' }}>
      <CallToActionGroupE2EHarness searchParams={searchParams} />
    </main>
  );
};

CallToActionGroupE2EPage.displayName = 'CallToActionGroupE2EPage';