// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import * as React from "react";

import { Badge, Divider } from "@fluentui/react-components";
import { Icon } from "@iconify/react";
import { LocationRegular } from "@fluentui/react-icons";

import { RenderAttribute } from "./RenderAttribute";
import { StackV2 as Stack } from "../Stack";
import type { IPerson } from "../../models/IPerson";
import type { IOrganizationChartStrings } from "../../models/IOrganizationChartStrings";
import { usePersonCardStyles } from "./usePersonCardStyles";

export interface IPersonCardDetailsProps {
  person: IPerson;
  showDetails?: boolean;
  strings: IOrganizationChartStrings;
}

export const PersonCardDetails: React.FunctionComponent<
  React.PropsWithChildren<IPersonCardDetailsProps>
> = (props) => {
  const { person, showDetails, strings } = props;
  const { department, officeLocation, userType } = person;

  const { styles } = usePersonCardStyles();

  if (!showDetails) return null;

  return (
    <>
      {showDetails && (
        <Stack>
          <Divider style={{ paddingBottom: "8px" }} />

          <Stack
            direction="horizontal"
            gap={"5px"}
            alignItems="start"
            justifyContent="space-between"
          >
            <RenderAttribute
              label={strings.department}
              value={department}
              icon={
                <Icon icon="mingcute:department-line" className={styles.icon} />
              }
            />
            {userType === "Guest" ? (
              <Badge color="warning" size="medium">
                {userType}
              </Badge>
            ) : null}
          </Stack>

          <Divider style={{ opacity: 0.4, paddingBottom: "8px" }} />
          <RenderAttribute
            label={strings.location}
            value={officeLocation}
            icon={<LocationRegular className={styles.icon} />}
          />
        </Stack>
      )}
    </>
  );
};
