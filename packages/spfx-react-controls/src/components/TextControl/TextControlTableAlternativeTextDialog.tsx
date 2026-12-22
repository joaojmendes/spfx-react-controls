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
  Textarea,
} from "@fluentui/react-components";
import { DismissRegular, SaveRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { applyTextControlTableAlternativeText } from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export type { TextControlTableAlternativeTextDialogProps } from './ITextControlTableAlternativeTextDialogProps';
import type { TextControlTableAlternativeTextDialogProps } from './ITextControlTableAlternativeTextDialogProps';

export const TextControlTableAlternativeTextDialog: React.FC<
  TextControlTableAlternativeTextDialogProps
> = ({ editor, open, value, onClose }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const [alternativeText, setAlternativeText] = React.useState(value);

  React.useEffect(() => {
    if (open) setAlternativeText(value);
  }, [open, value]);

  const saveAlternativeText = (): void => {
    applyTextControlTableAlternativeText(editor, alternativeText);
    onClose();
  };

  return (
    <Dialog
      open={open}
      modalType="modal"
      onOpenChange={(_, data) => !data.open && onClose()}
    >
      <DialogSurface className={styles.tableAlternativeTextDialog}>
        <DialogBody>
          <DialogTitle>{strings.tableAlternativeText}</DialogTitle>
          <DialogContent>
            <Stack direction="vertical" gap="s">
              <TypographyControl fontSize="s">
                {strings.tableAlternativeTextDescription}
              </TypographyControl>
              <Field label={strings.description}>
                <Textarea
                  autoFocus
                  resize="vertical"
                  value={alternativeText}
                  aria-label={strings.tableAlternativeText}
                  onChange={(_, data) => setAlternativeText(data.value)}
                />
              </Field>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              appearance="secondary"
              icon={<DismissRegular />}
              onClick={onClose}
            >
              {strings.cancel}
            </Button>
            <Button
              appearance="primary"
              icon={<SaveRegular />}
              onClick={saveAlternativeText}
            >
              {strings.save}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

TextControlTableAlternativeTextDialog.displayName =
  "TextControlTableAlternativeTextDialog";
