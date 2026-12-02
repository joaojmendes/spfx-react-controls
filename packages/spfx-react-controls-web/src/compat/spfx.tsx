import React from 'react';
import { webLightTheme, type Theme } from '@fluentui/react-components';
import { useWebTheme } from '../providers/WebThemeContext';

interface WebCompatibleTheme {
  theme: Theme;
  isDarkTheme: boolean;
  isTeamsContext: boolean;
}

interface WebLogger {
  verbose(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, error?: Error, data?: unknown): void;
}

const writeLog = (
  method: 'debug' | 'info' | 'warn' | 'error',
  source: string,
  message: string,
  data?: unknown,
): void => {
  console[method](`[${source}] ${message}`, data ?? '');
};

export const useSPFxTheme = (): WebCompatibleTheme => {
  const { theme, isDarkTheme } = useWebTheme();
  return { theme, isDarkTheme, isTeamsContext: false };
};

export const useSPFxContext = (): undefined => undefined;

export const resolveSharePointTheme = (): WebCompatibleTheme => ({
  theme: webLightTheme,
  isDarkTheme: false,
  isTeamsContext: false,
});

export const createLogger = (source = 'ReactControlsWeb'): WebLogger => ({
  verbose: (message, data) => writeLog('debug', source, message, data),
  info: (message, data) => writeLog('info', source, message, data),
  warn: (message, data) => writeLog('warn', source, message, data),
  error: (message, error, data) => writeLog('error', source, message, { error, data }),
});

export const SPFxControlsProvider: React.FC<React.PropsWithChildren> = ({ children }) => (
  <>{children}</>
);