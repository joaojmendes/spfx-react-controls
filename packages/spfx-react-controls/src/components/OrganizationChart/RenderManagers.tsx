// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';

import { Divider } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';

import { PersonCard } from './PersonCard';
import type { IPerson } from '../../models/IPerson';
import type { IOrganizationChartStrings } from '../../models/IOrganizationChartStrings';
import type { TPersonCardActions } from '../../models/TPersonCardActions';

export interface IRenderManagersProps {
  managers: IPerson[];
  currentUserId?: string;
  onSelect?: (person: IPerson) => void;
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
  context?: BaseComponentContext;
  renderPersonCard?: (person: IPerson) => React.ReactNode;
}

export const RenderManagers: React.FunctionComponent<
  React.PropsWithChildren<IRenderManagersProps>
> = (props) => {
  const {
    managers,
    currentUserId,
    onSelect,
    actions,
    strings,
    context,
    renderPersonCard,
  } = props;

  const isCurrentUser = React.useCallback(
    (userId: string) => userId === currentUserId,
    [currentUserId],
  );

  if (!managers || managers.length === 0) {
    return <></>;
  }

  return (
    <>
      {managers.map((manager) => (
        <React.Fragment key={manager.id}>
          {renderPersonCard ? (
            renderPersonCard(manager)
          ) : (
            <PersonCard
              person={manager}
              isCurrentUser={isCurrentUser(manager.id)}
              isManager={true}
              totalDirectReports={manager.totalDirectReports}
              onSelect={onSelect}
              actions={actions}
              strings={strings}
              context={context}
            />
          )}
          <Divider vertical style={{ height: '20px', flexGrow: 0 }} />
        </React.Fragment>
      ))}
    </>
  );
};