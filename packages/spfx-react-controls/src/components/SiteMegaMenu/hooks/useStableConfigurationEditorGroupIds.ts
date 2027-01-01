import { useMemo } from 'react';

const GROUP_ID_SEPARATOR = ',';

const createConfigurationEditorGroupIdsKey = (
  groupIds: readonly string[],
): string => Array.from(
  new Set(
    groupIds
      .map((groupId) => groupId.trim().toLowerCase())
      .filter(Boolean),
  ),
).sort().join(GROUP_ID_SEPARATOR);

export const useStableConfigurationEditorGroupIds = (
  groupIds: readonly string[],
): string[] => {
  const groupIdsKey = createConfigurationEditorGroupIdsKey(groupIds);

  return useMemo(
    () => groupIdsKey ? groupIdsKey.split(GROUP_ID_SEPARATOR) : [],
    [groupIdsKey],
  );
};
