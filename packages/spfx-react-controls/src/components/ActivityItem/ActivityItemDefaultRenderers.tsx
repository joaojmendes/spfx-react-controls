import type * as React from 'react';

import { ActivityItemPersonas } from './ActivityItemPersonas';
import type {
  ActivityItemDefaultRenderFunction,
  IActivityItemProps,
} from './ActivityItem.types';
import type { IActivityItemClassNames } from './useActivityItemStyles';
import { TypographyControl } from '../typographyControl';

export interface IActivityItemDefaultRenderers {
  activityDescription: ActivityItemDefaultRenderFunction;
  comments: ActivityItemDefaultRenderFunction;
  icon: ActivityItemDefaultRenderFunction;
  timeStamp: ActivityItemDefaultRenderFunction;
}

interface IDefaultRendererProps {
  classNames: IActivityItemClassNames;
  props: IActivityItemProps;
}

const ActivityDescription = ({
  classNames,
  props,
}: IDefaultRendererProps): React.ReactElement | null => {
  const activityDescription = props.activityDescription || props.activityDescriptionText;

  return activityDescription ? (
    <TypographyControl
      className={classNames.activityText}
      truncate={props.isCompact}
    >
      {activityDescription}
    </TypographyControl>
  ) : null;
};

const ActivityComments = ({
  classNames,
  props,
}: IDefaultRendererProps): React.ReactElement | null => {
  const comments = props.comments || props.commentText;

  return !props.isCompact && comments ? (
    <TypographyControl block className={classNames.commentText}>
      {comments}
    </TypographyControl>
  ) : null;
};

const ActivityTimeStamp = ({
  classNames,
  props,
}: IDefaultRendererProps): React.ReactElement | null =>
  !props.isCompact && props.timeStamp ? (
    <TypographyControl block className={classNames.timeStamp}>
      {props.timeStamp}
    </TypographyControl>
  ) : null;

export const createActivityItemDefaultRenderers = (
  classNames: IActivityItemClassNames,
): IActivityItemDefaultRenderers => ({
  activityDescription: (props) => (
    <ActivityDescription classNames={classNames} props={props} />
  ),
  comments: (props) => <ActivityComments classNames={classNames} props={props} />,
  icon: (props) =>
    props.activityPersonas ? (
      <ActivityItemPersonas
        classNames={classNames}
        isCompact={Boolean(props.isCompact)}
        personas={props.activityPersonas}
      />
    ) : (
      props.activityIcon
    ),
  timeStamp: (props) => <ActivityTimeStamp classNames={classNames} props={props} />,
});