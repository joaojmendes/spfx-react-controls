import * as React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverSurface,
  Button,
  ToggleButton,
  tokens,
} from "@fluentui/react-components";
import { SearchControl } from "../SearchControl";
import {
  buildEmojiCategories,
  CATEGORY_TOOLTIPS,
  matchesEmojiQuery,
} from "./emojiData";
import type { SkinTone } from "./emojiData";
import { useEmojiPickerStyles } from "./useEmojiPickerStyles";
import type { IEmojiPickerProps } from "./IEmojiPickerProps";

import { SkinToneSelector } from "./SkinToneSelector";
import { Stack } from "../Stack";
import { useEmojiPickerStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_POPOVER_WIDTH = 300;
const DEFAULT_MAX_GRID_HEIGHT = 200;
const FOCUS_DELAY_MS = 50;

export const EmojiPicker = React.memo(function EmojiPicker({
  onEmojiSelect,
  trigger,
  open: controlledOpen,
  onOpenChange,
  positioning = "below-start",
  popoverWidth = DEFAULT_POPOVER_WIDTH,
  maxGridHeight = DEFAULT_MAX_GRID_HEIGHT,
  searchPlaceholder,
  defaultSkinTone = "Default",
  onSkinToneChange,
  className,
  style,
}: IEmojiPickerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [activeCategory, setActiveCategory] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [skinTone, setSkinTone] = React.useState<SkinTone>(defaultSkinTone);

  const searchContainerRef = React.useRef<HTMLDivElement>(null);

  const isControlled = controlledOpen !== undefined;
  const open = controlledOpen ?? internalOpen;

  /** Rebuild categories whenever skin tone changes */
  const categories = React.useMemo(
    () => buildEmojiCategories(skinTone),
    [skinTone],
  );

  const visibleEmojis = React.useMemo<readonly string[]>(() => {
    const q = query.trim();
    if (q) {
      return categories
        .flatMap((c) => c.emojis)
        .filter((e) => matchesEmojiQuery(e, q));
    }
    return categories[activeCategory]?.emojis ?? [];
  }, [activeCategory, query, categories]);

  const styles = useEmojiPickerStyles({ popoverWidth, maxGridHeight });
  const strings = useEmojiPickerStrings();
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? strings.searchPlaceholder;
  const categoryLabels = React.useMemo(
    () => [
      strings.categorySmileysEmotion,
      strings.categoryPeopleBody,
      strings.categoryAnimalsNature,
      strings.categoryFoodDrink,
      strings.categoryActivities,
      strings.categoryTravelPlaces,
      strings.categoryObjects,
      strings.categorySymbols,
      strings.categoryFlags,
    ],
    [
      strings.categoryActivities,
      strings.categoryAnimalsNature,
      strings.categoryFlags,
      strings.categoryFoodDrink,
      strings.categoryObjects,
      strings.categoryPeopleBody,
      strings.categorySmileysEmotion,
      strings.categorySymbols,
      strings.categoryTravelPlaces,
    ],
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
        setTimeout(() => {
          searchContainerRef.current
            ?.querySelector<HTMLInputElement>("input")
            ?.focus();
        }, FOCUS_DELAY_MS);
      }
    },
    [isControlled, onOpenChange],
  );

  const handleEmojiSelect = React.useCallback(
    (emoji: string) => {
      onEmojiSelect(emoji);
      handleOpenChange(false);
    },
    [onEmojiSelect, handleOpenChange],
  );

  const handleCategoryChange = React.useCallback((idx: number) => {
    setActiveCategory(idx);
    setQuery("");
  }, []);

  const handleSkinToneChange = React.useCallback(
    (tone: SkinTone) => {
      setSkinTone(tone);
      onSkinToneChange?.(tone);
    },
    [onSkinToneChange],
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
        {/* Category tabs */}
        <Stack
          direction="horizontal"
          gap="2px"
          padding={`${tokens.spacingVerticalM} ${tokens.spacingHorizontalM}`}
          aria-label={strings.categoriesAriaLabel}
          justifyContent="center"
          wrap
          style={{ backgroundColor: tokens.colorNeutralBackground3 }}
        >
          {categories.map((cat, idx) => (
            <ToggleButton
              key={idx}
              appearance="subtle"
              size="small"
              checked={!query && activeCategory === idx}
              role="tab"
              aria-selected={!query && activeCategory === idx}
              aria-label={categoryLabels[idx] ?? CATEGORY_TOOLTIPS[idx]}
              title={categoryLabels[idx] ?? CATEGORY_TOOLTIPS[idx]}
              style={{ fontSize: "16px", minWidth: 0, padding: "3px 5px" }}
              onClick={() => handleCategoryChange(idx)}
            >
              {cat.label}
            </ToggleButton>
          ))}
        </Stack>

        {/* Search */}
        <div ref={searchContainerRef} className={styles.searchWrapper}>
          <SearchControl
            value={query}
            onChange={(value) => setQuery(value)}
            placeholder={resolvedSearchPlaceholder}
            size="small"
            width="100%"
          />
        </div>

        {/* Emoji grid */}

        <div
          className={styles.grid}
          role="listbox"
          aria-label={strings.listAriaLabel}
        >
          {visibleEmojis.length > 0 ? (
            visibleEmojis.map((emoji, idx) => (
              <Button
                key={`${emoji}-${idx}`}
                appearance="subtle"
                size="small"
                role="option"
                aria-selected={false}
                aria-label={emoji}
                title={emoji}
                style={{
                  fontSize: "20px",
                  minWidth: 0,
                  width: 34,
                  height: 34,
                  padding: 0,
                }}
                onClick={() => handleEmojiSelect(emoji)}
              >
                {emoji}
              </Button>
            ))
          ) : (
            <div className={styles.empty}>{strings.noResults}</div>
          )}
        </div>
        {/* Skin tone selector */}
        <SkinToneSelector value={skinTone} onChange={handleSkinToneChange} />
      </PopoverSurface>
    </Popover>
  );
});

EmojiPicker.displayName = "EmojiPicker";
