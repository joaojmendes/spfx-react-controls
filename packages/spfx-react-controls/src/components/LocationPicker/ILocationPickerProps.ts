import type { CSSProperties, ReactNode } from "react";

/**
 * `[longitude, latitude]` tuple, matching MapLibre's coordinate order.
 *
 * Note the order: longitude first. Use {@link formatLocationCoordinates} when
 * you need a human readable `lat, lon` string.
 */
export type LocationCoordinates = [longitude: number, latitude: number];

/** Structured address parts resolved for a picked location. */
export interface ILocationAddress {
  /** Single line address, e.g. `"5 Avenue Anatole France, 75007 Paris, France"`. */
  formatted: string;
  /** Place name when the provider returns one, e.g. `"Eiffel Tower"`. */
  name?: string;
  /** Street name without the house number. */
  street?: string;
  /** House / building number. */
  houseNumber?: string;
  /** Postal code. */
  postalCode?: string;
  /** City or locality. */
  city?: string;
  /** Sub-city district, borough or neighbourhood. */
  district?: string;
  /** State, province or region. */
  region?: string;
  /** Country name. */
  country?: string;
  /** ISO 3166-1 alpha-2 country code, e.g. `"FR"`. */
  countryCode?: string;
}

/** Value emitted by the {@link LocationPicker}. */
export interface ILocationPickerValue {
  /** Picked position as `[longitude, latitude]`. */
  coordinates: LocationCoordinates;
  /** Reverse geocoded address, when a geocoder is configured. */
  address?: ILocationAddress;
  /** Zoom level to restore when the picker reopens. */
  zoom?: number;
}

/** A single forward geocoding result. */
export interface ILocationSuggestion {
  /** Stable identifier, used as the React key. */
  id: string;
  /** Display label, e.g. `"Paris, France"`. */
  label: string;
  /** Position of the suggestion as `[longitude, latitude]`. */
  coordinates: LocationCoordinates;
  /** Optional `[west, south, east, north]` bounds used to frame the map. */
  bbox?: [west: number, south: number, east: number, north: number];
  /** Recommended map zoom when the provider supplies bounds or type metadata. */
  zoom?: number;
  /** Address parts when the provider already returns them. */
  address?: ILocationAddress;
}

/**
 * Pluggable geocoding backend.
 *
 * The picker works without one (map click only). Provide an implementation to
 * enable the search box and automatic address resolution. Use
 * {@link createMapTilerGeocoder} for a ready made MapTiler backed geocoder.
 */
export interface ILocationGeocoder {
  /** Forward geocoding: free text to candidate locations. */
  search(query: string, signal?: AbortSignal): Promise<ILocationSuggestion[]>;
  /** Reverse geocoding: coordinates to a structured address. */
  reverseGeocode?(
    coordinates: LocationCoordinates,
    signal?: AbortSignal,
  ): Promise<ILocationAddress | undefined>;
}

/** Props for the {@link LocationPicker} control. */
export interface ILocationPickerProps {
  /** Controlled value. When provided the picker never stores its own value. */
  value?: ILocationPickerValue;
  /** Initial value for uncontrolled usage. */
  defaultValue?: ILocationPickerValue;
  /** Called with the committed value, or `undefined` when cleared. */
  onChange?: (value: ILocationPickerValue | undefined) => void;
  /**
   * Called whenever the draft selection changes inside the popover, before the
   * user confirms. Useful for live previews.
   */
  onDraftChange?: (value: ILocationPickerValue | undefined) => void;
  /** Enables the search box and reverse geocoding. */
  geocoder?: ILocationGeocoder;
  /** Field label rendered above the trigger. */
  label?: string;
  /** Appends `*` to the label and marks the trigger as required. */
  required?: boolean;
  /** Disables the trigger and the map interactions. */
  disabled?: boolean;
  /** Trigger text when nothing is selected. */
  placeholder?: string;
  /** MapLibre style URL. Defaults to the MapTiler topo style used by WorldMap. */
  mapStyleUrl?: string;
  /** Map center before anything is picked. Defaults to `[0, 20]`. */
  initialCenter?: LocationCoordinates;
  /** Map zoom before anything is picked. Defaults to `1`. */
  initialZoom?: number;
  /** Zoom applied when a location is picked. Defaults to `15`. */
  selectionZoom?: number;
  /** Height of the map inside the popover. Defaults to `280`. */
  mapHeight?: number | string;
  /** Width of the popover surface. Defaults to the trigger width. */
  popoverWidth?: number | string;
  /** Delay before a typed address or place search runs. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Shows the coordinate readout under the map. Defaults to `true`. */
  showCoordinates?: boolean;
  /** Shows the resolved address under the map. Defaults to `true`. */
  showAddress?: boolean;
  /** Renders a clear action on the trigger. Defaults to `true`. */
  allowClear?: boolean;
  /** Called when geocoding fails, so hosts can surface their own telemetry. */
  onError?: (error: Error) => void;
  /** Custom trigger content, replacing the default address/coordinate text. */
  renderValue?: (value: ILocationPickerValue | undefined) => ReactNode;
  /** Extra class applied to the outer container. */
  className?: string;
  /** Inline styles for the outer container. */
  style?: CSSProperties;
}
