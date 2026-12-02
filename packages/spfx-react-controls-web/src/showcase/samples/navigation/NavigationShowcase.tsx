import React, { useState } from "react";
import {
  tokens,
  Button,
  Badge,
  Overflow,
  OverflowItem,
  Hamburger,
} from "@fluentui/react-components";
import { AddRegular, ArrowSyncRegular, Library24Regular, SettingsRegular, MoreVerticalRegular } from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import {
  breadcrumbProps,
  buttonMenuProps,
  customControlBarProps,
  genericOverFlowMenuProps,
  listToolbarProps,
  navigationProps,
} from "../../data/componentProps";
import { Stack } from "@spteck/spfx-react-controls";
import {
  Breadcrumb,
  ButtonMenu,
  CustomControlBar,
  GenericOverFlowMenu,
  ListToolbar,
  Navigation,
  TypographyControl,
} from "@spteck/spfx-react-controls";
import type { IControlItem, IToolbarItem, IButtonMenuOption } from "@spteck/spfx-react-controls";
import {
  breadcrumbItems,
  menuOptions,
  filterOptions,
  itemModeOptions,
  sectionedMenuOptions,
  priorityOptions,
  controlBarItems,
  overflowActions,
  toolbarItems,
  toolbarFarItems,
  navigationItems,
  navigationItemsWithSections,
} from '../../data/navigationShowcaseData';
import type { OverflowAction } from '../../data/navigationShowcaseData';
import {
  breadcrumbCode,
  buttonMenuActionCode,
  buttonMenuAppearanceCode,
  buttonMenuSelectionCode,
  buttonMenuSizeCode,
  buttonMenuStyledCode,
  buttonMenuCheckboxCode,
  buttonMenuItemModeCode,
  buttonMenuSectionedCode,
  buttonMenuRenderItemCode,
  buttonMenuIconOnlyCode,
  customControlBarCode,
  genericOverFlowMenuCode,
  listToolbarCode,
  navigationSectionHeaderCode,
  navigationDrawerCode,
  navigationSmallDensityDrawerCode,
  navigationControlledDrawerCode,
} from '../../data/navigationShowcaseCodeSamples';

export const NavigationShowcase: React.FC = () => {
  const [selectedMenu, setSelectedMenu] = useState<string>("edit");
  const [lastMenuAction, setLastMenuAction] = useState<string>("none");
  const [selectedControlId, setSelectedControlId] = useState<string>("home");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedNavDrawerKey, setSelectedNavDrawerKey] = useState<string>("dashboard");
  const [selectedNavSectionKey, setSelectedNavSectionKey] = useState<string>("dashboard");
  const [drawerSmallOpen, setDrawerSmallOpen] = useState(true);
  const [selectedNavSmallKey, setSelectedNavSmallKey] = useState<string>("dashboard");
  const [drawerControlledOpen, setDrawerControlledOpen] = useState(true);
  const [selectedNavControlledKey, setSelectedNavControlledKey] = useState<string>("dashboard");
  const [openCategories, setOpenCategories] = useState<string[]>(["projects"]);
  const [filterSelected, setFilterSelected] = useState<string[]>(["active"]);
  const [lastClickedAction, setLastClickedAction] = useState<string>("none");
  const [sectionedLast, setSectionedLast] = useState<string>("none");
  const [priority, setPriority] = useState<string>("normal");
  const selectedOption =
    menuOptions.find((o) => o.key === selectedMenu) ?? menuOptions[0];
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Navigation"
        description="Navigation components — Breadcrumb, ButtonMenu, CustomControlBar, GenericOverflowMenu, ListToolbar, and Navigation. The Navigation component is built on the native FluentUI 9 NavDrawer with header, AppItem, body, and footer — all with zero custom CSS overrides."
      />

      {/* Breadcrumb */}
      <ShowcaseSection
        title="Breadcrumb"
        description="Responsive breadcrumb with overflow menu for deep navigation."
        properties={breadcrumbProps}
        code={breadcrumbCode}
      >
        <Breadcrumb items={breadcrumbItems} size="medium" />
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Selection"
        description="Selection mode where the chosen menu item becomes the button text."
        properties={buttonMenuProps}
        code={buttonMenuSelectionCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            label="Selected item becomes button text"
            size="medium"
            options={menuOptions}
            value={selectedOption}
              onSelected={(option: { key: string }) => setSelectedMenu(option.key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Current selection: {selectedMenu}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Actions"
        description="Fixed button text mode for action menus. The button text stays fixed and no item remains selected."
        properties={buttonMenuProps}
        code={buttonMenuActionCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            label="Fixed button text"
            buttonText="Actions"
            size="medium"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last action: {lastMenuAction}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Styled Slots"
        description="Slot styling for root, menulist, and menuitem."
        properties={buttonMenuProps}
        code={buttonMenuStyledCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            label="Styled menu"
            buttonText="Styled actions"
            size="medium"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
            styles={{
              root: { minWidth: 220 },
              menulist: {
                maxHeight: 220,
                overflowY: "auto",
                border: `1px solid ${tokens.colorNeutralStroke2}`,
                padding: 4,
              },
              menuitem: {
                borderRadius: 6,
              },
            }}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last action: {lastMenuAction}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Sizes"
        description="Size variants for small, medium, and large buttons."
        properties={buttonMenuProps}
        code={buttonMenuSizeCode}
      >
        <Stack direction="horizontal" gap="m" alignItems="center" wrap>
          <ButtonMenu
            buttonText="Small"
            size="small"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <ButtonMenu
            buttonText="Medium"
            size="medium"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <ButtonMenu
            buttonText="Large"
            size="large"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Appearance"
        description="Appearance and shape combinations for toolbar and action surfaces."
        properties={buttonMenuProps}
        code={buttonMenuAppearanceCode}
      >
        <Stack direction="horizontal" gap="m" alignItems="center" wrap>
          <ButtonMenu
            buttonText="Primary"
            apparence="primary"
            shape="square"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <ButtonMenu
            buttonText="Outline"
            apparence="outline"
            shape="square"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <ButtonMenu
            buttonText="Subtle"
            apparence="subtle"
            shape="circular"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
          <ButtonMenu
            buttonText="Transparent"
            apparence="transparent"
            shape="circular"
            options={menuOptions}
            onSelected={(option: { key: string }) => setLastMenuAction(option.key)}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Checkbox (multi-select)"
        description={'Multi-selection menu using MenuItemCheckbox. Use defaultItemType="checkbox" (or per-option itemType) with controlled selectedKeys and onSelectionChange.'}
        properties={buttonMenuProps}
        code={buttonMenuCheckboxCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            label="Filters (multi-select)"
            buttonText={
              filterSelected.length
                ? `${filterSelected.length} filter(s)`
                : "Filters"
            }
            defaultItemType="checkbox"
            options={filterOptions}
            selectedKeys={filterSelected}
            onSelectionChange={(items: IButtonMenuOption[]) =>
              setFilterSelected(items.map((i) => i.key))
            }
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Selected: {filterSelected.join(", ") || "none"}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title='ButtonMenu — Item mode (last-clicked)'
        description='Click-action menu using `MenuItem`. When `buttonText` is omitted, the trigger reflects the **last-clicked** option (label and icon).'
        properties={buttonMenuProps}
        code={buttonMenuItemModeCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            label="Last-clicked action"
            defaultItemType="item"
            options={itemModeOptions}
            onSelected={(opt: IButtonMenuOption) => setLastClickedAction(opt.key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last clicked: {lastClickedAction}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Sectioned (headers + dividers)"
        description='Mix `header`, `divider`, `radio` and `item` types in a single menu. Consecutive items after a header are grouped automatically.'
        properties={buttonMenuProps}
        code={buttonMenuSectionedCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            buttonText="Options"
            options={sectionedMenuOptions}
            onSelected={(opt: IButtonMenuOption) => setSectionedLast(opt.key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last selected: {sectionedLast}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Custom rendering (onRenderItem)"
        description='Wrap or replace any item with `onRenderItem(option, defaultRender, helpers)`. Call `defaultRender()` to keep the standard Fluent control and add decorations around it.'
        properties={buttonMenuProps}
        code={buttonMenuRenderItemCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center" wrap>
          <ButtonMenu
            buttonText="Priority"
            options={priorityOptions}
            value={priorityOptions.find((o) => o.key === priority)}
            onSelected={(opt: IButtonMenuOption) => setPriority(opt.key)}
            onRenderItem={(
              _opt: IButtonMenuOption,
              defaultRender: () => React.ReactNode,
              { isSelected }: { isSelected: boolean }
            ) => (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {defaultRender()}
                {isSelected && (
                  <Badge appearance="filled" color="brand">
                    selected
                  </Badge>
                )}
              </div>
            )}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Current priority: {priority}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ButtonMenu — Icon Only"
        description='Pass an `icon` prop without `buttonText` to render the trigger as an icon-only button. The `label` prop is used as `aria-label` for accessibility.'
        properties={buttonMenuProps}
        code={buttonMenuIconOnlyCode}
      >
        <Stack direction="horizontal" gap="m" alignItems="center" wrap>
          <ButtonMenu
            icon={<SettingsRegular />}
            label="Settings"
            apparence="subtle"
            options={menuOptions}
            onSelected={(opt: IButtonMenuOption) => setLastMenuAction(opt.key)}
          />
          <ButtonMenu
            icon={<MoreVerticalRegular />}
            label="More actions"
            apparence="transparent"
            shape="circular"
            options={menuOptions}
            onSelected={(opt: IButtonMenuOption) => setLastMenuAction(opt.key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last action: {lastMenuAction}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* CustomControlBar */}
      <ShowcaseSection
        title="CustomControlBar"
        description="Overflow-aware toolbar for selectable controls with custom rendering."
        properties={customControlBarProps}
        code={customControlBarCode}
      >
        <Stack direction="vertical" gap="m">
          <CustomControlBar
            items={controlBarItems}
            selectedItemId={selectedControlId}
            onSelectedItem={(id: string) => setSelectedControlId(id)}
            renderControl={(item: IControlItem, isSelected: boolean, onClick: () => void) => (
              <Button
                appearance={isSelected ? "primary" : "subtle"}
                icon={item.icon as React.ReactElement}
                onClick={onClick}
                size="medium"
              >
                {item.name}
              </Button>
            )}
          />
          <Stack
            direction="horizontal"
            gap="s"
            alignItems="center"
            padding="m"
            style={{
              borderRadius: 8,
              background: tokens.colorNeutralBackground3,
            }}
          >
            {
              controlBarItems.find((i) => i.id === selectedControlId)
                ?.icon as React.ReactElement
            }
            <TypographyControl fontWeight="semibold">
              {controlBarItems.find((i) => i.id === selectedControlId)?.name}
            </TypographyControl>
            <Badge
              appearance="filled"
              color="informative"
              style={{ marginLeft: 8 }}
            >
              Selected
            </Badge>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* GenericOverFlowMenu */}
      <ShowcaseSection
        title="GenericOverFlowMenu"
        description="Generic overflow menu that reveals hidden items when a container is too narrow."
        properties={genericOverFlowMenuProps}
        code={genericOverFlowMenuCode}
      >
        <Stack direction="vertical" gap="m">
          <Overflow>
            <Stack
              direction="horizontal"
              gap="s"
              overflow="hidden"
              wrap={false}
            >
              {overflowActions.map((action) => (
                <OverflowItem key={action.id} id={action.id}>
                  <Button
                    appearance="subtle"
                    icon={action.icon as React.ReactElement}
                    onClick={() => undefined}
                  >
                    {action.label}
                  </Button>
                </OverflowItem>
              ))}
              <GenericOverFlowMenu
                items={overflowActions}
                renderItem={(item: OverflowAction) => (
                  <Stack direction="horizontal" gap="s" alignItems="center">
                    {item.icon} <TypographyControl>{item.label}</TypographyControl>
                  </Stack>
                )}
                keyExtractor={(item: OverflowAction) => item.id}
              />
            </Stack>
          </Overflow>
          <TypographyControl
            fontSize="xs"
            block
            color={tokens.colorNeutralForeground3}
          >
            Resize the browser window narrower to see items move into the
            overflow menu.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ListToolbar */}
      <ShowcaseSection
        title="ListToolbar"
        description="Responsive toolbar with grouped items, far items, automatic overflow menu, dividers, tooltips, and a total-count badge. Great for list views and data grids."
        properties={listToolbarProps}
        code={listToolbarCode}
      >
        <Stack direction="vertical" gap="l">
          {/* Default toolbar */}
          <Stack direction="vertical" gap="s">
            <TypographyControl fontWeight="semibold" fontSize="s">
              Default — grouped items + far items + count badge
            </TypographyControl>
            <Stack
              direction="vertical"
              style={{
                borderRadius: 8,
                overflow: "hidden",
                border: `1px solid ${tokens.colorNeutralStroke2}`,
              }}
            >
              <ListToolbar
                items={toolbarItems}
                farItems={toolbarFarItems}
                totalCount={128}
                showGroupDividers
                ariaLabel="Demo toolbar"
              />
            </Stack>
          </Stack>

          {/* Loading state */}
          <Stack direction="vertical" gap="s">
            <TypographyControl fontWeight="semibold" fontSize="s">
              Loading state
            </TypographyControl>
            <Stack
              direction="vertical"
              style={{
                borderRadius: 8,
                overflow: "hidden",
                border: `1px solid ${tokens.colorNeutralStroke2}`,
              }}
            >
              <ListToolbar
                items={toolbarItems}
                farItems={toolbarFarItems}
                isLoading
                ariaLabel="Loading toolbar"
              />
            </Stack>
          </Stack>

          {/* Minimal — no far items, no count */}
          <Stack direction="vertical" gap="s">
            <TypographyControl fontWeight="semibold" fontSize="s">
              Minimal — items only, no far items or count badge
            </TypographyControl>
            <Stack
              direction="vertical"
              style={{
                borderRadius: 8,
                overflow: "hidden",
                border: `1px solid ${tokens.colorNeutralStroke2}`,
              }}
            >
              <ListToolbar
                items={[
                  {
                    key: "new",
                    label: "New Item",
                    icon: <AddRegular />,
                    appearance: "primary",
                    onClick: () => undefined,
                  },
                  {
                    key: "refresh",
                    label: "Refresh",
                    icon: <ArrowSyncRegular />,
                    onClick: () => undefined,
                  },
                ]}
                ariaLabel="Minimal toolbar"
              />
            </Stack>
          </Stack>

          <TypographyControl
            fontSize="xs"
            block
            color={tokens.colorNeutralForeground3}
          >
            Resize the browser narrower to see items collapse into an overflow
            menu.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Navigation — Basic */}
      <ShowcaseSection
        title="Navigation — Basic"
        description="Data-driven NavDrawer sidebar built on native FluentUI 9. Includes Hamburger toggle, AppItem for app identity, and a footer. Wire onNavigate to React Router's useNavigate() for SPA routing."
        properties={navigationProps}
        code={navigationDrawerCode}
      >
        <Stack
          direction="horizontal"
          style={{ border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden', height: 360 }}
        >
          <Navigation
            open={drawerOpen}
            drawerType="inline"
            size="small"
            items={navigationItems}
            selectedKey={selectedNavDrawerKey}
            defaultOpenCategories={['projects']}
            header={<Hamburger onClick={() => setDrawerOpen((o) => !o)} />}
            appItem={{ name: 'My App', icon: <Library24Regular /> }}
            footer={<Badge appearance="outline" size="small" color="informative">v1.0.0</Badge>}
            onNavigate={(key: string) => setSelectedNavDrawerKey(key)}
          />
          <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
            <Stack direction="horizontal" gap="s" alignItems="center">
              {!drawerOpen && (
                <Button
                  appearance="subtle"
                  size="small"
                  onClick={() => setDrawerOpen(true)}
                >
                  Open drawer
                </Button>
              )}
              <TypographyControl fontSize="s" fontWeight="semibold">
                Selected: {selectedNavDrawerKey}
              </TypographyControl>
            </Stack>
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
              Full NavDrawer with Hamburger, AppItem, NavDrawerHeader / Body / Footer —
              all native FluentUI 9 components with zero custom CSS overrides.
            </TypographyControl>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* Navigation — Small Density */}
      <ShowcaseSection
        title="Navigation — Small Density"
        description="Compact NavDrawer with density='small' for space-constrained sidebars."
        properties={navigationProps}
        code={navigationSmallDensityDrawerCode}
      >
        <Stack
          direction="horizontal"
          style={{ border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden', height: 320 }}
        >
          <Navigation
            open={drawerSmallOpen}
            drawerType="inline"
            size="small"
            items={navigationItems}
            selectedKey={selectedNavSmallKey}
            density="small"
            header={<Hamburger onClick={() => setDrawerSmallOpen((o) => !o)} />}
            appItem={{ name: 'Compact App', icon: <Library24Regular /> }}
            onNavigate={(key: string) => setSelectedNavSmallKey(key)}
          />
          <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
            <Stack direction="horizontal" gap="s" alignItems="center">
              {!drawerSmallOpen && (
                <Button appearance="subtle" size="small" onClick={() => setDrawerSmallOpen(true)}>
                  Open drawer
                </Button>
              )}
              <TypographyControl fontSize="s" fontWeight="semibold">
                Selected: {selectedNavSmallKey}
              </TypographyControl>
            </Stack>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* Navigation — Controlled */}
      <ShowcaseSection
        title="Navigation — Controlled"
        description="Fully controlled NavDrawer where selectedKey, selectedCategoryKey, and openCategories are managed externally."
        properties={navigationProps}
        code={navigationControlledDrawerCode}
      >
        <Stack
          direction="horizontal"
          style={{ border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden', height: 360 }}
        >
          <Navigation
            open={drawerControlledOpen}
            drawerType="inline"
            size="small"
            items={navigationItems}
            selectedKey={selectedNavControlledKey}
            selectedCategoryKey={
              navigationItems.find((i) =>
                i.children?.some((c: { key: string }) => c.key === selectedNavControlledKey),
              )?.key
            }
            openCategories={openCategories}
            header={<Hamburger onClick={() => setDrawerControlledOpen((o) => !o)} />}
            appItem={{ name: 'My App', icon: <Library24Regular /> }}
            onNavigate={(key: string) => setSelectedNavControlledKey(key)}
            onCategoryToggle={(catKey: string) =>
              setOpenCategories((prev) =>
                prev.includes(catKey) ? prev.filter((k) => k !== catKey) : [...prev, catKey],
              )
            }
          />
          <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
            <Stack direction="horizontal" gap="s" alignItems="center">
              {!drawerControlledOpen && (
                <Button appearance="subtle" size="small" onClick={() => setDrawerControlledOpen(true)}>
                  Open drawer
                </Button>
              )}
              <TypographyControl fontSize="s" fontWeight="semibold">
                Selected: {selectedNavControlledKey}
              </TypographyControl>
            </Stack>
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
              Open categories: {openCategories.join(', ') || 'none'}
            </TypographyControl>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* Navigation — Section Headers */}
      <ShowcaseSection
        title="Navigation — Section Headers"
        description="Items with isSectionHeader: true render as non-interactive NavSectionHeader labels. Their children appear as top-level NavItem elements below the header instead of nested sub-items."
        properties={navigationProps}
        code={navigationSectionHeaderCode}
      >
        <Stack
          direction="horizontal"
          style={{ border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden', height: 360 }}
        >
          <Navigation
            open={true}
            drawerType="inline"
            size="small"
            items={navigationItemsWithSections}
            selectedKey={selectedNavSectionKey}
            appItem={{ name: 'Section Demo', icon: <Library24Regular /> }}
            onNavigate={(key: string) => setSelectedNavSectionKey(key)}
          />
          <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
            <TypographyControl fontSize="s" fontWeight="semibold">
              Selected: {selectedNavSectionKey}
            </TypographyControl>
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
              Items grouped under &quot;Workspace&quot; and &quot;People&quot; use isSectionHeader: true,
              rendering as non-collapsible section headers with their children as top-level nav items.
            </TypographyControl>
          </Stack>
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
