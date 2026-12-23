import React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import {
  FlexibleLayout,
  type IFlexibleLayoutItem,
} from '@spteck/spfx-react-controls/flexible-layout';

interface IWidgetItem {
  title: string;
  accent: string;
}

const items: IFlexibleLayoutItem<IWidgetItem>[] = [
  {
    id: 'hero',
    geometry: { x: 0, y: 0, width: 12, height: 4 },
    data: { title: 'Hero banner', accent: tokens.colorPaletteBlueBackground2 },
  },
  {
    id: 'stats',
    geometry: { x: 0, y: 4, width: 6, height: 5 },
    data: { title: 'Statistics', accent: tokens.colorPaletteTealBackground2 },
  },
  {
    id: 'calendar',
    geometry: { x: 6, y: 4, width: 6, height: 5 },
    data: { title: 'Calendar', accent: tokens.colorPaletteBerryBackground2 },
  },
  {
    id: 'tasks',
    geometry: { x: 0, y: 9, width: 4, height: 6 },
    data: { title: 'My tasks', accent: tokens.colorPaletteForestBackground2 },
  },
  {
    id: 'news',
    geometry: { x: 4, y: 9, width: 8, height: 6 },
    data: { title: 'News feed', accent: tokens.colorPalettePeachBackground2 },
  },
];

/**
 * Read mode: no editing chrome at any width. Narrow containers project the
 * canonical 12-column geometry deterministically (8/4/1) without rewriting
 * the canonical layout — shrink this section to see the stacking.
 */
export const FlexibleLayoutReadSample: React.FC = () => (
  <FlexibleLayout<IWidgetItem>
    items={items}
    editMode={false}
    renderItem={(item) => (
      <Card style={{ height: '100%', background: item.data.accent, overflow: 'auto' }}>
        <strong>{item.data.title}</strong>
      </Card>
    )}
  />
);