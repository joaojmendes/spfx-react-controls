declare interface ISharePointDataWebPartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
  ActivityGroupName: string;
  ActivitySiteIdFieldLabel: string;
  ActivitySiteIdFieldDescription: string;
  ActivityListIdFieldLabel: string;
  ActivityItemIdFieldLabel: string;
  AttachmentsGroupName: string;
  AttachmentsListIdFieldLabel: string;
  AttachmentsListIdFieldDescription: string;
  AttachmentsItemIdFieldLabel: string;
  CommentsGroupName: string;
  CommentsListIdFieldLabel: string;
  CommentsListIdFieldDescription: string;
  CommentsItemIdFieldLabel: string;
  TaxonomyGroupName: string;
  TaxonomyTermSetIdFieldLabel: string;
  TaxonomyTermSetIdFieldDescription: string;
  AppLocalEnvironmentSharePoint: string;
  AppLocalEnvironmentTeams: string;
  AppLocalEnvironmentOffice: string;
  AppLocalEnvironmentOutlook: string;
  AppSharePointEnvironment: string;
  AppTeamsTabEnvironment: string;
  AppOfficeEnvironment: string;
  AppOutlookEnvironment: string;
  UnknownEnvironment: string;
}

declare module 'SharePointDataWebPartStrings' {
  const strings: ISharePointDataWebPartStrings;
  export = strings;
}
