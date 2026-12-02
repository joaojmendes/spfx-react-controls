// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Editor } from '@tiptap/core';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TextControlImagePickerRenderProps } from './TextControlImagePicker.types';
import { TextControlImageUpload } from './TextControlImageUpload';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface EditorMock {
  editor: Editor;
  setImage: ReturnType<typeof vi.fn>;
}

const createEditorMock = (isEditable = true): EditorMock => {
  const run = vi.fn(() => true);
  const setImage = vi.fn(() => ({ run }));
  const focus = vi.fn(() => ({ setImage }));
  const chain = vi.fn(() => ({ focus }));

  return {
    editor: { isEditable, chain } as unknown as Editor,
    setImage,
  };
};

const mountedRoots: Root[] = [];

const renderImageUpload = async (element: React.ReactElement): Promise<void> => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  mountedRoots.push(root);

  await React.act(async () => {
    root.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
};

afterEach(async () => {
  await React.act(async () => {
    mountedRoots.splice(0).forEach((root) => root.unmount());
  });
  document.body.replaceChildren();
});

describe('TextControlImageUpload', () => {
  it('uses the local file picker by default and forwards the configured accept filter', async () => {
    const { editor } = createEditorMock();
    await renderImageUpload(
      <TextControlImageUpload
        editor={editor}
        editable
        options={{ accept: 'image/png,image/jpeg' }}
      />,
    );

    const input = document.querySelector<HTMLInputElement>('[data-text-control-local-image-picker]');
    const trigger = document.querySelector<HTMLButtonElement>('button[aria-label="Insert image"]');
    expect(input?.accept).toBe('image/png,image/jpeg');
    expect(trigger?.disabled).toBe(false);
  });

  it('replaces the local picker and inserts a URL result with normalized metadata', async () => {
    const { editor, setImage } = createEditorMock();
    let pickerProps: TextControlImagePickerRenderProps | undefined;

    await renderImageUpload(
      <TextControlImageUpload
        editor={editor}
        editable
        options={{ accept: 'image/webp' }}
        renderImagePicker={(props) => {
          pickerProps = props;
          return props.trigger;
        }}
      />,
    );

    expect(document.querySelector('[data-text-control-local-image-picker]')).toBeNull();
    expect(pickerProps?.accept).toBe('image/webp');
    expect(pickerProps?.disabled).toBe(false);
    expect(document.querySelector('button[aria-label="Insert image"]')).not.toBeNull();

    await React.act(async () => {
      pickerProps?.onPick({
        kind: 'url',
        src: '  https://contoso.example/image.png  ',
        alt: '  Accessible image  ',
        title: '   ',
      });
    });

    expect(setImage).toHaveBeenCalledWith({
      src: 'https://contoso.example/image.png',
      alt: 'Accessible image',
      title: undefined,
    });
  });

  it('routes a custom File result through onImageUpload before insertion', async () => {
    const { editor, setImage } = createEditorMock();
    const onImageUpload = vi.fn((file: File, insertImage: (src: string) => void) => {
      insertImage(`https://cdn.example/${file.name}`);
    });
    let pickerProps: TextControlImagePickerRenderProps | undefined;

    await renderImageUpload(
      <TextControlImageUpload
        editor={editor}
        editable
        onImageUpload={onImageUpload}
        renderImagePicker={(props) => {
          pickerProps = props;
          return props.trigger;
        }}
      />,
    );

    const file = new File(['image'], 'selected.png', { type: 'image/png' });
    await React.act(async () => {
      pickerProps?.onPick({ kind: 'file', file, alt: 'Uploaded image' });
    });

    expect(onImageUpload).toHaveBeenCalledWith(file, expect.any(Function));
    expect(setImage).toHaveBeenCalledWith({
      src: 'https://cdn.example/selected.png',
      alt: 'Uploaded image',
      title: undefined,
    });
  });

  it('inserts a local File result as a data URL when no uploader is supplied', async () => {
    const { editor, setImage } = createEditorMock();
    await renderImageUpload(<TextControlImageUpload editor={editor} editable />);

    const input = document.querySelector<HTMLInputElement>('[data-text-control-local-image-picker]');
    if (!input) throw new Error('Default local image input not found');
    const file = new File(['image'], 'local.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });

    await React.act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    expect(setImage).toHaveBeenCalledWith(expect.objectContaining({
      src: expect.stringMatching(/^data:image\/png;base64,/),
    }));
  });

  it('exposes a disabled trigger and rejects picker results when editing is disabled', async () => {
    const { editor, setImage } = createEditorMock(false);
    let pickerProps: TextControlImagePickerRenderProps | undefined;

    await renderImageUpload(
      <TextControlImageUpload
        editor={editor}
        editable={false}
        renderImagePicker={(props) => {
          pickerProps = props;
          return props.trigger;
        }}
      />,
    );

    expect(pickerProps?.disabled).toBe(true);
    expect(document.querySelector<HTMLButtonElement>('button[aria-label="Insert image"]')?.disabled).toBe(true);

    await React.act(async () => {
      pickerProps?.onPick({ kind: 'url', src: 'https://contoso.example/rejected.png' });
    });
    expect(setImage).not.toHaveBeenCalled();
  });
});
