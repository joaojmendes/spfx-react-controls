import { getAvailableViewportHeight } from './useAvailableViewportHeight';

describe('getAvailableViewportHeight', () => {
  it('uses only the viewport space below the web part origin', () => {
    expect(getAvailableViewportHeight(156, 900)).toBe(744);
  });

  it('returns the full viewport when the web part starts above it', () => {
    expect(getAvailableViewportHeight(-40, 900)).toBe(900);
  });

  it('never returns a negative height', () => {
    expect(getAvailableViewportHeight(1200, 900)).toBe(0);
  });
});
