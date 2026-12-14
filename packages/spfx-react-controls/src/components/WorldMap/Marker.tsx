import * as React from "react";

import { Card, Tooltip, tokens } from "@fluentui/react-components";

import { css } from "@emotion/css";
import { data } from "./data";
import { TypographyControl } from "../TypographyControl";

export interface MarkerProps {
  data: data;
  flagClass?: string;
  onClick?: (data: data) => void;
  renderToolTip?: (data: data) => React.ReactNode;
  renderMarker?: (data: data) => React.ReactNode;
}

const MARKER_WIDTH = "32px";
const MARKER_HEIGHT = "20px";

const flagStyle = css({
  width: MARKER_WIDTH,
  height: MARKER_HEIGHT,
  borderRadius: tokens.borderRadiusSmall,
  boxShadow: tokens.shadow4,
  border: `1px solid ${tokens.colorNeutralStroke2}`,
  display: "block",
  margin: "0 auto",
});

const markerButtonStyle = css({
  display: "block",
  padding: 0,
  backgroundColor: "transparent",
  border: 0,
  borderRadius: tokens.borderRadiusSmall,
  cursor: "pointer",
  lineHeight: 0,
  pointerEvents: "auto",
  touchAction: "manipulation",
  ":focus-visible": {
    outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
    outlineOffset: tokens.spacingHorizontalXXS,
  },
});

const staticMarkerStyle = css({
  display: "block",
  lineHeight: 0,
});

const cardStyle = css({
  minWidth: "120px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: tokens.spacingVerticalXS,
  padding: tokens.spacingVerticalM,
});

const countryNameStyle = css({
  textAlign: "center",
  marginTop: tokens.spacingVerticalXS,
});

const renderDefaultTooltip = (markerData: data): React.ReactNode => (
  <Card className={cardStyle}>
    <img src={markerData.imageUrl} alt="" className={flagStyle} />
    <TypographyControl
      fontSize="s"
      fontWeight="semibold"
      className={countryNameStyle}
    >
      {markerData.name}
    </TypographyControl>
  </Card>
);

const renderDefaultMarker = (
  markerData: data,
  flagClass?: string,
): React.ReactNode => (
  <img
    src={markerData.imageUrl}
    alt=""
    aria-hidden
    className={flagClass ? flagClass : flagStyle}
  />
);

export const Marker: React.FC<MarkerProps> = ({
  data,
  flagClass,
  onClick,
  renderToolTip,
  renderMarker,
}) => {
  const markerContent =
    renderMarker?.(data) ?? renderDefaultMarker(data, flagClass);
  const tooltipContent = renderToolTip?.(data) ?? renderDefaultTooltip(data);

  const handleMarkerClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>): void => {
      event.stopPropagation();
      onClick?.(data);
    },
    [data, onClick],
  );

  const handleMarkerMouseDown = React.useCallback(
    (
      event:
        | React.MouseEvent<HTMLButtonElement>
        | React.PointerEvent<HTMLButtonElement>,
    ): void => {
      event.stopPropagation();
    },
    [],
  );

  const handleMarkerDoubleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>): void => {
      event.preventDefault();
      event.stopPropagation();
      onClick?.(data);
    },
    [data, onClick],
  );

  return (
    <Tooltip
      relationship="label"
      content={<>{tooltipContent}</>}
      withArrow
      positioning="above"
    >
      {onClick ? (
        <button
          type="button"
          className={markerButtonStyle}
          aria-label={data.name}
          onPointerDown={handleMarkerMouseDown}
          onMouseDown={handleMarkerMouseDown}
          onClick={handleMarkerClick}
          onDoubleClick={handleMarkerDoubleClick}
        >
          {markerContent}
        </button>
      ) : (
        <span className={staticMarkerStyle} role="img" aria-label={data.name}>
          {markerContent}
        </span>
      )}
    </Tooltip>
  );
};

export default Marker;
