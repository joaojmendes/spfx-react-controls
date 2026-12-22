import * as React from "react";

import { Card, CardHeader, mergeClasses } from "@fluentui/react-components";

import { Actions } from "./Actions";
import { Details } from "./Details";
import { RenderPersonHeader } from "./RenderPersonHeader";
import { Stack } from "../../../Stack";
import { appGlobalStateAtom } from "../../atoms/appGlobalState";
import { useAtom } from "jotai";
import { useCardActions } from "../../hooks/useCardActions";
import { usePersonCardStyles } from "./usePersonCardStyles";

export type { IPersonCardProps } from './IPersonCardProps';
import type { IPersonCardProps } from './IPersonCardProps';

export const PersonCard: React.FunctionComponent<IPersonCardProps> = (
  props: React.PropsWithChildren<IPersonCardProps>,
) => {
  const {
    person,
    isManager = false,
    isCurrentUser = false,
    showDetails = false,
    totalDirectReports = 0,
  } = props;
  const [, setAppGlobalState] = useAtom(appGlobalStateAtom);
  const { getStyles, styles } = usePersonCardStyles();
  const { executeAction } = useCardActions({ person });

  const handleCardCClick = React.useCallback(() => {

    setAppGlobalState((prevState) => ({
      ...prevState,
      selectedUser: { ...person },
    }));
  }, [person, setAppGlobalState]);

  const className = getStyles(props);

  return (
    <Stack padding="small">
      <Card
        className={mergeClasses(styles.card, className)}
        onClick={handleCardCClick}
      >
        <CardHeader
          header={
            <RenderPersonHeader
              person={person}
              avatarSize={48}
              isManager={isManager}
              totalDirectReports={totalDirectReports}
            />
          }
          action={
            !isCurrentUser ? <Actions onActionClick={executeAction} /> : null
          }
        />

        <Details person={person} showDetails={showDetails} />
      </Card>
    </Stack>
  );
};
