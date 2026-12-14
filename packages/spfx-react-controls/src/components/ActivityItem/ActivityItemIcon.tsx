import type * as React from "react";

import type { IActivityItemDefaultRenderers } from "./ActivityItemDefaultRenderers";
import type { IActivityItemProps } from "./ActivityItem.types";
import type { IActivityItemClassNames } from "./useActivityItemStyles";
import { Stack } from "../Stack";

interface IActivityItemIconProps {
  activityItemProps: IActivityItemProps;
  classNames: IActivityItemClassNames;
  defaultRenderers: IActivityItemDefaultRenderers;
}

export const ActivityItemIcon = ({
  activityItemProps,
  classNames,
  defaultRenderers,
}: IActivityItemIconProps): React.ReactElement => {
  const isCompact = Boolean(activityItemProps.isCompact);
  const renderIcon = activityItemProps.onRenderIcon ?? defaultRenderers.icon;

  return (
    <Stack
      direction="horizontal"
      alignItems={isCompact ? "center" : "flex-start"}
      justifyContent={isCompact ? "center" : "flex-start"}
      className={classNames.activityTypeIcon}
    >
      {activityItemProps.animateBeaconSignal && isCompact && (
        <div className={classNames.pulsingBeacon} aria-hidden="true" />
      )}
      {renderIcon(activityItemProps, defaultRenderers.icon)}
    </Stack>
  );
};
