import * as React from "react";
import { Button, mergeClasses, tokens } from "@fluentui/react-components";
import { SettingsRegular } from "@fluentui/react-icons";

import { StackV2 } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { CustomTooltip } from "../CustomTooltip";
import { useSPFxTheme } from "../../spfx/useSPFxTheme";
import { usePlaceholderStrings } from "../../hooks/useLocalizationStrings";
import { PLACEHOLDER_ICON_NAME_MAP } from "./placeholderIconMap";
import { usePlaceholderStyles } from "./usePlaceholderStyles";
import type { IPlaceholderProps } from "./IPlaceholderProps";

const titleTypography = {
  default: {
    fontSize: tokens.fontSizeBase600,
    lineHeight: tokens.lineHeightBase600,
  },
  centered: {
    fontSize: tokens.fontSizeBase400,
    lineHeight: tokens.lineHeightBase400,
  },
  compact: {
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
  },
};

/**
 * Placeholder — a modern Fluent UI 9 empty state for web parts and sections
 * that still have to be configured.
 *
 * Composed from the library's own controls (`StackV2`, `TypographyControl`,
 * `CustomTooltip`) on top of Fluent UI tokens, so it adapts to the active
 * SharePoint theme and stays consistent with the rest of the library.
 *
 * The prop surface is compatible with the classic PnP `Placeholder`
 * (`iconName`, `iconText`, `description`, `buttonLabel`, `hideButton`,
 * `onConfigure`, `contentClassName`) and adds variants, sizes, `badge` and
 * `footer` slots.
 *
 * @example
 * ```tsx
 * <Placeholder
 *   iconName="Edit"
 *   iconText="Configure your web part"
 *   description="Please configure the web part."
 *   buttonLabel="Configure"
 *   onConfigure={() => this.props.context.propertyPane.open()}
 * />
 * ```
 */
export const Placeholder: React.FC<IPlaceholderProps> = ({
  icon,
  iconName,
  iconText,
  description,
  badge,
  buttonLabel,
  onConfigure,
  hideButton = false,
  contentClassName,
  variant = "default",
  size = "medium",
  animate = true,
  footer,
  children,
  className,
  style,
  ...rest
}) => {
  const isClassic = variant === "default";
  const isCompact = variant === "compact";
  const strings = usePlaceholderStrings();
  const styles = usePlaceholderStyles(variant, size, animate);
  // `CustomTooltip` requires the SPFx theme context; outside of
  // `SPFxControlsProvider` (e.g. plain React hosts) the icon renders
  // without the tooltip so the placeholder stays a pure presentational control.
  const spfxTheme = useSPFxTheme();

  const IconFromName = iconName
    ? PLACEHOLDER_ICON_NAME_MAP[iconName]
    : undefined;
  const iconElement =
    icon ?? (IconFromName ? <IconFromName /> : <SettingsRegular />);

  const hasActionButton =
    !hideButton && (buttonLabel !== undefined || onConfigure !== undefined);

  const iconMarker = (
    <StackV2
      alignItems="center"
      justifyContent="center"
      className={styles.icon}
      aria-hidden="true"
    >
      {iconElement}
    </StackV2>
  );

  const headingIcon = spfxTheme ? (
    <CustomTooltip
      content={strings.notConfigured}
      relationship="label"
      positioning="above-start"
    >
      {iconMarker}
    </CustomTooltip>
  ) : (
    iconMarker
  );

  const heading = (
    <TypographyControl
      as={isCompact ? "strong" : "h3"}
      fontSize={titleTypography[variant].fontSize}
      fontWeight="semibold"
      color={tokens.colorNeutralForeground1}
      style={{
        margin: 0,
        textAlign: variant === "centered" ? "center" : "start",
        lineHeight: titleTypography[variant].lineHeight,
      }}
    >
      {iconText}
    </TypographyControl>
  );

  return (
    <div
      className={mergeClasses(styles.root, className)}
      style={style}
      data-variant={variant}
      data-size={size}
      {...rest}
    >
      <StackV2 gap="s">
        {badge && (
          <StackV2 direction="horizontal" justifyContent="flex-end">
            {badge}
          </StackV2>
        )}

        <StackV2
          direction={isCompact ? "horizontal" : "vertical"}
          gap={styles.gap}
          alignItems="center"
        >
          {!isClassic && headingIcon}

          <StackV2
            direction={isCompact ? "horizontal" : "vertical"}
            gap={isClassic ? "l" : isCompact ? "s" : "m"}
            alignItems="center"
            wrap={isCompact}
            className={mergeClasses(
              isCompact ? styles.inlineContent : styles.centeredContent,
              contentClassName,
            )}
          >
            <StackV2
              gap={isClassic ? "l" : "xs"}
              className={isCompact ? styles.compactCopy : styles.copy}
            >
              {isClassic ? (
                <StackV2
                  direction="horizontal"
                  alignItems="center"
                  justifyContent="center"
                  gap={styles.gap}
                >
                  {headingIcon}
                  {heading}
                </StackV2>
              ) : (
                heading
              )}

              {description && (
                <TypographyControl
                  as="p"
                  fontSize={isCompact ? "xs" : "s"}
                  color={tokens.colorNeutralForeground2}
                  className={isCompact ? undefined : styles.centeredDescription}
                  style={{
                    margin: 0,
                    textAlign: isCompact ? "start" : "center",
                    lineHeight: isCompact
                      ? tokens.lineHeightBase200
                      : tokens.lineHeightBase300,
                  }}
                  numberOfLines={isCompact ? 1 : undefined}
                  truncate={isCompact}
                >
                  {description}
                </TypographyControl>
              )}

              {children}
            </StackV2>

            {(hasActionButton || footer) && (
              <StackV2
                direction="horizontal"
                gap="s"
                alignItems="center"
                justifyContent={isCompact ? "flex-start" : "center"}
                wrap
                className={styles.actions}
              >
                {hasActionButton && (
                  <Button
                    appearance="primary"
                    size={isCompact ? "small" : "medium"}
                    onClick={onConfigure}
                  >
                    {buttonLabel ?? strings.configure}
                  </Button>
                )}
                {footer}
              </StackV2>
            )}
          </StackV2>
        </StackV2>
      </StackV2>
    </div>
  );
};

export default Placeholder;
