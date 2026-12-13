import Map, {
  MapRef,
  Marker as MapMarker,
  StyleSpecification,
} from "react-map-gl/maplibre";
import type { MapLayerMouseEvent } from "react-map-gl/maplibre";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "@fluentui/react-components";

import { ensureMaplibreStyles } from "./ensureMaplibreStyles";
import MapNavigation from "./MapNavigation";
import { Marker as FlagMarker } from "./marker";
import { MaplibreWorldMapProps } from "./MaplibreWorldMapProps";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useCleanMapStyle } from "./useCleanMapStyle";
import useContentTooltipStyles from "./useContentToolTipStyles";
import { useWorldMapStrings } from "../../localization";
import { SearchControl } from "../SearchControl";
import { useWorldMapControlStyles } from "./useWorldMapControlStyles";

const KEY = "fYK99t1qjkKbINH0saMD"; // MapTiler API key
const MAP_STYLE_URL = `https://api.maptiler.com/maps/topo-v2/style.json?key=${KEY}`;
const INITIAL_VIEW_STATE = { longitude: 0, latitude: 20, zoom: 1 };
const DEFAULT_CAMERA = { pitch: 0, bearing: 0, dragRotate: false } as const;
const SINGLE_MARKER_ZOOM = 3;
const MARKER_FIT_MAX_ZOOM = 4;
const LOCATION_SEARCH_ZOOM = 17;
/**
 * Main Maplibre world map component.
 * expects each Country to already include a `coordinates: [lon, lat]` tuple.
 */
export const MaplibreWorldMap: React.FC<MaplibreWorldMapProps> = ({
  data,
  onClick,
  onMapClick,
  mapStyleUrl = MAP_STYLE_URL,
  style,
  fitPadding = 20,
  camera = DEFAULT_CAMERA,
  locationSearch,
  title,
  description,
  className,
  renderToolTip,
  renderMarker,
}) => {
  ensureMaplibreStyles();

  const mapRef = useRef<MapRef>(null);
  const searchAbortControllerRef = useRef<AbortController>();
  const [searchValue, setSearchValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const cleanStyle = useCleanMapStyle(mapStyleUrl);
  const { searchOverlay } = useWorldMapControlStyles(
    (camera.pitch ?? DEFAULT_CAMERA.pitch) > 0,
  );

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    map.easeTo({
      pitch: camera.pitch ?? DEFAULT_CAMERA.pitch,
      bearing: camera.bearing ?? DEFAULT_CAMERA.bearing,
      essential: true,
    });
  }, [camera.bearing, camera.pitch]);

  // Use passed-in countries (with coordinates)
  const loadedCountries = data;

  // Get default styles & flag CSS class
  const { defaultMapStyles, flagClass } = useContentTooltipStyles();
  const mapStrings = useWorldMapStrings();

  const resetMapView = useCallback((): void => {
    if (!mapRef.current || loadedCountries.length === 0) return;

    const map = mapRef.current.getMap();
    map.setPitch(camera.pitch ?? DEFAULT_CAMERA.pitch);
    map.setBearing(camera.bearing ?? DEFAULT_CAMERA.bearing);

    if (loadedCountries.length === 1) {
      const [longitude, latitude] = loadedCountries[0].coordinates;
      map.flyTo({
        center: [longitude, latitude],
        zoom: SINGLE_MARKER_ZOOM,
        essential: true,
      });

      return;
    }

    const lons = loadedCountries.map((c) => c.coordinates[0]);
    const lats = loadedCountries.map((c) => c.coordinates[1]);
    map.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      { padding: fitPadding, maxZoom: MARKER_FIT_MAX_ZOOM },
    );
  }, [camera.bearing, camera.pitch, fitPadding, loadedCountries]);

  useEffect(() => resetMapView(), [resetMapView]);

  useEffect(() => (): void => searchAbortControllerRef.current?.abort(), []);

  const handleLocationSearch = useCallback(
    async (query: string): Promise<void> => {
      if (!locationSearch || !query.trim()) return;

      searchAbortControllerRef.current?.abort();
      const abortController = new AbortController();
      searchAbortControllerRef.current = abortController;
      setIsSearching(true);

      try {
        const result = await locationSearch.search(
          query,
          abortController.signal,
        );
        if (!result || abortController.signal.aborted) return;

        const searchCamera = locationSearch.camera ?? camera;

        mapRef.current?.getMap().flyTo({
          center: result.coordinates,
          zoom: result.zoom ?? locationSearch.zoom ?? LOCATION_SEARCH_ZOOM,
          pitch: searchCamera.pitch ?? DEFAULT_CAMERA.pitch,
          bearing: searchCamera.bearing ?? DEFAULT_CAMERA.bearing,
          essential: true,
        });
      } catch (error) {
        if (!abortController.signal.aborted) console.error(error);
      } finally {
        if (!abortController.signal.aborted) setIsSearching(false);
      }
    },
    [camera.bearing, camera.pitch, locationSearch],
  );

  const handleLocationSearchClear = useCallback((): void => {
    searchAbortControllerRef.current?.abort();
    setSearchValue("");
    setIsSearching(false);
    resetMapView();
  }, [resetMapView]);

  const handleMapClick = useCallback(
    (event: MapLayerMouseEvent): void => {
      onMapClick?.([event.lngLat.lng, event.lngLat.lat]);
    },
    [onMapClick],
  );

  const handleMapDoubleClick = useCallback(
    (event: MapLayerMouseEvent): void => {
      event.originalEvent.preventDefault();
      onMapClick?.([event.lngLat.lng, event.lngLat.lat]);
    },
    [onMapClick],
  );

  if (!cleanStyle) {
    return (
      <TypographyControl fontSize="s">
        {mapStrings.loadingMapStyle}
      </TypographyControl>
    );
  }

  return (
    <Stack
      direction="vertical"
      gap="s"
      width="100%"
      height="100%"
      className={className}
    >
      {typeof title === "string" ? (
        <TypographyControl fontSize="m" fontWeight="semibold">
          {title}
        </TypographyControl>
      ) : (
        title
      )}
      {typeof description === "string" ? (
        <TypographyControl fontSize="s">{description}</TypographyControl>
      ) : (
        description
      )}
      <Map
        ref={mapRef}
        initialViewState={{
          ...INITIAL_VIEW_STATE,
          pitch: camera.pitch ?? DEFAULT_CAMERA.pitch,
          bearing: camera.bearing ?? DEFAULT_CAMERA.bearing,
        }}
        style={{
          ...(style ?? defaultMapStyles),
          width: "100%",
          height: "100%",
          minHeight: 0,
          flex: 1,
        }}
        mapStyle={cleanStyle as unknown as StyleSpecification}
        pixelRatio={typeof window === "undefined" ? 1 : window.devicePixelRatio}
        cursor={onMapClick ? "pointer" : undefined}
        doubleClickZoom={false}
        dragRotate={camera.dragRotate ?? DEFAULT_CAMERA.dragRotate}
        onClick={handleMapClick}
        onDblClick={handleMapDoubleClick}
      >
        {locationSearch ? (
          <Stack className={searchOverlay}>
            <SearchControl
              value={searchValue}
              placeholder={locationSearch.placeholder}
              width="100%"
              size="medium"
              contentBefore={isSearching ? <Spinner size="tiny" /> : undefined}
              onChange={setSearchValue}
              onSearch={handleLocationSearch}
              onClear={handleLocationSearchClear}
            />
          </Stack>
        ) : null}
        <MapNavigation
          mapRef={mapRef}
          initialViewState={INITIAL_VIEW_STATE}
          onReset={handleLocationSearchClear}
        />
        {loadedCountries.map((country) => (
          <MapMarker
            key={country.id}
            longitude={country.coordinates[0]}
            latitude={country.coordinates[1]}
            anchor="center"
            onClick={
              onClick
                ? (event) => {
                    event.originalEvent.preventDefault();
                    event.originalEvent.stopPropagation();
                    onClick(country);
                  }
                : undefined
            }
          >
            <FlagMarker
              data={country}
              onClick={onClick}
              flagClass={flagClass}
              renderToolTip={renderToolTip}
              renderMarker={renderMarker}
            />
          </MapMarker>
        ))}
      </Map>
    </Stack>
  );
};

export default MaplibreWorldMap;
