import * as React from 'react';
import { tokens } from '@fluentui/react-components';

import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import { useTimeZoneHelper } from '../../hooks/useTimeZoneHelper';

export interface IEventDateBadgeProps {
  date: string | Date;

  size?: 'small' | 'medium' | 'large';

  isOverlay?: boolean;
  locale?: string;
  timezone?: string;
}

const DAY_SIZE: Record<'small' | 'medium' | 'large', string> = {
  small: '64px',
  medium: '80px',
  large: '96px',
};

export const EventDateBadge: React.FC<IEventDateBadgeProps> = ({
  date,
  size = 'medium',
  locale = navigator.language,
  timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
}) => {
  const { formatDate } = useTimeZoneHelper(timezone, locale);

  const parsedDate = React.useMemo(
    () => (date instanceof Date ? date : new Date(date)),
    [date],
  );

  const { weekday, day, month } = React.useMemo(
    () => ({
      weekday: formatDate(parsedDate, 'EEE').toUpperCase(),
      day: formatDate(parsedDate, 'd'),
      month: formatDate(parsedDate, 'MMM').toUpperCase(),
    }),
    [parsedDate, formatDate],
  );

  return (
    <Stack
      direction="vertical"
      gap="0px"
      alignItems="center"
      justifyContent="center"
      paddingTop="l"
      paddingBottom="l"
      paddingLeft="xl"
      paddingRight="xl"

      style={{ flexShrink: 0, borderRadius: tokens.borderRadiusLarge }}
    >
      <TypographyControl
        fontSize={tokens.fontSizeBase300}
        fontWeight="semibold"
        color="white"
        style={{ letterSpacing: '0.1em' }}
      >
        {weekday}
      </TypographyControl>
      <TypographyControl
        fontSize={DAY_SIZE[size]}
        fontWeight="bold"
        color="white"
        style={{ lineHeight: '1', fontVariantNumeric: 'tabular-nums' }}
      >
        {day}
      </TypographyControl>
      <TypographyControl
        fontSize={tokens.fontSizeBase300}
        fontWeight="semibold"
        color="white"
        paddingTop='s'
        style={{ letterSpacing: '0.1em' }}
      >
        {month}
      </TypographyControl>
    </Stack>
  );
};
