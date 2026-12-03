// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Progress } from './Progress';
import type { IProgressAction } from './IProgressProps';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

const actions: IProgressAction[] = [
  { title: 'Read the source list' },
  { title: 'Copy the documents', subActionsTitles: ['Documents', 'Images'] },
  { title: 'Update the target list' },
];

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>{element}</FluentProvider>,
    );
  });
  return host;
}

function actionRows(host: HTMLElement): HTMLElement[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>('[role="listitem"]'),
  );
}

function overallBar(host: HTMLElement): HTMLElement | null {
  return host.querySelector<HTMLElement>(
    '[role="progressbar"][aria-label="Overall progress"]',
  );
}

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('Progress', () => {
  it('renders every action with the state derived from currentActionIndex', async () => {
    const host = await mount(
      <Progress
        title="Migration"
        actions={actions}
        currentActionIndex={1}
      />,
    );

    const items = actionRows(host);
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.getAttribute('data-state'))).toEqual([
      'finished',
      'inProgress',
      'notStarted',
    ]);
    expect(items[1]?.getAttribute('aria-current')).toBe('step');
    expect(items[1]?.textContent).toContain('Copy the documents');
    expect(items[1]?.textContent).toContain('Images');

    expect(overallBar(host)?.getAttribute('aria-valuenow')).toBe('33');
    expect(host.textContent).toContain('33% complete');
  });

  it('hides actions that have not started yet', async () => {
    const host = await mount(
      <Progress
        actions={actions}
        currentActionIndex={0}
        hideNotStartedActions
      />,
    );

    const items = actionRows(host);
    expect(items).toHaveLength(1);
    expect(items[0]?.getAttribute('data-state')).toBe('inProgress');
  });

  it('marks errored actions and renders the error message', async () => {
    const host = await mount(
      <Progress
        actions={[
          { title: 'Read', hasError: true, errorMessage: 'Access denied' },
          { title: 'Copy' },
        ]}
        currentActionIndex={0}
      />,
    );

    const errorItem = actionRows(host)[0];
    expect(errorItem?.getAttribute('data-state')).toBe('errored');
    expect(errorItem?.textContent).toContain('Access denied');
  });

  it('renders indeterminate overall progress without a percent readout', async () => {
    const host = await mount(
      <Progress
        actions={actions}
        currentActionIndex={1}
        showIndeterminateOverallProgress
      />,
    );

    expect(overallBar(host)?.hasAttribute('aria-valuenow')).toBe(false);
    expect(host.textContent).not.toContain('33% complete');
  });

  it('shows long running text after the configured delay', async () => {
    vi.useFakeTimers();
    const host = await mount(
      <Progress
        actions={actions}
        currentActionIndex={0}
        longRunningText="This operation takes longer than expected."
        longRunningTextDisplayDelay={1000}
      />,
    );

    expect(host.textContent).not.toContain('This operation takes longer');

    await React.act(async () => {
      vi.advanceTimersByTime(1000);
    });

    expect(host.textContent).toContain(
      'This operation takes longer than expected.',
    );
  });

  it('treats an index past the last action as fully complete', async () => {
    const host = await mount(
      <Progress actions={actions} currentActionIndex={10} />,
    );

    expect(
      actionRows(host).map((item) => item.getAttribute('data-state')),
    ).toEqual(['finished', 'finished', 'finished']);
    expect(host.textContent).toContain('100% complete');
  });
});
