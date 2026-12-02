import React from "react";
import { data } from "./data";

/** Props for the world map component. */

export type MapCoordinates = [longitude: number, latitude: number];

export interface MapCameraOptions {
  pitch?: number;
  bearing?: number;
  dragRotate?: boolean;
}

export interface MapLocationSearchResult {
  coordinates: MapCoordinates;
  zoom?: number;
}

export interface MapLocationSearchOptions {
  search: (
    query: string,
    signal: AbortSignal,
  ) => Promise<MapLocationSearchResult | undefined>;
  placeholder?: string;
  zoom?: number;
  camera?: MapCameraOptions;
}

export interface MaplibreWorldMapProps {
  data: data[];
  onClick?: (c: data) => void;
  onMapClick?: (coordinates: MapCoordinates) => void;
  mapStyleUrl?: string;
  style?: React.CSSProperties;
  fitPadding?: number;
  camera?: MapCameraOptions;
  locationSearch?: MapLocationSearchOptions;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  className?: string;
  renderToolTip?: (c: data) => React.ReactNode;
  renderMarker?: (c: data) => React.ReactNode;
}
