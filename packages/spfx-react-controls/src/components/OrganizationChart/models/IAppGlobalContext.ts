import type { BaseComponentContext } from '@microsoft/sp-component-base';

/**
 * User info exactly as typed by the original `@spteck/react-controls-v2`
 * `IPageContext` abstraction. The SPFx `SPUser` type does not declare
 * `userId`, but the original OrganizationChart code reads it, so the
 * original optional shape is preserved here.
 */
export interface IAppGlobalUserInfo {
  displayName: string;
  email: string;
  loginName: string;
  userId?: string;
}

/**
 * The original widget typed the app context as `IApplicationContext` from
 * `@spteck/react-controls-v2`, which was a loose context whose `pageContext`
 * exposed the fields the widget read (including `user.userId`).
 *
 * This type keeps the exact same contract on top of the SPFx
 * `BaseComponentContext`, so the migrated component code stays byte-for-byte
 * identical to the original source.
 */
export type IAppGlobalContext = BaseComponentContext & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
  pageContext: BaseComponentContext['pageContext'] & {
    user: IAppGlobalUserInfo;
  };
};