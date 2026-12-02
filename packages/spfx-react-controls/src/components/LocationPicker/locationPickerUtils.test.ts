import { describe, expect, it } from 'vitest';
import {
  clampLocationCoordinates,
  createLocationValue,
  formatLocationCoordinates,
  getLocationDisplayText,
  getLocationZoomForBounds,
  getLocationSecondaryText,
  isSameLocation,
  normalizeLocationValue,
} from './locationPickerUtils';

describe('locationPickerUtils', () => {
  it('clamps coordinates into valid longitude/latitude ranges', () => {
    expect(clampLocationCoordinates([200, 100])).toEqual([180, 90]);
    expect(clampLocationCoordinates([-200, -100])).toEqual([-180, -90]);
    expect(clampLocationCoordinates([-9.1393, 38.7223])).toEqual([-9.1393, 38.7223]);
  });

  it('rejects malformed coordinates', () => {
    expect(clampLocationCoordinates(undefined)).toBeUndefined();
    expect(clampLocationCoordinates([Number.NaN, 10])).toBeUndefined();
    expect(clampLocationCoordinates([10, Number.POSITIVE_INFINITY])).toBeUndefined();
  });

  it('estimates useful zoom levels from geocoder bounds', () => {
    expect(getLocationZoomForBounds([2.25, 48.75, 2.45, 48.95])).toBe(10);
    expect(getLocationZoomForBounds([-10, 35, 5, 50])).toBe(4);
    expect(getLocationZoomForBounds([2.3, 48.8, 2.3, 48.8])).toBe(15);
  });

  it('formats coordinates latitude first', () => {
    expect(formatLocationCoordinates([2.29448, 48.85837])).toBe('48.85837, 2.29448');
    expect(formatLocationCoordinates([2.29448, 48.85837], 2)).toBe('48.86, 2.29');
    expect(formatLocationCoordinates(undefined)).toBe('');
  });

  it('compares locations at the requested precision', () => {
    expect(isSameLocation([2.294481, 48.858371], [2.294482, 48.858372])).toBe(true);
    expect(isSameLocation([2.294481, 48.858371], [2.294482, 48.858372], 6)).toBe(false);
    expect(isSameLocation(undefined, undefined)).toBe(true);
    expect(isSameLocation([1, 1], undefined)).toBe(false);
  });

  it('drops an address without a formatted line', () => {
    const value = createLocationValue([2.29448, 48.85837], { formatted: '' }, 15);

    expect(value).toEqual({ coordinates: [2.29448, 48.85837], zoom: 15 });
  });

  it('keeps a formatted address and zoom', () => {
    const value = createLocationValue(
      [2.29448, 48.85837],
      { formatted: '5 Avenue Anatole France, Paris', city: 'Paris' },
      15,
    );

    expect(value?.address?.city).toBe('Paris');
    expect(value?.zoom).toBe(15);
  });

  it('normalizes host supplied values', () => {
    expect(normalizeLocationValue(undefined)).toBeUndefined();
    expect(normalizeLocationValue({ coordinates: [Number.NaN, 0] })).toBeUndefined();
    expect(normalizeLocationValue({ coordinates: [2.29448, 48.85837] })).toEqual({
      coordinates: [2.29448, 48.85837],
    });
  });

  it('prefers the formatted address for display and falls back to coordinates', () => {
    expect(
      getLocationDisplayText({
        coordinates: [2.29448, 48.85837],
        address: { formatted: 'Eiffel Tower, Paris' },
      }),
    ).toBe('Eiffel Tower, Paris');

    expect(getLocationDisplayText({ coordinates: [2.29448, 48.85837] })).toBe(
      '48.85837, 2.29448',
    );
    expect(getLocationDisplayText(undefined)).toBe('');
  });

  it('builds a secondary line that differs from the formatted address', () => {
    // The joined parts duplicate `formatted`, so nothing extra is shown.
    expect(
      getLocationSecondaryText({
        formatted: '5 Avenue Anatole France, 75007, Paris, France',
        houseNumber: '5',
        street: 'Avenue Anatole France',
        postalCode: '75007',
        city: 'Paris',
        country: 'France',
      }),
    ).toBe('');

    expect(
      getLocationSecondaryText({
        formatted: '5 Avenue Anatole France, 75007, Paris, France',
        city: 'Paris',
      }),
    ).toBe('Paris');

    expect(getLocationSecondaryText(undefined)).toBe('');
  });
});
