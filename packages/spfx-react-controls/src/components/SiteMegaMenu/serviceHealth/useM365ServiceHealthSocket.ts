import * as React from 'react';
import { io, type Socket } from 'socket.io-client';
import type {
  IM365HealthService,
  IM365ServiceHealthSocketResult,
  IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';
import {
  getSocketErrorMessage,
  resolveServiceHealthSocketEndpoint,
} from './serviceHealthUtils';
import { useM365ServiceHealthStrings } from '../../../hooks/useLocalizationStrings';

interface IUseM365ServiceHealthSocketResult {
  services: IM365HealthService[];
  error: string | undefined;
  isConnected: boolean;
  isLoading: boolean;
  lastUpdated: Date | undefined;
  refresh: () => void;
}

export function useM365ServiceHealthSocket(
  settings: IM365ServiceHealthWidgetSettings
): IUseM365ServiceHealthSocketResult {
  const strings = useM365ServiceHealthStrings();
  const [services, setServices] = React.useState<IM365HealthService[]>([]);
  const [error, setError] = React.useState<string | undefined>();
  const [isConnected, setIsConnected] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [lastUpdated, setLastUpdated] = React.useState<Date | undefined>();
  const [refreshKey, setRefreshKey] = React.useState(0);

  const refresh = React.useCallback((): void => {
    setRefreshKey((value) => value + 1);
  }, []);

  React.useEffect(() => {
    const { serverUrl, socketPath, endpointUrl } = resolveServiceHealthSocketEndpoint(settings);

    if (!serverUrl || !socketPath) {
      setError(strings.configureServerUrl);
      setIsLoading(false);
      return undefined;
    }

    let disposed = false;
    let socket: Socket | undefined;

    const handleData = (payload: IM365ServiceHealthSocketResult): void => {
      if (disposed) {
        return;
      }

      if (payload.error) {
        setError(getSocketErrorMessage(payload.error, strings));
      } else {
        setError(undefined);
      }

      setServices(Array.isArray(payload.data) ? payload.data : []);
      setLastUpdated(new Date());
      setIsLoading(false);
    };

    const connect = async (): Promise<void> => {
      setIsLoading(true);
      setError(undefined);
      setIsConnected(false);

      try {
        await fetch(endpointUrl, { method: 'GET', mode: 'cors' });
      } catch {
        // Socket.IO may still connect when the init endpoint response is blocked by CORS.
      }

      if (disposed) {
        return;
      }

      socket = io(serverUrl, {
        path: socketPath,
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        if (!disposed) {
          setIsConnected(true);
          setError(undefined);
        }
      });

      socket.on('initial', handleData);
      socket.on('update', handleData);

      socket.on('disconnect', () => {
        if (!disposed) {
          setIsConnected(false);
        }
      });

      socket.on('connect_error', (socketError) => {
        if (!disposed) {
          setError(getSocketErrorMessage(socketError, strings));
          setIsConnected(false);
          setIsLoading(false);
        }
      });
    };

    connect().catch((connectError: unknown) => {
      if (!disposed) {
        setError(getSocketErrorMessage(connectError, strings));
        setIsLoading(false);
      }
    });

    return () => {
      disposed = true;
      socket?.disconnect();
    };
  }, [settings.serverUrl, settings.socketPath, refreshKey, strings]);

  return {
    services,
    error,
    isConnected,
    isLoading,
    lastUpdated,
    refresh,
  };
}
