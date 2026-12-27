// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuBrandColorField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuBrandColorField -> SiteMegaMenuBrandColorField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
// - ColorPicker / ColorResult resolved from the sibling component of this
//   library (ColorPicker.Chrome verified identical to the legacy compound export).
import * as React from 'react';
import { Button, Tooltip } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { ChromeInputType, ColorPicker } from '../../ColorPicker';
import type { ColorResult } from '../../ColorPicker';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { useUtils } from '../hooks/useUtils';
import type { IWorkspaceMenuBrandColorFieldProps } from '../models/IWorkspaceMenuBrandColorFieldProps';
import { WORKSPACE_MENU_FIELD_ICONS } from './workspaceMenuFieldIcons';

const COLOR_PICKER_WIDTH = 240;

export const SiteMegaMenuBrandColorField: React.FC<IWorkspaceMenuBrandColorFieldProps> = ({
  color,
  theme,
  onChange,
  onReset,
  resetDisabled = false,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { colors } = useUtils();
  const pickerColor = colors.normalizeWorkspaceMenuBackgroundColor(color)
    ?? theme?.colorBrandBackground;

  const handleChange = React.useCallback((result: ColorResult): void => {
    const normalizedColor = colors.normalizeWorkspaceMenuBackgroundColor(result.hex);
    if (normalizedColor) onChange(normalizedColor);
  }, [colors, onChange]);

  return (
    <StackV2 direction="vertical" gap="xs" width={COLOR_PICKER_WIDTH}>
      <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between" gap="xs">
        <RenderLabel
          label={strings.WorkspaceMenuBackgroundColorLabel}
          icon={WORKSPACE_MENU_FIELD_ICONS.color}
        />
        <Tooltip content={strings.WorkspaceMenuResetBackgroundColorLabel} relationship="label">
          <Button
            appearance="primary"
            size="medium"
            icon={<Icon icon="fluent:arrow-reset-20-regular" width={18} height={18} />}
            aria-label={strings.WorkspaceMenuResetBackgroundColorLabel}
            disabled={resetDisabled}
            onClick={onReset}
          />
        </Tooltip>
      </StackV2>
      <ColorPicker.Chrome
        color={pickerColor}
        onChange={handleChange}
        width={COLOR_PICKER_WIDTH}
        showAlpha={false}
        showEditableInput
        showEyeDropper
        inputType={ChromeInputType.HEXA}
      />
    </StackV2>
  );
};

SiteMegaMenuBrandColorField.displayName = 'SiteMegaMenuBrandColorField';