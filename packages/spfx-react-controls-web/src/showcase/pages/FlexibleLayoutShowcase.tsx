import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { FlexibleLayoutEditableSample } from '../samples/flexibleLayout/FlexibleLayoutEditableSample';
import { FlexibleLayoutReadSample } from '../samples/flexibleLayout/FlexibleLayoutReadSample';

export const FlexibleLayoutShowcase: React.FC = () => (
  <React.Fragment>
    <PageHeader
      title="FlexibleLayout"
      description="Generic controlled dashboard canvas on a 12-column grid: drag and resize widgets from explicit handles, snap previews with overlap rejection, deterministic responsive projection in read mode, and one committed change per gesture."
    />

    <ShowcaseSection
      title="Edit mode"
      description="Click a widget to select it. The drag handle moves it (or use arrow keys); the right, bottom and corner handles resize it. The preview snaps to grid units and turns red when the drop would overlap or leave the grid — an invalid drop reverts, Escape cancels, and only valid drops commit. Narrow widgets respect per-item min/max constraints."
      previewStyle={{ width: '100%' }}
    >
      <FlexibleLayoutEditableSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Read mode and responsive projection"
      description="No chrome, no gestures. The canonical 12-column geometry is the only persisted layout; narrow containers project it deterministically to 8/4/1 columns while keeping the reading order. Shrink the browser to see the stacking."
      previewStyle={{ width: '100%' }}
    >
      <FlexibleLayoutReadSample />
    </ShowcaseSection>
  </React.Fragment>
);