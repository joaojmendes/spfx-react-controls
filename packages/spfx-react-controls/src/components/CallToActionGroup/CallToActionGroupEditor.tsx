// @refresh reset
import * as React from 'react';
import {
  Button,
  Checkbox,
  Dropdown,
  Field,
  Input,
  Option,
  useId,
} from '@fluentui/react-components';
import { EditRegular } from '@fluentui/react-icons';
import { Icon } from '@iconify/react';
import type {
  CallToActionAppearance,
  CallToActionSize,
  CallToActionType,
  ICallToActionItem,
} from './ICallToActionItem';
import type { ICallToActionGroupStrings } from '../../localization/ILibraryStrings';
import {
  useCallToActionGroupStyles,
} from './useCallToActionGroupStyles';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';
import {
  CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH,
  CALL_TO_ACTION_GROUP_MAX_URL_LENGTH,
  createCallToActionItemId,
  isSafeCallToActionUrl,
} from './CallToActionGroupValidation';
import { IconPicker } from '../IconPicker';

export interface ICallToActionGroupEditorProps {
  /** Localized editor strings. */
  strings: ICallToActionGroupStrings;
  /** Item being edited; omit to create a new item. */
  initialItem?: ICallToActionItem;
  /** Discards the form without emitting changes. */
  onCancel: () => void;
  /** Commits the edited item (host maps ids to authorized handlers). */
  onConfirm: (item: ICallToActionItem) => void;
}

const SIZES: CallToActionSize[] = ['small', 'medium', 'large'];
const APPEARANCES: CallToActionAppearance[] = [
  'primary',
  'secondary',
  'outline',
  'subtle',
  'transparent',
];

/**
 * Inline editor form for one CallToActionGroup item: label, type, Fluent
 * size/appearance (buttons only), destination URL with the shared protocol
 * allowlist (both types), new-window option, and an icon picked through the
 * library IconPicker (both types).
 *
 * A valid destination is required before saving: a safe URL for any type,
 * or — for buttons already bound to a host action — the preserved
 * `actionId`. The stable id and the host-owned `actionId` survive edits;
 * switching the action type clears button-only presentation on commit.
 * Never fires the host action.
 */
export const CallToActionGroupEditor: React.FC<ICallToActionGroupEditorProps> = ({
  strings,
  initialItem,
  onCancel,
  onConfirm,
}) => {
  const labelId = useId();
  const urlId = useId();
  const common = useCommonStrings();
  const styles = useCallToActionGroupStyles();

  const [label, setLabel] = React.useState(initialItem?.label ?? '');
  const [type, setType] = React.useState<CallToActionType>(
    initialItem?.type ?? 'button',
  );
  const [size, setSize] = React.useState<CallToActionSize>(
    initialItem?.size ?? 'medium',
  );
  const [appearance, setAppearance] = React.useState<CallToActionAppearance>(
    initialItem?.appearance ?? 'primary',
  );
  const [url, setUrl] = React.useState(initialItem?.url ?? '');
  const [openInNewWindow, setOpenInNewWindow] = React.useState(
    initialItem?.openInNewWindow ?? false,
  );
  const [icon, setIcon] = React.useState(initialItem?.icon ?? '');

  const trimmedLabel = label.trim();
  const trimmedUrl = url.trim();
  const labelInvalid =
    trimmedLabel === '' || trimmedLabel.length > CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH;
  // The same predicate the runtime sanitizer uses: invalid or oversized URLs
  // are rejected (never truncated).
  const urlInvalid =
    trimmedUrl !== '' && !isSafeCallToActionUrl(trimmedUrl);
  const hasButtonActionId =
    initialItem?.type === 'button' && Boolean(initialItem.actionId);
  // A destination is required: URL for any type, or the preserved host
  // actionId when editing a button already bound to a host action.
  const missingDestination =
    trimmedUrl === '' && !(type === 'button' && hasButtonActionId);
  const invalid = labelInvalid || urlInvalid || missingDestination;

  const handleTypeChange = (value: string | undefined) => {
    const nextType: CallToActionType = value === 'link' ? 'link' : 'button';
    setType(nextType);
    if (nextType === 'link') {
      // Switching to link clears button-only presentation immediately.
      setAppearance('primary');
      setSize('medium');
    }
  };

  const handleConfirm = () => {
    if (invalid) return;
    const item: ICallToActionItem = {
      id: initialItem?.id ?? createCallToActionItemId(),
      type,
      label: trimmedLabel,
    };
    if (type === 'button') {
      item.size = size;
      item.appearance = appearance;
      // Preserve the host-owned actionId across edits; URL navigation, if
      // configured, takes precedence at render time without dispatching.
      if (initialItem?.actionId) item.actionId = initialItem.actionId;
    }
    if (icon) item.icon = icon;
    if (trimmedUrl) {
      item.url = trimmedUrl;
      item.openInNewWindow = openInNewWindow;
    }
    onConfirm(item);
  };

  return (
    <div
      className={styles.editorForm}
      data-test-id="call-to-action-group-editor"
    >
      <Field label={strings.label} id={labelId}>
        <Input
          value={label}
          maxLength={CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH + 1}
          onChange={(event) => setLabel(event.target.value)}
        />
      </Field>
      <Field label={strings.type}>
        <Dropdown
          value={type}
          selectedOptions={[type]}
          onOptionSelect={(_, data) => handleTypeChange(data.optionValue)}
        >
          <Option value="button">{strings.typeButton}</Option>
          <Option value="link">{strings.typeLink}</Option>
        </Dropdown>
      </Field>
      {type === 'button' ? (
        <React.Fragment>
          <Field label={strings.size}>
            <Dropdown
              value={size}
              selectedOptions={[size]}
              onOptionSelect={(_, data) =>
                setSize((SIZES as string[]).includes(data.optionValue ?? '')
                  ? (data.optionValue as CallToActionSize)
                  : 'medium')
              }
            >
              {SIZES.map((option) => (
                <Option key={option} value={option}>
                  {option}
                </Option>
              ))}
            </Dropdown>
          </Field>
          <Field label={strings.appearance}>
            <Dropdown
              value={appearance}
              selectedOptions={[appearance]}
              onOptionSelect={(_, data) =>
                setAppearance((APPEARANCES as string[]).includes(data.optionValue ?? '')
                  ? (data.optionValue as CallToActionAppearance)
                  : 'primary')
              }
            >
              {APPEARANCES.map((option) => (
                <Option key={option} value={option}>
                  {option}
                </Option>
              ))}
            </Dropdown>
          </Field>
        </React.Fragment>
      ) : null}
      <Field
        label={strings.url}
        id={urlId}
        validationMessage={
          urlInvalid ? strings.invalidUrl : undefined
        }
      >
        <Input
          value={url}
          maxLength={CALL_TO_ACTION_GROUP_MAX_URL_LENGTH}
          onChange={(event) => setUrl(event.target.value)}
        />
      </Field>
      {trimmedUrl !== '' ? (
        <Checkbox
          checked={openInNewWindow}
          label={strings.openInNewWindow}
          onChange={(_, data) => setOpenInNewWindow(Boolean(data.checked))}
        />
      ) : null}
      <Field label={strings.icon}>
        <IconPicker
          onIconSelect={setIcon}
          trigger={
            <Button
              appearance="outline"
              icon={
                icon ? (
                  <Icon icon={icon} aria-hidden={true} />
                ) : (
                  <EditRegular aria-hidden={true} />
                )
              }
            >
              {icon || strings.icon}
            </Button>
          }
        />
      </Field>
      {missingDestination ? (
        <span className={styles.editorHint} role="alert">
          {strings.destinationRequired}
        </span>
      ) : null}
      <div className={styles.editorActions}>
        <Button appearance="transparent" size="small" onClick={onCancel}>
          {common.cancel}
        </Button>
        <Button
          appearance="primary"
          size="small"
          disabled={invalid}
          onClick={handleConfirm}
        >
          {strings.confirm}
        </Button>
      </div>
    </div>
  );
};
