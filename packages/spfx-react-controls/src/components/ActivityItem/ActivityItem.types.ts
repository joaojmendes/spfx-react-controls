import type { CSSObject } from '@emotion/react';
import type { AvatarProps } from '@fluentui/react-components';
import type * as React from 'react';

export type ActivityItemDefaultRenderFunction = (
  props: IActivityItemProps,
) => React.ReactNode;

export type ActivityItemRenderFunction = (
  props: IActivityItemProps,
  defaultRender?: ActivityItemDefaultRenderFunction,
) => React.ReactNode;

export type IActivityItemPersona = AvatarProps & {
  key?: React.Key;
  imageAlt?: string;
  imageInitials?: string;
  imageUrl?: string;
  text?: string;
};

export interface IActivityItemStyles {
  root?: CSSObject;
  pulsingBeacon?: CSSObject;
  activityContent?: CSSObject;
  activityPersona?: CSSObject;
  activityText?: CSSObject;
  activityTypeIcon?: CSSObject;
  commentText?: CSSObject;
  doublePersona?: CSSObject;
  isCompactRoot?: CSSObject;
  isCompactIcon?: CSSObject;
  isCompactContent?: CSSObject;
  isCompactPersona?: CSSObject;
  isCompactPersonaContainer?: CSSObject;
  personaContainer?: CSSObject;
  timeStamp?: CSSObject;
  isCompactTimeStamp?: CSSObject;
}

export interface IActivityItemProps extends React.HTMLAttributes<HTMLDivElement> {
  activityDescription?: React.ReactNode;

  /** @deprecated Use activityDescription instead. */
  activityDescriptionText?: string;

  activityIcon?: React.ReactNode;
  activityPersonas?: readonly IActivityItemPersona[];
  comments?: React.ReactNode;

  /** @deprecated Use comments instead. */
  commentText?: string;

  isCompact?: boolean;
  onRenderActivityDescription?: ActivityItemRenderFunction;
  onRenderComments?: ActivityItemRenderFunction;
  onRenderIcon?: ActivityItemRenderFunction;
  onRenderTimeStamp?: ActivityItemRenderFunction;
  styles?: IActivityItemStyles;
  timeStamp?: React.ReactNode;
  beaconColorOne?: string;
  beaconColorTwo?: string;
  animateBeaconSignal?: boolean;
}