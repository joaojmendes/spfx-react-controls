import * as React from "react";
import {
  CircleStencil,
  Cropper,
  RectangleStencil,
} from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  MessageBar,
  MessageBarBody,
  Slider,
} from "@fluentui/react-components";
import {
  ArrowCounterclockwiseRegular,
  CheckmarkRegular,
  DismissRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { createCroppedImageFromCanvas } from "./createCroppedImage";
import { useRichTextEditorImageCrop } from "./useRichTextEditorImageCrop";
import { useRichTextEditorImageCropStyles } from "./useRichTextEditorImageCropStyles";
import type { IRichTextEditorImageCropDialogProps } from "./RichTextEditorImageCropDialog.types";
import type { IRichTextEditorImageCropOptions } from "./IRichTextEditorProps";
import { useRichTextEditorCropStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_OPTIONS: Required<
  Pick<
    IRichTextEditorImageCropOptions,
    | "aspect"
    | "cropShape"
    | "minZoom"
    | "maxZoom"
    | "initialRotation"
    | "outputType"
    | "outputQuality"
  >
> = {
  aspect: 4 / 3,
  cropShape: "rect",
  minZoom: 1,
  maxZoom: 3,
  initialRotation: 0,
  outputType: "image/png",
  outputQuality: 0.92,
};

export const RichTextEditorImageCropDialog: React.FC<
  IRichTextEditorImageCropDialogProps
> = ({ open, imageSrc, options, onCancel, onApply }) => {
  const styles = useRichTextEditorImageCropStyles();
  const strings = useRichTextEditorCropStrings();
  const cropOptions = { ...DEFAULT_OPTIONS, ...options };
  const cropState = useRichTextEditorImageCrop(
    open,
    imageSrc,
    cropOptions.initialRotation,
  );
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const Stencil =
    cropOptions.cropShape === "round" ? CircleStencil : RectangleStencil;
  const stencilProps =
    cropOptions.cropShape === "rect" && cropOptions.aspect
      ? { aspectRatio: cropOptions.aspect }
      : undefined;

  const handleApply = React.useCallback(async (): Promise<void> => {
    const croppedCanvas = cropState.getCroppedCanvas();
    if (!croppedCanvas) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const result = await createCroppedImageFromCanvas(
        croppedCanvas,
        cropOptions.outputType,
        Math.min(1, Math.max(0, cropOptions.outputQuality)),
        cropOptions.cropShape,
      );
      onApply(result);
    } catch (cropError) {
      setError(cropError instanceof Error ? cropError.message : strings.error);
    } finally {
      setIsProcessing(false);
    }
  }, [
    cropOptions.cropShape,
    cropOptions.outputQuality,
    cropOptions.outputType,
    cropState,
    onApply,
  ]);

  const handleOpenChange = React.useCallback(
    (_event: unknown, data: { open: boolean }): void => {
      if (!data.open && !isProcessing) {
        onCancel();
      }
    },
    [isProcessing, onCancel],
  );

  return (
    <Dialog open={open} modalType="modal" onOpenChange={handleOpenChange}>
      <DialogSurface className={styles.dialogSurface}>
        <DialogBody>
          <DialogTitle>{strings.title}</DialogTitle>
          <DialogContent>
            <Stack gap="m">
              <Stack className={styles.cropViewport}>
                {imageSrc && (
                  <Cropper
                    ref={cropState.cropperRef}
                    src={imageSrc}
                    className={styles.cropper}
                    stencilComponent={Stencil}
                    stencilProps={stencilProps}
                    defaultTransforms={{ rotate: cropOptions.initialRotation }}
                    onReady={cropState.handleCropReady}
                    onChange={cropState.handleCropChange}
                  />
                )}
              </Stack>

              <Stack gap="s" className={styles.controls}>
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <TypographyControl fontSize="s" block>
                    {strings.zoom}
                  </TypographyControl>
                  <Slider
                    value={cropState.zoom}
                    min={cropOptions.minZoom}
                    max={cropOptions.maxZoom}
                    step={0.1}
                    onChange={(_event, data) => cropState.setZoom(data.value)}
                    aria-label={strings.zoom}
                  />
                </Stack>
                <Stack direction="horizontal" gap="s" alignItems="center">
                  <TypographyControl fontSize="s" block>
                    {strings.rotation}
                  </TypographyControl>
                  <Slider
                    value={cropState.rotation}
                    min={-180}
                    max={180}
                    step={1}
                    onChange={(_event, data) =>
                      cropState.setRotation(data.value)
                    }
                    aria-label={strings.rotation}
                  />
                  <Button
                    appearance="subtle"
                    icon={<ArrowCounterclockwiseRegular />}
                    aria-label={strings.reset}
                    title={strings.reset}
                    onClick={cropState.reset}
                  />
                </Stack>
              </Stack>

              {error && (
                <MessageBar intent="error" className={styles.error}>
                  <MessageBarBody>{error}</MessageBarBody>
                </MessageBar>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              appearance="secondary"
              icon={<DismissRegular />}
              onClick={onCancel}
              disabled={isProcessing}
            >
              {strings.cancel}
            </Button>
            <Button
              appearance="primary"
              icon={<CheckmarkRegular />}
              onClick={handleApply}
              disabled={!cropState.isReady || isProcessing}
            >
              {isProcessing ? strings.processing : strings.applyCrop}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

RichTextEditorImageCropDialog.displayName = "RichTextEditorImageCropDialog";
