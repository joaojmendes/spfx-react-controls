import type * as React from 'react';

import {
  createActivityItemDefaultRenderers,
  type IActivityItemDefaultRenderers,
} from './ActivityItemDefaultRenderers';
import type { IActivityItemProps } from './ActivityItem.types';
import {
  useActivityItemStyles,
  type IActivityItemClassNames,
} from './useActivityItemStyles';

interface IActivityItemUtils {
  classNames: IActivityItemClassNames;
  defaultRenderers: IActivityItemDefaultRenderers;
  isCompact: boolean;
  rootProps: React.HTMLAttributes<HTMLDivElement>;
  showActivityIcon: boolean;
}

export const useActivityItemUtils = (props: IActivityItemProps): IActivityItemUtils => {
  const {
    activityDescription: _activityDescription,
    activityDescriptionText: _activityDescriptionText,
    activityIcon,
    activityPersonas,
    animateBeaconSignal: _animateBeaconSignal,
    beaconColorOne: _beaconColorOne,
    beaconColorTwo: _beaconColorTwo,
    children: _children,
    className: _className,
    comments: _comments,
    commentText: _commentText,
    isCompact = false,
    onRenderActivityDescription: _onRenderActivityDescription,
    onRenderComments: _onRenderComments,
    onRenderIcon,
    onRenderTimeStamp: _onRenderTimeStamp,
    styles: _styles,
    timeStamp: _timeStamp,
    ...rootProps
  } = props;
  const classNames = useActivityItemStyles(props);

  return {
    classNames,
    defaultRenderers: createActivityItemDefaultRenderers(classNames),
    isCompact,
    rootProps,
    showActivityIcon: Boolean(activityPersonas || activityIcon || onRenderIcon),
  };
};