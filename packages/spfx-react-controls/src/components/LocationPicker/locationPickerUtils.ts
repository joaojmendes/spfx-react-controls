import type {
  ILocationAddress,
  ILocationPickerValue,
  LocationCoordinates,
} from "./ILocationPickerProps";

/** Decimal places used when rendering coordinates. */
export const DEFAULT_COORDINATE_PRECISION = 5;

/** Zoom applied when the user picks a location. */
export const DEFAULT_SELECTION_ZOOM = 15;

/** Map center used before anything is picked. */
export const DEFAULT_INITIAL_CENTER: LocationCoordinates = [0, 20];

/** Map zoom used before anything is picked. */
export const DEFAULT_INITIAL_ZOOM = 1;

/** MapTiler style used by the picker when no `mapStyleUrl` is supplied. */
export const DEFAULT_LOCATION_PICKER_MAP_STYLE =
  "https://api.maptiler.com/maps/topo-v2/style.json?key=fYK99t1qjkKbINH0saMD";

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/**
 * Estimates a stable map zoom from search-result bounds.
 *
 * The estimate is persisted with the location so reopening the picker keeps
 * cities and countries at a useful scale instead of always zooming to level 15.
 */
export const getLocationZoomForBounds = (
  bounds: [west: number, south: number, east: number, north: number],
  maxZoom: number = DEFAULT_SELECTION_ZOOM,
): number => {
  const [west, south, east, north] = bounds;
  if (![west, south, east, north].every(isFiniteNumber)) return maxZoom;

  const longitudeSpan = Math.abs(east - west);
  const latitudeSpan = Math.abs(north - south);
  const span = Math.max(longitudeSpan, latitudeSpan * 2);
  if (span === 0) return maxZoom;

  const zoom = Math.log2(360 / span);
  return Math.min(maxZoom, Math.max(1, Math.round(zoom)));
};

/**
 * Clamps a coordinate pair to valid longitude/latitude ranges.
 *
 * Returns `undefined` when either component is not a finite number, so callers
 * can treat malformed input as "no selection" instead of rendering a marker at
 * `NaN`.
 */
export const clampLocationCoordinates = (
  coordinates: LocationCoordinates | undefined,
): LocationCoordinates | undefined => {
  if (!coordinates) return undefined;

  const [longitude, latitude] = coordinates;
  if (!isFiniteNumber(longitude) || !isFiniteNumber(latitude)) return undefined;

  return [
    Math.min(180, Math.max(-180, longitude)),
    Math.min(90, Math.max(-90, latitude)),
  ];
};

/**
 * Formats coordinates as `"48.85837, 2.29448"` (latitude first, the order
 * people read addresses in).
 */
export const formatLocationCoordinates = (
  coordinates: LocationCoordinates | undefined,
  precision: number = DEFAULT_COORDINATE_PRECISION,
): string => {
  const clamped = clampLocationCoordinates(coordinates);
  if (!clamped) return "";

  const [longitude, latitude] = clamped;
  return `${latitude.toFixed(precision)}, ${longitude.toFixed(precision)}`;
};

/** Compares two coordinate pairs at the given precision. */
export const isSameLocation = (
  a: LocationCoordinates | undefined,
  b: LocationCoordinates | undefined,
  precision: number = DEFAULT_COORDINATE_PRECISION,
): boolean => {
  const left = clampLocationCoordinates(a);
  const right = clampLocationCoordinates(b);
  if (!left || !right) return left === right;

  return (
    left[0].toFixed(precision) === right[0].toFixed(precision) &&
    left[1].toFixed(precision) === right[1].toFixed(precision)
  );
};

/**
 * Builds a value object from coordinates, dropping an address that has no
 * formatted line so consumers never receive an empty address object.
 */
export const createLocationValue = (
  coordinates: LocationCoordinates,
  address?: ILocationAddress,
  zoom?: number,
): ILocationPickerValue | undefined => {
  const clamped = clampLocationCoordinates(coordinates);
  if (!clamped) return undefined;

  const value: ILocationPickerValue = { coordinates: clamped };
  if (address?.formatted) value.address = address;
  if (isFiniteNumber(zoom)) value.zoom = zoom;
  return value;
};

/**
 * Normalizes a host supplied value, returning `undefined` when the coordinates
 * are unusable.
 */
export const normalizeLocationValue = (
  value: ILocationPickerValue | undefined,
): ILocationPickerValue | undefined => {
  if (!value) return undefined;
  return createLocationValue(value.coordinates, value.address, value.zoom);
};

/**
 * Picks the most readable single line for a value: the formatted address when
 * available, otherwise the formatted coordinates.
 */
export const getLocationDisplayText = (
  value: ILocationPickerValue | undefined,
): string => {
  if (!value) return "";
  return value.address?.formatted || formatLocationCoordinates(value.coordinates);
};

/**
 * Joins the address parts that are not already covered by `formatted`, so the
 * picker can show a compact secondary line.
 */
export const getLocationSecondaryText = (
  address: ILocationAddress | undefined,
): string => {
  if (!address) return "";

  const parts = [
    [address.houseNumber, address.street].filter(Boolean).join(" "),
    address.postalCode,
    address.city,
    address.region,
    address.country,
  ].filter((part): part is string => Boolean(part && part.trim()));

  const joined = parts.join(", ");
  return joined === address.formatted ? "" : joined;
};
