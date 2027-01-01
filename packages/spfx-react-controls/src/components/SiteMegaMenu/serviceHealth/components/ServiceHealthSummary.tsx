import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { StackV2 } from '../../../Stack';
import { TypographyControl } from '../../../TypographyControl';
import { useM365ServiceHealthStrings } from '../../../../hooks/useLocalizationStrings';
import type { IM365HealthService, IM365ServiceHealthIssue } from '../IM365ServiceHealthWidget';
import { useM365ServiceHealthWidgetStyles } from '../useM365ServiceHealthWidgetStyles';

interface IServiceHealthSummaryProps {
  services: IM365HealthService[];
  issues: IM365ServiceHealthIssue[];
  isConnected: boolean;
  lastUpdated: Date | undefined;
  locale: string;
}

function formatLastUpdated(lastUpdated: Date | undefined, locale: string, fallback: string): string {
  if (!lastUpdated) {
    return fallback;
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(lastUpdated);
}

export const ServiceHealthSummary: React.FC<IServiceHealthSummaryProps> = ({
  services,
  issues,
  isConnected,
  lastUpdated,
  locale,
}) => {
  const strings = useM365ServiceHealthStrings();
  const styles = useM365ServiceHealthWidgetStyles();
  const incidentCount = issues.filter((issue) => issue.classification === 'incident').length;
  const advisoryCount = issues.filter((issue) => issue.classification !== 'incident').length;

  return (
    <StackV2 direction="vertical" gap={tokens.spacingVerticalS}>
      <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between" gap={tokens.spacingHorizontalS}>
        <StackV2 direction="horizontal" alignItems="center" gap={tokens.spacingHorizontalXS}>
          <Icon icon="fluent:live-20-regular" width={18} height={18} color={isConnected ? tokens.colorPaletteGreenForeground2 : tokens.colorNeutralForeground3} />
          <TypographyControl fontSize="s" fontWeight="semibold" style={{ color: isConnected ? tokens.colorPaletteGreenForeground2 : tokens.colorNeutralForeground3 }}>
            {isConnected ? strings.liveMonitoring : strings.connecting}
          </TypographyControl>
        </StackV2>
        <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>
          {formatLastUpdated(lastUpdated, locale, strings.waitingForLiveData)}
        </TypographyControl>
      </StackV2>

      <div className={styles.summaryGrid}>
        <StackV2 direction="vertical" alignItems="center" justifyContent="center" gap={tokens.spacingVerticalXS} className={styles.summaryCard}>
          <Icon icon="fluent:apps-list-detail-24-regular" width={48} height={48} color={tokens.colorBrandForeground1} />
          <TypographyControl fontSize="xxl" fontWeight="semibold" style={{ textAlign: 'center' }}>{services.length}</TypographyControl>
          <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>{strings.services}</TypographyControl>
        </StackV2>
        <StackV2 direction="vertical" alignItems="center" justifyContent="center" gap={tokens.spacingVerticalXS} className={styles.summaryCard}>
          <Icon icon="fluent:warning-24-regular" width={48} height={48} color={incidentCount ? tokens.colorStatusDangerForeground1 : tokens.colorNeutralForeground3} />
          <TypographyControl fontSize="xxl" fontWeight="semibold" style={{ color: incidentCount ? tokens.colorStatusDangerForeground1 : tokens.colorNeutralForeground1, textAlign: 'center' }}>
            {incidentCount}
          </TypographyControl>
          <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>{strings.incidents}</TypographyControl>
        </StackV2>
        <StackV2 direction="vertical" alignItems="center" justifyContent="center" gap={tokens.spacingVerticalXS} className={styles.summaryCard}>
          <Icon icon="fluent:info-24-regular" width={48} height={48} color={advisoryCount ? tokens.colorBrandForeground1 : tokens.colorNeutralForeground3} />
          <TypographyControl fontSize="xxl" fontWeight="semibold" style={{ color: advisoryCount ? tokens.colorBrandForeground1 : tokens.colorNeutralForeground1, textAlign: 'center' }}>
            {advisoryCount}
          </TypographyControl>
          <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>{strings.advisories}</TypographyControl>
        </StackV2>
      </div>
    </StackV2>
  );
};
