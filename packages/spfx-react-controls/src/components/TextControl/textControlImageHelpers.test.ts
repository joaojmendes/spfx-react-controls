// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import {
  getTextControlImageAttributes,
  readTextControlImageFileAsDataUrl,
} from './textControlImageHelpers';

describe('textControlImageHelpers', () => {
  it('rejects an empty image source', () => {
    expect(getTextControlImageAttributes({ kind: 'url', src: 'ignored' }, '   ')).toBeNull();
  });

  it('normalizes optional image metadata', () => {
    expect(getTextControlImageAttributes({
      kind: 'url',
      src: 'ignored',
      alt: '  Description  ',
      title: '  Image title  ',
    }, '  https://contoso.example/image.png  ')).toEqual({
      src: 'https://contoso.example/image.png',
      alt: 'Description',
      title: 'Image title',
    });
  });

  it('reads a File as a data URL', async () => {
    const result = await readTextControlImageFileAsDataUrl(
      new File(['image'], 'image.png', { type: 'image/png' }),
    );
    expect(result).toMatch(/^data:image\/png;base64,/);
  });
});
