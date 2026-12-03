import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DefaultLocalizationProvider } from '../../localization/DefaultLocalizationProvider';
import { LocalizationProvider } from '../../localization/LocalizationProvider';
import { Progress } from './Progress';
import type { IProgressAction, IProgressProps } from './IProgressProps';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const ACTIONS: readonly IProgressAction[] = [
  { title: 'Validate files', subActionsTitles: ['Check file names', 'Check file sizes'] },
  { title: 'Upload files' },
  { title: 'Publish documents' },
];

const FAILED_ACTIONS: readonly IProgressAction[] = [
  ACTIONS[0],
  { ...ACTIONS[1], hasError: true, errorMessage: 'The library is unavailable.' },
  ACTIONS[2],
];

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
});

async function render(
  props: Partial<IProgressProps> = {},
  provider?: DefaultLocalizationProvider,
): Promise<void> {
  await act(async () => {
    root.render(
      <FluentProvider theme={webLightTheme}>
        <LocalizationProvider key={provider?.locale} provider={provider}>
          <Progress actions={ACTIONS} {...props} />
        </LocalizationProvider>
      </FluentProvider>,
    );
  });
}

function progressBar(): Element | null {
  return Array.from(host.querySelectorAll('[role="progressbar"]'))
    .find((bar) => !bar.closest('[aria-hidden="true"]')) ?? null;
}

function actionRows(): Element[] {
  return Array.from(host.querySelectorAll('[role="listitem"]'));
}

describe('Progress', () => {
  it('updates the displayed states, action details and overall value from the caller index', async () => {
    await render({ title: 'Import documents' });
    expect(progressBar()?.getAttribute('aria-label')).toBe('Import documents');
    expect(progressBar()?.getAttribute('aria-valuenow')).toBe('0');
    expect(actionRows().every((row) => row.textContent?.includes('Not started'))).toBe(true);

    await render({ title: 'Import documents', currentActionIndex: 1 });
    const [first, second, third] = actionRows();
    expect(first.textContent).toContain('Completed');
    expect(first.textContent).toContain('Check file names');
    expect(second.textContent).toContain('In progress');
    expect(second.getAttribute('aria-current')).toBe('step');
    expect(third.textContent).toContain('Not started');
    expect(Number(progressBar()?.getAttribute('aria-valuenow'))).toBeCloseTo(1 / 3);

    await render({ currentActionIndex: 10 });
    expect(progressBar()?.getAttribute('aria-valuenow')).toBe('1');
    expect(actionRows().every((row) => row.textContent?.includes('Completed'))).toBe(true);
    expect(host.querySelector('[aria-current="step"]')).toBeNull();
  });

  it('hides queued actions until reached and uses indeterminate progress during a run', async () => {
    const props = { hideNotStartedActions: true, showIndeterminateOverallProgress: true };
    await render(props);
    expect(actionRows()).toHaveLength(0);
    expect(progressBar()?.getAttribute('aria-valuenow')).toBe('0');

    await render({ ...props, currentActionIndex: 0 });
    expect(actionRows()).toHaveLength(1);
    expect(progressBar()?.hasAttribute('aria-valuenow')).toBe(false);

    await render({ ...props, currentActionIndex: ACTIONS.length });
    expect(actionRows()).toHaveLength(ACTIONS.length);
    expect(progressBar()?.getAttribute('aria-valuenow')).toBe('1');
  });

  it('shows errors as actions are reached and stops indeterminate progress when the current action fails', async () => {
    const props = { actions: FAILED_ACTIONS, showIndeterminateOverallProgress: true };
    await render({ ...props, currentActionIndex: 0 });
    expect(host.textContent).not.toContain('The library is unavailable.');

    await render({ ...props, currentActionIndex: 1, longRunningText: 'Still working' });
    expect(actionRows()[1].textContent).toContain('The library is unavailable.');
    expect(actionRows()[1].textContent).toContain('Failed');
    expect(progressBar()?.hasAttribute('aria-valuenow')).toBe(true);
    expect(host.textContent).not.toContain('Still working');

    await render({ ...props, currentActionIndex: ACTIONS.length });
    expect(actionRows()[1].textContent).toContain('Failed');
    expect(host.querySelector('[role="status"][aria-atomic="true"]')?.textContent).toBe('Completed with errors');
  });

  it('runs one advisory delay across action advances and resets it between runs', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const props = { longRunningText: 'Still working', longRunningTextDisplayDelay: 1000 };
    const advance = async (ms: number): Promise<void> => {
      await act(async () => {
        vi.advanceTimersByTime(ms);
      });
    };

    await render({ ...props, currentActionIndex: 0 });
    await advance(500);
    await render({ ...props, currentActionIndex: 1 });
    expect(host.textContent).not.toContain('Still working');
    await advance(500);
    expect(host.textContent).toContain('Still working');

    await render({ ...props, currentActionIndex: ACTIONS.length });
    expect(host.textContent).not.toContain('Still working');
    await render({ ...props, currentActionIndex: 0 });
    await advance(500);
    expect(host.textContent).not.toContain('Still working');
    await render(props);
    await advance(500);
    await render({ ...props, currentActionIndex: 0 });
    expect(host.textContent).not.toContain('Still working');
  });

  it('supports empty workflows, a hidden overall bar and localized overrides', async () => {
    await render({ actions: [], currentActionIndex: 0, longRunningText: 'Still working' });
    expect(progressBar()).toBeNull();
    expect(actionRows()).toHaveLength(0);
    expect(host.textContent).not.toContain('Still working');

    const provider = new DefaultLocalizationProvider('pt-PT');
    await provider.loadBundle(provider.locale);
    await render({
      showOverallProgress: false,
      currentActionIndex: 0,
      strings: { running: 'A processar' },
      longRunningText: 'Aguarde mais um momento.',
    }, provider);
    expect(progressBar()).toBeNull();
    expect(actionRows()[0].textContent).toContain('A processar');
    expect(actionRows()[1].textContent).toContain('Por iniciar');
    expect(host.textContent).toContain('Aguarde mais um momento.');
  });
});
