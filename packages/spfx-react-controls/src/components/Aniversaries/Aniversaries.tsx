import * as React from 'react';
import { cx } from '@emotion/css';
import {
  Avatar,
  Badge,
  Card,
  Spinner,
  Tooltip,
  tokens,
} from '@fluentui/react-components';
import {
  ArrowRightRegular,
  CalendarLtrRegular,
  ChatRegular,
  SparkleFilled,
} from '@fluentui/react-icons';
import { IconButton } from '../iconButton';
import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import type { IAniversariesProps, IAniversaryItem } from './IAniversariesProps';
import { useAniversariesStyles } from './useAniversariesStyles';
import { useAnniversariesStrings } from '../../hooks/useLocalizationStrings';

interface IPreparedItem {
  item: IAniversaryItem;
  nextOccurrence: Date;
  yearsOfService?: number;
}

const DEFAULT_MAX_ITEMS = 5;

const parseDate = (value: Date | string): Date | undefined => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : new Date(value.getTime());
  }

  const localDateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (localDateMatch) {
    const [, year, month, day] = localDateMatch;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const startOfDay = (value: Date): Date =>
  new Date(value.getFullYear(), value.getMonth(), value.getDate());

const getClampedDate = (year: number, month: number, day: number): Date => {
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(day, lastDay));
};

const getNextOccurrence = (date: Date, today: Date): Date => {
  const todayStart = startOfDay(today);
  let occurrence = getClampedDate(
    todayStart.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  if (occurrence.getTime() < todayStart.getTime()) {
    occurrence = getClampedDate(
      todayStart.getFullYear() + 1,
      date.getMonth(),
      date.getDate(),
    );
  }

  return occurrence;
};

const getYearsOfService = (
  item: IAniversaryItem,
  occurrence: Date,
): number | undefined => {
  if (typeof item.yearsOfService === 'number') {
    return item.yearsOfService;
  }

  const startDate = item.startDate ? parseDate(item.startDate) : undefined;
  if (!startDate) {
    return undefined;
  }

  return Math.max(0, occurrence.getFullYear() - startDate.getFullYear());
};

const prepareItems = (
  items: readonly IAniversaryItem[],
  today: Date,
  sortByUpcoming: boolean,
): IPreparedItem[] => {
  const prepared = items.reduce<IPreparedItem[]>((result, item) => {
    const anniversaryDate = parseDate(item.anniversaryDate);
    if (!anniversaryDate) {
      return result;
    }

    const nextOccurrence = getNextOccurrence(anniversaryDate, today);
    result.push({
      item,
      nextOccurrence,
      yearsOfService: getYearsOfService(item, nextOccurrence),
    });
    return result;
  }, []);

  return sortByUpcoming
    ? prepared.sort(
        (left, right) =>
          left.nextOccurrence.getTime() - right.nextOccurrence.getTime(),
      )
    : prepared;
};

const getDetails = (item: IAniversaryItem): string =>
  [item.jobTitle, item.department].filter(Boolean).join(' · ');

export const Aniversaries: React.FC<IAniversariesProps> = ({
  items,
  title,
  description,
  maxItems = DEFAULT_MAX_ITEMS,
  sortByUpcoming = true,
  highlightFirst = true,
  showNextUpBadge = true,
  showDetails = true,
  showDate = true,
  showYears = true,
  showCongratulateAction = true,
  loading = false,
  emptyMessage,
  locale,
  today = new Date(),
 
  rowClassName,
  onItemClick,
  onCongratulate,
  onViewAll,
  viewAllAriaLabel,
  getCongratulateAriaLabel,
}) => {
  const styles = useAniversariesStyles();
  const strings = useAnniversariesStrings();
  const resolvedTitle = title === undefined ? strings.defaultTitle : title;
  const resolvedEmptyMessage = emptyMessage === undefined ? strings.emptyMessage : emptyMessage;
  const resolvedViewAllAriaLabel = viewAllAriaLabel ?? strings.viewAllAriaLabel;
  const getResolvedCongratulateAriaLabel = React.useCallback(
    (item: IAniversaryItem): string =>
      getCongratulateAriaLabel?.(item) ??
      strings.congratulate.replace('{0}', item.displayName),
    [getCongratulateAriaLabel, strings.congratulate],
  );

  const preparedItems = React.useMemo(
    () =>
      prepareItems(items, today, sortByUpcoming).slice(
        0,
        Math.max(0, maxItems),
      ),
    [items, maxItems, sortByUpcoming, today],
  );

  const dateFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
      }),
    [locale],
  );

  const handleRowKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>, item: IAniversaryItem) => {
      if (!onItemClick || (event.key !== 'Enter' && event.key !== ' ')) {
        return;
      }

      event.preventDefault();
      onItemClick(item);
    },
    [onItemClick],
  );

  const renderState = (content: React.ReactNode): React.ReactElement => (
    <Card className={styles.stateCard}>
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="center"
        gap="s"
        padding="m"
      >
        {content}
      </Stack>
    </Card>
  );

  return (
    <Stack
      direction="vertical"
      gap="s"
   
      aria-label={typeof resolvedTitle === 'string' ? resolvedTitle : strings.defaultTitle}
    >
      {(resolvedTitle || description || onViewAll) && (
        <Stack
          direction="horizontal"
          alignItems="center"
          justifyContent="space-between"
          gap="m"
       
        >
          <Stack direction="vertical" gap="xs" className={styles.headingText}>
            {resolvedTitle && (
              <TypographyControl
                as="h2"
                fontSize="l"
                fontWeight="semibold"
                numberOfLines={1}
              >
                {resolvedTitle}
              </TypographyControl>
            )}
            {description && (
              <TypographyControl
                as="p"
                fontSize="s"
                numberOfLines={2}
                className={styles.description}
              >
                {description}
              </TypographyControl>
            )}
          </Stack>

          {onViewAll && (
            <Tooltip content={resolvedViewAllAriaLabel} relationship="label">
              <Stack>
                <IconButton
                  icon={<ArrowRightRegular />}
                  hoverIcon={<ArrowRightRegular />}
                  width={30}
                  height={30}
                  ariaLabel={resolvedViewAllAriaLabel}
                  onClick={onViewAll}
                />
              </Stack>
            </Tooltip>
          )}
        </Stack>
      )}

      {loading &&
        renderState(
          <Spinner size="tiny" label={strings.loading} />,
        )}

      {!loading &&
        preparedItems.length === 0 &&
        renderState(
          <TypographyControl
            as="p"
            fontSize="s"
            className={styles.stateText}
          >
            {resolvedEmptyMessage}
          </TypographyControl>,
        )}

      {!loading && preparedItems.length > 0 && (
        <Stack direction="vertical" gap="s" className={styles.list}>
          {preparedItems.map((prepared, index) => {
            const { item, nextOccurrence, yearsOfService } = prepared;
            const featured = highlightFirst && index === 0;
            const details = getDetails(item);
            const clickable = Boolean(onItemClick);

            return (
              <Card
                key={item.id}
                className={cx(
                  styles.row,
                  featured && styles.featuredRow,
                  clickable && styles.clickableRow,
                  rowClassName,
                )}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                aria-label={`${item.displayName}, ${dateFormatter.format(nextOccurrence)}`}
                onClick={clickable ? () => onItemClick?.(item) : undefined}
                onKeyDown={
                  clickable
                    ? event => handleRowKeyDown(event, item)
                    : undefined
                }
              >
                {featured && (
                  <Stack aria-hidden className={styles.confettiLayer}>
                    <Stack aria-hidden className={styles.confetti1} />
                    <Stack aria-hidden className={styles.confetti2} />
                    <Stack aria-hidden className={styles.confetti3} />
                    <Stack aria-hidden className={styles.confetti4} />
                  </Stack>
                )}

                <Stack
                  direction="horizontal"
                  alignItems="center"
                  gap="m"
                  paddingLeft="m"
                  paddingRight="s"
                  paddingTop="s"
                  paddingBottom="s"
                  className={styles.rowContent}
                >
                  <Stack
                    direction="horizontal"
                    alignItems="center"
                    gap="m"
                    className={styles.identity}
                  >
                    <Stack
                      className={cx(
                        styles.avatarWrap,
                        featured && styles.featuredAvatarWrap,
                      )}
                    >
                      <Avatar
                        name={item.displayName}
                        image={item.photoUrl ? { src: item.photoUrl } : undefined}
                        size={40}
                        color="colorful"
                        className={styles.avatar}
                      />
                      {featured && (
                        <Stack aria-hidden className={styles.sparkle}>
                          <SparkleFilled fontSize={11} />
                        </Stack>
                      )}
                    </Stack>

                    <Stack
                      direction="vertical"
                      gap="xs"
                      className={styles.personText}
                    >
                      <Stack
                        direction="horizontal"
                        alignItems="center"
                        gap="s"
                      >
                        <TypographyControl
                          as="span"
                          fontSize="m"
                          fontWeight="semibold"
                          numberOfLines={1}
                          className={styles.employeeName}
                        >
                          {item.displayName}
                        </TypographyControl>

                        {featured && showNextUpBadge && (
                          <Badge
                            appearance="tint"
                            color="brand"
                            size="small"
                            className={cx(
                              styles.nextUpBadge,
                              styles.hideOnNarrow,
                            )}
                          >
                            {strings.nextUp}
                          </Badge>
                        )}
                      </Stack>

                      {showDetails && details && (
                        <TypographyControl
                          as="span"
                          fontSize="s"
                          numberOfLines={1}
                          className={styles.details}
                        >
                          {details}
                        </TypographyControl>
                      )}
                    </Stack>
                  </Stack>

                  <Stack
                    direction="horizontal"
                    alignItems="center"
                    justifyContent="flex-end"
                    gap="m"
                    className={styles.meta}
                  >
                    {showDate && (
                      <Stack
                        direction="horizontal"
                        alignItems="center"
                        gap="xs"
                        className={styles.hideOnNarrow}
                      >
                        <CalendarLtrRegular
                          fontSize={16}
                          color={tokens.colorNeutralForeground2}
                        />
                        <TypographyControl
                          as="span"
                          fontSize="s"
                          className={styles.date}
                        >
                          {dateFormatter.format(nextOccurrence)}
                        </TypographyControl>
                      </Stack>
                    )}

                    {showYears && typeof yearsOfService === 'number' && (
                      <Badge
                        appearance={featured ? 'filled' : 'tint'}
                        color={featured ? 'brand' : 'informative'}
                        size="medium"
                        className={styles.yearsBadge}
                      >
                        {yearsOfService} {yearsOfService === 1 ? strings.year : strings.years}
                      </Badge>
                    )}

                    {showCongratulateAction && onCongratulate && (
                      <Tooltip
                        content={getResolvedCongratulateAriaLabel(item)}
                        relationship="label"
                      >
                        <Stack
                          className={styles.action}
                          onClick={event => event.stopPropagation()}
                        >
                          <IconButton
                            icon={<ChatRegular />}
                            hoverIcon={<ChatRegular />}
                            width={30}
                            height={30}
                            ariaLabel={getResolvedCongratulateAriaLabel(item)}
                            onClick={() => onCongratulate(item)}
                          />
                        </Stack>
                      </Tooltip>
                    )}
                  </Stack>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
};

