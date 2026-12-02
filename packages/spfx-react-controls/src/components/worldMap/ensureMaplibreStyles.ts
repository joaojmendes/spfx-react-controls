import maplibreCss from "maplibre-gl/dist/maplibre-gl.css?inline";

const MAPLIBRE_STYLE_ID = "spteck-react-controls-maplibre-styles";

export const ensureMaplibreStyles = (targetDocument?: Document): void => {
  const doc = targetDocument ?? (typeof document !== "undefined" ? document : undefined);

  if (!doc || doc.getElementById(MAPLIBRE_STYLE_ID)) {
    return;
  }

  const styleElement = doc.createElement("style");
  styleElement.id = MAPLIBRE_STYLE_ID;
  styleElement.textContent = maplibreCss;
  doc.head.appendChild(styleElement);
};

export default ensureMaplibreStyles;
