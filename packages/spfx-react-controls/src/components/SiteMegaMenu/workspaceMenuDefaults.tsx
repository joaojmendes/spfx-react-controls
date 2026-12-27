/* eslint-disable @typescript-eslint/explicit-function-return-type */
/* eslint-disable @typescript-eslint/no-unused-vars */
// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/workspaceMenuDefaults.tsx.
// Adaptations (imports only, behavior preserved):
// - `import * as strings from 'SharePointMegaMenuApplicationCustomizerStrings'`
//   replaced by the library localization architecture: these are pure
//   functions, so the resolved `siteMegaMenu` (and `common`) namespaces are
//   passed as typed arguments by React callers (useSiteMegaMenuStrings /
//   useCommonStrings). No hooks are called here.
// - StackV2 / TypographyControl / MegaMenu types resolved from sibling
//   components in this library (props verified identical to the v2 package).
import * as React from "react";
import { Badge, Button, tokens } from "@fluentui/react-components";
import { Icon } from "@iconify/react";
import { StackV2 } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { IMegaMenuItem, IMegaMenuLinkItem } from "../MegaMenu";
import type { ICommonStrings } from "../../localization/ILibraryStrings";
import type { ISiteMegaMenuStrings } from "../../models/ISiteMegaMenuStrings";
import { DEFAULT_WORKSPACE_MENU_ITEM_IMAGE } from './workspaceMenuAssets';
import type { IWorkspaceMenuActionConfig } from "./models/IWorkspaceMenuActionConfig";
import type { IWorkspaceMenuConfig } from "./models/IWorkspaceMenuConfig";
import type { IWorkspaceMenuItemConfig } from "./models/IWorkspaceMenuItemConfig";
import type { IWorkspaceMenuLinkConfig } from "./models/IWorkspaceMenuLinkConfig";
import type { WorkspaceMenuLinkImageSize } from "./models/WorkspaceMenuLinkImageSize";
import type { IWorkspaceMenuSectionConfig } from "./models/IWorkspaceMenuSectionConfig";
import type { IWorkspaceMenuImageWithFallbackProps } from "./models/IWorkspaceMenuImageWithFallbackProps";
import {
  resolveSafeWorkspaceMenuImageSource,
  resolveSafeWorkspaceMenuNavigationTarget,
} from './utils/workspaceMenuUrlValidation';

export const defaultWorkspaceMenuActions = (strings: ISiteMegaMenuStrings): IWorkspaceMenuActionConfig[] => [
  {
    key: 'tools',
    actionKey: 'tools',
    text: strings.WorkspaceMenuToolsActionLabel,
    icon: 'fluent:toolbox-24-regular',
    isAvailable: true,
    showIconOnly: true,
    buttonAppearance: 'subtle',
    shape: 'circular',
  },
  {
    key: 'settings',
    actionKey: 'settings',
    text: strings.WorkspaceMenuSettingsActionLabel,
    icon: 'fluent:settings-24-regular',
    isAvailable: true,
    showIconOnly: true,
    buttonAppearance: 'subtle',
    shape: 'circular',
  },
  {
    key: 'vivaDashboard',
    actionKey: 'vivaDashboard',
    text: strings.WorkspaceMenuVivaDashboardActionLabel,
    icon: 'fluent:board-24-regular',
    isAvailable: true,
    showIconOnly: true,
    buttonAppearance: 'subtle',
    shape: 'circular',
  },
  {
    key: 'm365ServiceHealth',
    actionKey: 'm365ServiceHealth',
    text: strings.WorkspaceMenuM365ServiceHealthActionLabel,
    icon: 'fluent:building-cloud-24-regular',
    isAvailable: true,
    showIconOnly: true,
    buttonAppearance: 'subtle',
    shape: 'circular',
  },
];

// Pure factory: localized default option labels are supplied by React
// callers (useSiteMegaMenuStrings / useCommonStrings). The source hardcoded
// "More"/"Open"/"Close" in English; "Open" reuses WorkspaceMenuOpenLabel and
// "Close" reuses the global common.close, while "More" uses the additive
// WorkspaceMenuMoreLabel key. These values are only applied to unset config
// fields — persisted user labels are never rewritten.
export const defaultWorkspaceMenuConfig = (
  strings: ISiteMegaMenuStrings,
  common: ICommonStrings,
): IWorkspaceMenuConfig => ({
  options: {
    panelWidth: 820,
    mobileBreakpoint: 760,
    overflowMenuLabel: strings.WorkspaceMenuMoreLabel,
    mobileMenuLabel: strings.WorkspaceMenuOpenLabel,
    closeMobileMenuLabel: common.close,
  },
  actions: defaultWorkspaceMenuActions(strings),
  tools: [],
  items: [],
});

const SECTION_IMAGE_SIZES: Record<WorkspaceMenuLinkImageSize, number> = {
  small: 32,
  medium: 48,
  large: 64,
};

const normalizeAction = (action: IWorkspaceMenuActionConfig, strings: ISiteMegaMenuStrings): IWorkspaceMenuActionConfig => ({
  ...action,
  key: action.key || action.actionKey || `action-${Date.now().toString(36)}`,
  text: action.text || action.actionKey || strings.WorkspaceMenuActionFallbackLabel,
  isAvailable: action.isAvailable !== false,
});

const normalizeRequiredAction = (
  requiredAction: IWorkspaceMenuActionConfig,
  configuredAction?: IWorkspaceMenuActionConfig,
): IWorkspaceMenuActionConfig => {
  const { isAvailable: _ignoredIsAvailable, key: _ignoredKey, actionKey: _ignoredActionKey, ...configuredBuiltInFields } = configuredAction ?? {};
  return {
    ...requiredAction,
    ...configuredBuiltInFields,
    key: requiredAction.key,
    actionKey: requiredAction.actionKey,
    isAvailable: true,
  };
};

const REQUIRED_ACTION_KEYS = new Set(['tools', 'settings']);

const normalizeWorkspaceMenuActions = (actions: IWorkspaceMenuActionConfig[] | undefined, strings: ISiteMegaMenuStrings): IWorkspaceMenuActionConfig[] => {
  const configuredActions = actions?.map((action) => normalizeAction(action, strings)) ?? [];
  const defaultActions = defaultWorkspaceMenuActions(strings);
  const defaultsByActionKey = new Map(defaultActions.map((action) => [action.actionKey || action.key, action]));
  const normalizedActionKeys = new Set<string>();

  const normalizedConfiguredActions = configuredActions.map((action): IWorkspaceMenuActionConfig => {
    const actionKey = action.actionKey || action.key;
    const defaultAction = defaultsByActionKey.get(actionKey);
    if (!defaultAction) return action;

    normalizedActionKeys.add(actionKey);

    if (REQUIRED_ACTION_KEYS.has(actionKey)) {
      return normalizeRequiredAction(defaultAction, action);
    }

    return {
      ...defaultAction,
      ...action,
      key: defaultAction.key,
      actionKey: defaultAction.actionKey,
      isAvailable: action.isAvailable !== false,
    };
  });

  const missingDefaultActions = defaultActions.filter((action) => (
    normalizedActionKeys.has(action.actionKey || action.key) === false
  ));

  return normalizedConfiguredActions.concat(missingDefaultActions);
};

const renderIcon = (icon?: string): React.ReactElement | undefined =>
  icon ? <Icon icon={icon} width={20} height={20} /> : undefined;


const DEFAULT_SECTION_IMAGE_FALLBACK_ICON = 'fluent:image-off-24-regular';

export const WorkspaceMenuImageWithFallback: React.FC<IWorkspaceMenuImageWithFallbackProps> = ({
  alt,
  src,
  size,
  fallbackIcon,
}) => {
  const [currentSource, setCurrentSource] = React.useState(src || DEFAULT_WORKSPACE_MENU_ITEM_IMAGE);
  const [defaultImageFailed, setDefaultImageFailed] = React.useState(false);

  React.useEffect(() => {
    setCurrentSource(src || DEFAULT_WORKSPACE_MENU_ITEM_IMAGE);
    setDefaultImageFailed(false);
  }, [src]);

  const handleImageError = React.useCallback((): void => {
    if (currentSource !== DEFAULT_WORKSPACE_MENU_ITEM_IMAGE) {
      setCurrentSource(DEFAULT_WORKSPACE_MENU_ITEM_IMAGE);
      return;
    }

    setDefaultImageFailed(true);
  }, [currentSource]);

  if (defaultImageFailed) {
    return (
      <StackV2
        alignItems="center"
        justifyContent="center"
        aria-label={alt || undefined}
        style={{
          width: size,
          height: size,
          flex: '0 0 auto',
          borderRadius: tokens.borderRadiusMedium,
          backgroundColor: tokens.colorNeutralBackground3,
          color: tokens.colorNeutralForeground3,
        }}
      >
        <Icon icon={fallbackIcon || DEFAULT_SECTION_IMAGE_FALLBACK_ICON} width={Math.max(20, Math.round(size * 0.5))} height={Math.max(20, Math.round(size * 0.5))} />
      </StackV2>
    );
  }

  return (
    <img
      alt={alt}
      decoding="async"
      loading="lazy"
      src={currentSource}
      onError={handleImageError}
      style={{
        width: size,
        height: size,
        flex: '0 0 auto',
        objectFit: 'cover',
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
      }}
    />
  );
};

const getSectionImageSize = (size?: WorkspaceMenuLinkImageSize): number =>
  SECTION_IMAGE_SIZES[size ?? 'medium'];

const renderSectionImageContent = (item: IWorkspaceMenuLinkConfig): React.ReactElement | undefined => {
  const imageUrl = resolveSafeWorkspaceMenuImageSource(item.image?.url) || DEFAULT_WORKSPACE_MENU_ITEM_IMAGE;

  const imageSize = getSectionImageSize(item.image?.size);

  return (
    <StackV2
      direction="horizontal"
      alignItems="flex-start"
      gap="m"
      style={{ width: '100%', minWidth: 0 }}
    >
      <WorkspaceMenuImageWithFallback
        alt={item.image?.altText ?? ''}
        src={imageUrl}
        size={imageSize}
        fallbackIcon={item.image?.fallbackIcon ?? item.icon}
      />
      <StackV2 gap="xs" style={{ minWidth: 0 }}>
        <TypographyControl fontSize="s" fontWeight="semibold" numberOfLines={1}>
          {item.text}
        </TypographyControl>
        {item.description && (
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} numberOfLines={2}>
            {item.description}
          </TypographyControl>
        )}
      </StackV2>
    </StackV2>
  );
};

const renderCallout = (
  title: string,
  description: string,
): React.ReactElement => (
  <StackV2 gap="s">
    <TypographyControl fontWeight="semibold">{title}</TypographyControl>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {description}
    </TypographyControl>
  </StackV2>
);

const renderPanelFooterButton = (
  button: IWorkspaceMenuLinkConfig,
  index: number,
  strings: ISiteMegaMenuStrings,
): React.ReactElement => {
  const appearance = index === 0 ? 'primary' : 'secondary';
  const icon = renderIcon(button.icon);
  const text = button.text || strings.WorkspaceMenuLinkFallbackLabel;
  const href = resolveSafeWorkspaceMenuNavigationTarget(button.href);

  if (href) {
    return (
      <Button
        key={button.key}
        appearance={appearance}
        size="medium"
        href={href}
        icon={icon}
      >
        {text}
      </Button>
    );
  }

  return (
    <Button
      key={button.key}
      appearance={appearance}
      size="medium"
      icon={icon}
      disabled
    >
      {text}
    </Button>
  );
};

const renderPanelFooter = (
  item: IWorkspaceMenuItemConfig,
  strings: ISiteMegaMenuStrings,
): React.ReactElement | undefined => {
  const footerButtons = item.panelFooterButtons ?? [];
  if (!item.panelFooterText && footerButtons.length === 0) return undefined;

  return (
    <StackV2
      direction="horizontal"
      alignItems="center"
      justifyContent="space-between"
      gap="m"
      wrap
    >
      {item.panelFooterText && (
        <TypographyControl
          fontSize="xs"
          color={tokens.colorNeutralForeground3}
          style={{ flex: '1 1 auto' }}
        >
          {item.panelFooterText}
        </TypographyControl>
      )}
      {footerButtons.length > 0 && (
        <StackV2 direction="horizontal" alignItems="center" justifyContent="flex-end" gap="s" wrap>
          {footerButtons.map((button, index) => renderPanelFooterButton(button, index, strings))}
        </StackV2>
      )}
    </StackV2>
  );
};

const toMegaMenuLink = (item: IWorkspaceMenuLinkConfig): IMegaMenuLinkItem => ({
  key: item.key,
  text: item.text,
  description: item.description,
  href: resolveSafeWorkspaceMenuNavigationTarget(item.href),
  icon: renderIcon(item.icon),
});

const toMegaMenuSectionLink = (item: IWorkspaceMenuLinkConfig): IMegaMenuLinkItem => {
  const imageContent = renderSectionImageContent(item);
  if (!imageContent) return toMegaMenuLink(item);

  return {
    ...toMegaMenuLink(item),
    icon: undefined,
    content: imageContent,
  };
};

const toMegaMenuSection = (section: IWorkspaceMenuSectionConfig) => ({
  key: section.key,
  title: section.title,
  description: section.description,
  items: section.items.map(toMegaMenuSectionLink),
});

export const toMegaMenuItem = (
  item: IWorkspaceMenuItemConfig,
  strings: ISiteMegaMenuStrings,
): IMegaMenuItem => ({
  ...toMegaMenuLink(item),
  overflowPriority: item.overflowPriority,
  badge: item.badgeText ? (
    <Badge appearance="filled" color="brand" size="small">
      {item.badgeText}
    </Badge>
  ) : undefined,
  featuredContent:
    item.featuredTitle && item.featuredDescription
      ? renderCallout(item.featuredTitle, item.featuredDescription)
      : undefined,
  items: item.items?.map(toMegaMenuSectionLink),
  sections: item.sections?.map(toMegaMenuSection),
  panelFooter: renderPanelFooter(item, strings),
});

export const normalizeWorkspaceMenuConfig = (
  config: IWorkspaceMenuConfig | undefined,
  strings: ISiteMegaMenuStrings,
  common: ICommonStrings,
): IWorkspaceMenuConfig => {
  const defaults = defaultWorkspaceMenuConfig(strings, common);
  const items = config?.items?.length ? config.items : defaults.items;
  return {
    brand: config?.brand,
    options: {
      ...defaults.options,
      ...(config?.options ?? {}),
    },
    actions: normalizeWorkspaceMenuActions(config?.actions, strings),
    tools: config?.tools ?? defaults.tools,
    items,
  };
};