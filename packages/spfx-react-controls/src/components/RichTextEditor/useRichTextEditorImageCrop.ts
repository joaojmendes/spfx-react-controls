import * as React from 'react';
import type { CropperRef } from 'react-advanced-cropper';

export interface IRichTextEditorImageCropState {
  zoom: number;
  rotation: number;
  isReady: boolean;
}

export interface IUseRichTextEditorImageCropResult extends IRichTextEditorImageCropState {
  cropperRef: React.RefObject<CropperRef>;
  setZoom: (zoom: number) => void;
  setRotation: (rotation: number) => void;
  handleCropReady: (cropper: CropperRef) => void;
  handleCropChange: (cropper: CropperRef) => void;
  getCroppedCanvas: () => HTMLCanvasElement | null;
  reset: () => void;
}

export const useRichTextEditorImageCrop = (
  open: boolean,
  imageSrc: string,
  initialRotation: number,
): IUseRichTextEditorImageCropResult => {
  const [zoom, setZoom] = React.useState(1);
  const [rotation, setRotation] = React.useState(initialRotation);
  const [isReady, setIsReady] = React.useState(false);
  const cropperRef = React.useRef<CropperRef>(null);
  const zoomRef = React.useRef(1);
  const rotationRef = React.useRef(initialRotation);

  const updateZoom = React.useCallback((nextZoom: number): void => {
    const previousZoom = zoomRef.current;
    const scale = previousZoom > 0 ? nextZoom / previousZoom : 1;
    cropperRef.current?.zoomImage(scale, { immediately: true, transitions: false });
    zoomRef.current = nextZoom;
    setZoom(nextZoom);
  }, []);

  const updateRotation = React.useCallback((nextRotation: number): void => {
    const rotationDelta = nextRotation - rotationRef.current;
    cropperRef.current?.rotateImage(rotationDelta, { immediately: true, transitions: false });
    rotationRef.current = nextRotation;
    setRotation(nextRotation);
  }, []);

  const reset = React.useCallback((): void => {
    cropperRef.current?.reset();
    zoomRef.current = 1;
    rotationRef.current = initialRotation;
    setZoom(1);
    setRotation(initialRotation);
    setIsReady(Boolean(cropperRef.current?.isLoaded()));
  }, [initialRotation]);

  React.useEffect(() => {
    if (open && imageSrc) {
      reset();
    }
  }, [imageSrc, open, reset]);

  const handleCropReady = React.useCallback((cropper: CropperRef): void => {
    setIsReady(cropper.isLoaded());
  }, []);

  const handleCropChange = React.useCallback((cropper: CropperRef): void => {
    setIsReady(cropper.isLoaded());
  }, []);

  const getCroppedCanvas = React.useCallback((): HTMLCanvasElement | null => (
    cropperRef.current?.getCanvas({ imageSmoothingQuality: 'high' }) ?? null
  ), []);

  return {
    zoom,
    rotation,
    isReady,
    cropperRef,
    setZoom: updateZoom,
    setRotation: updateRotation,
    handleCropReady,
    handleCropChange,
    getCroppedCanvas,
    reset,
  };
};
