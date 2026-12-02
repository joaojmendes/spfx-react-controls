import * as React from "react";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type { IUseSecurityTrimmedControlOptions } from "./ISecurityTrimmedControlProps";
import {
  checkSecurityTrimmedPermissions,
  getSecurityTrimmedRequestKey,
} from "./securityTrimmedControlUtils";

export interface IUseSecurityTrimmedControlReturn {
  hasPermissions: boolean | undefined;
  isLoading: boolean;
  error: Error | undefined;
  retry: () => void;
}

interface ICheckState {
  requestKey: string;
  executionToken: object;
  hasPermissions?: boolean;
  error?: Error;
  isLoading: boolean;
}

function normaliseError(error: unknown): Error {
  return error instanceof Error
    ? error
    : new Error("The SharePoint permission check failed.");
}

export function useSecurityTrimmedControl({
  context,
  permissions,
  level,
  permissionMatchMode,
  remoteSiteUrl,
  relativeLibOrListUrl,
  folderPath,
  itemId,
  checkPermissions,
}: IUseSecurityTrimmedControlOptions): IUseSecurityTrimmedControlReturn {
  const providedContext = useSPFxContext();
  const resolvedContext = context ?? providedContext;
  const options = React.useMemo(
    () => ({
      context: resolvedContext,
      permissions,
      level,
      permissionMatchMode,
      remoteSiteUrl,
      relativeLibOrListUrl,
      folderPath,
      itemId,
    }),
    [
      resolvedContext,
      permissions,
      level,
      permissionMatchMode,
      remoteSiteUrl,
      relativeLibOrListUrl,
      folderPath,
      itemId,
    ],
  );
  const requestKey = React.useMemo(
    () => getSecurityTrimmedRequestKey(options),
    [options],
  );
  const executionToken = React.useMemo<object>(
    () => ({}),
    [resolvedContext, checkPermissions],
  );
  const [retryCount, setRetryCount] = React.useState(0);
  const attemptKey = `${requestKey}:${retryCount}`;
  const [state, setState] = React.useState<ICheckState>({
    requestKey: "",
    executionToken: {},
    isLoading: true,
  });

  React.useEffect(() => {
    let active = true;

    setState({
      requestKey: attemptKey,
      executionToken,
      isLoading: true,
    });

    const run = async (): Promise<void> => {
      try {
        if (permissions.length === 0) {
          throw new Error("At least one SharePoint permission is required.");
        }

        const hasPermissions = checkPermissions
          ? await checkPermissions(options)
          : await checkSecurityTrimmedPermissions(options);

        if (!active) return;
        setState({
          requestKey: attemptKey,
          executionToken,
          hasPermissions,
          isLoading: false,
        });
      } catch (error) {
        if (!active) return;
        setState({
          requestKey: attemptKey,
          executionToken,
          error: normaliseError(error),
          isLoading: false,
        });
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, [
    attemptKey,
    checkPermissions,
    executionToken,
    options,
    permissions.length,
  ]);

  const retry = React.useCallback((): void => {
    setRetryCount((count) => count + 1);
  }, []);
  const isCurrentRequest =
    state.requestKey === attemptKey &&
    state.executionToken === executionToken;

  return {
    hasPermissions: isCurrentRequest ? state.hasPermissions : undefined,
    isLoading: !isCurrentRequest || state.isLoading,
    error: isCurrentRequest ? state.error : undefined,
    retry,
  };
}

