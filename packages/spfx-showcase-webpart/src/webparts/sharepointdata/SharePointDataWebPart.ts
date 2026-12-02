import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { Version, type ISPEventObserver } from "@microsoft/sp-core-library";
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
} from "@microsoft/sp-property-pane";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import {
  ThemeProvider,
  type IReadonlyTheme,
  type ThemeChangedEventArgs,
} from "@microsoft/sp-component-base";
import type { Theme } from "@fluentui/react-components";

import {
  SPFxControlsProvider,
  resolveSharePointTheme,
} from "@spteck/spfx-react-controls/spfx";

import * as strings from "SharePointDataWebPartStrings";
import { SharePointData } from "./components/SharePointData";
import type { ISharePointDataProps } from "./components/ISharePointDataProps";
import { webPartRootClass } from "./webPartStyles";

export interface ISharePointDataWebPartProps {
  description: string;
  /** Graph site id (`{host},{siteCollectionId},{webId}`) used by the activity feed demo. */
  activitySiteId: string;
  /** Document library / list id used by the activity feed demo. */
  activityListId: string;
  /** List item id used by the activity feed demo. */
  activityItemId: string;
  /** Term set id whose terms are offered by the TaxonomyPicker demo. */
  taxonomyTermSetId?: string;
  /** List id whose item attachments are shown by the ListItemAttachments demo. */
  attachmentsListId?: string;
  /** List item id whose attachments are shown by the ListItemAttachments demo. */
  attachmentsItemId?: string;
  /** List id whose item comments are shown by the ListItemComments demo. */
  commentsListId?: string;
  /** List item id whose comments are shown by the ListItemComments demo. */
  commentsItemId?: string;
}

export default class SharePointDataWebPart extends BaseClientSideWebPart<ISharePointDataWebPartProps> {
  private _environmentMessage: string = "";
  private _root: Root | undefined;
  private _themeProvider: ThemeProvider | undefined;
  private _themeObserver: ISPEventObserver | undefined;
  private _themeChangedHandler:
    | ((args: ThemeChangedEventArgs) => void)
    | undefined;
  private _theme: Theme | undefined;
  private _legacyTheme: IReadonlyTheme | undefined;

  public render(): void {
    const element: React.ReactElement<ISharePointDataProps> =
      React.createElement(SharePointData, {
        description: this.properties.description,
        isDarkTheme: Boolean(this._legacyTheme?.isInverted),
        environmentMessage: this._environmentMessage,
        userDisplayName: this.context.pageContext.user.displayName,
        context: this.context,
        activitySiteId: this.properties.activitySiteId,
        activityListId: this.properties.activityListId,
        activityItemId: this.properties.activityItemId,
        taxonomyTermSetId: this.properties.taxonomyTermSetId,
        attachmentsListId: this.properties.attachmentsListId,
        attachmentsItemId: this.properties.attachmentsItemId,
        commentsListId: this.properties.commentsListId,
        commentsItemId: this.properties.commentsItemId,
      });

    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(
      React.createElement(
        "div",
        { className: webPartRootClass },
        React.createElement(
          SPFxControlsProvider,
          { context: this.context as never, theme: this._theme },
          element,
        ),
      ),
    );
  }

  protected async onInit(): Promise<void> {
    this._themeProvider = this.context.serviceScope.consume(
      ThemeProvider.serviceKey,
    );
    this._readTheme();
    this._subscribeToThemeChanges();

    const message = await this._getEnvironmentMessage();
    this._environmentMessage = message;
  }

  /**
   * Reads the scoped theme from the SPFx `ThemeProvider`.
   *
   * `tryGetThemeV2()` returns the Fluent UI 9 theme when the hosting page
   * provides one; `tryGetTheme()` returns the legacy v8 theme, which is still
   * the only source for the inverted (dark) flag and the semantic colors used
   * by the classic SharePoint CSS variables.
   */
  private _readTheme(): void {
    if (!this._themeProvider) {
      return;
    }

    this._legacyTheme = this._themeProvider.tryGetTheme();
    this._theme = resolveSharePointTheme(
      this._themeProvider.tryGetThemeV2(),
      this._legacyTheme,
    );
  }

  private _subscribeToThemeChanges(): void {
    const themeProvider = this._themeProvider;
    if (!themeProvider) {
      return;
    }

    const observer: ISPEventObserver = {
      instanceId: this.context.instanceId,
      componentId: this.context.manifest.id,
      get isDisposed(): boolean {
        return false;
      },
      dispose: (): void => undefined,
    };

    const handleThemeChanged = (args: ThemeChangedEventArgs): void => {
      this._legacyTheme = args.theme;
      this._theme = resolveSharePointTheme(args.themeV2, args.theme);
      this.render();
    };

    themeProvider.themeChangedEvent.add(observer, handleThemeChanged);
    this._themeObserver = observer;
    this._themeChangedHandler = handleThemeChanged;
  }

  private _getEnvironmentMessage(): Promise<string> {
    if (this.context.sdks.microsoftTeams) {
      // running in Teams, office.com or Outlook
      return this.context.sdks.microsoftTeams.teamsJs.app
        .getContext()
        .then((teamsContext) => {
          switch (teamsContext.app.host.name) {
            case "Office":
              return this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOffice
                : strings.AppOfficeEnvironment;
            case "Outlook":
              return this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOutlook
                : strings.AppOutlookEnvironment;
            case "Teams":
            case "TeamsModern":
              return this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentTeams
                : strings.AppTeamsTabEnvironment;
            default:
              return strings.UnknownEnvironment;
          }
        });
    }

    return Promise.resolve(
      this.context.isServedFromLocalhost
        ? strings.AppLocalEnvironmentSharePoint
        : strings.AppSharePointEnvironment,
    );
  }

  protected onDispose(): void {
    if (
      this._themeProvider &&
      this._themeObserver &&
      this._themeChangedHandler
    ) {
      this._themeProvider.themeChangedEvent.remove(
        this._themeObserver,
        this._themeChangedHandler,
      );
    }

    this._themeObserver = undefined;
    this._themeChangedHandler = undefined;
    this._themeProvider = undefined;
    this._root?.unmount();
    this._root = undefined;
  }

  protected get dataVersion(): Version {
    return Version.parse("1.0");
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription,
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField("description", {
                  label: strings.DescriptionFieldLabel,
                }),
              ],
            },
            {
              groupName: strings.ActivityGroupName,
              groupFields: [
                PropertyPaneTextField("activitySiteId", {
                  label: strings.ActivitySiteIdFieldLabel,
                  description: strings.ActivitySiteIdFieldDescription,
                }),
                PropertyPaneTextField("activityListId", {
                  label: strings.ActivityListIdFieldLabel,
                }),
                PropertyPaneTextField("activityItemId", {
                  label: strings.ActivityItemIdFieldLabel,
                }),
              ],
            },
            {
              groupName: strings.AttachmentsGroupName,
              groupFields: [
                PropertyPaneTextField("attachmentsListId", {
                  label: strings.AttachmentsListIdFieldLabel,
                  description: strings.AttachmentsListIdFieldDescription,
                }),
                PropertyPaneTextField("attachmentsItemId", {
                  label: strings.AttachmentsItemIdFieldLabel,
                }),
              ],
            },
            {
              groupName: strings.CommentsGroupName,
              groupFields: [
                PropertyPaneTextField("commentsListId", {
                  label: strings.CommentsListIdFieldLabel,
                  description: strings.CommentsListIdFieldDescription,
                }),
                PropertyPaneTextField("commentsItemId", {
                  label: strings.CommentsItemIdFieldLabel,
                }),
              ],
            },
            {
              groupName: strings.TaxonomyGroupName,
              groupFields: [
                PropertyPaneTextField("taxonomyTermSetId", {
                  label: strings.TaxonomyTermSetIdFieldLabel,
                  description: strings.TaxonomyTermSetIdFieldDescription,
                }),
              ],
            },
          ],
        },
      ],
    };
  }
}
