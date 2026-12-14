import type { IAppGlobalContext } from '../models/IAppGlobalContext';

/**
 * Resolves the signed-in user's Entra id (Graph user id) for the
 * "is this the current user?" comparisons.
 *
 * The original m365-widgets OrganizationChart read
 * `pageContext.user.userId`, which the loose `IApplicationContext` of
 * `@spteck/react-controls-v2` exposed but the SPFx `SPUser` type does not
 * declare. SharePoint populates the same field at runtime, so we keep the
 * original read via the `IAppGlobalContext` contract and fall back to
 * `loginName`/`nameId` for hosts that only fill those fields.
 */
export const getCurrentUserId = (
  context?: IAppGlobalContext | null,
): string | undefined => {
  const user = context?.pageContext?.user as
    | (IAppGlobalContext['pageContext']['user'] & {
        nameId?: string;
        isHiddenInUI?: boolean;
      })
    | undefined;

  return user?.userId ?? user?.nameId ?? user?.loginName ?? undefined;
};