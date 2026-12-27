import * as React from "react";
import { Button, MessageBar, MessageBarBody } from "@fluentui/react-components";
import { ColorPicker } from "../ColorPicker/ColorPicker";
import { InputField } from "../InputField/InputField";
import { RenderDialog } from "../RenderDialog/RenderDialog";
import { Stack } from "../Stack/Stack";
import { createCustomTheme } from "../ThemeFoundation/createCustomTheme";
import { HEX_COLOR_PATTERN } from "../ThemeFoundation/themeRamp";
import {
  THEME_MANAGER_MAX_ID_LENGTH,
  THEME_MANAGER_MAX_NAME_LENGTH,
} from "../ThemeFoundation/themeFoundation.constants";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { useThemeManagerStrings } from "../../hooks/useLocalizationStrings";
import type { INewThemeDialogProps } from "./INewThemeDialogProps";

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

const DEFAULT_PRIMARY = "#0067B8";

/**
 * Local custom-theme authoring dialog (doc §14.5, T3): name, id, brand
 * seed (expanded through the official Fluent palette generator via the
 * shared `createCustomTheme` contract) — nothing is emitted until the
 * shared validation passes and the caller decides how to adopt the
 * definition.
 */
export const NewThemeDialog: React.FC<INewThemeDialogProps> = ({
  open,
  onClose,
  existingThemes,
  onCreate,
}) => {
  const strings = useThemeManagerStrings();
  const common = useCommonStrings();
  const [name, setName] = React.useState("");
  const [id, setId] = React.useState("");
  const [primary, setPrimary] = React.useState(DEFAULT_PRIMARY);
  const [error, setError] = React.useState<string | undefined>(undefined);

  // Reset the form every time the dialog opens.
  React.useEffect(() => {
    if (open) {
      setName("");
      setId("");
      setPrimary(DEFAULT_PRIMARY);
      setError(undefined);
    }
  }, [open]);

  const handleCreate = (): void => {
    if (name.trim().length < 1 || name.length > THEME_MANAGER_MAX_NAME_LENGTH) {
      setError(strings.invalidName);
      return;
    }
    if (!ID_PATTERN.test(id) || id.length > THEME_MANAGER_MAX_ID_LENGTH) {
      setError(strings.invalidId);
      return;
    }
    if (!HEX_COLOR_PATTERN.test(primary)) {
      setError(strings.invalidColor);
      return;
    }
    const result = createCustomTheme({ id, name, primary }, existingThemes);
    if (result.definition === undefined) {
      setError(result.error ?? strings.importFailed);
      return;
    }
    onCreate(result.definition);
    onClose();
  };

  return (
    <RenderDialog
      isOpen={open}
      dialogTitle={strings.newThemeTitle}
      onDismiss={() => onClose()}
      maxWidth={480}
      dialogActions={
        <>
          <Button onClick={onClose}>{common.cancel}</Button>
          <Button appearance="primary" onClick={handleCreate}>
            {strings.create}
          </Button>
        </>
      }
    >
      <Stack direction="vertical" gap="s">
        {error !== undefined && (
          <MessageBar intent="error">
            <MessageBarBody>{error}</MessageBarBody>
          </MessageBar>
        )}
        <InputField
          label={strings.themeName}
          value={name}
          maxLength={THEME_MANAGER_MAX_NAME_LENGTH}
          onChange={(value) => setName(String(value))}
          required
        />
        <InputField
          label={strings.themeId}
          value={id}
          maxLength={THEME_MANAGER_MAX_ID_LENGTH}
          onChange={(value) => setId(String(value))}
          hint="my-theme"
          required
        />
        <Stack direction="vertical" gap="xs">
          <span>{strings.primaryColor}</span>
          <ColorPicker.Compact color={primary} onChange={(result) => setPrimary(result.hex)} />
          <span>{strings.primaryColorHint}</span>
        </Stack>
      </Stack>
    </RenderDialog>
  );
};