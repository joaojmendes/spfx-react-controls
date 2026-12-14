import * as React from "react";
import type { Editor } from "@tiptap/core";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Input,
} from "@fluentui/react-components";
import { DismissRegular, LinkRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useTextControlStyles } from "./useTextControlStyles";
import { insertLink, isSafeLink } from "./textControlHelpers";
import type { TextControlLinkOptions } from "./TextControl.types";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlLinkDialogProps {
  open: boolean;
  editor: Editor;
  options?: TextControlLinkOptions;
  onClose: () => void;
}

export const TextControlLinkDialog: React.FC<TextControlLinkDialogProps> = ({
  open,
  editor,
  options,
  onClose,
}) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const [href, setHref] = React.useState("");
  const [text, setText] = React.useState("");
  const [targetBlank, setTargetBlank] = React.useState(
    options?.defaultTarget === "_blank",
  );
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const attributes = editor.getAttributes("link");
    setHref(typeof attributes.href === "string" ? attributes.href : "");
    setText(
      editor.state.doc.textBetween(
        editor.state.selection.from,
        editor.state.selection.to,
        " ",
      ),
    );
    setTargetBlank(
      attributes.target === "_blank" || options?.defaultTarget === "_blank",
    );
    setError(null);
  }, [editor, open, options?.defaultTarget]);

  const handleSave = (): void => {
    if (
      !isSafeLink(href) ||
      (options?.allowExternalLinks === false && /^https?:/i.test(href))
    ) {
      setError(strings.validLinkAddress);
      return;
    }
    insertLink(editor, href, text, targetBlank ? "_blank" : "_self");
    onClose();
  };

  return (
    <Dialog
      open={open}
      modalType="modal"
      onOpenChange={(_, data) => !data.open && onClose()}
    >
      <DialogSurface className={styles.linkDialog}>
        <DialogBody>
          <DialogTitle>{strings.link}</DialogTitle>
          <DialogContent>
            <Stack direction="vertical" gap="s">
              <Input
                autoFocus
                type="url"
                value={href}
                placeholder="https://example.com"
                aria-label={strings.linkAddress}
                onChange={(_, data) => setHref(data.value)}
                onKeyDown={(event) => event.key === "Enter" && handleSave()}
              />
              <Input
                value={text}
                placeholder={strings.textToDisplay}
                aria-label={strings.textToDisplay}
                onChange={(_, data) => setText(data.value)}
              />
              <Checkbox
                label={strings.openInNewTab}
                checked={targetBlank}
                onChange={(_, data) => setTargetBlank(Boolean(data.checked))}
              />
              {error && (
                <Stack role="alert">
                  <TypographyControl color="danger">{error}</TypographyControl>
                </Stack>
              )}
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
              icon={<LinkRegular />}
              onClick={handleSave}
            >
              {strings.save}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

TextControlLinkDialog.displayName = "TextControlLinkDialog";
