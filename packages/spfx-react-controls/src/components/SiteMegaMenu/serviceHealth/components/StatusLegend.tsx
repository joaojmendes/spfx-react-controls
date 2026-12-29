import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { StackV2 } from '../../../Stack';
import { TypographyControl } from '../../../TypographyControl';
import { useM365ServiceHealthStrings } from '../../../../hooks/useLocalizationStrings';
import { getStatusColor, getStatusLabel } from '../serviceHealthUtils';
import { useM365ServiceHealthWidgetStyles } from '../useM365ServiceHealthWidgetStyles';

const legendStatuses = [
  'serviceOperational',
  'serviceDegradation',
  'serviceInterruption',
  'investigating',
];

export const StatusLegend: React.FC = () => {
  const strings = useM365ServiceHealthStrings();
  const styles = useM365ServiceHealthWidgetStyles();

  return (
    <StackV2
      className={styles.statusLegendGrid}
      style={{ display: 'grid' }}
    >
      {legendStatuses.map((status) => (
        <StackV2
          key={status}
          direction="horizontal"
          alignItems="center"
          gap={tokens.spacingHorizontalXS}
          justifyContent="center"
          padding="m"
        >
          <Icon
            icon="fluent:circle-12-filled"
            width={18}
            height={18}
            color={getStatusColor(status)}
          />
          <TypographyControl
            fontSize="xs"
            fontWeight="semibold"
            style={{ color: tokens.colorNeutralForeground2 }}
          >
            {getStatusLabel(status, strings.statuses)}
          </TypographyControl>
        </StackV2>
      ))}
    </StackV2>
  );
};
