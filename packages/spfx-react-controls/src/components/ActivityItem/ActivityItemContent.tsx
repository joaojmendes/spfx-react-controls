import type * as React from "react";

import type { IActivityItemDefaultRenderers } from "./ActivityItemDefaultRenderers";
import type { IActivityItemProps } from "./ActivityItem.types";
import type { IActivityItemClassNames } from "./useActivityItemStyles";
import { Stack } from "../Stack";

interface IActivityItemContentProps {
  activityItemProps: IActivityItemProps;
  classNames: IActivityItemClassNames;
  defaultRenderers: IActivityItemDefaultRenderers;
}

export const ActivityItemContent = ({
  activityItemProps,
  classNames,
  defaultRenderers,
}: IActivityItemContentProps): React.ReactElement => {
  const renderActivityDescription =
    activityItemProps.onRenderActivityDescription ??
    defaultRenderers.activityDescription;
  const renderComments =
    activityItemProps.onRenderComments ?? defaultRenderers.comments;
  const renderTimeStamp =
    activityItemProps.onRenderTimeStamp ?? defaultRenderers.timeStamp;

  return (
    <Stack
      direction={activityItemProps.isCompact ? "horizontal" : "vertical"}
      className={classNames.activityContent}
    >
      {renderActivityDescription(
        activityItemProps,
        defaultRenderers.activityDescription,
      )}
      {renderComments(activityItemProps, defaultRenderers.comments)}
      {renderTimeStamp(activityItemProps, defaultRenderers.timeStamp)}
    </Stack>
  );
};
