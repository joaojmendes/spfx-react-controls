import { Badge, tokens } from '@fluentui/react-components';
import { CheckmarkCircle20Regular, Comment20Regular } from '@fluentui/react-icons';
import {
  ActivityItem,
  Stack,
  TypographyControl,
  type ActivityItemRenderFunction,
  type IActivityItemStyles,
} from '@spteck/spfx-react-controls';
import React from 'react';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import activityItemCustomizationSource from './ActivityItemCustomizationShowcase.tsx.raw';

const customStyles: IActivityItemStyles = {
  root: {
    width: '100%',
    padding: tokens.spacingVerticalM,
    borderInlineStart: `${tokens.strokeWidthThick} solid ${tokens.colorBrandStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  pulsingBeacon: {
    filter: 'saturate(1.2)',
  },
  activityContent: {
    width: '100%',
    gap: tokens.spacingVerticalXXS,
  },
  activityPersona: {
    borderRadius: tokens.borderRadiusCircular,
  },
  activityText: {
    color: tokens.colorNeutralForeground1,
  },
  activityTypeIcon: {
    color: tokens.colorBrandForeground1,
    borderRadius: tokens.borderRadiusCircular,
  },
  commentText: {
    color: tokens.colorNeutralForeground2,
  },
  doublePersona: {
    opacity: 0.95,
  },
  isCompactRoot: {
    minHeight: 40,
  },
  isCompactIcon: {
    color: tokens.colorPaletteGreenForeground1,
  },
  isCompactContent: {
    paddingInline: tokens.spacingHorizontalS,
  },
  isCompactPersona: {
    width: tokens.spacingHorizontalS,
    minWidth: tokens.spacingHorizontalS,
  },
  isCompactPersonaContainer: {
    paddingRight: tokens.spacingHorizontalS,
  },
  personaContainer: {
    flexShrink: 0,
  },
  timeStamp: {
    color: tokens.colorBrandForeground2,
  },
  isCompactTimeStamp: {
    marginInlineStart: tokens.spacingHorizontalXS,
  },
};

const renderIcon: ActivityItemRenderFunction = (props, defaultRender) => (
  <Stack
    direction="horizontal"
    alignItems="center"
    justifyContent="center"
    aria-label="Custom activity indicator"
  >
    {defaultRender?.(props)}
  </Stack>
);

const renderDescription: ActivityItemRenderFunction = (props, defaultRender) => (
  <Stack
    direction="horizontal"
    alignItems="center"
    gap="xs"
    wrap={!props.isCompact}
    overflow={props.isCompact ? 'hidden' : undefined}
    style={{ minWidth: 0 }}
  >
    <Badge appearance="filled" color="brand">
      Reviewed
    </Badge>
    {defaultRender?.(props)}
  </Stack>
);

const renderComments: ActivityItemRenderFunction = (props, defaultRender) =>
  props.isCompact ? (
    <TypographyControl color={tokens.colorNeutralForeground3}>Approved</TypographyControl>
  ) : (
    <Stack direction="horizontal" alignItems="center" gap="xs">
      <CheckmarkCircle20Regular color={tokens.colorPaletteGreenForeground1} />
      {defaultRender?.(props)}
    </Stack>
  );

const renderTimeStamp: ActivityItemRenderFunction = (props) => (
  <TypographyControl fontWeight="semibold" color={tokens.colorBrandForeground2}>
    {props.timeStamp}
  </TypographyControl>
);

export const ActivityItemCustomizationShowcase: React.FC = () => (
  <ShowcaseSection
    title="ActivityItem Renderers and Style Slots"
    description="Every renderer can replace or compose its default output. The shared styles object exercises every normal, compact, persona, timestamp, and beacon slot."
    code={activityItemCustomizationSource}
  >
    <Stack
      direction="vertical"
      gap="l"
      width="100%"
      data-showcase="activity-item-customization"
    >
      <ActivityItem
        activityPersonas={[
          { key: 'adele', text: 'Adele Vance', imageInitials: 'AV', color: 'colorful' },
          { key: 'diego', text: 'Diego Siciliani', imageInitials: 'DS', color: 'colorful' },
        ]}
        activityDescription="Adele and Diego reviewed Quarterly plan.docx"
        comments="All requested changes are resolved."
        timeStamp="Today at 2:15 PM"
        onRenderIcon={renderIcon}
        onRenderActivityDescription={renderDescription}
        onRenderComments={renderComments}
        onRenderTimeStamp={renderTimeStamp}
        styles={customStyles}
      />

      <ActivityItem
        isCompact
        animateBeaconSignal
        activityIcon={<Comment20Regular />}
        activityDescription="Megan approved the final launch brief"
        comments="The custom comments renderer forces this compact status"
        timeStamp="Now"
        onRenderIcon={renderIcon}
        onRenderActivityDescription={renderDescription}
        onRenderComments={renderComments}
        onRenderTimeStamp={renderTimeStamp}
        styles={customStyles}
      />
    </Stack>
  </ShowcaseSection>
);
