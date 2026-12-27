// Source-parity regression tests for the ported
// sharepoint-mega-menu@95de470e src/utils/workspaceMenuManagerUtils.ts.
// The only intentional difference: the factory functions receive the typed
// ISiteMegaMenuStrings bundle as a parameter instead of importing the private
// locale bundle; the default texts are the exact source meanings.
import { describe, expect, it } from 'vitest';
import { en } from '../../../localization/defaults/en';
import type { ISPFilePickerItem } from '../../SPFilePicker';
import {
  createAction,
  createKey,
  createLink,
  createMenuItem,
  createSection,
  getPickedImageUrl,
  getPickedUrl,
  removeArrayItem,
  toNumberOrUndefined,
  updateArrayItem,
} from './workspaceMenuManagerUtils';

const strings = en.siteMegaMenu;

describe('workspaceMenuManagerUtils', () => {
  describe('createKey', () => {
    it('prefixes the key and produces unique values', () => {
      const first = createKey('action');
      const second = createKey('action');

      expect(first.startsWith('action-')).toBe(true);
      expect(second.startsWith('action-')).toBe(true);
      expect(first).not.toBe(second);
    });
  });

  describe('getPickedUrl', () => {
    it('prefers a non-empty webUrl', () => {
      const item: ISPFilePickerItem = {
        id: '1',
        webUrl: 'https://contoso.sharepoint.com/sites/hr/Shared%20Documents/file.pdf',
        webDavUrl: 'https://contoso.sharepoint.com/personal/drive/file.pdf',
      };
      expect(getPickedUrl(item)).toBe(item.webUrl);
    });

    it('falls back to the webDavUrl when webUrl is missing or empty', () => {
      expect(getPickedUrl({ id: '1', webDavUrl: 'https://dav/file.pdf' })).toBe('https://dav/file.pdf');
      expect(getPickedUrl({ id: '1', webUrl: '', webDavUrl: 'https://dav/file.pdf' })).toBe('https://dav/file.pdf');
    });

    it('returns an empty string when neither URL is available', () => {
      expect(getPickedUrl({ id: '1' })).toBe('');
    });
  });

  describe('getPickedImageUrl', () => {
    it('prefers a non-empty webUrl', () => {
      const item: ISPFilePickerItem = {
        id: '1',
        webUrl: 'https://contoso.sharepoint.com/sites/hr/logo.png',
        '@sharePoint.endpoint': 'https://contoso.sharepoint.com',
        parentReference: { driveId: 'drive-id' },
      };
      expect(getPickedImageUrl(item)).toBe('https://contoso.sharepoint.com/sites/hr/logo.png');
    });

    it('builds the drive content URL when webUrl is unavailable', () => {
      const item: ISPFilePickerItem = {
        id: 'item-9',
        '@sharePoint.endpoint': 'https://contoso.sharepoint.com',
        parentReference: { driveId: 'drive-id' },
      };
      expect(getPickedImageUrl(item)).toBe(
        'https://contoso.sharepoint.com/drives/drive-id/items/item-9/content',
      );
    });

    it('returns an empty string when the drive context is incomplete', () => {
      expect(getPickedImageUrl({ id: '1' })).toBe('');
      expect(getPickedImageUrl({
        id: '1',
        '@sharePoint.endpoint': 'https://contoso.sharepoint.com',
      })).toBe('');
      expect(getPickedImageUrl({
        id: '1',
        parentReference: { driveId: 'drive-id' },
      })).toBe('');
    });
  });

  describe('factories', () => {
    it('createAction mirrors the source default action shape with localized text', () => {
      const action = createAction(strings);

      expect(action).toMatchObject({
        text: strings.WorkspaceMenuNewActionDefaultText,
        href: '',
        icon: 'fluent:cursor-click-20-regular',
        isAvailable: true,
        showIconOnly: false,
        buttonAppearance: 'secondary',
        shape: 'rounded',
      });
      expect(action.key.startsWith('action-')).toBe(true);
    });

    it('createLink uses the prefix and the localized default text', () => {
      const link = createLink('menu', strings);

      expect(link.key.startsWith('menu-')).toBe(true);
      expect(link.text).toBe(strings.WorkspaceMenuNewLinkDefaultText);
      expect(link.href).toBe('');
      expect(link.icon).toBe('fluent-mdl2:link');
    });

    it('createMenuItem extends the link shape with the menu default text and empty collections', () => {
      const item = createMenuItem(strings);

      expect(item.key.startsWith('menu-')).toBe(true);
      expect(item.text).toBe(strings.WorkspaceMenuNewMenuDefaultText);
      expect(item.href).toBe('');
      expect(item.icon).toBe('fluent-mdl2:link');
      expect(item.items).toEqual([]);
      expect(item.sections).toEqual([]);
    });

    it('createSection mirrors the source default section shape with localized text', () => {
      const section = createSection(strings);

      expect(section.key.startsWith('section-')).toBe(true);
      expect(section.title).toBe(strings.WorkspaceMenuNewSectionDefaultText);
      expect(section.description).toBe('');
      expect(section.items).toEqual([]);
    });
  });

  describe('toNumberOrUndefined', () => {
    it('parses finite numeric strings and preserves zero', () => {
      expect(toNumberOrUndefined('820')).toBe(820);
      expect(toNumberOrUndefined('0')).toBe(0);
      expect(toNumberOrUndefined('76.5')).toBe(76.5);
      expect(toNumberOrUndefined('')).toBe(0);
    });

    it('returns undefined for non-finite values', () => {
      expect(toNumberOrUndefined('abc')).toBeUndefined();
      // Number('Infinity') is Infinity, which Number.isFinite rejects.
      expect(toNumberOrUndefined('Infinity')).toBeUndefined();
    });
  });

  describe('updateArrayItem / removeArrayItem', () => {
    it('updates the item at the given index without mutating the source array', () => {
      const source = ['a', 'b', 'c'];
      const updated = updateArrayItem(source, 1, 'B');

      expect(updated).toEqual(['a', 'B', 'c']);
      expect(source).toEqual(['a', 'b', 'c']);
    });

    it('removes the item at the given index without mutating the source array', () => {
      const source = ['a', 'b', 'c'];
      const updated = removeArrayItem(source, 1);

      expect(updated).toEqual(['a', 'c']);
      expect(source).toEqual(['a', 'b', 'c']);
    });
  });
});