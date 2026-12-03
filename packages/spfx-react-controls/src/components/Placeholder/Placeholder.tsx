import * as React from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { SettingsRegular, SparkleRegular } from '@fluentui/react-icons';

import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import { CustomTooltip } from '../CustomTooltip';
import { useSPFxTheme } from '../../spfx/useSPFxTheme';
import { usePlaceholderStrings } from '../../hooks/useLocalizationStrings';
import { PLACEHOLDER_ICON_NAME_MAP } from './placeholderIconMap';
import { usePlaceholderStyles } from './usePlaceholderStyles';
import type { IPlaceholderProps } from './IPlaceholderProps';

/**
 * Placeholder — a modern Fluent UI 9 empty state for web parts and sections
 * that still have to be configured.
 *
 * Composed from the library's own controls (`Stack`, `TypographyControl`,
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
  variant = 'default',
  size = 'medium',
  animate = true,
  footer,
  children,
  className,
  style,
  ...rest
}) => {
  const strings = usePlaceholderStrings();
  const styles = usePlaceholderStyles(variant, size);
  // `CustomTooltip` requires the SPFx theme context; outside of
  // `SPFxControlsProvider` (e.g. plain React hosts) the icon tile renders
  // without the tooltip so the placeholder stays a pure presentational control.
  const spfxTheme = useSPFxTheme();

  const isCompact = variant === 'compact';
  const isCentered = variant === 'centered';

  const IconFromName = iconName ? PLACEHOLDER_ICON_NAME_MAP[iconName] : undefined;
  const iconElement =
    icon ?? (IconFromName ? <IconFromName /> : <SettingsRegular />);

  const hasActionButton =
    !hideButton && (buttonLabel !== undefined || onConfigure !== undefined);

  const rootClassName = [styles.root, styles.layout, className]
    .concat(animate ? [] : [styles.noAnimation])
    .filter(Boolean)
    .join(' ');

  // Icon tile with sparkle accents, hinting the section is not configured yet.
  const iconTile = (
    <span className={styles.iconTile} aria-hidden="true">
      <SparkleRegular className={styles.sparkle1} />
      <span className={styles.iconWrap}>{iconElement}</span>
      <SparkleRegular className={styles.sparkle2} />
    </span>
  );

  return (
    <div
      className={rootClassName}
      style={style}
      data-variant={variant}
      data-size={size}
      {...rest}
    >
      {/* Decorative blurred brand orbs */}
      <div className={styles.orb1} aria-hidden="true" />
      <div className={styles.orb2} aria-hidden="true" />

      {badge && <div className={styles.badge}>{badge}</div>}

      {spfxTheme ? (
        <CustomTooltip
          content={strings.notConfigured}
          relationship="label"
          positioning="above-start"
        >
          {iconTile}
        </CustomTooltip>
      ) : (
        iconTile
      )}

      {/* Content zone: heading, description, extra content and actions */}
      <Stack
        direction="vertical"
        gap={isCompact ? 'xs' : 's'}
        alignItems={isCompact || isCentered ? 'center' : 'flex-start'}
        className={`${styles.content}${contentClassName ? ` ${contentClassName}` : ''}`}
      >
        <TypographyControl
          as={isCompact ? 'strong' : 'h3'}
          fontSize={isCompact ? 'm' : 'l'}
          fontWeight="semibold"
          color={tokens.colorNeutralForeground1}
          className={styles.title}
        >
          {iconText}
        </TypographyControl>

        {description && (
          <TypographyControl
            as="p"
            fontSize={isCompact ? 's' : 'm'}
            color={tokens.colorNeutralForeground2}
            className={styles.description}
            numberOfLines={isCompact ? 1 : undefined}
            truncate={isCompact}
          >
            {description}
          </TypographyControl>
        )}

        {children}

        {(hasActionButton || footer) && (
          <Stack
            direction="horizontal"
            gap="m"
            alignItems="center"
            justifyContent={isCentered ? 'center' : 'flex-start'}
            className={styles.actions}
          >
            {hasActionButton && (
              <Button
                appearance="primary"
                icon={<SettingsRegular />}
                onClick={onConfigure}
              >
                {buttonLabel ?? strings.configure}
              </Button>
            )}
            {footer}
          </Stack>
        )}
      </Stack>
    </div>
  );
};

export default Placeholder;
