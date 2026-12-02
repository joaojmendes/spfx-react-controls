import * as React from "react";
import { Spinner, mergeClasses, tokens } from "@fluentui/react-components";
import { ErrorCircle24Regular, GanttChart24Regular } from "@fluentui/react-icons";
import {
  Gantt as SvarGantt,
  Tooltip,
  Willow,
  WillowDark,
} from "@svar-ui/react-gantt";
import type { IApi, IColumnConfig } from "@svar-ui/react-gantt";
import {
  DEFAULT_GANTT_CHART_CELL_HEIGHT,
  DEFAULT_GANTT_CHART_CELL_WIDTH,
  DEFAULT_GANTT_CHART_HEIGHT,
  DEFAULT_GANTT_CHART_SCALE,
  DEFAULT_GANTT_CHART_SCALE_HEIGHT,
  GANTT_CHART_ICON_FONT_URL,
  GANTT_CHART_SCALE_PRESETS,
  GANTT_CHART_STYLESHEET_URL,
  getGanttChartColumns,
} from "./GanttChart.constants";
import type {
  GanttChartSvarTheme,
  IGanttChartProps,
} from "./IGanttChartProps";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import { useGanttChartStrings } from "../../hooks/useLocalizationStrings";
import { useGanttChartStyles } from "./useGanttChartStyles";
import { useGanttChartStylesheets } from "./useGanttChartStylesheets";
import { useSPFxTheme } from "../../spfx/useSPFxTheme";

type SvarGanttWithContentProps = Omit<
  React.ComponentProps<typeof SvarGantt>,
  "columns" | "children"
> & {
  columns?: false | IColumnConfig[];
  children?: React.ReactNode;
};

const SvarGanttWithContent =
  SvarGantt as React.ComponentType<SvarGanttWithContentProps>;

const renderTitle = (title: React.ReactNode): React.ReactNode => {
  if (typeof title === "string" || typeof title === "number") {
    return (
      <TypographyControl fontSize="l" fontWeight="semibold">
        {title}
      </TypographyControl>
    );
  }

  return title;
};

const getErrorMessage = (
  error: string | Error | React.ReactNode,
): React.ReactNode => {
  if (error instanceof Error) {
    return error.message;
  }

  return error;
};

const getThemeWrapper = (
  theme: GanttChartSvarTheme,
): React.FC<{ fonts?: boolean; children?: React.ReactNode }> => {
  if (theme === "willowDark") {
    return WillowDark;
  }

  if (theme === "willow") {
    return Willow;
  }

  return ({ children }) => <>{children}</>;
};

export const GanttChart = React.forwardRef<IApi, IGanttChartProps>(
  (props): JSX.Element => {
    const {
      title,
      tasks = [],
      links = [],
      columns,
      visibleColumns,
      columnLabels,
      scale = DEFAULT_GANTT_CHART_SCALE,
      scales,
      height = DEFAULT_GANTT_CHART_HEIGHT,
      minHeight,
      cellHeight = DEFAULT_GANTT_CHART_CELL_HEIGHT,
      cellWidth = DEFAULT_GANTT_CHART_CELL_WIDTH,
      scaleHeight = DEFAULT_GANTT_CHART_SCALE_HEIGHT,
      className,
      styles: rootStyles,
      chartClassName,
      chartStyles,
      theme,
      isDarkTheme: isDarkThemeOverride,
      showTooltip = true,
      tooltipContent,
      isLoading = false,
      error,
      emptyContent,
      loadingContent,
      errorContent,
      showEmptyState = true,
      messages,
      loadStylesheets = true,
      styleSheetHref = GANTT_CHART_STYLESHEET_URL,
      iconFontHref = GANTT_CHART_ICON_FONT_URL,
      ariaLabel,
      ...ganttProps
    } = props;

    const spfxTheme = useSPFxTheme();
    const isDarkTheme = isDarkThemeOverride ?? spfxTheme?.isDarkTheme ?? false;
    const localizedStrings = useGanttChartStrings();

    const resolvedTheme: GanttChartSvarTheme =
      theme ?? (isDarkTheme ? "willowDark" : "willow");

    const ThemeWrapper = React.useMemo(
      () => getThemeWrapper(resolvedTheme),
      [resolvedTheme],
    );

    const styles = useGanttChartStyles(
      isDarkTheme || resolvedTheme === "willowDark",
    );

    const resolvedMessages = React.useMemo(
      () => ({
        loading: localizedStrings.loadingTasks,
        emptyTitle: localizedStrings.emptyTitle,
        emptyDescription: localizedStrings.emptyDescription,
        errorPrefix: localizedStrings.errorPrefix,
        ...messages,
      }),
      [localizedStrings, messages],
    );

    const resolvedColumnLabels = React.useMemo(
      () => ({
        text: localizedStrings.columnTaskName,
        start: localizedStrings.columnStartDate,
        duration: localizedStrings.columnDuration,
        end: localizedStrings.columnEndDate,
        progress: localizedStrings.columnProgress,
        ...columnLabels,
      }),
      [columnLabels, localizedStrings],
    );

    useGanttChartStylesheets(loadStylesheets, styleSheetHref, iconFontHref);

    const resolvedColumns = React.useMemo(
      () =>
        columns !== undefined
          ? columns
          : getGanttChartColumns(visibleColumns, resolvedColumnLabels),
      [columns, resolvedColumnLabels, visibleColumns],
    );

    const resolvedScales = React.useMemo(
      () => scales ?? GANTT_CHART_SCALE_PRESETS[scale],
      [scale, scales],
    );

    const surfaceStyles = React.useMemo(
      (): React.CSSProperties => ({
        height,
        minHeight: minHeight ?? 0,
        overflow: "auto",
      }),
      [height, minHeight],
    );

    const chartInlineStyles = React.useMemo(
      (): React.CSSProperties => ({
        ...chartStyles,
        minHeight: 0,
      }),
      [chartStyles],
    );

    const shouldRenderEmptyState =
      showEmptyState && !isLoading && !error && tasks.length === 0;

    const shouldRenderChart = !isLoading && !error && !shouldRenderEmptyState;

    return (
      <Stack
        className={mergeClasses(styles.root, className)}
        gap="m"
        style={rootStyles}
      >
        {title && <Stack>{renderTitle(title)}</Stack>}

        <Stack
          className={styles.surface}
          role="region"
          aria-label={ariaLabel ?? localizedStrings.ariaLabel}
          style={surfaceStyles}
        >
          {isLoading && (
            <Stack
              className={styles.state}
              alignItems="center"
              justifyContent="center"
              padding="xl"
            >
              {loadingContent ?? (
                <Spinner
                  size="medium"
                  label={resolvedMessages.loading}
                  labelPosition="below"
                />
              )}
            </Stack>
          )}

          {!isLoading && error && (
            <Stack
              className={styles.state}
              alignItems="center"
              justifyContent="center"
              gap="m"
              padding="xl"
              role="alert"
            >
              {errorContent ?? (
                <>
                  <ErrorCircle24Regular
                    color={tokens.colorStatusDangerForeground1}
                    aria-hidden="true"
                  />
                  <TypographyControl fontSize="m" fontWeight="semibold">
                    {resolvedMessages.errorPrefix}
                  </TypographyControl>
                  <TypographyControl
                    className={styles.stateDescription}
                    fontSize="s"
                  >
                    {getErrorMessage(error)}
                  </TypographyControl>
                </>
              )}
            </Stack>
          )}

          {shouldRenderEmptyState && (
            <Stack
              className={styles.state}
              alignItems="center"
              justifyContent="center"
              gap="m"
              padding="xl"
            >
              {emptyContent ?? (
                <>
                  <GanttChart24Regular
                    className={styles.emptyIcon}
                    aria-hidden="true"
                  />
                  <TypographyControl fontSize="m" fontWeight="semibold">
                    {resolvedMessages.emptyTitle}
                  </TypographyControl>
                  <TypographyControl
                    className={styles.stateDescription}
                    fontSize="s"
                  >
                    {resolvedMessages.emptyDescription}
                  </TypographyControl>
                </>
              )}
            </Stack>
          )}

          {shouldRenderChart && (
            <Stack
              className={mergeClasses(styles.chart, chartClassName)}
              style={chartInlineStyles}
            >
              <ThemeWrapper fonts={false}>
                <SvarGanttWithContent
                  {...ganttProps}
                  tasks={tasks}
                  links={links}
                  columns={resolvedColumns}
                  scales={resolvedScales}
                  cellHeight={cellHeight}
                  cellWidth={cellWidth}
                  scaleHeight={scaleHeight}
                >
                  {showTooltip && <Tooltip content={tooltipContent} />}
                </SvarGanttWithContent>
              </ThemeWrapper>
            </Stack>
          )}
        </Stack>
      </Stack>
    );
  },
);

GanttChart.displayName = "GanttChart";

export default GanttChart;
