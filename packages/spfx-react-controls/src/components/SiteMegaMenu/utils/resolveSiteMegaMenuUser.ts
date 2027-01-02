import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { ISiteMegaMenuUser } from '../models/ISiteMegaMenuUser';

const ACCOUNT_URL = 'https://myaccount.microsoft.com/';
const PROFILE_URL = 'https://m365.cloud.microsoft/search/overview';

// Profile link format documented by Microsoft after the Delve retirement:
// https://learn.microsoft.com/sharepoint/delve-retirement
const resolveProfileUrl = (
  { aadInfo }: BaseComponentContext['pageContext'],
  loginName: string,
): string | undefined => {
  if (!aadInfo?.userId || !aadInfo.tenantId) return undefined;

  const identity = `${aadInfo.userId.toString()}@${aadInfo.tenantId.toString()}|${loginName}`;
  return `${PROFILE_URL}?pp=${encodeURIComponent(identity)}`;
};

export const resolveSiteMegaMenuUser = (
  context: BaseComponentContext,
): ISiteMegaMenuUser | undefined => {
  const { user, web } = context.pageContext;
  if (!user?.loginName || user.isAnonymousGuestUser) return undefined;

  const layoutsUrl = `${web.absoluteUrl.replace(/\/$/, '')}/_layouts/15`;
  const email = user.email || user.loginName;

  return {
    displayName: user.displayName || email,
    email,
    photoUrl: `${layoutsUrl}/userphoto.aspx?size=L&accountname=${encodeURIComponent(email)}`,
    signOutUrl: `${layoutsUrl}/SignOut.aspx`,
    switchAccountUrl: `${layoutsUrl}/closeConnection.aspx?loginasanotheruser=true`,
    accountUrl: ACCOUNT_URL,
    profileUrl: resolveProfileUrl(context.pageContext, user.loginName),
  };
};
