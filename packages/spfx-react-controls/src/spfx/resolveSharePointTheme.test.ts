import { webDarkTheme } from '@fluentui/react-components';
import { describe, expect, it } from 'vitest';
import { resolveSharePointTheme } from './resolveSharePointTheme';

describe('resolveSharePointTheme', () => {
  it('uses the SPFx v9 theme without replacing it', () => {
    expect(resolveSharePointTheme(webDarkTheme)).toBe(webDarkTheme);
  });

  it('converts a legacy SPFx v8 palette to Fluent UI v9 tokens', () => {
    const theme = resolveSharePointTheme(undefined, {
      palette: {
        themePrimary: '#8764b8',
        themeDarkAlt: '#744da9',
        themeDark: '#5c2d91',
        themeDarker: '#401b6c',
      },
    });

    expect(theme.colorBrandBackground).toBe('#8764b8');
    expect(theme.colorBrandBackgroundHover).toBe('#744da9');
    expect(theme.colorBrandBackground4Static).toBe('#401b6c');
  });

  it('completes a partial legacy theme before converting it', () => {
    const theme = resolveSharePointTheme(undefined, {
      palette: { themePrimary: '#008272' },
    });

    expect(theme.colorBrandBackground).toBe('#008272');
    expect(theme.shadow4).toBeTruthy();
    expect(theme.borderRadiusSmall).toBeTruthy();
  });
});
