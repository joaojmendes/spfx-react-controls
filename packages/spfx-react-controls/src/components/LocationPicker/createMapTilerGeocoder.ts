import type {
  ILocationAddress,
  ILocationGeocoder,
  ILocationSuggestion,
  LocationCoordinates,
} from "./ILocationPickerProps";
import {
  clampLocationCoordinates,
  getLocationZoomForBounds,
} from "./locationPickerUtils";

const MAPTILER_GEOCODING_ENDPOINT = "https://api.maptiler.com/geocoding";

/** All MapTiler place indexes, including named points of interest. */
export const DEFAULT_MAPTILER_SEARCH_TYPES = [
  "continental_marine",
  "country",
  "major_landform",
  "region",
  "subregion",
  "county",
  "joint_municipality",
  "joint_submunicipality",
  "municipality",
  "municipal_district",
  "locality",
  "neighbourhood",
  "place",
  "postal_code",
  "address",
  "road",
  "poi",
] as const;

export type MapTilerSearchType = (typeof DEFAULT_MAPTILER_SEARCH_TYPES)[number];

/** Options for {@link createMapTilerGeocoder}. */
export interface IMapTilerGeocoderOptions {
  /** MapTiler API key. */
  apiKey: string;
  /** Restricts results to a country, ISO 3166-1 alpha-2 code. */
  country?: string;
  /** Preferred result language, e.g. `"en"` or `"pt"`. */
  language?: string;
  /** Maximum number of forward geocoding results. Defaults to `5`. */
  limit?: number;
  /**
   * MapTiler indexes searched for forward geocoding.
   *
   * Defaults to MapTiler's complete place/address set plus `poi`, so named
   * schools, hospitals and buildings are searchable without losing cities,
   * countries or postal-code results.
   */
  types?: readonly MapTilerSearchType[];
  /** Overrides the geocoding endpoint, useful for proxies or tests. */
  endpoint?: string;
  /** Custom `fetch` implementation, useful for tests. */
  fetchImpl?: typeof fetch;
}

interface IMapTilerFeature {
  id?: string;
  text?: string;
  place_name?: string;
  center?: [number, number];
  bbox?: [number, number, number, number];
  place_type?: string[];
  address?: string;
  context?: Array<{ id?: string; text?: string; short_code?: string }>;
  properties?: Record<string, unknown>;
}

interface IMapTilerResponse {
  features?: IMapTilerFeature[];
}

const readContext = (
  feature: IMapTilerFeature,
  prefix: string,
): { text?: string; shortCode?: string } => {
  const entry = feature.context?.find((item) => item.id?.startsWith(prefix));
  return { text: entry?.text, shortCode: entry?.short_code };
};

const readFeatureTag = (
  feature: IMapTilerFeature,
  key: string,
): string | undefined => {
  const tags = feature.properties?.feature_tags;
  if (!tags || typeof tags !== "object") return undefined;

  const value = (tags as Record<string, unknown>)[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
};

const readFeatureProperty = (
  feature: IMapTilerFeature,
  key: string,
): string | undefined => {
  const value = feature.properties?.[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
};

const toAddress = (feature: IMapTilerFeature): ILocationAddress | undefined => {
  const formatted = feature.place_name ?? feature.text;
  if (!formatted) return undefined;

  const postalCode = readContext(feature, "postal_code");
  const locality = readContext(feature, "place");
  const district = readContext(feature, "locality");
  const region = readContext(feature, "region");
  const county = readContext(feature, "county");
  const country = readContext(feature, "country");
  const street =
    readFeatureTag(feature, "addr:street") ?? readContext(feature, "address").text;
  const houseNumber =
    readFeatureTag(feature, "addr:housenumber") ?? feature.address;
  const placeType = feature.place_type?.[0];

  return {
    formatted,
    name: feature.text,
    houseNumber,
    street: placeType === "address" ? feature.text : street,
    postalCode: readFeatureTag(feature, "addr:postcode") ?? postalCode.text,
    city:
      readFeatureTag(feature, "addr:city") ??
      locality.text ??
      readContext(feature, "municipal_district").text,
    district: district.text,
    region: region.text ?? county.text,
    country: country.text,
    countryCode:
      readFeatureProperty(feature, "country_code")?.toUpperCase() ??
      country.shortCode?.split("-").pop()?.toUpperCase(),
  };
};

const toSuggestion = (feature: IMapTilerFeature): ILocationSuggestion | undefined => {
  const coordinates = clampLocationCoordinates(feature.center);
  if (!coordinates) return undefined;

  const label = feature.place_name ?? feature.text ?? "";
  if (!label) return undefined;

  const suggestion: ILocationSuggestion = {
    id: feature.id ?? `${coordinates[0]},${coordinates[1]}`,
    label,
    coordinates,
  };

  if (feature.bbox && feature.bbox.length === 4) {
    suggestion.bbox = feature.bbox;
    suggestion.zoom = getLocationZoomForBounds(feature.bbox);
  }
  const address = toAddress(feature);
  if (address) suggestion.address = address;
  return suggestion;
};

/**
 * Creates a MapTiler backed {@link ILocationGeocoder}.
 *
 * ```ts
 * const geocoder = createMapTilerGeocoder({ apiKey: 'YOUR_KEY' });
 * <LocationPicker geocoder={geocoder} />
 * ```
 */
export const createMapTilerGeocoder = (
  options: IMapTilerGeocoderOptions,
): ILocationGeocoder => {
  const {
    apiKey,
    country,
    language,
    limit = 5,
    types = DEFAULT_MAPTILER_SEARCH_TYPES,
    endpoint = MAPTILER_GEOCODING_ENDPOINT,
    fetchImpl,
  } = options;

  const request = async (
    path: string,
    params: Record<string, string>,
    signal?: AbortSignal,
  ): Promise<IMapTilerResponse> => {
    const search = new URLSearchParams({ key: apiKey, ...params });
    const doFetch = fetchImpl ?? fetch;
    const response = await doFetch(
      `${endpoint.replace(/\/+$/, "")}/${path}.json?${search.toString()}`,
      {
      signal,
      },
    );

    if (!response.ok) {
      throw new Error(`MapTiler geocoding failed with status ${response.status}`);
    }

    return (await response.json()) as IMapTilerResponse;
  };

  return {
    async search(query, signal) {
      const trimmed = query.trim();
      if (!trimmed) return [];

      const params: Record<string, string> = {
        limit: String(limit),
        types: (types.length > 0 ? types : DEFAULT_MAPTILER_SEARCH_TYPES).join(","),
      };
      if (country) params.country = country;
      if (language) params.language = language;

      const data = await request(encodeURIComponent(trimmed), params, signal);
      return (data.features ?? [])
        .map(toSuggestion)
        .filter((item): item is ILocationSuggestion => item !== undefined);
    },

    async reverseGeocode(coordinates: LocationCoordinates, signal) {
      const clamped = clampLocationCoordinates(coordinates);
      if (!clamped) return undefined;

      const params: Record<string, string> = { limit: "1" };
      if (language) params.language = language;

      const data = await request(`${clamped[0]},${clamped[1]}`, params, signal);
      const feature = data.features?.[0];
      return feature ? toAddress(feature) : undefined;
    },
  };
};

export default createMapTilerGeocoder;
