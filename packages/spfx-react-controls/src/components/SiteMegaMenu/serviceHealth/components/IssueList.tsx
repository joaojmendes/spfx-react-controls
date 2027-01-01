import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { Spoiler } from '../../../Spoiler';
import { StackV2 } from '../../../Stack';
import { TypographyControl } from '../../../TypographyControl';
import { useM365ServiceHealthStrings } from '../../../../hooks/useLocalizationStrings';
import { formatLocalizationString } from '../formatLocalizationString';
import type { IM365ServiceHealthIssue } from '../IM365ServiceHealthWidget';
import { formatServiceHealthDate, getIssueSummary } from '../serviceHealthUtils';
import { useM365ServiceHealthWidgetStyles } from '../useM365ServiceHealthWidgetStyles';
import { ServiceIcon } from './ServiceIcon';
import { StatusBadge } from './StatusBadge';
import { StatusLegend } from './StatusLegend';

interface IIssueListProps {
  issues: IM365ServiceHealthIssue[];
  locale: string;
}

interface IIssueSectionProps {
  icon: string;
  label: string;
  value: string;
}

const SPOILER_TRANSITION_DURATION_MS = 200;

const IssueSection: React.FC<IIssueSectionProps> = ({ icon, label, value }) => {
  const styles = useM365ServiceHealthWidgetStyles();

  return (
    <StackV2 direction="vertical" gap={tokens.spacingVerticalXXS} className={styles.sectionBlock}  >
      <StackV2 direction="horizontal" alignItems="center" gap={tokens.spacingHorizontalXS} >
        <Icon icon={icon} width={16} height={16} color={tokens.colorBrandForeground1} />
        <TypographyControl fontSize="xs" fontWeight="semibold" style={{ color: tokens.colorNeutralForeground3 }}>
          {label}
        </TypographyControl>
      </StackV2>
      <TypographyControl fontSize="s">{value}</TypographyControl>
    </StackV2>
  );
};

export const IssueList: React.FC<IIssueListProps> = ({
  issues,
  locale,
}) => {
  const strings = useM365ServiceHealthStrings();
  const styles = useM365ServiceHealthWidgetStyles();
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const issueRowRefs = React.useRef(new Map<string, HTMLDivElement>());
  const scrollTimeoutsRef = React.useRef(new Map<string, number>());

  React.useEffect(
    () => () => {
      scrollTimeoutsRef.current.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
    },
    []
  );

  const scrollExpandedIssueIntoView = React.useCallback(
    (issueId: string): void => {
      const scrollContainer = scrollContainerRef.current;
      const issueRow = issueRowRefs.current.get(issueId);

      if (!scrollContainer || !issueRow) {
        return;
      }

      const scrollContainerRect = scrollContainer.getBoundingClientRect();
      const issueRowRect = issueRow.getBoundingClientRect();
      const hiddenContentHeight = issueRowRect.bottom - scrollContainerRect.bottom;

      if (hiddenContentHeight > 0) {
        scrollContainer.scrollTo({
          top: scrollContainer.scrollTop + hiddenContentHeight,
          behavior: 'smooth',
        });
      }
    },
    []
  );

  const handleExpandedChange = React.useCallback(
    (issueId: string, expanded: boolean): void => {
      const existingTimeout = scrollTimeoutsRef.current.get(issueId);

      if (existingTimeout !== undefined) {
        window.clearTimeout(existingTimeout);
        scrollTimeoutsRef.current.delete(issueId);
      }

      if (!expanded) {
        return;
      }

      const timeoutId = window.setTimeout(() => {
        scrollTimeoutsRef.current.delete(issueId);
        scrollExpandedIssueIntoView(issueId);
      }, SPOILER_TRANSITION_DURATION_MS);

      scrollTimeoutsRef.current.set(issueId, timeoutId);
    },
    [scrollExpandedIssueIntoView]
  );

  if (!issues.length) {
    return (
      <StackV2 direction="vertical" gap={tokens.spacingVerticalS} className={styles.issueRow}>
        <StackV2 direction="horizontal" alignItems="center" gap={tokens.spacingHorizontalS}>
          <Icon icon="fluent:checkmark-circle-20-regular" width={22} height={22} color={tokens.colorPaletteGreenForeground2} />
          <TypographyControl fontWeight="semibold">{strings.noActiveIssuesTitle}</TypographyControl>
        </StackV2>
        <TypographyControl fontSize="s" style={{ color: tokens.colorNeutralForeground3 }}>
          {strings.noActiveIssuesDescription}
        </TypographyControl>
      </StackV2>
    );
  }

  return (
    <>
      <TypographyControl fontWeight="semibold">{strings.currentAlerts}</TypographyControl>
      <StatusLegend />
      <StackV2
        ref={scrollContainerRef}
        direction="vertical"
        gap={tokens.spacingVerticalXS}
        className={styles.scrollArea}
      >
        {issues.map((issue) => {
          const summary = getIssueSummary(issue, strings);

          return (
            <StackV2
              ref={(element) => {
                if (element) {
                  issueRowRefs.current.set(issue.id, element);
                } else {
                  issueRowRefs.current.delete(issue.id);
                }
              }}
              key={issue.id}
              direction="vertical"
              gap={tokens.spacingVerticalS}
              className={styles.issueRow}
            >
              <StackV2 direction="vertical" gap={tokens.spacingVerticalXXS} width="100%">
                <StackV2 direction="horizontal" justifyContent="space-between" alignItems="flex-start" gap={tokens.spacingHorizontalS}>
                  <StackV2 direction="horizontal" alignItems="flex-start" gap={tokens.spacingHorizontalS}>
                    <ServiceIcon service={issue.service} size={28} />
                    <StackV2 direction="vertical" gap={tokens.spacingVerticalXXS}>
                      <TypographyControl fontSize="s" fontWeight="semibold" style={{ textAlign: 'left' }}>
                        {issue.service}
                      </TypographyControl>
                      <TypographyControl fontSize="s" style={{ color: tokens.colorNeutralForeground2, textAlign: 'left' }}>
                        {issue.title}
                      </TypographyControl>
                    </StackV2>
                  </StackV2>
                  <StatusBadge status={issue.status} />
                </StackV2>
                <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3, textAlign: 'left' }}>
                  {issue.classification || strings.issueFallback} - {formatServiceHealthDate(issue.lastModifiedDateTime, locale, strings.notAvailable)}
                </TypographyControl>
              </StackV2>

              <Spoiler
                maxHeight={0}
                showLabel={<TypographyControl fontSize="s" fontWeight="semibold">{strings.showDetails}</TypographyControl>}
                hideLabel={<TypographyControl fontSize="s" fontWeight="semibold">{strings.hideDetails}</TypographyControl>}
                showAriaLabel={formatLocalizationString(strings.showDetailsFor, issue.title)}
                hideAriaLabel={formatLocalizationString(strings.hideDetailsFor, issue.title)}
                className={styles.issueSpoiler}
                transitionDuration={SPOILER_TRANSITION_DURATION_MS}
                onExpandedChange={(expanded) =>
                  handleExpandedChange(issue.id, expanded)
                }
              >
                <StackV2 direction="vertical" gap={tokens.spacingVerticalS}>
                  <IssueSection icon="fluent:warning-20-regular" label={strings.realProblem} value={summary.problem} />
                  <IssueSection icon="fluent:wrench-20-regular" label={strings.solutionOrWorkaround} value={summary.workaround} />
                  <IssueSection icon="fluent:status-20-regular" label={strings.problemStatus} value={summary.currentStatus} />
                  <IssueSection icon="fluent:megaphone-loud-20-regular" label={strings.lastMicrosoftUpdate} value={summary.latestUpdate} />

                  <StackV2 direction="horizontal" justifyContent="space-between" gap={tokens.spacingHorizontalS}>
                    <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>
                      {strings.lastModified} {formatServiceHealthDate(issue.lastModifiedDateTime, locale, strings.notAvailable)}
                    </TypographyControl>
                    {summary.nextUpdate && (
                      <TypographyControl fontSize="xs" style={{ color: tokens.colorNeutralForeground3 }}>
                        {strings.nextUpdate} {summary.nextUpdate}
                      </TypographyControl>
                    )}
                  </StackV2>
                </StackV2>
              </Spoiler>
            </StackV2>
          );
        })}
      </StackV2>
    </>
  );
};
