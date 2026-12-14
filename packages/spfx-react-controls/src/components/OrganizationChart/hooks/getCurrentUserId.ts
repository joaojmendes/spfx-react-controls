import type { IAppGlobalContext } from '../models/IAppGlobalContext';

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
