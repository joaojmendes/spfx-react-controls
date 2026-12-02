import { describe, expect, it } from 'vitest';
import { calculateTextControlTableToolbarCoordinates } from './useTextControlTableToolbarPositioning';

describe('TextControl table-toolbar positioning', () => {
  it('places the toolbar immediately above the active table', () => {
    expect(calculateTextControlTableToolbarCoordinates(
      { height: 300, left: 180, top: 400, width: 700 },
      { height: 48, left: 0, top: 0, width: 600 },
      1_000,
    )).toEqual({ left: 180, top: 352 });
  });

  it('keeps the toolbar inside the control when the table is near the right edge', () => {
    expect(calculateTextControlTableToolbarCoordinates(
      { height: 300, left: 850, top: 400, width: 250 },
      { height: 48, left: 0, top: 0, width: 600 },
      1_000,
    )).toEqual({ left: 400, top: 352 });
  });
});
