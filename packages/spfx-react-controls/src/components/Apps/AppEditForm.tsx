import {
  Field,
  Button,
  Tooltip,
  RadioGroup,
  Radio,
  tokens,
} from "@fluentui/react-components";
import { Dismiss20Regular } from "@fluentui/react-icons";
import { Icon } from "@iconify/react/dist/iconify.js";
import * as React from "react";
import { ColorPicker } from "../ColorPicker";
import { IconPicker, getIconLabel } from "../IconPicker";
import { InputField } from "../InputField";
import { Stack } from "../Stack";
import { RenderLabel } from "../RenderLabel";
import { IAppEditFormProps } from "./IAppEditFormProps";
import { IAppItem } from "./IAppsProps";
import { useAppsStrings } from "../../localization";

function validateLinkUrl(
  value: string | number,
  strings: ReturnType<typeof useAppsStrings>,
): string {
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return strings.urlMustStartWithHttpOrHttps;
    }
    return "";
  } catch {
    return strings.enterValidUrlExample;
  }
}

function validateImageUrl(
  value: string | number,
  strings: ReturnType<typeof useAppsStrings>,
): string {
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    const imageExtensions =
      /\.(png|jpe?g|gif|webp|svg|bmp|ico|avif|tiff?)(\?.*)?$/i;
    if (!imageExtensions.test(url.pathname)) {
      return strings.imageUrlMustPointToImageFile;
    }
    return "";
  } catch {
    return strings.enterValidImageUrlExample;
  }
}

export const AppEditForm: React.FC<IAppEditFormProps> = ({
  draft,
  onSave,
  onCancel,
}) => {
  const strings = useAppsStrings();
  const [form, setForm] = React.useState<IAppItem>(draft);

  const set = (key: keyof IAppItem) => (value: string | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const canSave =
    form.title.trim().length > 0 &&
    form.linkUrl.trim().length > 0 &&
    validateLinkUrl(form.linkUrl, strings) === "";
  const hasBoth = !!form.imageUrl?.trim() && !!form.iconifyIcon;

  // Resolve CSS variables (Fluent tokens) via a hidden div so the browser resolves the var in the FluentProvider context
  const colorResolverRef = React.useRef<HTMLDivElement>(null);
  const [pickerColor, setPickerColor] = React.useState<string>(() => {
    const c = form.color ?? tokens.colorBrandBackground;
    return c.startsWith("var(") ? "#ffffff" : c;
  });
  React.useLayoutEffect(() => {
    const c = form.color ?? tokens.colorBrandBackground;
    if (!c.startsWith("var(")) {
      setPickerColor(c);
      return;
    }
    if (!colorResolverRef.current) return;
    // getComputedStyle returns "rgb(r, g, b)" which colorConvert can parse
    const resolved = getComputedStyle(colorResolverRef.current).backgroundColor;
    setPickerColor(resolved || "#ffffff");
  }, [form.color]);

  return (
    <Stack direction="vertical" gap="m">
      {/* Hidden div used to resolve CSS variable colours via getComputedStyle */}
      <div
        ref={colorResolverRef}
        style={{
          backgroundColor: form.color ?? tokens.colorBrandBackground,
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          width: 0,
          height: 0,
          overflow: "hidden",
        }}
      />
      <InputField
        label={
          <RenderLabel
            label={strings.titleLabel}
            icon="fluent:text-t-20-regular"
            isRequired
          />
        }
        value={form.title}
        onChange={set("title")}
        placeholder={strings.titlePlaceholder}
      />
      <InputField
        label={
          <RenderLabel
            label={strings.urlLabel}
            icon="fluent:link-20-regular"
            isRequired
          />
        }
        value={form.linkUrl}
        onChange={set("linkUrl")}
        placeholder={strings.urlPlaceholder}
        validate={(value) => validateLinkUrl(value, strings)}
      />
      <InputField
        label={
          <RenderLabel
            label={strings.descriptionLabel}
            icon="fluent:text-description-20-regular"
          />
        }
        value={form.description ?? ""}
        onChange={set("description")}
        placeholder={strings.descriptionPlaceholder}
      />
      <InputField
        label={
          <RenderLabel
            label={strings.imageUrlLabel}
            icon="fluent:image-20-regular"
          />
        }
        value={form.imageUrl ?? ""}
        onChange={set("imageUrl")}
        placeholder={strings.imageUrlPlaceholder}
        validate={(value) => validateImageUrl(value, strings)}
      />

      {/* Icon picker */}
      <Stack direction="horizontal" gap="l">
        <Field
          label={
            <RenderLabel
              label={strings.iconLabel}
              icon="fluent:emoji-20-regular"
            />
          }
        >
          <Stack direction="horizontal" gap="s" alignItems="center">
            <IconPicker
              trigger={
                form.iconifyIcon ? (
                  <Button
                    appearance="outline"
                    icon={
                      <Icon icon={form.iconifyIcon} width={16} height={16} />
                    }
                  >
                    {getIconLabel(form.iconifyIcon)}
                  </Button>
                ) : form.icon ? (
                  <Button
                    appearance="outline"
                    icon={
                      <Stack
                        direction="horizontal"
                        alignItems="center"
                        justifyContent="center"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: tokens.borderRadiusSmall,
                          background: form.color ?? tokens.colorBrandBackground,
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        {React.isValidElement(form.icon)
                          ? React.cloneElement(
                              form.icon as React.ReactElement<{
                                width?: number;
                                height?: number;
                              }>,
                              { width: 14, height: 14 },
                            )
                          : form.icon}
                      </Stack>
                    }
                  >
                    {strings.currentIcon}
                  </Button>
                ) : (
                  <Button appearance="outline">{strings.selectIcon}</Button>
                )
              }
              onIconSelect={(icon) =>
                setForm((prev) => ({
                  ...prev,
                  iconifyIcon: icon,
                  icon: undefined,
                }))
              }
            />
            {(form.iconifyIcon || form.icon) && (
              <Tooltip content={strings.clearIcon} relationship="label">
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<Dismiss20Regular />}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      iconifyIcon: undefined,
                      icon: undefined,
                    }))
                  }
                  aria-label={strings.clearIcon}
                />
              </Tooltip>
            )}
          </Stack>
        </Field>

        {/* Icon + colour preview — only shown when an icon is selected */}
        {(form.iconifyIcon || form.icon) && (
          <Field
            label={
              <RenderLabel
                label={strings.previewLabel}
                icon="fluent:eye-20-regular"
              />
            }
          >
            <Stack
              direction="horizontal"
              alignItems="center"
              justifyContent="center"
              style={{
                width: 48,
                height: 48,
                borderRadius: tokens.borderRadiusMedium,
                background: pickerColor,
                flexShrink: 0,
              }}
            >
              {form.iconifyIcon ? (
                <Icon
                  icon={form.iconifyIcon}
                  width={28}
                  height={28}
                  color={tokens.colorNeutralForegroundOnBrand}
                />
              ) : React.isValidElement(form.icon) ? (
                React.cloneElement(
                  form.icon as React.ReactElement<{
                    width?: number;
                    height?: number;
                  }>,
                  { width: 28, height: 28 },
                )
              ) : (
                form.icon
              )}
            </Stack>
          </Field>
        )}
      </Stack>
      {/* Color picker */}
      <Field
        label={
          <RenderLabel
            label={strings.colorLabel}
            icon="fluent:color-20-regular"
          />
        }
      >
        <ColorPicker.Sketch
          color={pickerColor}
          width={240}
          disableAlpha
          onChange={(result) =>
            setForm((prev) => ({ ...prev, color: result.hex }))
          }
        />
      </Field>

      {/* Only shown when both imageUrl and iconifyIcon are set */}
      {hasBoth && (
        <Field
          label={
            <RenderLabel
              label={strings.whenImageAndIconSetDisplay}
              icon="fluent:layer-20-regular"
            />
          }
        >
          <RadioGroup
            value={form.preferIcon ? "icon" : "image"}
            onChange={(_, data) =>
              setForm((prev) => ({
                ...prev,
                preferIcon: data.value === "icon",
              }))
            }
            layout="horizontal"
          >
            <Radio value="image" label={strings.imageOption} />
            <Radio value="icon" label={strings.iconOption} />
          </RadioGroup>
        </Field>
      )}

      <Stack
        direction="horizontal"
        gap="s"
        justifyContent="flex-end"
        paddingTop="s"
      >
        <Button appearance="secondary" onClick={onCancel}>
          {strings.cancel}
        </Button>
        <Button
          appearance="primary"
          disabled={!canSave}
          onClick={() => onSave(form)}
        >
          {strings.save}
        </Button>
      </Stack>
    </Stack>
  );
};
