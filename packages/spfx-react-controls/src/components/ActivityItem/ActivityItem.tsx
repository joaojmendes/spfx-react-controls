import * as React from "react";

import { ActivityItemContent } from "./ActivityItemContent";
import { ActivityItemIcon } from "./ActivityItemIcon";
import type { IActivityItemProps } from "./ActivityItem.types";
import { useActivityItemUtils } from "./useActivityItemUtils";
import { Stack } from "../Stack";

const ActivityItemInner = (
  props: IActivityItemProps,
  ref: React.ForwardedRef<HTMLDivElement>,
): React.ReactElement => {
  const {
    classNames,
    defaultRenderers,
    isCompact,
    rootProps,
    showActivityIcon,
  } = useActivityItemUtils(props);

  return (
    <Stack
      {...rootProps}
      ref={ref}
      direction="horizontal"
      justifyContent="flex-start"
      alignItems={isCompact ? "center" : "flex-start"}
      className={classNames.root}
    >
      {showActivityIcon && (
        <ActivityItemIcon
          activityItemProps={props}
          classNames={classNames}
          defaultRenderers={defaultRenderers}
        />
      )}

      <ActivityItemContent
        activityItemProps={props}
        classNames={classNames}
        defaultRenderers={defaultRenderers}
      />
    </Stack>
  );
};

export const ActivityItem = React.forwardRef(ActivityItemInner);
ActivityItem.displayName = "ActivityItem";
