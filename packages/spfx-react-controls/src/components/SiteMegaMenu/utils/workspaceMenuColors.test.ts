import { describe, expect, it } from 'vitest';
import { webLightTheme } from '@fluentui/react-components';
import {
  createWorkspaceMenuTheme,
  normalizeWorkspaceMenuBackgroundColor,
  resolveWorkspaceMenuColors,
} from './workspaceMenuColors';

describe('workspace menu colors', () => {
  it('normalizes opaque hexadecimal colors', () => {
    expect(normalizeWorkspaceMenuBackgroundColor('#ABC')).toBe('#aabbcc');
    expect(normalizeWorkspaceMenuBackgroundColor('#ABCDEF')).toBe('#abcdef');
  });

  it('rejects non-hexadecimal and transparent colors', () => {
    expect(normalizeWorkspaceMenuBackgroundColor('royalblue')).toBeUndefined();
    expect(normalizeWorkspaceMenuBackgroundColor('#ABCDEF80')).toBeUndefined();
  });

  it('keeps the theme colors when no custom background is configured', () => {
    const colors = resolveWorkspaceMenuColors(webLightTheme);

    expect(colors.isCustom).toBe(false);
    expect(colors.backgroundColor).toBe(webLightTheme.colorBrandBackground);
    expect(colors.breadcrumbColor).toBe(webLightTheme.colorBrandBackgroundSelected);
  });

  it('derives interactive and breadcrumb colors from a custom background', () => {
    const colors = resolveWorkspaceMenuColors(webLightTheme, '#0F6CBD');

    expect(colors.isCustom).toBe(true);
    expect(colors.backgroundColor).toBe('#0f6cbd');
    expect(colors.hoverColor).toBe('#0d5fa6');
    expect(colors.pressedColor).toBe('#0c5697');
    expect(colors.breadcrumbColor).toBe(colors.selectedColor);
    expect(colors.selectedColor).not.toBe(colors.backgroundColor);
    expect(colors.foregroundColor).toBe('#ffffff');
  });

  it('overrides the Fluent brand tokens only for a custom background', () => {
    const colors = resolveWorkspaceMenuColors(webLightTheme, '#0F6CBD');
    const theme = createWorkspaceMenuTheme(webLightTheme, colors);

    expect(theme?.colorBrandBackground).toBe('#0f6cbd');
    expect(theme?.colorBrandBackgroundSelected).toBe(colors.selectedColor);
    expect(theme?.colorNeutralForegroundOnBrand).toBe('#ffffff');
  });
});
