import * as React from 'react';
import { NewsTrendingFeed } from '../../NewsTrendingFeed';
import { INewsFeedLayoutProps } from '../INewsFeedProps';

/**
 * Trending layout — wraps the `NewsTrendingFeed` widget as a NewsFeed layout.
 *
 * Renders a titled card with a ranked list of compact news items (thumbnail,
 * category, headline) separated by inset dividers.
 *
 * Best for sidebars, dashboards, and "what's popular" panels.
 */
export const NewsFeedTrending: React.FC<INewsFeedLayoutProps> = ({
  items,
  locale,
  timeZone,
  height,
}) => (
  <NewsTrendingFeed
    items={items}
    locale={locale}
    timeZone={timeZone}
    imageSize={72}
    height={height}
  />
);
