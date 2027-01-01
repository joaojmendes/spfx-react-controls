// Migrated from sharepoint-mega-menu@95de470e src/components/SharePointMegaMenu/
// useStableConfigurationEditorGroupIds.test.tsx. Test framework adapted from
// React 17 ReactDOM.render/unmountComponentAtNode to React 18 createRoot +
// React.act; hook behavior, scenarios and assertions preserved unchanged.
// IS_REACT_ACT_ENVIRONMENT is required by React 18's React.act and matches
// the convention used by other React tests in this library.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useStableConfigurationEditorGroupIds } from './useStableConfigurationEditorGroupIds';

interface IProbeProps {
  groupIds: string[];
  onRender: (groupIds: string[]) => void;
}

const Probe: React.FC<IProbeProps> = ({ groupIds, onRender }) => {
  onRender(useStableConfigurationEditorGroupIds(groupIds));
  return null;
};

describe('useStableConfigurationEditorGroupIds', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  const renderProbe = async (groupIds: string[], onRender: (groupIds: string[]) => void): Promise<void> => {
    await React.act(async () => {
      root?.render(
        <Probe
          groupIds={groupIds}
          onRender={onRender}
        />,
      );
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    const currentRoot = root;
    root = null;
    if (currentRoot) {
      await React.act(async () => currentRoot.unmount());
    }
    container.remove();
  });

  it('preserves the normalized array when a rerender receives the same group IDs', async () => {
    const renderedGroupIds: string[][] = [];
    const onRender = (groupIds: string[]): void => {
      renderedGroupIds.push(groupIds);
    };

    await renderProbe(
      ['BBBBBBBB-BBBB-BBBB-BBBB-BBBBBBBBBBBB', ' aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa '],
      onRender,
    );
    await renderProbe(
      ['AAAAAAAA-AAAA-AAAA-AAAA-AAAAAAAAAAAA', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'],
      onRender,
    );

    expect(renderedGroupIds).toHaveLength(2);
    expect(renderedGroupIds[1]).toBe(renderedGroupIds[0]);
    expect(renderedGroupIds[0]).toEqual([
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    ]);
  });

  it('returns a new normalized array when the configured groups change', async () => {
    const renderedGroupIds: string[][] = [];
    const onRender = (groupIds: string[]): void => {
      renderedGroupIds.push(groupIds);
    };

    await renderProbe(['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'], onRender);
    await renderProbe(['bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'], onRender);

    expect(renderedGroupIds).toHaveLength(2);
    expect(renderedGroupIds[1]).not.toBe(renderedGroupIds[0]);
    expect(renderedGroupIds[1]).toEqual(['bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb']);
  });
});