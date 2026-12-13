import * as React from "react";

import {
  Text,
} from "@fluentui/react-components";
import { css } from "@emotion/css";
import { data } from "./data";
import { useWorldMapStrings } from '../../localization';

export interface CountryTooltipContentProps {
 data: data;
}

const stackStyles = css`
  min-width: 160px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
`;

const rowStyles = css`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const imageStyles = css`
  width: 32px;
  height: 20px;
  display: block; 
  border-radius: 4px;
  box-shadow: 0 0 3px rgba(0,0,0,0.12);
`;

const titleStyles = css`
  font-weight: 600;
  font-size: 1rem;
`;

const subTitleStyles = css`
  color: #7a7a7a;
  font-size: 0.92rem;
`;

export const TooltipContent: React.FC<CountryTooltipContentProps> = ({
  data,
}) => {
  const mapStrings = useWorldMapStrings();

  return (
    <div className={stackStyles}>
      <div className={rowStyles}>
        <img
          src={data.imageUrl}
          alt={mapStrings.flagAlt.replace('{0}', data.name)}
          className={imageStyles}
        />
        <Text className={titleStyles}>{data.name}</Text>
      </div>
      <div className={rowStyles}>
        <Text className={subTitleStyles}>{mapStrings.coordinates}</Text>
        <Text>{data.coordinates[1].toFixed(2)}° N</Text>
        <Text>{data.coordinates[0].toFixed(2)}° E</Text>
      </div>
    </div>
  );
};

export default TooltipContent;
