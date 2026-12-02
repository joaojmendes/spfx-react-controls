import * as React from 'react';

import {
  ArrowReset24Regular,
  ZoomIn24Regular,
  ZoomOut24Regular,
} from '@fluentui/react-icons';
import {
  Button,
  Tooltip,
  shorthands,
  tokens,
} from '@fluentui/react-components';

import { MapRef } from 'react-map-gl/maplibre';
import { css } from '@emotion/css';
import { useWorldMapStrings } from '../../localization';

export interface MapNavigationProps {
  mapRef: React.RefObject<MapRef>;
  initialViewState?: { longitude: number; latitude: number; zoom: number };
  vertical?: boolean;
  onReset?: () => void;
}

const navStyle = css`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  background:  ${tokens.colorNeutralBackground1};
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  padding: 4px;
  display: flex;
  gap: 8px;
`;

const navStyleVertical = css`
  flex-direction: column;
`;

const buttonStyle = css`
  min-width: 32px;
  min-height: 32px;
  ${shorthands.padding('4px')}
`;

export const MapNavigation: React.FC<MapNavigationProps> = ({
  mapRef,
  initialViewState = { longitude: 0, latitude: 20, zoom: 1 },
  vertical = true,
  onReset,
}) => {
  const handleZoomIn = React.useCallback((): void => {
    mapRef.current?.getMap().zoomIn();
  }, [mapRef]);
  const handleZoomOut = React.useCallback((): void => {
    mapRef.current?.getMap().zoomOut();
  }, [mapRef]);
  const handleReset = React.useCallback((): void => {
    if (onReset) {
      onReset();
      return;
    }
    mapRef.current?.flyTo({
      center: [initialViewState.longitude, initialViewState.latitude],
      zoom: initialViewState.zoom,
      essential: true,
    });
  }, [initialViewState, mapRef, onReset]);

  const mapStrings = useWorldMapStrings();

  return (
    <div className={vertical ? `${navStyle} ${navStyleVertical}` : navStyle}>
      <Tooltip content={mapStrings.zoomIn} relationship="label">
        <Button
          appearance="subtle"
          icon={<ZoomIn24Regular />}
          aria-label={mapStrings.zoomIn}
          className={buttonStyle}
          onClick={handleZoomIn}
        />
      </Tooltip>
      <Tooltip content={mapStrings.zoomOut} relationship="label">
        <Button
          appearance="subtle"
          icon={<ZoomOut24Regular />}
          aria-label={mapStrings.zoomOut}
          className={buttonStyle}
          onClick={handleZoomOut}
        />
      </Tooltip>
      <Tooltip content={mapStrings.resetMap} relationship="label">
        <Button
          appearance="subtle"
          icon={<ArrowReset24Regular />}
          aria-label={mapStrings.reset}
          className={buttonStyle}
          onClick={handleReset}
        />
      </Tooltip>
    </div>
  );
};

export default MapNavigation;
