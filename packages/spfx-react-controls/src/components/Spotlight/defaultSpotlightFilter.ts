import type { ISpotlightActionData, ISpotlightActionGroupData, SpotlightActions, SpotlightFilterFunction } from './ISpotlightProps';

const getKeywords = (keywords: string | string[] | undefined): string => {
  if (Array.isArray(keywords)) {
    return keywords.map((kw) => kw.trim()).join(',').toLowerCase().trim();
  }
  if (typeof keywords === 'string') {
    return keywords.toLowerCase().trim();
  }
  return '';
}

const isActionsGroup = (item: SpotlightActions): item is ISpotlightActionGroupData => {
  return (item as ISpotlightActionGroupData).group !== undefined &&
    Array.isArray((item as ISpotlightActionGroupData).actions);
}

const getFlatActions = (data: SpotlightActions[]): ISpotlightActionData[] => {
  return data.reduce<ISpotlightActionData[]>((acc, item) => {
    if (isActionsGroup(item)) {
      return [...acc, ...item.actions.map((action) => ({ ...action, group: item.group }))];
    }
    return [...acc, item];
  }, []);
}

const flatActionsToGroups = (data: ISpotlightActionData[]): SpotlightActions[] =>    {
  const groups: Record<string, { pushed: boolean; data: ISpotlightActionGroupData }> = {};
  const result: SpotlightActions[] = [];

  data.forEach((action) => {
    if (action.group) {
      if (!groups[action.group]) {
        groups[action.group] = { pushed: false, data: { group: action.group, actions: [] } };
      }
      groups[action.group].data.actions.push(action);
      if (!groups[action.group].pushed) {
        groups[action.group].pushed = true;
        result.push(groups[action.group].data);
      }
    } else {
      result.push(action);
    }
  });

  return result;
}

/** Default filter function: matches by label, description, and keywords with priority ordering */
export const defaultSpotlightFilter: SpotlightFilterFunction = (_query, data) => {
  const query = (_query ?? '').trim().toLowerCase();
  if (!query) return data;

  const priorityMatrix: ISpotlightActionData[][] = [[], []];
  const flatActions = getFlatActions(data);

  flatActions.forEach((item) => {
    if (item.label?.toLowerCase().includes(query)) {
      priorityMatrix[0].push(item);
    } else if (
      item.description?.toLowerCase().includes(query) ||
      getKeywords(item.keywords).includes(query)
    ) {
      priorityMatrix[1].push(item);
    }
  });

  return flatActionsToGroups(priorityMatrix.flat());
};

/** Check if an actions entry is a group */
export { isActionsGroup };

/** Limit the total number of actions displayed */
export const limitActions = (actions: SpotlightActions[], limit: number): SpotlightActions[] => {
  if (!Array.isArray(actions)) return [];
  let count = 0;

  return actions.reduce<SpotlightActions[]>((acc, item) => {
    if (count >= limit) return acc;

    if (isActionsGroup(item)) {
      const groupActions = limitActions(item.actions, limit - count);
      acc.push({ group: item.group, actions: groupActions as ISpotlightActionData[] });
      count += groupActions.length;
    } else {
      acc.push(item);
      count += 1;
    }

    return acc;
  }, []);
}
