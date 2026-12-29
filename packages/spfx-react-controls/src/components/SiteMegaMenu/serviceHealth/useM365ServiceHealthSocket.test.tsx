// @vitest-environment happy-dom

// SM3 targeted tests for the privately ported useM365ServiceHealthSocket
// hook (@spteck/m365-widgets src/widgets/M365ServiceHealthWidget/
// useM365ServiceHealthSocket.ts). socket.io-client and fetch are mocked so
// the suite pins the connection contract (endpoint pre-flight, websocket
// transport, event handling, disposal and the configuration guard) without
// any external network access.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useM365ServiceHealthSocket } from './useM365ServiceHealthSocket';
import {
  DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
  type IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const socketProbe = vi.hoisted(() => ({
  instances: [] as Array<{
    url: string;
    options: Record<string, unknown>;
    handlers: Record<string, Array<(payload?: unknown) => void>>;
    disconnectCalls: number;
  }>,
}));

vi.mock('socket.io-client', () => ({
  io: (url: string, options: Record<string, unknown>) => {
    const instance = {
      url,
      options,
      handlers: {} as Record<string, Array<(payload?: unknown) => void>>,
      disconnectCalls: 0,
      on(event: string, handler: (payload?: unknown) => void) {
        const list = instance.handlers[event] ?? [];
        list.push(handler);
        instance.handlers[event] = list;
        return instance;
      },
      disconnect() {
        instance.disconnectCalls += 1;
      },
    };
    socketProbe.instances.push(instance);
    return instance;
  },
}));

interface IHarnessState {
  services: Array<{ service: string }>;
  error: string | undefined;
  isConnected: boolean;
  isLoading: boolean;
  lastUpdated: Date | undefined;
}

interface IProbeProps {
  settings: IM365ServiceHealthWidgetSettings;
  onState: (state: IHarnessState) => void;
}

const Probe: React.FC<IProbeProps> = ({ settings, onState }) => {
  const state = useM365ServiceHealthSocket(settings);
  onState(state);
  return null;
};

let root: Root | undefined;
let container: HTMLElement | undefined;
let latest: IHarnessState | undefined;
let fetchMock: ReturnType<typeof vi.fn>;

const captureState = (state: IHarnessState): void => {
  latest = state;
};

const renderHook = async (
  settings: IM365ServiceHealthWidgetSettings = DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
): Promise<void> => {
  root = createRoot(container!);
  await React.act(async () => {
    root!.render(<Probe settings={settings} onState={captureState} />);
  });
  // Flush the async pre-flight fetch + socket creation chain.
  for (let round = 0; round < 5; round += 1) {
    await React.act(async () => {});
  }
};

const emit = async (
  instance: (typeof socketProbe.instances)[number],
  event: string,
  payload?: unknown,
): Promise<void> => {
  await React.act(async () => {
    for (const handler of instance.handlers[event] ?? []) {
      handler(payload);
    }
  });
};

const sampleServices = [
  { service: 'SharePoint Online', status: 'serviceOperational', id: 'spo' },
  {
    service: 'Microsoft Teams',
    status: 'serviceInterruption',
    id: 'teams',
    issues: [
      {
        id: 'issue-1',
        title: 'Degraded experience',
        status: 'serviceInterruption',
        service: 'Microsoft Teams',
        classification: 'incident',
        isResolved: false,
        startDateTime: '2026-02-01T10:00:00Z',
        endDateTime: '',
        lastModifiedDateTime: '2026-02-02T10:00:00Z',
        impactDescription: 'Users may experience delays',
        origin: 'ai',
        feature: '',
        featureGroup: '',
        details: [],
        posts: [],
      },
    ],
  },
];

beforeEach(() => {
  socketProbe.instances.length = 0;
  fetchMock = vi.fn(async () => ({}));
  vi.stubGlobal('fetch', fetchMock);
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  await React.act(async () => root?.unmount());
  container?.remove();
  vi.unstubAllGlobals();
});

describe('useM365ServiceHealthSocket', () => {
  it('runs the pre-flight fetch and connects with the resolved websocket endpoint', async () => {
    await renderHook();

    expect(fetchMock).toHaveBeenCalledWith(
      'https://m365servicehealth.spteckapps.com/api/servicehealthserver',
      { method: 'GET', mode: 'cors' },
    );
    expect(socketProbe.instances).toHaveLength(1);
    const instance = socketProbe.instances[0];
    expect(instance.url).toBe('https://m365servicehealth.spteckapps.com');
    expect(instance.options).toEqual({
      path: '/api/servicehealthserver',
      transports: ['websocket'],
    });
    expect(latest!.isLoading).toBe(true);
    expect(latest!.isConnected).toBe(false);
  });

  it('marks the socket connected on the connect event', async () => {
    await renderHook();

    await emit(socketProbe.instances[0], 'connect');

    expect(latest!.isConnected).toBe(true);
    expect(latest!.error).toBeUndefined();
  });

  it('applies initial and update payloads and clears the loading state', async () => {
    await renderHook();
    const instance = socketProbe.instances[0];

    await emit(instance, 'initial', {
      data: sampleServices,
      serviceIssuesCount: [],
    });

    expect(latest!.services).toEqual(sampleServices);
    expect(latest!.isLoading).toBe(false);
    expect(latest!.error).toBeUndefined();
    expect(latest!.lastUpdated).toBeInstanceOf(Date);

    await emit(instance, 'update', {
      data: [sampleServices[0]],
      serviceIssuesCount: [],
    });

    expect(latest!.services).toEqual([sampleServices[0]]);
  });

  it('surfaces payload errors through the socket error mapping', async () => {
    await renderHook();
    const instance = socketProbe.instances[0];

    await emit(instance, 'initial', {
      data: sampleServices,
      serviceIssuesCount: [],
      error: { message: 'server exploded' },
    });

    expect(latest!.error).toBe('server exploded');

    await emit(instance, 'update', {
      data: [],
      serviceIssuesCount: [],
      error: 'plain failure',
    });

    expect(latest!.error).toBe('plain failure');
  });

  it('handles connect_error by stopping loading and recording the message', async () => {
    await renderHook();
    const instance = socketProbe.instances[0];

    await emit(instance, 'connect_error', new Error('handshake failed'));

    expect(latest!.error).toBe('handshake failed');
    expect(latest!.isConnected).toBe(false);
    expect(latest!.isLoading).toBe(false);
  });

  it('disconnects the socket on unmount and ignores late events', async () => {
    await renderHook();
    const instance = socketProbe.instances[0];
    await emit(instance, 'connect');

    await React.act(async () => root!.unmount());
    root = undefined;

    expect(instance.disconnectCalls).toBe(1);

    // Late events after disposal must not throw or touch state.
    await React.act(async () => {
      for (const handler of instance.handlers['initial'] ?? []) {
        handler({ data: sampleServices, serviceIssuesCount: [] });
      }
      for (const handler of instance.handlers['connect'] ?? []) {
        handler();
      }
    });
  });

  it('reports the configuration error without connecting when the URL is empty', async () => {
    await renderHook({
      ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
      serverUrl: '',
      socketPath: '',
    });

    // English default: configureServerUrl string.
    expect(latest!.error).toBe('Configure the M365 service health socket server URL.');
    expect(latest!.isLoading).toBe(false);
    expect(socketProbe.instances).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});