import * as React from "react";
import { Button, Tooltip, tokens } from "@fluentui/react-components";
import {
  Settings20Regular,
  Grid20Regular,
  TextBulletListLtr20Regular,
} from "@fluentui/react-icons";

import { Stack } from "../Stack";
import { Grid } from "../Grid";
import { TypographyControl } from "../TypographyControl";
import { SelectView } from "../SelectView";
import { IAppsProps, AppsLayout, IAppsHandle, AppsDensity } from "./IAppsProps";
import { AppTile, AppListRow } from "./AppItem";
import { AppsSettingsDialog } from "./AppsSettingsDialog";
import { useAppsStyles } from "./useAppsStyles";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useAppsStrings } from "../../localization";

const tileMinWidthByDensity: Record<AppsDensity, number> = {
  compact: 100,
  comfortable: 110,
};

export const Apps = React.forwardRef<IAppsHandle, IAppsProps>(
  (
    {
      items,
      fixedItems = [],
      layout: initialLayout = AppsLayout.Tiles,
      density = "comfortable",
      showSettings = true,
      showViewSelector: showViewSelectorProp = true,
      onItemAdd,
      onItemEdit,
      onItemDelete,
      onItemsReorder,
      onAppClick,
      className,
    },
    ref,
  ) => {
    const [layout, setLayout] = React.useState<AppsLayout>(initialLayout);
    const styles = useAppsStyles();
    const strings = useAppsStrings();
    const [settingsOpen, setSettingsOpen] = React.useState(false);

    const [showViewSelector, setShowViewSelector] =
      React.useState(showViewSelectorProp);

    React.useImperativeHandle(ref, () => ({
      openSettings: () => {
        setSettingsOpen(true);
      },
      activateViewSelector: () => setShowViewSelector(true),
    }));

    const allSystemFirst = [...fixedItems, ...items];

    return (
      <Stack
        direction="vertical"
        gap="m"
        className={className}
        padding="l"

        /*       background={tokens.colorNeutralBackground1   }
      style={{
        borderRadius: tokens.borderRadius4XLarge,
        boxShadow: tokens.shadow4,

      }} */
      >
        <Stack
          direction="horizontal"
          gap="l"
          justifyContent="space-between"
          alignItems="center"
          paddingBottom="xs"
        >
          {showViewSelector && (
            <SelectView
              defaultKey={initialLayout}
              onChange={(key) => setLayout(key as AppsLayout)}
              options={[
                {
                  key: AppsLayout.Tiles,
                  text: strings.tilesView,
                  icon: <Grid20Regular />,
                },
                {
                  key: AppsLayout.List,
                  text: strings.listView,
                  icon: <TextBulletListLtr20Regular />,
                },
              ]}
            />
          )}

          {showSettings && (
            <Tooltip content={strings.manageApps} relationship="label">
              <Button
                appearance="subtle"
                size="small"
                icon={<Settings20Regular />}
                aria-label={strings.manageApps}
                style={{ marginLeft: "auto" }}
                onClick={() => setSettingsOpen(true)}
              />
            </Tooltip>
          )}
        </Stack>

        <div className={styles.scrollableArea}>
          {layout === AppsLayout.Tiles ? (
            <Grid
              minItemWidth={tileMinWidthByDensity[density]}
              horizontalSpacing="xs"
              verticalSpacing="xs"
              background={"transparent"}
              padding="xs"
            >
              {fixedItems.map((item) => (
                <AppTile
                  key={item.id}
                  item={item}
                  isSystem
                  density={density}
                  onAppClick={onAppClick}
                />
              ))}
              {items.map((item) => (
                <AppTile
                  key={item.id}
                  item={item}
                  density={density}
                  onAppClick={onAppClick}
                />
              ))}
            </Grid>
          ) : (
            <Stack direction="vertical" gap="xs">
              {fixedItems.map((item) => (
                <AppListRow
                  key={item.id}
                  item={item}
                  isSystem
                  onAppClick={onAppClick}
                />
              ))}
              {items.map((item) => (
                <AppListRow key={item.id} item={item} onAppClick={onAppClick} />
              ))}
            </Stack>
          )}

          {allSystemFirst.length === 0 && (
            <Stack
              direction="vertical"
              gap="s"
              alignItems="center"
              justifyContent="center"
              paddingTop="xxl"
              paddingBottom="xxl"
              paddingLeft="m"
              paddingRight="m"
              style={{
                color: tokens.colorNeutralForeground3,
                textAlign: "center",
              }}
            >
              <Icon
                icon="ic:baseline-apps"
                width={48}
                height={48}
                color={tokens.colorBrandBackground}
              />
              <TypographyControl fontSize="m">
                {strings.noAppsConfigured}
              </TypographyControl>
            </Stack>
          )}
        </div>

        <AppsSettingsDialog
          isOpen={settingsOpen}
          userItems={items}
          fixedItems={fixedItems}
          onDismiss={() => setSettingsOpen(false)}
          onItemAdd={onItemAdd}
          onItemEdit={onItemEdit}
          onItemDelete={onItemDelete}
          onItemsReorder={onItemsReorder}
        />
      </Stack>
    );
  },
);
