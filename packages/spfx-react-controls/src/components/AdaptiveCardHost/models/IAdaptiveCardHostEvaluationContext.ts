import { IAadInfo } from './IAadInfo';
import { ICultureInfo } from './ICultureInfo';
import { ISPListInfo } from './ISPListInfo';
import { ISPListItemInfo } from './ISPListItemInfo';
import { ISPSiteInfo } from './ISPSiteInfo';
import { ISPWebInfo } from './ISPWebInfo';
import { IUserInfo } from './IUserInfo';
import { Theme } from '@fluentui/react-components';

export interface IAdaptiveCardHostEvaluationContext {
  theme:Theme;
  aadInfo?: IAadInfo;
  cultureInfo?: ICultureInfo;
  userInfo?: IUserInfo;
  spListInfo?: ISPListInfo;
  spListItemInfo?: ISPListItemInfo;
  spSiteInfo?: ISPSiteInfo;
  spWebInfo?: ISPWebInfo;
}
