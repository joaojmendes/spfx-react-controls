import * as React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverSurface,
  Card,
  SkeletonItem,
  mergeClasses,
  tokens,
} from "@fluentui/react-components";
import { Icon } from "@iconify/react";
import { SearchControl } from "../searchControl";
import { DropdownField } from "../dropDownField";
import { ICON_COLLECTIONS } from "./iconCollections";
import type { IIconCollection } from "./iconCollections";
import { useIconifyIcons } from "./useIconifyIcons";
import { useIconifySearch } from "./useIconifySearch";
import { useIconPickerStyles } from "./useIconPickerStyles";
import type { IIconPickerProps } from "./IIconPickerProps";
import { Stack } from "../stack";
import { Grid } from "../Grid";
import { useIconPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_POPOVER_WIDTH = 320;
const DEFAULT_MAX_GRID_HEIGHT = 240;
const DEFAULT_ICON_SIZE = 28;
const FOCUS_DELAY_MS = 50;
const PAGE_SIZE = 150;

/** Sentinel key for the virtual "All icon sets" collection. */
const ALL_KEY = "__all__";
const ALL_SENTINEL: IIconCollection = {
  key: ALL_KEY,
  label: ALL_KEY,
  isColor: false,
  categories: [],
};

export function getIconLabel(iconName: string): string {
  const name = iconName.includes(":") ? iconName.split(":")[1] : iconName;
  return name.replace(/-\d+/g, "").replace(/[-_]/g, " ").trim();
}

export function matchesIconQuery(iconName: string, query: string): boolean {
  return iconName.toLowerCase().includes(query.toLowerCase());
}

export const IconPicker = React.memo(function IconPicker({
  onIconSelect,
  trigger,
  open: controlledOpen,
  onOpenChange,
  positioning = "below-start",
  popoverWidth = DEFAULT_POPOVER_WIDTH,
  maxGridHeight = DEFAULT_MAX_GRID_HEIGHT,
  iconSize = DEFAULT_ICON_SIZE,
  searchPlaceholder,
  collections,
  defaultCollection,
  className,
  style,
}: IIconPickerProps) {
  const strings = useIconPickerStrings();
  const resolvedSearchPlaceholder = searchPlaceholder ?? strings.searchPlaceholder;
  const resolvedCollections = React.useMemo(
    () => collections ?? ICON_COLLECTIONS,
    [collections],
  );

  const [internalOpen, setInternalOpen] = React.useState(false);
  const [activeCollectionKey, setActiveCollectionKey] = React.useState(
    () => defaultCollection ?? ALL_KEY,
  );
  const [activeCategory, setActiveCategory] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [selectedIcon, setSelectedIcon] = React.useState<string | null>(null);
  const [displayedCount, setDisplayedCount] = React.useState(PAGE_SIZE);

  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  const isControlled = controlledOpen !== undefined;
  const open = controlledOpen ?? internalOpen;

  const isAllMode = activeCollectionKey === ALL_KEY;
  const allSentinel = React.useMemo<IIconCollection>(
    () => ({
      ...ALL_SENTINEL,
      label: strings.allIconSets,
    }),
    [strings.allIconSets],
  );

  const activeCollection = React.useMemo(
    () =>
      isAllMode
        ? allSentinel
        : resolvedCollections.find((c) => c.key === activeCollectionKey) ??
          resolvedCollections[0],
    [resolvedCollections, activeCollectionKey, isAllMode, allSentinel],
  );

  const { effectiveCategories, loadingKey } = useIconifyIcons(
    activeCollection,
    strings.allIcons ?? strings.allIconSets,
  );
  const { icons: globalSearchIcons, loading: globalSearchLoading } =
    useIconifySearch(query, isAllMode);

  const visibleIcons = React.useMemo<readonly string[]>(() => {
    if (isAllMode) return globalSearchIcons;
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      return effectiveCategories
        .flatMap((category) => category.icons)
        .filter((iconName) => matchesIconQuery(iconName, trimmedQuery));
    }
    return effectiveCategories[activeCategory]?.icons ?? [];
  }, [isAllMode, globalSearchIcons, effectiveCategories, activeCategory, query]);

  const styles = useIconPickerStyles({ popoverWidth, iconSize });

  // Reset pagination whenever the visible icon set changes.
  React.useEffect(() => {
    setDisplayedCount(PAGE_SIZE);
  }, [activeCollectionKey, activeCategory, query]);

  const collectionOptions = React.useMemo(
    () => [
      { value: ALL_KEY, text: strings.allIconSets },
      ...resolvedCollections.map((col) => ({ value: col.key, text: col.label })),
    ],
    [resolvedCollections, strings.allIconSets],
  );

  const categoryOptions = React.useMemo(
    () =>
      effectiveCategories.map((cat, idx) => ({
        value: String(idx),
        text: strings.categoryLabels?.[cat.tooltip] ?? cat.tooltip,
      })),
    [effectiveCategories, strings.categoryLabels],
  );

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);

      if (nextOpen) {
        setQuery("");
        setActiveCategory(0);
        setDisplayedCount(PAGE_SIZE);
        setActiveCollectionKey(defaultCollection ?? ALL_KEY);
        setTimeout(() => {
          searchContainerRef.current
            ?.querySelector<HTMLInputElement>("input")
            ?.focus();
        }, FOCUS_DELAY_MS);
      }
    },
    [isControlled, onOpenChange, defaultCollection, resolvedCollections],
  );

  const handleIconSelect = React.useCallback(
    (iconName: string) => {
      setSelectedIcon(iconName);
      onIconSelect(iconName);
      handleOpenChange(false);
    },
    [onIconSelect, handleOpenChange],
  );

  const handleCategoryChange = React.useCallback(
    (idx: number) => {
      setActiveCategory(idx);
      setQuery("");
    },
    [],
  );

  const handleCollectionChange = React.useCallback(
    (key: string) => {
      setActiveCollectionKey(key);
      setActiveCategory(0);
      setQuery("");
    },
    [],
  );

  const popoverClassName = className
    ? `${styles.popover} ${className}`
    : styles.popover;

  return (
    <Popover
      open={open}
      onOpenChange={(_, data) => handleOpenChange(data.open)}
      positioning={positioning}
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>{trigger}</PopoverTrigger>

      <PopoverSurface className={popoverClassName} style={style}>
        {/* Icon set + Category selectors */}
        <Stack
          direction="vertical"
          gap="s"
          padding={`${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`}
          background={tokens.colorNeutralBackground2}
          className={styles.dropdownRow}
        >
          <DropdownField
            placeholder={strings.iconSetPlaceholder}
            value={activeCollectionKey}
            options={collectionOptions}
            onChange={handleCollectionChange}
            size="medium"
            listMaxHeight={220}
          />
          {!isAllMode && (
            <DropdownField
              placeholder={
                loadingKey === activeCollection.key
                  ? strings.loading
                  : strings.categoryPlaceholder
              }
              value={
                effectiveCategories[activeCategory] ? String(activeCategory) : ""
              }
              options={categoryOptions}
              onChange={(value) => handleCategoryChange(Number(value))}
              size="medium"
              listMaxHeight={220}
            />
          )}
        </Stack>

        {/* Search */}
        <div ref={searchContainerRef} className={styles.searchWrapper}>
          <SearchControl
            value={query}
            onChange={(value) => setQuery(value)}
            placeholder={resolvedSearchPlaceholder}
            size="medium"
            width="100%"
          />
        </div>

        {/* Icon grid */}
        {(isAllMode ? globalSearchLoading : loadingKey === activeCollection.key) ? (
          <Grid
            minItemWidth={iconSize + 16}
            maxHeight={maxGridHeight}
            padding="S"
            
            styles={{ gap: "2px" }}
          >
            {Array.from({ length: 30 }, (_, i) => (
              <SkeletonItem
                key={i}
                className={styles.skeletonItem}
              />
            ))}
          </Grid>
        ) : (
          <Grid
            minItemWidth={iconSize + 16}
           
            maxHeight={maxGridHeight}
            enableInfiniteScroll
            padding="S"
            marginTop="m"
            styles={{ gap: "2px" }}
            onScroll={() =>
              setDisplayedCount((prev) =>
                Math.min(prev + PAGE_SIZE, visibleIcons.length),
              )
            }
          >
            {visibleIcons.length > 0 ? (
              visibleIcons.slice(0, displayedCount).map((iconName) => {
                const label = getIconLabel(iconName);
                const isSelected = selectedIcon === iconName;
                return (
                  <Card
                    key={iconName}
                    appearance="subtle"
                    size="small"
                    role="option"
                    aria-selected={isSelected}
                    aria-label={label}
                    className={mergeClasses(
                      styles.iconCard,
                      isSelected && styles.iconCardSelected,
                    )}
                    onClick={() => handleIconSelect(iconName)}
                  >
                    <Icon
                      icon={iconName}
                      width={iconSize}
                      height={iconSize}
                    />
                  </Card>
                );
              })
            ) : (
              <div className={styles.empty}>
                {isAllMode && !query.trim()
                  ? strings.typeToSearchAllIconSets
                  : strings.noIconsFound}
              </div>
            )}
          </Grid>
        )}
      </PopoverSurface>
    </Popover>
  );
});

IconPicker.displayName = "IconPicker";
