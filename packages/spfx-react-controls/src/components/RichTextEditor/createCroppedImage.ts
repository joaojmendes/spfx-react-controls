import type {
  RichTextEditorImageCropShape,
  RichTextEditorImageOutputType,
} from './IRichTextEditorProps';

interface ICropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ICroppedImageResult {
  file: File;
  dataUrl: string;
}

const MIME_EXTENSION: Record<RichTextEditorImageOutputType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const loadImage = (source: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error('The selected image could not be loaded.'));
  if (!source.startsWith('blob:') && !source.startsWith('data:')) {
    image.crossOrigin = 'anonymous';
  }
  image.src = source;
});

const getRotatedSize = (width: number, height: number, rotation: number): { width: number; height: number } => {
  const rotationRadians = (rotation * Math.PI) / 180;
  return {
    width: Math.abs(Math.cos(rotationRadians) * width) + Math.abs(Math.sin(rotationRadians) * height),
    height: Math.abs(Math.sin(rotationRadians) * width) + Math.abs(Math.cos(rotationRadians) * height),
  };
};

const canvasToBlob = (canvas: HTMLCanvasElement, type: RichTextEditorImageOutputType, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('The cropped image could not be generated.'));
      }
    }, type, quality);
  });

const blobToDataUrl = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      resolve(reader.result);
    } else {
      reject(new Error('The cropped image preview could not be generated.'));
    }
  };
  reader.onerror = () => reject(new Error('The cropped image preview could not be generated.'));
  reader.readAsDataURL(blob);
});

export const createCroppedImage = async (
  source: string,
  crop: ICropArea,
  rotation: number,
  outputType: RichTextEditorImageOutputType,
  outputQuality: number,
  cropShape: RichTextEditorImageCropShape = 'rect',
): Promise<ICroppedImageResult> => {
  const image = await loadImage(source);
  const rotatedSize = getRotatedSize(image.naturalWidth, image.naturalHeight, rotation);
  const rotatedCanvas = document.createElement('canvas');
  const rotatedContext = rotatedCanvas.getContext('2d');

  if (!rotatedContext) {
    throw new Error('The browser could not create an image canvas.');
  }

  rotatedCanvas.width = rotatedSize.width;
  rotatedCanvas.height = rotatedSize.height;
  rotatedContext.translate(rotatedSize.width / 2, rotatedSize.height / 2);
  rotatedContext.rotate((rotation * Math.PI) / 180);
  rotatedContext.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);

  const croppedCanvas = document.createElement('canvas');
  const croppedContext = croppedCanvas.getContext('2d');

  if (!croppedContext) {
    throw new Error('The browser could not create an image canvas.');
  }

  croppedCanvas.width = crop.width;
  croppedCanvas.height = crop.height;
  if (cropShape === 'round') {
    croppedContext.beginPath();
    croppedContext.ellipse(
      crop.width / 2,
      crop.height / 2,
      crop.width / 2,
      crop.height / 2,
      0,
      0,
      Math.PI * 2,
    );
    croppedContext.clip();
  }
  croppedContext.drawImage(
    rotatedCanvas,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  );

  const blob = await canvasToBlob(croppedCanvas, outputType, outputQuality);
  const dataUrl = await blobToDataUrl(blob);
  const fileName = `cropped-image.${MIME_EXTENSION[outputType]}`;

  return {
    file: new File([blob], fileName, { type: outputType }),
    dataUrl,
  };
};

/**
 * Encodes the canvas produced by react-advanced-cropper and applies the
 * optional round mask before creating the public File/data URL result.
 */
export const createCroppedImageFromCanvas = async (
  sourceCanvas: HTMLCanvasElement,
  outputType: RichTextEditorImageOutputType,
  outputQuality: number,
  cropShape: RichTextEditorImageCropShape = 'rect',
): Promise<ICroppedImageResult> => {
  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = sourceCanvas.width;
  outputCanvas.height = sourceCanvas.height;
  const outputContext = outputCanvas.getContext('2d');

  if (!outputContext) {
    throw new Error('The browser could not create an image canvas.');
  }

  outputContext.imageSmoothingEnabled = true;
  outputContext.imageSmoothingQuality = 'high';
  if (cropShape === 'round') {
    outputContext.beginPath();
    outputContext.ellipse(
      outputCanvas.width / 2,
      outputCanvas.height / 2,
      outputCanvas.width / 2,
      outputCanvas.height / 2,
      0,
      0,
      Math.PI * 2,
    );
    outputContext.clip();
  }
  outputContext.drawImage(sourceCanvas, 0, 0);

  const blob = await canvasToBlob(outputCanvas, outputType, outputQuality);
  const dataUrl = await blobToDataUrl(blob);
  const fileName = `cropped-image.${MIME_EXTENSION[outputType]}`;

  return {
    file: new File([blob], fileName, { type: outputType }),
    dataUrl,
  };
};
