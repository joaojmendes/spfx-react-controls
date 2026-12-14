import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Spinner,
} from "@fluentui/react-components";
import {
  ChevronDownRegular,
  DismissRegular,
  LocationRegular,
} from "@fluentui/react-icons";

import { SearchControl } from "../SearchControl";
import { useLocationPickerStrings } from "../../hooks/useLocalizationStrings";
import type {
  ILocationAddress,
  ILocationPickerProps,
  ILocationPickerValue,
  ILocationSuggestion,
  LocationCoordinates,
} from "./ILocationPickerProps";
import { LocationPickerMap } from "./LocationPickerMap";
import { LocationSuggestions } from "./LocationSuggestions";
import { useLocationSearch } from "./useLocationSearch";
import {
  DEFAULT_INITIAL_CENTER,
  DEFAULT_INITIAL_ZOOM,
  DEFAULT_LOCATION_PICKER_MAP_STYLE,
  DEFAULT_SELECTION_ZOOM,
  createLocationValue,
  formatLocationCoordinates,
  getLocationDisplayText,
  getLocationSecondaryText,
  getLocationZoomForBounds,
  isSameLocation,
  normalizeLocationValue,
} from "./locationPickerUtils";
import { useLocationPickerStyles } from "./useLocationPickerStyles";

const DEFAULT_MAP_HEIGHT = 280;

/**
 * Location picker backed by a MapLibre map.
 *
 * The trigger shows the committed location. Opening it reveals a search box
 * (when a `geocoder` is supplied), a map where the user can click or drag a pin,
 * a coordinate/address readout and explicit **OK** / **Cancel** actions. The
 * search box starts a debounced geocoding request while the user types and the
 * result list frames city, country or address bounds on the map:
 *
 * - Map clicks, pin drags and search results only update a *draft*.
 * - **OK** commits the draft through `onChange`; **Cancel** discards it.
 * - Reopening always starts from the committed value, so a cancelled edit never
 *   leaks into the next visit.
 *
 * ```tsx
 * const [location, setLocation] = useState<ILocationPickerValue>();
 *
 * <LocationPicker
 *   label="Office"
 *   value={location}
 *   onChange={setLocation}
 *   geocoder={createMapTilerGeocoder({ apiKey: 'YOUR_KEY' })}
 * />
 * ```
 */
export const LocationPicker: React.FC<ILocationPickerProps> = ({
  value: valueProp,
  defaultValue,
  onChange,
  onDraftChange,
  geocoder,
  label,
  required = false,
  disabled = false,
  placeholder,
  mapStyleUrl = DEFAULT_LOCATION_PICKER_MAP_STYLE,
  initialCenter = DEFAULT_INITIAL_CENTER,
  initialZoom = DEFAULT_INITIAL_ZOOM,
  selectionZoom = DEFAULT_SELECTION_ZOOM,
  mapHeight = DEFAULT_MAP_HEIGHT,
  popoverWidth,
  searchDebounceMs,
  showCoordinates = true,
  showAddress = true,
  allowClear = true,
  onError,
  renderValue,
  className,
  style,
}) => {
  const strings = useLocationPickerStrings();
  const styles = useLocationPickerStyles();

  const [internalValue, setInternalValue] = useState<
    ILocationPickerValue | undefined
  >(() => normalizeLocationValue(defaultValue));
  const value =
    valueProp === undefined ? internalValue : normalizeLocationValue(valueProp);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ILocationPickerValue | undefined>(value);
  const [mapBounds, setMapBounds] =
    useState<ILocationSuggestion["bbox"]>(undefined);
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const reverseAbortRef = useRef<AbortController>();

  useEffect(
    () => (): void => {
      reverseAbortRef.current?.abort();
    },
    [],
  );

  const reportError = useCallback(
    (cause: unknown): void => {
      const resolved =
        cause instanceof Error ? cause : new Error(String(cause));
      setError(strings.geocodeError);
      onError?.(resolved);
    },
    [onError, strings.geocodeError],
  );

  const clearSearchError = useCallback(() => setError(undefined), []);
  const {
    query: searchValue,
    suggestions,
    isSearching,
    hasSearched,
    onQueryChange,
    search: searchLocations,
    clear: clearSearch,
    reset: resetSearch,
    complete: completeSearch,
  } = useLocationSearch({
    geocoder,
    debounceMs: searchDebounceMs,
    onSearchStart: clearSearchError,
    onError: reportError,
  });

  /** Resolves the address for a position and updates the draft. */
  const resolveAddress = useCallback(
    async (
      coordinates: LocationCoordinates,
      zoom: number = selectionZoom,
    ): Promise<void> => {
      const base = createLocationValue(coordinates, undefined, zoom);
      if (!base) return;

      if (!geocoder?.reverseGeocode) {
        setDraft(base);
        onDraftChange?.(base);
        return;
      }

      reverseAbortRef.current?.abort();
      const controller = new AbortController();
      reverseAbortRef.current = controller;
      setIsResolving(true);

      try {
        const address = await geocoder.reverseGeocode(
          coordinates,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        const next = createLocationValue(coordinates, address, zoom);
        setDraft(next);
        onDraftChange?.(next);
      } catch (cause) {
        if (controller.signal.aborted) return;
        setDraft(base);
        onDraftChange?.(base);
        reportError(cause);
      } finally {
        if (!controller.signal.aborted) setIsResolving(false);
      }
    },
    [geocoder, onDraftChange, reportError, selectionZoom],
  );

  const handlePick = useCallback(
    (coordinates: LocationCoordinates): void => {
      setError(undefined);
      setMapBounds(undefined);
      void resolveAddress(coordinates);
    },
    [resolveAddress],
  );

  const handleSuggestionClick = useCallback(
    (suggestion: ILocationSuggestion): void => {
      completeSearch(suggestion.label);
      setMapBounds(suggestion.bbox);
      const zoom =
        suggestion.zoom ??
        (suggestion.bbox
          ? getLocationZoomForBounds(suggestion.bbox, selectionZoom)
          : selectionZoom);

      const next = createLocationValue(
        suggestion.coordinates,
        suggestion.address,
        zoom,
      );
      setDraft(next);
      onDraftChange?.(next);

      // Only reverse geocode when the provider did not already return parts.
      if (!suggestion.address) {
        void resolveAddress(suggestion.coordinates, zoom);
      }
    },
    [completeSearch, onDraftChange, resolveAddress, selectionZoom],
  );

  const handleOpenChange = useCallback(
    (_event: unknown, data: { open: boolean }): void => {
      if (data.open) {
        // Every open starts from the committed value so a previous Cancel never
        // leaks into the next visit.
        setDraft(value);
        setMapBounds(undefined);
        resetSearch(value?.address?.formatted ?? "");
        setError(undefined);
      }
      setOpen(data.open);
    },
    [resetSearch, value],
  );

  const commit = useCallback(
    (next: ILocationPickerValue | undefined): void => {
      if (valueProp === undefined) setInternalValue(next);
      onChange?.(next);
    },
    [onChange, valueProp],
  );

  const handleConfirm = useCallback((): void => {
    commit(draft);
    setOpen(false);
  }, [commit, draft]);

  const handleCancel = useCallback((): void => {
    setDraft(value);
    setOpen(false);
  }, [value]);

  const handleClear = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>): void => {
      event.stopPropagation();
      commit(undefined);
      setDraft(undefined);
      setMapBounds(undefined);
      clearSearch();
    },
    [clearSearch, commit],
  );

  const resolvedLabel = required && label ? `${label} *` : label;
  const resolvedPlaceholder = placeholder ?? strings.placeholder;
  const displayText = getLocationDisplayText(value);
  const secondaryText = getLocationSecondaryText(value?.address);
  const draftCoordinates = draft?.coordinates;
  const draftAddress: ILocationAddress | undefined = draft?.address;

  const triggerContent = useMemo(() => {
    if (renderValue) return renderValue(value);
    if (!value)
      return <span className={styles.placeholder}>{resolvedPlaceholder}</span>;

    return (
      <span className={styles.triggerContent}>
        <span className={styles.triggerPrimary}>{displayText}</span>
        {secondaryText ? (
          <span className={styles.triggerSecondary}>{secondaryText}</span>
        ) : null}
      </span>
    );
  }, [
    displayText,
    renderValue,
    resolvedPlaceholder,
    secondaryText,
    styles.placeholder,
    styles.triggerContent,
    styles.triggerPrimary,
    styles.triggerSecondary,
    value,
  ]);

  return (
    <div className={`${styles.container} ${className ?? ""}`} style={style}>
      {resolvedLabel ? (
        <span className={styles.label}>{resolvedLabel}</span>
      ) : null}

      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        positioning={{
          position: "below",
          align: "start",
          matchTargetSize: popoverWidth === undefined ? "width" : undefined,
        }}
        trapFocus
      >
        <PopoverTrigger disableButtonEnhancement>
          <div
            className={[
              styles.trigger,
              open ? styles.triggerOpen : "",
              disabled ? styles.triggerDisabled : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            aria-haspopup="dialog"
            aria-label={label ? undefined : strings.selectLocation}
          >
            <LocationRegular aria-hidden />
            {triggerContent}
            <span className={styles.triggerActions}>
              {allowClear && value && !disabled ? (
                <Button
                  appearance="transparent"
                  size="small"
                  icon={<DismissRegular />}
                  aria-label={strings.clear}
                  title={strings.clear}
                  onClick={handleClear}
                />
              ) : null}
              <ChevronDownRegular
                className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}
                aria-hidden
              />
            </span>
          </div>
        </PopoverTrigger>

        <PopoverSurface
          data-location-picker-surface
          className={styles.surface}
          style={
            popoverWidth === undefined ? undefined : { width: popoverWidth }
          }
          aria-label={label ?? strings.selectLocation}
        >
          {geocoder ? (
            <div className={styles.searchArea}>
              <SearchControl
                value={searchValue}
                placeholder={strings.searchPlaceholder}
                width="100%"
                size="medium"
                disabled={disabled}
                contentBefore={
                  isSearching ? <Spinner size="tiny" /> : undefined
                }
                onChange={onQueryChange}
                onSearch={searchLocations}
                onClear={clearSearch}
              />
              <LocationSuggestions
                suggestions={suggestions}
                isSearching={isSearching}
                hasSearched={hasSearched}
                query={searchValue}
                label={strings.searchPlaceholder}
                noResultsMessage={strings.noResults}
                styles={styles}
                onSelect={handleSuggestionClick}
              />
            </div>
          ) : null}

          <LocationPickerMap
            coordinates={draftCoordinates}
            mapStyleUrl={mapStyleUrl}
            initialCenter={initialCenter}
            initialZoom={initialZoom}
            selectionZoom={selectionZoom}
            selectedZoom={draft?.zoom}
            bounds={mapBounds}
            height={mapHeight}
            disabled={disabled}
            onPick={handlePick}
          />

          {showCoordinates || showAddress ? (
            <div className={styles.readout}>
              {showCoordinates ? (
                <div className={styles.readoutRow}>
                  <span className={styles.readoutLabel}>
                    {strings.coordinates}
                  </span>
                  <span className={styles.readoutValue}>
                    {draftCoordinates
                      ? formatLocationCoordinates(draftCoordinates)
                      : strings.pickHint}
                  </span>
                </div>
              ) : null}
              {showAddress ? (
                <div className={styles.readoutRow}>
                  <span className={styles.readoutLabel}>{strings.address}</span>
                  <span className={styles.readoutValue}>
                    {isResolving
                      ? strings.searching
                      : (draftAddress?.formatted ?? strings.noAddress)}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}

          {error ? <div className={styles.status}>{error}</div> : null}

          <div className={styles.footer}>
            <Button appearance="secondary" onClick={handleCancel}>
              {strings.cancel}
            </Button>
            <Button
              appearance="primary"
              onClick={handleConfirm}
              disabled={
                !draft || isSameLocation(draft.coordinates, value?.coordinates)
              }
            >
              {strings.ok}
            </Button>
          </div>
        </PopoverSurface>
      </Popover>
    </div>
  );
};

export default LocationPicker;
