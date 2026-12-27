import * as React from "react";
import { Badge, Button, Link } from "@fluentui/react-components";
import { FluentUIProvider } from "../FluentUIProvider/FluentUIProvider";
import { InputField } from "../InputField/InputField";
import { DropdownField } from "../DropDownField/DropDownField";
import type { IOption } from "../DropDownField/IOption";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { DetailsList } from "../DetailsList/DetailsList";
import type { IColumn } from "../DetailsList/DetailsList.types";
import { TypographyControl } from "../TypographyControl/TypographyControl";
import { Stack } from "../Stack/Stack";
import type { IThemeManagerPreviewProps } from "./IThemeManagerPreviewProps";
import { useThemeManagerStyles } from "./useThemeManagerStyles";

interface IPreviewRow {
  key: string;
  name: string;
  owner: string;
  status: "Active" | "Paused";
}

/** Static demo rows for the preview DetailsList (theme-proofing sample). */
const PREVIEW_ROWS: readonly IPreviewRow[] = [
  { key: "1", name: "Onboarding plan", owner: "HR Team", status: "Active" },
  { key: "2", name: "Benefits guide", owner: "People Ops", status: "Active" },
  { key: "3", name: "Archive 2025", owner: "IT", status: "Paused" },
];

const PREVIEW_PICKER_OPTIONS: IItemPickerOption[] = [
  { value: "doc-1", text: "Onboarding plan" },
  { value: "doc-2", text: "Benefits guide" },
  { value: "doc-3", text: "Archive 2025" },
];

const PREVIEW_DROPDOWN_OPTIONS: IOption[] = [
  { value: "opt-1", text: "This week" },
  { value: "opt-2", text: "This month" },
  { value: "opt-3", text: "This quarter" },
];

/**
 * Live preview pane (doc §14.5): a real composition of SPTECK controls
 * rendered under the SPTECK FluentUIProvider with the resolved theme —
 * never a static image. The provider applies the theme to portals too, so
 * dropdown lists and dialogs opened from the preview follow the candidate
 * theme. Hosts can replace the sample content through `children`.
 */
export const ThemePreview: React.FC<IThemeManagerPreviewProps> = ({
  theme,
  canvasColor,
  invertedCanvas,
  children,
}) => {
  const styles = useThemeManagerStyles();

  // Demo data of the preview composition; sample labels stay in English by
  // design (they are demonstration content, not control chrome).
  const previewColumns = React.useMemo<readonly IColumn<IPreviewRow>[]>(
    () => [
      { key: "name", name: "Document", fieldName: "name", minWidth: 120, isRowHeader: true },
      { key: "owner", name: "Owner", fieldName: "owner", minWidth: 90 },
      {
        key: "status",
        name: "Status",
        minWidth: 90,
        onRender: (item) => (
          <Badge appearance="tint" color={item.status === "Active" ? "success" : "informative"}>
            {item.status}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <FluentUIProvider
      theme={theme}
      applicationName="theme-manager-preview"
      className={styles.previewPane}
      styles={canvasColor === undefined ? undefined : { background: canvasColor }}
    >
      {/* SharePoint inverted behavior: with the brand canvas variant the
          resolved theme already adapts every control, so content blends
          into the canvas; otherwise it stays a neutral card on the muted
          canvas. */}
      <Stack
        direction="vertical"
        gap="s"
        className={invertedCanvas ? styles.previewCardOnCanvas : styles.previewCard}
        data-theme-manager-preview=""
      >
        {children ?? (
          <React.Fragment>
            <TypographyControl as="h2" fontSize="l" fontWeight="semibold">
              Sample heading
            </TypographyControl>
            <TypographyControl as="p">
              Body text rendered with the resolved theme.{" "}
              {/* Fluent Link styles the link with the nested provider's
                  brand tokens; a plain <a> would keep the browser default. */}
              <Link href="#preview-link">A sample link</Link> follows brand tokens.
            </TypographyControl>
            <Stack direction="horizontal" gap="s" wrap>
              <Button appearance="primary">Primary</Button>
              <Button>Secondary</Button>
              <Button disabled>Disabled</Button>
            </Stack>
            <InputField placeholder="Sample input" />
            {/* More real controls so the theme change is verifiable across
                the catalog: badges, a DetailsList table, a DropDownField
                and an ItemPicker, all reading their colors from the
                resolved theme. */}
            <Stack direction="horizontal" gap="s" wrap>
              <Badge appearance="tint" color="success">Active</Badge>
              <Badge appearance="tint" color="informative">Info</Badge>
              <Badge appearance="tint" color="severe">Critical</Badge>
              <Badge appearance="filled" color="brand">Brand</Badge>
            </Stack>
            <DetailsList
              items={PREVIEW_ROWS}
              columns={previewColumns}
              height={140}
              isHeaderVisible
            />
            <DropdownField
              options={PREVIEW_DROPDOWN_OPTIONS}
              defaultValue="opt-1"
              renderItem={(item) => <span>{item.text}</span>}
            />
            <ItemPicker
              options={PREVIEW_PICKER_OPTIONS}
              maxSelectedOptions={2}
              placeholder="Pick documents…"
              ariaLabel="Preview document picker"
              width={280}
            />
          </React.Fragment>
        )}
      </Stack>
    </FluentUIProvider>
  );
};