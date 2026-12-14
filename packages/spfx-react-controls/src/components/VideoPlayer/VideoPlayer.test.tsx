// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VideoPlayer } from './VideoPlayer';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

vi.mock('react-player', () => ({
  default: {
    default: () => <div data-react-player="true" />,
  },
}));

let root: Root | undefined;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }
  document.body.replaceChildren();
});

describe('VideoPlayer', () => {
  it('renders react-player when its CommonJS default export is wrapped', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);

    await React.act(async () => {
      root?.render(<VideoPlayer url="https://www.youtube.com/watch?v=LXb3EKWsInQ" />);
    });

    expect(host.querySelector('[role="region"]')).not.toBeNull();
    expect(host.querySelector('[data-react-player="true"]')).not.toBeNull();
  });
});
