/* eslint-disable no-script-url */
import { describe, expect, it } from 'vitest';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import {
  assertWorkspaceMenuConfigUrlsAreSafe,
  resolveSafeWorkspaceMenuImageSource,
  resolveSafeWorkspaceMenuNavigationTarget,
  validateWorkspaceMenuConfigUrls,
  validateWorkspaceMenuImageSource,
  validateWorkspaceMenuNavigationTarget,
  WorkspaceMenuUrlValidationError,
} from './workspaceMenuUrlValidation';

describe('workspace menu URL validation', () => {
  describe('navigation targets', () => {
    it.each([
      'https://contoso.sharepoint.com/sites/hr',
      'http://intranet.contoso.test',
      '/sites/hr/SitePages/Home.aspx',
      './SitePages/Home.aspx',
      '../SitePages/Home.aspx',
      'SitePages/Home.aspx',
      '?view=compact',
      '#policies',
      'mailto:help@contoso.com',
      'tel:+351210000000',
    ])('accepts %s', (target) => {
      expect(validateWorkspaceMenuNavigationTarget(target)).toEqual({
        isValid: true,
        normalizedValue: target,
      });
    });

    it('trims a safe target before returning it', () => {
      expect(resolveSafeWorkspaceMenuNavigationTarget('  /sites/hr  ')).toBe('/sites/hr');
    });

    it.each([
      'javascript:alert(document.domain)',
      'JaVaScRiPt:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
      'blob:https://contoso.sharepoint.com/id',
      '//evil.example/path',
      '\\\\evil.example\\path',
      'https://contoso.example/path\nnext',
      'https://[invalid',
    ])('rejects %s', (target) => {
      expect(validateWorkspaceMenuNavigationTarget(target).isValid).toBe(false);
      expect(resolveSafeWorkspaceMenuNavigationTarget(target)).toBeUndefined();
    });

    it('treats an empty target as an optional value', () => {
      expect(validateWorkspaceMenuNavigationTarget('  ')).toEqual({ isValid: true });
      expect(resolveSafeWorkspaceMenuNavigationTarget()).toBeUndefined();
    });
  });

  describe('image sources', () => {
    it.each([
      'https://contoso.sharepoint.com/SiteAssets/logo.svg',
      'http://static.contoso.test/logo.png',
      '/sites/hr/SiteAssets/logo.png',
      './logo.webp',
    ])('accepts %s', (source) => {
      expect(validateWorkspaceMenuImageSource(source).isValid).toBe(true);
      expect(resolveSafeWorkspaceMenuImageSource(source)).toBe(source);
    });

    it.each([
      'data:image/svg+xml,<svg onload="alert(1)"/>',
      'javascript:alert(1)',
      'blob:https://contoso.sharepoint.com/id',
      'mailto:help@contoso.com',
      'tel:+351210000000',
      '//static.evil.example/logo.png',
    ])('rejects %s', (source) => {
      expect(validateWorkspaceMenuImageSource(source).isValid).toBe(false);
      expect(resolveSafeWorkspaceMenuImageSource(source)).toBeUndefined();
    });
  });

  describe('configuration validation', () => {
    const unsafeConfig: IWorkspaceMenuConfig = {
      brand: {
        image: { url: 'data:image/png;base64,unsafe' },
      },
      actions: [
        { key: 'action', text: 'Action', href: 'javascript:alert(1)' },
      ],
      tools: [
        {
          id: 'unsafe-tool',
          title: 'Unsafe tool',
          linkUrl: 'javascript:alert(1)',
          imageUrl: 'data:image/svg+xml,<svg onload="alert(1)"/>',
        },
      ],
      items: [
        {
          key: 'people',
          text: 'People',
          href: 'vbscript:msgbox(1)',
          image: { url: 'file:///logo.png' },
          items: [
            { key: 'direct', text: 'Direct', href: 'data:text/html,unsafe' },
          ],
          panelFooterButtons: [
            { key: 'footer', text: 'Footer', href: '//evil.example' },
          ],
          sections: [
            {
              key: 'section',
              title: 'Section',
              items: [
                { key: 'section-link', text: 'Section link', href: 'blob:https://example.com/id' },
              ],
            },
          ],
        },
      ],
    };

    it('reports every unsafe configured URL with its configuration path', () => {
      expect(validateWorkspaceMenuConfigUrls(unsafeConfig).map(({ path }) => path)).toEqual([
        'brand.image.url',
        'actions[0].href',
        'tools[0].linkUrl',
        'tools[0].imageUrl',
        'items[0].href',
        'items[0].image.url',
        'items[0].items[0].href',
        'items[0].panelFooterButtons[0].href',
        'items[0].sections[0].items[0].href',
      ]);
    });

    it('throws a typed error before an unsafe configuration is persisted', () => {
      expect(() => assertWorkspaceMenuConfigUrlsAreSafe(unsafeConfig)).toThrow(
        WorkspaceMenuUrlValidationError,
      );
    });

    it('allows a configuration containing safe absolute and relative URLs', () => {
      const safeConfig: IWorkspaceMenuConfig = {
        brand: { image: { url: '/SiteAssets/logo.png' } },
        actions: [{ key: 'support', text: 'Support', href: 'mailto:help@contoso.com' }],
        tools: [{ id: 'policies', title: 'Policies', linkUrl: '/policies', imageUrl: '/SiteAssets/policies.png' }],
        items: [{ key: 'home', text: 'Home', href: 'https://contoso.sharepoint.com/' }],
      };

      expect(validateWorkspaceMenuConfigUrls(safeConfig)).toEqual([]);
      expect(() => assertWorkspaceMenuConfigUrlsAreSafe(safeConfig)).not.toThrow();
    });
  });
});
