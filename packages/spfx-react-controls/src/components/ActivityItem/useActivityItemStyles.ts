import { css, cx, keyframes } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { CSSObject } from '@emotion/react';

import type { IActivityItemProps, IActivityItemStyles } from './ActivityItem.types';

const DEFAULT_PERSONA_SIZE = 32;
const COMPACT_PERSONA_SIZE = 16;
const DEFAULT_ICON_SIZE = 16;
const COMPACT_ICON_SIZE = 13;
const COMPACT_PERSONA_OVERLAP_WIDTH = 10;
const SMALL_PERSONA_INITIALS_SIZE = 8;
const ANIMATION_INNER_DIMENSION = 4;
const ANIMATION_OUTER_DIMENSION = 28;
const ANIMATION_BORDER_WIDTH = 4;

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const slideIn = keyframes({
  from: { transform: 'translateX(-10px)' },
  to: { transform: 'translateX(0)' },
});

export interface IActivityItemClassNames {
  root: string;
  activityContent: string;
  activityText: string;
  personaContainer: string;
  activityPersona: string;
  avatar: string;
  activityTypeIcon: string;
  commentText: string;
  timeStamp: string;
  pulsingBeacon: string;
}

const createClassName = (...styleObjects: Array<CSSObject | undefined>): string =>
  css(
    ...styleObjects
      .filter((styleObject): styleObject is CSSObject => styleObject !== undefined)
      .map((styleObject) => ({ '&&': styleObject })),
  );

export const getActivityItemStyles = ({
  animateBeaconSignal = false,
  beaconColorOne = tokens.colorBrandBackground,
  beaconColorTwo = tokens.colorBrandBackgroundHover,
  isCompact = false,
}: Pick<
  IActivityItemProps,
  'animateBeaconSignal' | 'beaconColorOne' | 'beaconColorTwo' | 'isCompact'
> = {}): IActivityItemStyles => {
  const pulse = keyframes({
    from: {
      width: ANIMATION_INNER_DIMENSION,
      height: ANIMATION_INNER_DIMENSION,
      borderWidth: 0,
      borderColor: beaconColorOne,
      backgroundColor: beaconColorOne,
      opacity: 1,
    },
    to: {
      width: ANIMATION_OUTER_DIMENSION,
      height: ANIMATION_OUTER_DIMENSION,
      borderWidth: ANIMATION_BORDER_WIDTH,
      borderColor: beaconColorTwo,
      backgroundColor: 'transparent',
      opacity: 0,
    },
  });

  return {
    root: {
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      boxSizing: 'border-box',
      minWidth: 0,
      color: tokens.colorNeutralForeground3,
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase200,
      lineHeight: tokens.lineHeightBase200,
      ...(isCompact && animateBeaconSignal
        ? { animation: `${fadeIn} .5s ${tokens.curveEasyEase}` }
        : {}),
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
    pulsingBeacon: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      zIndex: 1,
      width: 0,
      height: 0,
      transform: 'translate(-50%, -50%)',
      borderRadius: '50%',
      borderStyle: 'solid',
      opacity: 0,
      pointerEvents: 'none',
      ...(isCompact && animateBeaconSignal
        ? { animation: `${pulse} .8s ${tokens.curveEasyEase}` }
        : {}),
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
    isCompactRoot: {
      alignItems: 'center',
    },
    personaContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      minWidth: DEFAULT_PERSONA_SIZE,
      width: DEFAULT_PERSONA_SIZE,
      height: DEFAULT_PERSONA_SIZE,
    },
    isCompactPersonaContainer: {
      display: 'inline-flex',
      flexWrap: 'nowrap',
      flexBasis: 'auto',
      width: 'auto',
      minWidth: 0,
      height: COMPACT_PERSONA_SIZE,
      paddingRight: tokens.spacingHorizontalSNudge,
    },
    activityTypeIcon: {
      height: DEFAULT_PERSONA_SIZE,
      marginTop: 3,
      fontSize: DEFAULT_ICON_SIZE,
      lineHeight: `${DEFAULT_ICON_SIZE}px`,
    },
    isCompactIcon: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: COMPACT_PERSONA_SIZE,
      height: COMPACT_PERSONA_SIZE,
      marginTop: 1,
      color: tokens.colorBrandForeground1,
      fontSize: COMPACT_ICON_SIZE,
      lineHeight: `${COMPACT_ICON_SIZE}px`,
    },
    activityPersona: {
      display: 'block',
      flex: '0 0 auto',
    },
    doublePersona: {
      '&:first-child': {
        alignSelf: 'flex-end',
      },
    },
    isCompactPersona: {
      display: 'inline-block',
      width: COMPACT_PERSONA_OVERLAP_WIDTH,
      minWidth: COMPACT_PERSONA_OVERLAP_WIDTH,
      overflow: 'visible',
    },
    activityContent: {
      minWidth: 0,
      padding: `0 ${tokens.spacingHorizontalS}`,
      ...(isCompact && animateBeaconSignal
        ? { animation: `${slideIn} .5s ${tokens.curveEasyEase}` }
        : {}),
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
    activityText: {
      display: isCompact ? 'block' : 'inline',
      ...(isCompact
        ? {
            flex: '1 1 auto',
            minWidth: 0,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }
        : {}),
      fontSize: tokens.fontSizeBase200,
      lineHeight: tokens.lineHeightBase200,
      '& .fui-Text': {
        fontSize: 'inherit',
        lineHeight: 'inherit',
      },
    },
    isCompactContent: {
      flex: '1 1 auto',
      padding: `0 ${tokens.spacingHorizontalXS}`,
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis',
      overflowX: 'hidden',
    },
    commentText: {
      color: tokens.colorNeutralForeground1,
      fontSize: tokens.fontSizeBase200,
      lineHeight: tokens.lineHeightBase200,
      '& .fui-Text': {
        fontSize: 'inherit',
        lineHeight: 'inherit',
      },
    },
    timeStamp: {
      color: tokens.colorNeutralForeground3,
      fontSize: tokens.fontSizeBase100,
      fontWeight: tokens.fontWeightRegular,
      lineHeight: tokens.lineHeightBase100,
    },
    isCompactTimeStamp: {
      display: 'inline-block',
      paddingLeft: '0.3em',
      fontSize: '1em',
    },
  };
};

export const getActivityItemClassNames = (
  props: Pick<
    IActivityItemProps,
    | 'activityPersonas'
    | 'animateBeaconSignal'
    | 'beaconColorOne'
    | 'beaconColorTwo'
    | 'className'
    | 'isCompact'
    | 'styles'
  >,
): IActivityItemClassNames => {
  const defaultStyles = getActivityItemStyles(props);
  const customStyles = props.styles;
  const isCompact = Boolean(props.isCompact);
  const hasTwoPersonas = !isCompact && props.activityPersonas?.length === 2;
  const hasSmallPersonas = isCompact || (props.activityPersonas?.length ?? 0) > 1;

  return {
    root: cx(
      'ms-ActivityItem',
      createClassName(
        defaultStyles.root,
        isCompact ? defaultStyles.isCompactRoot : undefined,
        customStyles?.root,
        isCompact ? customStyles?.isCompactRoot : undefined,
      ),
      props.className,
    ),
    pulsingBeacon: cx(
      'ms-ActivityItem-pulsingBeacon',
      createClassName(defaultStyles.pulsingBeacon, customStyles?.pulsingBeacon),
    ),
    personaContainer: cx(
      'ms-ActivityItem-personaContainer',
      createClassName(
        defaultStyles.personaContainer,
        isCompact ? defaultStyles.isCompactPersonaContainer : undefined,
        customStyles?.personaContainer,
        isCompact ? customStyles?.isCompactPersonaContainer : undefined,
      ),
    ),
    activityPersona: cx(
      'ms-ActivityItem-activityPersona',
      createClassName(
        defaultStyles.activityPersona,
        isCompact ? defaultStyles.isCompactPersona : undefined,
        hasTwoPersonas ? defaultStyles.doublePersona : undefined,
        customStyles?.activityPersona,
        isCompact ? customStyles?.isCompactPersona : undefined,
        hasTwoPersonas ? customStyles?.doublePersona : undefined,
      ),
    ),
    avatar: createClassName(
      {
        flexShrink: 0,
      },
      hasSmallPersonas
        ? {
            '& .fui-Avatar__initials': {
              fontSize: SMALL_PERSONA_INITIALS_SIZE,
              lineHeight: `${SMALL_PERSONA_INITIALS_SIZE}px`,
            },
          }
        : undefined,
      isCompact
        ? {
            margin: -2,
            boxShadow: `0 0 0 2px ${tokens.colorNeutralBackground1}`,
            '@media (forced-colors: active)': {
              margin: 0,
              boxShadow: 'none',
            },
          }
        : undefined,
    ),
    activityTypeIcon: cx(
      'ms-ActivityItem-activityTypeIcon',
      createClassName(
        defaultStyles.activityTypeIcon,
        isCompact ? defaultStyles.isCompactIcon : undefined,
        customStyles?.activityTypeIcon,
        isCompact ? customStyles?.isCompactIcon : undefined,
      ),
    ),
    activityContent: cx(
      'ms-ActivityItem-activityContent',
      createClassName(
        defaultStyles.activityContent,
        isCompact ? defaultStyles.isCompactContent : undefined,
        customStyles?.activityContent,
        isCompact ? customStyles?.isCompactContent : undefined,
      ),
    ),
    activityText: cx(
      'ms-ActivityItem-activityText',
      createClassName(defaultStyles.activityText, customStyles?.activityText),
    ),
    commentText: cx(
      'ms-ActivityItem-commentText',
      createClassName(defaultStyles.commentText, customStyles?.commentText),
    ),
    timeStamp: cx(
      'ms-ActivityItem-timeStamp',
      createClassName(
        defaultStyles.timeStamp,
        isCompact ? defaultStyles.isCompactTimeStamp : undefined,
        customStyles?.timeStamp,
        isCompact ? customStyles?.isCompactTimeStamp : undefined,
      ),
    ),
  };
};

export const useActivityItemStyles = (
  props: Parameters<typeof getActivityItemClassNames>[0],
): IActivityItemClassNames => getActivityItemClassNames(props);