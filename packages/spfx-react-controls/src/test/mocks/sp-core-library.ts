/**
 * Test-only stub for `@microsoft/sp-core-library`.
 *
 * The real package imports `@msinternal/odsp-core-bundle`, an internal
 * Microsoft package that is not resolvable from a public npm install, so unit
 * tests alias this module via vitest's `test.alias` configuration.
 */
export const Log = {
  verbose: (_source: string, _message: string): void => undefined,
  info: (_source: string, _message: string): void => undefined,
  warn: (_source: string, _message: string): void => undefined,
  error: (_source: string, _error: Error): void => undefined,
};

export class ServiceKey {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static create<T>(_name: string, _defaultCreator?: (...args: any[]) => T): any {
    return { id: 'stub-service-key' };
  }
}

export class ServiceScope {
  public startNewChild(): ServiceScope {
    return new ServiceScope();
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public provide(key: unknown, service: any): void {
    void key;
    void service;
  }
  public finishAndProvide<T>(key: unknown): T {
    void key;
    return undefined as unknown as T;
  }
}
