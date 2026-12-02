import { Theme, teamsDarkTheme, teamsHighContrastTheme, teamsLightTheme, } from '@fluentui/react-components';

import { AdaptiveCardHostThemeType } from './models/AdaptiveCardHostThemeType';
import { IAdaptiveCardHostConfigResult } from './models/IAdaptiveCardHostConfigResult';
import {applyAdaptiveCardHostStyles} from './fluentUI/Styles';
import { createHostConfig } from './fluentUI/HostConfig';
import { setFluentUIThemeAsHostCapability } from './fluentUI/HostCapability';

export const initializeAdaptiveCardHost = (themeType: AdaptiveCardHostThemeType, currentTheme: Theme): IAdaptiveCardHostConfigResult => {

  let hostConfigResult: IAdaptiveCardHostConfigResult;

  switch (themeType) {
    case AdaptiveCardHostThemeType.SharePoint:
      hostConfigResult = {
        theme: currentTheme,
        hostConfig: createHostConfig(currentTheme)
      };
      break;
    case AdaptiveCardHostThemeType.Teams:
      hostConfigResult = {
        theme: teamsLightTheme,
        hostConfig:  createHostConfig(teamsLightTheme)
      };
      break;
    case AdaptiveCardHostThemeType.TeamsDark:
      hostConfigResult = {
        theme:  teamsDarkTheme,
        hostConfig: createHostConfig(teamsDarkTheme) 
      }; 
    break;
    case AdaptiveCardHostThemeType.TeamsHighContrast:
      hostConfigResult = {
        theme:  teamsHighContrastTheme, 
        hostConfig:  createHostConfig(teamsHighContrastTheme)
      };
      break;
    default:
      hostConfigResult = {
        theme: currentTheme,
        hostConfig:  createHostConfig(currentTheme)
      };
      break;
  }

  hostConfigResult.hostConfig.cssClassNamePrefix = `ach${Math.random().toString().replace(/\./g, "")}`;
  setFluentUIThemeAsHostCapability(hostConfigResult.hostConfig, hostConfigResult.theme);
  applyAdaptiveCardHostStyles(hostConfigResult.theme, hostConfigResult.hostConfig.cssClassNamePrefix);

  return hostConfigResult;
};

 