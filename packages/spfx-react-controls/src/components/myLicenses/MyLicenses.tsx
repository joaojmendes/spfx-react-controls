import React, { useMemo, useState } from "react";
import { tokens, Badge } from "@fluentui/react-components";

import microsoft365Svg from "../../assets/microsoft-365.svg";
import microsoftAzureSvg from "../../assets/microsoft-azure.svg";
import microsoftBookingsSvg from "../../assets/microsoft-bookings.svg";
import microsoftClipchamSvg from "../../assets/microsoft-clipchamp.svg";
import microsoftCopilotSvg from "../../assets/microsoft-copilot.svg";
import microsoftDynamicsSvg from "../../assets/microsoft-dynamics.svg";
import microsoftExchangeSvg from "../../assets/microsoft-exchange.svg";
import microsoftFormsSvg from "../../assets/microsoft-forms.svg";
import microsoftOneDriveSvg from "../../assets/microsoft-onedrive.svg";
import microsoftPlannerSvg from "../../assets/microsoft-planner.svg";
import microsoftCopilotStudioSvg from "../../assets/microsoft-copilot-studio.svg";
import microsoftPowerAppsSvg from "../../assets/microsoft-power-apps.svg";
import microsoftPowerAutomateSvg from "../../assets/microsoft-power-automate.svg";
import microsoftPowerPagesSvg from "../../assets/microsoft-power-pages.svg";
import microsoftProjectSvg from "../../assets/microsoft-project.svg";
import microsoftPurviewSvg from "../../assets/microsoft-purview.svg";
import microsoftSharePointSvg from "../../assets/microsoft-sharepoint.svg";
import microsoftStreamSvg from "../../assets/microsoft-stream.svg";
import microsoftSwaySvg from "../../assets/microsoft-sway.svg";
import microsoftTeamsSvg from "../../assets/microsoft-teams.svg";
import microsoftVisioSvg from "../../assets/microsoft-visio.svg";
import microsoftWindowsSvg from "../../assets/microsoft-windows.svg";
import azureDevOpsSvg from "../../assets/azure-devops.svg";
import githubSvg from "../../assets/github.svg";
import githubCopilotSvg from "../../assets/github-copilot.svg";
import skypeSvg from "../../assets/skype.svg";
import skypeForBusinessSvg from "../../assets/skype-for-business.svg";
import powerBiSvg from "../../assets/power-bi.svg";
import visualStudioSvg from "../../assets/visual-studio.svg";
import windowsDefenderSvg from "../../assets/windows-defender.svg";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { ShowMessage } from "../ShowMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import {
  CheckboxVisibility,
  ColumnActionsMode,
  DetailsList,
  SelectionMode,
} from "../DetailsList";
import type { IColumn } from "../DetailsList";
import { InlineSVG } from "../InlineSVG";
import { MyLicensesSkeleton } from "./MyLicensesSkeleton";
import type { IMyLicensesProps } from "./IMyLicensesProps";
import type { ILicense } from "./ILicenseInfo";
import { ButtonMenu } from "../buttonMenu/ButtonMenu";
import type { IButtonMenuOption } from "../buttonMenu/IButtonMenuOption";
import {
  CertificateRegular,
  ColumnTripleEditRegular,
} from "@fluentui/react-icons";
import { useMyLicensesStrings } from "../../hooks/useLocalizationStrings";

// ---------------------------------------------------------------------------
// Built-in icon map — keyed by lowercase substrings of the license name.
// First match wins. Multi-word / more-specific keys MUST come before shorter keys.
// ---------------------------------------------------------------------------

const ICON_MAP: Array<[string, string]> = [
  // ── Multi-word / specific keys first ───────────────────────────────────
  ["github copilot", githubCopilotSvg],
  ["azure devops", azureDevOpsSvg],
  ["visual studio", visualStudioSvg],
  ["skype for business", skypeForBusinessSvg],
  ["power automate", microsoftPowerAutomateSvg],
  ["power pages", microsoftPowerPagesSvg],
  ["power bi", powerBiSvg],
  ["copilot studio", microsoftCopilotStudioSvg],
  ["power apps", microsoftPowerAppsSvg],
  ["powerapps", microsoftPowerAppsSvg],
  ["enterprise mobility", microsoftAzureSvg],
  ["relationship sales", microsoftDynamicsSvg],
  ["calling plan", microsoftTeamsSvg],
  ["myanalytics", microsoft365Svg],
  ["imagine academy", microsoft365Svg],
  ["microsoft 365", microsoft365Svg],
  ["office 365", microsoft365Svg],
  // ── Single-word keys ───────────────────────────────────────────────────
  ["copilot", microsoftCopilotSvg],
  ["intune", microsoftAzureSvg],
  ["teams", microsoftTeamsSvg],
  ["sharepoint", microsoftSharePointSvg],
  ["onedrive", microsoftOneDriveSvg],
  ["exchange", microsoftExchangeSvg],
  ["planner", microsoftPlannerSvg],
  ["forms", microsoftFormsSvg],
  ["bookings", microsoftBookingsSvg],
  ["clipchamp", microsoftClipchamSvg],
  ["stream", microsoftStreamSvg],
  ["sway", microsoftSwaySvg],
  ["project", microsoftProjectSvg],
  ["visio", microsoftVisioSvg],
  ["purview", microsoftPurviewSvg],
  ["dynamics", microsoftDynamicsSvg],
  ["defender", windowsDefenderSvg],
  ["skype", skypeSvg],
  ["github", githubSvg],
  ["azure", microsoftAzureSvg],
  ["windows", microsoftWindowsSvg],
];

function resolveIcon(item: ILicense): string | undefined {
  if (item.iconUrl) return item.iconUrl;
  const lower = item.name.toLowerCase();
  for (const [key, url] of ICON_MAP) {
    if (lower.includes(key)) return url;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Status → Badge colour map
// ---------------------------------------------------------------------------
const STATUS_COLOR: Record<
  string,
  "success" | "warning" | "danger" | "informative" | "subtle"
> = {
  active: "success",
  expired: "danger",
  suspended: "warning",
  pending: "informative",
};

const ALL_COLUMN_IDS = ["name", "description", "category", "status", "seats"];

type LicenseColumnKey = (typeof ALL_COLUMN_IDS)[number];

interface ILicenseSortState {
  columnKey: LicenseColumnKey;
  isDescending: boolean;
}

const LICENSE_COMPARATORS: Record<
  LicenseColumnKey,
  (left: ILicense, right: ILicense) => number
> = {
  name: (left, right) => left.name.localeCompare(right.name),
  description: (left, right) =>
    (left.description ?? "").localeCompare(right.description ?? ""),
  category: (left, right) =>
    (left.category ?? "").localeCompare(right.category ?? ""),
  status: (left, right) =>
    (left.status ?? "").localeCompare(right.status ?? ""),
  seats: (left, right) => (left.seats ?? 0) - (right.seats ?? 0),
};

const EMPTY_SELECTED_KEYS: readonly React.Key[] = [];

// ---------------------------------------------------------------------------

/**
 * Displays a list of licenses in a sortable, resizable grid.
 * Fully generic — pass any license type (Microsoft 365, Adobe, GitHub, custom SaaS, etc.).
 * All data fetching is the consumer's responsibility.
 */
export const MyLicenses: React.FC<IMyLicensesProps> = React.memo(
  ({
    licenses = [],
    isLoading = false,
    error,
    defaultVisibleColumnIds = ALL_COLUMN_IDS,
    noItemsMessage,
    onRowClick,
    enableInfiniteScroll,
    onLoadMore,
    hasNextPage,
    isLoadingMore,
    virtualizedHeight,
    className,
    style,
    showColumnSelector = false,
  }) => {
    const strings = useMyLicensesStrings();
    const resolvedNoItemsMessage = noItemsMessage ?? strings.noLicensesFound;
    const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>(
      defaultVisibleColumnIds,
    );
    const [sortState, setSortState] = useState<ILicenseSortState>({
      columnKey: "name",
      isDescending: false,
    });
    const columnPickerOptions: IButtonMenuOption[] = useMemo(
      () => [
        {
          key: "name",
          text: strings.license,
          itemType: "checkbox",
          disabled: true,
        },
        { key: "description", text: strings.description, itemType: "checkbox" },
        { key: "category", text: strings.category, itemType: "checkbox" },
        { key: "status", text: strings.status, itemType: "checkbox" },
        { key: "seats", text: strings.seats, itemType: "checkbox" },
      ],
      [
        strings.category,
        strings.description,
        strings.license,
        strings.seats,
        strings.status,
      ],
    );

    const columns: IColumn<ILicense>[] = useMemo(
      () => [
        {
          key: "name",
          name: strings.license,
          minWidth: 180,
          currentWidth: 280,
          isResizable: true,
          columnActionsMode: ColumnActionsMode.clickable,
          showSortIconWhenUnsorted: true,
          isSorted: sortState.columnKey === "name",
          isSortedDescending:
            sortState.columnKey === "name" && sortState.isDescending,
          onRender: (item) => {
            const icon = resolveIcon(item);
            return (
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="8px"
                padding="4px 0"
              >
                {icon ? (
                  <InlineSVG
                    src={icon}
                    width={24}
                    height={24}
                    title={item.name}
                    style={{ flexShrink: 0 }}
                  />
                ) : (
                  <CertificateRegular
                    style={{
                      width: 24,
                      height: 24,
                      flexShrink: 0,
                      color: tokens.colorNeutralForeground3,
                    }}
                  />
                )}
                <TypographyControl fontWeight="semibold" fontSize="s">
                  {item.name}
                </TypographyControl>
              </Stack>
            );
          },
        },
        {
          key: "description",
          name: strings.description,
          minWidth: 150,
          currentWidth: 230,
          isResizable: true,
          columnActionsMode: ColumnActionsMode.clickable,
          showSortIconWhenUnsorted: true,
          isSorted: sortState.columnKey === "description",
          isSortedDescending:
            sortState.columnKey === "description" && sortState.isDescending,
          onRender: (item) => (
            <TypographyControl
              fontSize="s"
              style={{ color: tokens.colorNeutralForeground2 }}
            >
              {item.description ?? "—"}
            </TypographyControl>
          ),
        },
        {
          key: "category",
          name: strings.category,
          minWidth: 100,
          currentWidth: 140,
          isResizable: true,
          columnActionsMode: ColumnActionsMode.clickable,
          showSortIconWhenUnsorted: true,
          isSorted: sortState.columnKey === "category",
          isSortedDescending:
            sortState.columnKey === "category" && sortState.isDescending,
          onRender: (item) => (
            <TypographyControl fontSize="s">
              {item.category ?? "—"}
            </TypographyControl>
          ),
        },
        {
          key: "status",
          name: strings.status,
          minWidth: 80,
          currentWidth: 100,
          isResizable: true,
          columnActionsMode: ColumnActionsMode.clickable,
          showSortIconWhenUnsorted: true,
          isSorted: sortState.columnKey === "status",
          isSortedDescending:
            sortState.columnKey === "status" && sortState.isDescending,
          onRender: (item) => {
            const key = (item.status ?? "").toLowerCase();
            const color = STATUS_COLOR[key] ?? "subtle";
            return (
              <Badge appearance="filled" color={color}>
                {item.status ?? "—"}
              </Badge>
            );
          },
        },
        {
          key: "seats",
          name: strings.seats,
          minWidth: 70,
          currentWidth: 90,
          isResizable: true,
          columnActionsMode: ColumnActionsMode.clickable,
          showSortIconWhenUnsorted: true,
          isSorted: sortState.columnKey === "seats",
          isSortedDescending:
            sortState.columnKey === "seats" && sortState.isDescending,
          onRender: (item) => {
            if (item.seats == null)
              return <TypographyControl fontSize="s">—</TypographyControl>;
            const used = item.seatsUsed ?? 0;
            return (
              <TypographyControl fontSize="s">
                {used} / {item.seats}
              </TypographyControl>
            );
          },
        },
      ],
      [
        sortState,
        strings.category,
        strings.description,
        strings.license,
        strings.seats,
        strings.status,
      ],
    );

    const visibleColumns = useMemo(
      () => columns.filter((column) => visibleColumnIds.includes(column.key)),
      [columns, visibleColumnIds],
    );

    const sortedLicenses = useMemo(
      () =>
        [...licenses].sort((left, right) => {
          const result = LICENSE_COMPARATORS[sortState.columnKey](left, right);
          return sortState.isDescending ? -result : result;
        }),
      [licenses, sortState],
    );

    if (error) {
      return (
        <Stack gap="8px" padding="16px" className={className} style={style}>
          <ShowMessage message={error} messageType={EMessageType.ERROR} />
        </Stack>
      );
    }

    return (
      <Stack
        className={className}
        style={{ height: "100%", width: "100%", overflow: "auto", ...style }}
      >
        <Stack
          direction="horizontal"
          justifyContent="flex-end"
          paddingBottom="4px"
        >
          {showColumnSelector && (
            <ButtonMenu
              buttonText={strings.columns}
              icon={<ColumnTripleEditRegular />}
              apparence="subtle"
              defaultItemType="checkbox"
              options={columnPickerOptions}
              selectedKeys={visibleColumnIds}
              onSelectionChange={(items) => {
                const keys = items.map((i) => i.key);
                if (!keys.includes("name")) keys.unshift("name");
                setVisibleColumnIds(keys);
              }}
            />
          )}
        </Stack>

        {isLoading && licenses.length === 0 ? (
          <MyLicensesSkeleton count={8} />
        ) : (
          <DetailsList<ILicense>
            items={sortedLicenses}
            columns={visibleColumns}
            getKey={(item) => item.id}
            height={virtualizedHeight}
            selectionMode={
              onRowClick ? SelectionMode.single : SelectionMode.none
            }
            checkboxVisibility={CheckboxVisibility.hidden}
            selectedKeys={EMPTY_SELECTED_KEYS}
            onSelectionChanged={({ selectedItems }) => {
              const selectedItem = selectedItems[0];
              if (selectedItem) {
                onRowClick?.(selectedItem);
              }
            }}
            onColumnHeaderClick={(_event, column) => {
              const columnKey = column.key as LicenseColumnKey;
              setSortState((currentState) => ({
                columnKey,
                isDescending:
                  currentState.columnKey === columnKey
                    ? !currentState.isDescending
                    : false,
              }));
            }}
            emptyState={
              <ShowMessage
                message={resolvedNoItemsMessage}
                messageType={EMessageType.INFO}
              />
            }
            enableInfiniteScroll={enableInfiniteScroll}
            onLoadMore={onLoadMore}
            hasNextPage={hasNextPage}
            isLoadingMore={isLoadingMore}
          />
        )}
      </Stack>
    );
  },
);

MyLicenses.displayName = "MyLicenses";
