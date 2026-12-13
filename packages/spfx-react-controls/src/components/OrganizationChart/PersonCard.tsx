// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from "react";

import { Card, CardHeader, mergeClasses } from "@fluentui/react-components";
import type { BaseComponentContext } from "@microsoft/sp-component-base";

import { StackV2 as Stack } from "../Stack";
import { PersonCardActions } from "./PersonCardActions";
import { PersonCardDetails } from "./PersonCardDetails";
import { PersonCardHeader } from "./PersonCardHeader";
import { useCardActions } from "./useCardActions";
import { usePersonCardStyles } from "./usePersonCardStyles";
import type { IPerson } from "../../models/IPerson";
import type { IOrganizationChartStrings } from "../../models/IOrganizationChartStrings";
import type { TPersonCardActions } from "../../models/TPersonCardActions";

export interface IPersonCardProps {
  person: IPerson;
  isCurrentUser?: boolean;
  isManager?: boolean;
  showDetails?: boolean;
  totalDirectReports?: number;
  isSelectedUser?: boolean;
  /** Fired when the card is clicked (source: sets the global selected user). */
  onSelect?: (person: IPerson) => void;
  /** Per-action overrides for the card actions menu. */
  actions?: TPersonCardActions;
  strings: IOrganizationChartStrings;
  context?: BaseComponentContext;
}

export const PersonCard: React.FunctionComponent<
  React.PropsWithChildren<IPersonCardProps>
> = (props) => {
  const {
    person,
    isManager = false,
    isCurrentUser = false,
    showDetails = false,
    totalDirectReports = 0,
    onSelect,
    actions,
    strings,
    context,
  } = props;
  const { getStyles, styles } = usePersonCardStyles();
  const { executeAction } = useCardActions({ person });

  const handleCardClick = React.useCallback(() => {
    // When clicking a person card, set them as the selected user
    // (source: updates the global state, triggering lazy loading of their
    // organization data).
    onSelect?.(person);
  }, [person, onSelect]);

  const className = getStyles(props);

  return (
    <Stack padding="small">
      <Card
        className={mergeClasses(styles.card, className)}
        onClick={handleCardClick}
      >
        <CardHeader
          header={
            <PersonCardHeader
              person={person}
              avatarSize={48}
              isManager={isManager}
              totalDirectReports={totalDirectReports}
              context={context}
            />
          }
          action={
            !isCurrentUser ? (
              <PersonCardActions
                onActionClick={executeAction}
                actions={actions}
                strings={strings}
              />
            ) : null
          }
        />

        <PersonCardDetails
          person={person}
          showDetails={showDetails}
          strings={strings}
        />
      </Card>
    </Stack>
  );
};
