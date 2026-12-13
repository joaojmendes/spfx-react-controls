// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from 'react';

import { Divider, tokens } from '@fluentui/react-components';
import { css } from '@emotion/css';
import type { BaseComponentContext } from '@microsoft/sp-component-base';

import { PersonCard } from './PersonCard';
import type { IPerson } from '../../models/IPerson';
import type { IOrganizationChartStrings } from '../../models/IOrganizationChartStrings';
import type { TPersonCardActions } from '../../models/TPersonCardActions';

export interface IRenderSelectedUserProps {
  person?: IPerson;
  currentUserId?: string;
  onSelect?: (person: IPerson) => void;
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
  context?: BaseComponentContext;
  renderPersonCard?: (person: IPerson) => React.ReactNode;
}

export const RenderSelectedUser: React.FunctionComponent<
  React.PropsWithChildren<IRenderSelectedUserProps>
> = (props) => {
  const {
    person,
    currentUserId,
    onSelect,
    actions,
    strings,
    context,
    renderPersonCard,
  } = props;
  const { id, totalDirectReports } = person || ({} as IPerson);
  const isCurrentUser = React.useMemo(
    () => id === currentUserId,
    [id, currentUserId],
  );

  const divider = css({
    height: '20px',
    flexGrow: 0,
    '::before': {
      borderColor: tokens.colorNeutralStroke1,
    },
    '::after': {
      borderColor: tokens.colorNeutralStroke1,
    },
  });

  if (!person) {
    return <></>;
  }

  return (
    <>
      {renderPersonCard ? (
        renderPersonCard(person)
      ) : (
        <PersonCard
          key={id}
          person={person}
          isCurrentUser={isCurrentUser}
          isManager={(totalDirectReports ?? 0) > 0}
          totalDirectReports={totalDirectReports}
          isSelectedUser={true}
          onSelect={onSelect}
          actions={actions}
          strings={strings}
          context={context}
        />
      )}
      <Divider vertical className={divider} />
    </>
  );
};