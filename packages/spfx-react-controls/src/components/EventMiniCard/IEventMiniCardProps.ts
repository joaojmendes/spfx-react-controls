import * as React from 'react';
import { IEventItem } from '../../models/IEventItem';

export interface IEventMiniCardProps {
  /** Event data to display */
  item: IEventItem;
  /** Click handler */
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;
  /** If provided, clicking opens this URL in a new tab */
  linkUrl?: string;
  /** Number of lines before the headline is truncated. Defaults to 1. */
  headlineLines?: number;
  /** Locale for date formatting (defaults to browser locale) */
  locale?: string;
  /** IANA timezone identifier (defaults to browser timezone) */
  timeZone?: string;
  /** Additional CSS class name */
  className?: string;
}
