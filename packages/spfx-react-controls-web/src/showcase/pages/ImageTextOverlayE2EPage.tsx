import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { useSearchParams } from 'react-router-dom';
import {
  Stack,
  ImageTextOverlay,
  TypographyControl,
  type IImageTextOverlayFreeLayout,
  type ImageTextOverlayContentPosition,
  type TextControlChange,
} from '@spteck/spfx-react-controls';
import { OVERLAY_DEMO_IMAGE } from '../samples/imageTextOverlay/overlayDemoImage';

const CONTENT =
  '<h2>Overlay heading</h2><p>Overlay paragraph with <strong>bold</strong> and a <a href="https://contoso.com">link</a>.</p>';

const POSITIONS: ImageTextOverlayContentPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'center-left',
  'center',
  'center-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const getNumberParam = (value: string | null): number | undefined => {
  if (value === null || value === '') return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

interface ImageTextOverlayE2EHarnessProps {
  searchParams: URLSearchParams;
}

const ImageTextOverlayE2EHarness: React.FC<ImageTextOverlayE2EHarnessProps> = ({
  searchParams,
}) => {
  const [html, setHtml] = React.useState(searchParams.get('content') ?? CONTENT);
  const [changeCount, setChangeCount] = React.useState(0);
  // Editable is internal state (seeded from the query) so tests can toggle
  // edit/read-only mode without a full page reload — the TipTap editor and
  // DOM must survive the mode change.
  const [editable, setEditable] = React.useState(searchParams.get('editable') !== 'false');
  const controlled = searchParams.get('controlled') === 'true';
  // Optional fixed harness container width so responsive tests measure real
  // container widths (including 280px) independently of the shell layout.
  const containerWidth = getNumberParam(searchParams.get('containerWidth'));
  const fontFamilies = searchParams.get('fontFamilies') === 'true';
  const positionParam = searchParams.get('position');
  const contentPosition = POSITIONS.includes(positionParam as ImageTextOverlayContentPosition)
    ? (positionParam as ImageTextOverlayContentPosition)
    : 'bottom-left';

  // Free positioning: freeLayout=true enables controlled free mode;
  // freeLayout=initial seeds x/y/width, freeLayout=uncontrolled enables
  // defaultFreeLayout-driven (uncontrolled) free mode. The committed layout
  // is owned by the harness — like the real consumer — and exposed for
  // assertions.
  const freeModeParam = searchParams.get('freeLayout');
  const parseFreeLayout = (): IImageTextOverlayFreeLayout | undefined => {
    const x = getNumberParam(searchParams.get('freeX')) ?? 0;
    const y = getNumberParam(searchParams.get('freeY')) ?? 0;
    const width = getNumberParam(searchParams.get('freeWidth')) ?? 1;
    if (freeModeParam === null || freeModeParam === 'false') return undefined;
    return { x, y, width };
  };
  const initialFreeLayout = parseFreeLayout();
  const [freeLayoutState, setFreeLayoutState] =
    React.useState<IImageTextOverlayFreeLayout | null>(
      // Controlled mode starts from the seeded config; uncontrolled mode
      // lets the control own its state after the default.
      freeModeParam === 'uncontrolled' ? null : initialFreeLayout,
    );
  const [freeLayoutChangeCount, setFreeLayoutChangeCount] = React.useState(0);
  // Live preset ⇄ free mode switching after mount: the control stays mounted
  // while the free-layout props come and go, so tests can verify content
  // measurement (ResizeObserver lifecycle) and TipTap editor preservation
  // across the transition in both directions. `freeLayout=preset` starts in
  // preset mode but exposes the toggle with the seeded config ready.
  const [freeModeEnabled, setFreeModeEnabled] = React.useState(
    freeModeParam !== null && freeModeParam !== 'false' && freeModeParam !== 'preset',
  );

  // Exposes a harness mount id so tests can distinguish intentional remounts
  // from preserved editors across resizes and mode changes.
  const [editorId] = React.useState<number>(() => {
    const shared = window as unknown as Record<string, number | undefined>;
    shared.__itoEditorId = (shared.__itoEditorId ?? 0) + 1;
    return shared.__itoEditorId;
  });

  const handleChange = (change: TextControlChange): void => {
    setHtml(change.html);
    setChangeCount((count) => count + 1);
  };

  const handleFreeLayoutChange = (layout: IImageTextOverlayFreeLayout): void => {
    setFreeLayoutState(layout);
    setFreeLayoutChangeCount((count) => count + 1);
  };

  const resetFreeLayout = (): void => {
    const restored = initialFreeLayout ?? { x: 0, y: 0, width: 1 };
    setFreeLayoutState(restored);
  };

  return (
    <Stack
      direction="vertical"
      gap="m"
      width="100%"
      padding="none"
      data-testid="image-text-overlay-e2e-page"
    >
      <TypographyControl fontSize="xl" fontWeight="semibold">
        ImageTextOverlay E2E harness
      </TypographyControl>
      {controlled && (
        <Button
          data-testid="set-external-value"
          onClick={() => setHtml('<p>Externally controlled overlay value</p>')}
        >
          Set external value
        </Button>
      )}
      <Button
        data-testid="toggle-editable"
        onClick={() => setEditable((current) => !current)}
      >
        Toggle editable
      </Button>
      {freeModeParam !== null &&
        freeModeParam !== 'false' &&
        initialFreeLayout !== undefined && (
          <Button
            data-testid="toggle-free-mode"
            onClick={() => setFreeModeEnabled((current) => !current)}
          >
          Toggle free mode
        </Button>
      )}
      {initialFreeLayout !== undefined && freeModeParam !== 'uncontrolled' && (
        <>
          <Button data-testid="reset-free-layout" onClick={resetFreeLayout}>
            Reset free layout
          </Button>
          <Button
            data-testid="apply-free-layout"
            onClick={() =>
              setFreeLayoutState((current) => ({
                x: current?.x ?? 0,
                y: current?.y ?? 0,
                width: 0.4,
              }))
            }
          >
            Apply external free layout
          </Button>
        </>
      )}
      <div
        data-testid="harness-viewport"
        style={{
          width: containerWidth !== undefined ? containerWidth : '100%',
          maxWidth: '100%',
          minWidth: 0,
        }}
      >
        <ImageTextOverlay
          src={OVERLAY_DEMO_IMAGE}
          alt="E2E gradient"
          // Uncontrolled mode seeds the editor from the `content` query param
          // (defaultValue only applies on first render; subsequent edits live
          // inside the editor instance).
          {...(controlled ? { value: html } : { defaultValue: html })}
          editable={editable}
          contentPosition={contentPosition}
          contentBackground={searchParams.get('contentBackground') ?? undefined}
          contentColor={searchParams.get('contentColor') ?? undefined}
          contentWidth={searchParams.get('contentWidth') ?? undefined}
          contentPadding={searchParams.get('contentPadding') ?? undefined}
          imageOpacity={getNumberParam(searchParams.get('imageOpacity'))}
          scrimColor={searchParams.get('scrimColor') ?? undefined}
          scrimOpacity={getNumberParam(searchParams.get('scrimOpacity'))}
          minHeight={searchParams.get('minHeight') ?? undefined}
          fontFamilies={
            fontFamilies
              ? [{ name: 'Inter', source: 'custom' as const }]
              : undefined
          }
          {...(freeModeEnabled && freeModeParam === 'uncontrolled'
            ? {
                defaultFreeLayout: initialFreeLayout ?? { x: 0, y: 0, width: 1 },
                onFreeLayoutChange: handleFreeLayoutChange,
              }
            : freeModeEnabled &&
                freeLayoutState !== undefined &&
                freeLayoutState !== null
              ? {
                  freeLayout: freeLayoutState,
                  onFreeLayoutChange: handleFreeLayoutChange,
                }
              : {})}
          onChange={handleChange}
        />
      </div>
      <output hidden data-testid="serialized-html">{html}</output>
      <output hidden data-testid="change-count">{changeCount}</output>
      <output hidden data-testid="editor-id">{editorId ?? ''}</output>
      <output hidden data-testid="free-layout">{JSON.stringify(freeLayoutState ?? null)}</output>
      <output hidden data-testid="free-layout-change-count">{freeLayoutChangeCount}</output>
    </Stack>
  );
};

ImageTextOverlayE2EHarness.displayName = 'ImageTextOverlayE2EHarness';

export const ImageTextOverlayE2EPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  // The harness stays mounted across query changes so tests can verify the
  // editor identity survives resize and read-only toggles driven by the page.
  return <ImageTextOverlayE2EHarness searchParams={searchParams} />;
};

ImageTextOverlayE2EPage.displayName = 'ImageTextOverlayE2EPage';