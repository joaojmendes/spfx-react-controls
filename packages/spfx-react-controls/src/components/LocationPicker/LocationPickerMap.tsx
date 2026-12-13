import * as React from "react";
import { useCallback, useEffect, useRef } from "react";
import Map, { MapRef, Marker as MapMarker } from "react-map-gl/maplibre";
import type {
  MapLayerMouseEvent,
  MarkerDragEvent,
} from "react-map-gl/maplibre";
import type { StyleSpecification } from "maplibre-gl";
import { Spinner } from "@fluentui/react-components";

import { ensureMaplibreStyles } from "../WorldMap/ensureMaplibreStyles";
import MapNavigation from "../WorldMap/MapNavigation";
import { useCleanMapStyle } from "../WorldMap/useCleanMapStyle";
import { useLocationPickerStrings } from "../../hooks/useLocalizationStrings";
import type {
  ILocationSuggestion,
  LocationCoordinates,
} from "./ILocationPickerProps";
import { useLocationPickerStyles } from "./useLocationPickerStyles";

/** Props for the internal map surface used by the LocationPicker. */
export interface ILocationPickerMapProps {
  /** Current draft position, or `undefined` when nothing is picked yet. */
  coordinates?: LocationCoordinates;
  /** Map style URL. */
  mapStyleUrl: string;
  /** Center used when `coordinates` is undefined. */
  initialCenter: LocationCoordinates;
  /** Zoom used when `coordinates` is undefined. */
  initialZoom: number;
  /** Zoom applied when the user picks a point. */
  selectionZoom: number;
  /** Restored zoom for an existing value. */
  selectedZoom?: number;
  /** Search-result bounds used to frame the selected place. */
  bounds?: ILocationSuggestion["bbox"];
  /** Height of the map surface. */
  height: number | string;
  /** Disables click and drag interactions. */
  disabled?: boolean;
  /** Called with the new position after a click or a marker drag. */
  onPick: (coordinates: LocationCoordinates) => void;
}

const DEFAULT_CAMERA = { pitch: 0, bearing: 0, dragRotate: false } as const;
const MAP_BOUNDS_PADDING = 40;

/**
 * MapLibre surface for the LocationPicker.
 *
 * Clicking the map or dragging the pin reports a new position through
 * `onPick`. The component is intentionally presentational: it never owns the
 * selection, so the picker can keep a draft until the user confirms.
 */
export const LocationPickerMap: React.FC<ILocationPickerMapProps> = ({
  coordinates,
  mapStyleUrl,
  initialCenter,
  initialZoom,
  selectionZoom,
  selectedZoom,
  bounds,
  height,
  disabled = false,
  onPick,
}) => {
  ensureMaplibreStyles();

  const strings = useLocationPickerStrings();
  const styles = useLocationPickerStyles();
  const mapRef = useRef<MapRef>(null);
  const cleanStyle = useCleanMapStyle(mapStyleUrl);

  // `initialViewState` is uncontrolled, so the first render's values are
  // captured once and later prop changes are handled by the effect below.
  const initialViewStateRef = useRef({
    longitude: coordinates?.[0] ?? initialCenter[0],
    latitude: coordinates?.[1] ?? initialCenter[1],
    zoom: coordinates ? (selectedZoom ?? selectionZoom) : initialZoom,
    pitch: DEFAULT_CAMERA.pitch,
    bearing: DEFAULT_CAMERA.bearing,
  });
  const initialViewState = initialViewStateRef.current;

  // Keep the map in sync when the selection changes from outside the map
  // (search result, reset, or a new committed value).
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !coordinates) return;

    if (bounds) {
      map.fitBounds(
        [
          [bounds[0], bounds[1]],
          [bounds[2], bounds[3]],
        ],
        {
          padding: MAP_BOUNDS_PADDING,
          maxZoom: selectedZoom ?? selectionZoom,
          essential: true,
        },
      );
      return;
    }

    map.easeTo({
      center: coordinates,
      zoom: selectedZoom ?? selectionZoom,
      essential: true,
    });
  }, [bounds, coordinates, selectedZoom, selectionZoom]);

  const handleMapClick = useCallback(
    (event: MapLayerMouseEvent): void => {
      if (disabled) return;
      onPick([event.lngLat.lng, event.lngLat.lat]);
    },
    [disabled, onPick],
  );

  const handleMapDoubleClick = useCallback(
    (event: MapLayerMouseEvent): void => {
      event.originalEvent.preventDefault();
      if (disabled) return;
      onPick([event.lngLat.lng, event.lngLat.lat]);
    },
    [disabled, onPick],
  );

  const handleDragEnd = useCallback(
    (event: MarkerDragEvent): void => {
      if (disabled) return;
      onPick([event.lngLat.lng, event.lngLat.lat]);
    },
    [disabled, onPick],
  );

  const handleReset = useCallback((): void => {
    mapRef.current?.getMap().flyTo({
      center: initialCenter,
      zoom: initialZoom,
      essential: true,
    });
  }, [initialCenter, initialZoom]);

  if (!cleanStyle) {
    return (
      <div className={styles.status} style={{ height }}>
        <Spinner size="tiny" />
        <span>{strings.loadingMapStyle}</span>
      </div>
    );
  }

  return (
    <div className={styles.mapArea} style={{ height }}>
      <Map
        ref={mapRef}
        initialViewState={initialViewState}
        style={{ width: "100%", height: "100%" }}
        mapStyle={cleanStyle as unknown as StyleSpecification}
        pixelRatio={typeof window === "undefined" ? 1 : window.devicePixelRatio}
        cursor={disabled ? undefined : "crosshair"}
        doubleClickZoom={false}
        dragRotate={DEFAULT_CAMERA.dragRotate}
        onClick={handleMapClick}
        onDblClick={handleMapDoubleClick}
      >
        <MapNavigation
          mapRef={mapRef}
          initialViewState={{
            longitude: initialCenter[0],
            latitude: initialCenter[1],
            zoom: initialZoom,
          }}
          onReset={handleReset}
        />
        {coordinates ? (
          <MapMarker
            longitude={coordinates[0]}
            latitude={coordinates[1]}
            anchor="bottom"
            draggable={!disabled}
            onDragEnd={handleDragEnd}
          >
            <div
              className={styles.marker}
              role="img"
              aria-label={strings.markerLabel}
            >
              <span className={styles.markerPin} />
              <span className={styles.markerShadow} />
            </div>
          </MapMarker>
        ) : null}
      </Map>
    </div>
  );
};

export default LocationPickerMap;
