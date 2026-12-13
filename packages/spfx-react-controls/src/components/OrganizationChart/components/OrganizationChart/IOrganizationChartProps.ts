
import { Theme } from "@fluentui/react-components";
import { BaseComponentContext } from "@microsoft/sp-component-base";


export interface IOrganizationChartProps {
  theme?: Theme;
  context: BaseComponentContext  ;
  title: string;
  aadUserId: string;
  userDisplayName: string;
  startUser: string;
  containerWidth: number;
}
