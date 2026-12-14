import * as React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Field,
  SpinButton,
} from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { TextControlStartListAtDialogProps } from "./TextControlToolbarMenu.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export const TextControlStartListAtDialog: React.FC<
  TextControlStartListAtDialogProps
> = ({ open, initialValue, onApply, onOpenChange }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const [value, setValue] = React.useState(initialValue);

  React.useEffect(() => {
    if (open) setValue(initialValue);
  }, [initialValue, open]);

  const applyValue = (): void => {
    onApply(value);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(_, data) => onOpenChange(data.open)}>
      <DialogSurface className={styles.startListDialogSurface}>
        <DialogBody>
          <DialogTitle>
            <TypographyControl fontSize="l" fontWeight="semibold">
              {strings.startListAt}
            </TypographyControl>
          </DialogTitle>
          <DialogContent>
            <Stack gap="s">
              <Field
                label={
                  <TypographyControl fontSize="s">
                    {strings.startingNumber}
                  </TypographyControl>
                }
              >
                <SpinButton
                  value={value}
                  min={1}
                  step={1}
                  size="small"
                  aria-label={strings.startingNumber}
                  onInput={(event) => {
                    const nextValue = Number.parseInt(
                      event.currentTarget.value,
                      10,
                    );
                    if (Number.isInteger(nextValue))
                      setValue(Math.max(1, nextValue));
                  }}
                  onChange={(_, data) => {
                    if (typeof data.value === "number")
                      setValue(Math.max(1, Math.trunc(data.value)));
                  }}
                />
              </Field>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={() => onOpenChange(false)}>
              <TypographyControl fontSize="s">
                {strings.cancel}
              </TypographyControl>
            </Button>
            <Button appearance="primary" onClick={applyValue}>
              <TypographyControl fontSize="s">
                {strings.apply}
              </TypographyControl>
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

TextControlStartListAtDialog.displayName = "TextControlStartListAtDialog";
