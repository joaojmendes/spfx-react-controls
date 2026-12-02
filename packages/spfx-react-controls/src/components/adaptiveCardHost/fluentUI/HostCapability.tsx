import { Theme, webLightTheme } from "@fluentui/react-components";

import { HostConfig } from "adaptivecards";

export const hostCapabilitiesFluentUIThemeKey = "fluentUITheme";

// Sets the Fluent UI v9 theme as a host capability
export const setFluentUIThemeAsHostCapability = (
  hostConfig: HostConfig,
  theme: Theme
): void => {
  hostConfig.hostCapabilities.setCustomProperty(
    hostCapabilitiesFluentUIThemeKey,
    theme
  );
};

// Retrieves the Fluent UI v9 theme from host capability (fallback to default if missing)
export const getFluentUIThemeFromHostCapability = (
  hostConfig: HostConfig
): Theme => {
  let theme = hostConfig.hostCapabilities.getCustomProperty(
    hostCapabilitiesFluentUIThemeKey
  ) as Theme;

  if (!theme) {
    theme = webLightTheme;
  }

  return theme;
};
