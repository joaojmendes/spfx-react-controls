import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IItemPickerOption } from '../ItemPicker/IItemPickerOption';

/** Sort order for the SharePoint content type collection. */
export enum ContentTypesOrderBy {
  /** Sort by display name. */
  Name = 'Name',
  /** Sort by the string representation of the SharePoint content type ID. */
  Id = 'StringId',
}

/** Content type returned by SharePoint and passed to selection handlers. */
export interface IContentTypePickerContentType {
  /** The SharePoint content type ID. */
  Id: { StringValue: string };
  /** The string representation of the ID. */
  StringId?: string;
  /** The display name. */
  Name?: string;
  /** The description. */
  Description?: string;
  /** The SharePoint content type group. */
  Group?: string;
  /** Whether the content type is hidden. */
  Hidden?: boolean;
  /** Whether the content type is read-only. */
  ReadOnly?: boolean;
  /** The document template. */
  DocumentTemplate?: string;
  /** The document template URL. */
  DocumentTemplateUrl?: string;
  /** The SharePoint content type schema, when returned by the source. */
  SchemaXml?: string;
}

/** The ItemPicker option and its underlying SharePoint content type. */
export interface IContentTypePickerOption extends IItemPickerOption {
  /** The content type associated with this option. */
  contentType: IContentTypePickerContentType;
}

/** Scope, filters and ordering for a content type request. */
export interface IContentTypePickerQueryOptions {
  /** List or library ID. Omit to use the site's content types. */
  listId?: string;
  /** Target web URL. Defaults to the web from the SPFx context. */
  webAbsoluteUrl?: string;
  /** Only include content types from this group. */
  group?: string;
  /** Include hidden content types. Defaults to true. */
  includeHidden?: boolean;
  /** Include read-only content types. Defaults to true. */
  includeReadOnly?: boolean;
  /** OData filter that takes precedence over group and the include flags. */
  filter?: string;
  /** Optional sort order for the results. */
  orderBy?: ContentTypesOrderBy;
}

/** Props for the SharePoint content type picker. */
export interface IContentTypePickerProps extends IContentTypePickerQueryOptions {
  /** Explicit SPFx context. Defaults to the context from SPFxControlsProvider. */
  context?: BaseComponentContext;
  /** CSS class applied to the picker container. */
  className?: string;
  /** CSS width of the picker. */
  width?: string | number;
  /** Disable the picker. */
  disabled?: boolean;
  /** Visible label and accessible name of the picker. */
  label?: string;
  /** Search input placeholder. */
  placeholder?: string;
  /** Allow multiple selections. Defaults to false. */
  multiSelect?: boolean;
  /** Maximum number of selections in multi-select mode. */
  maxSelectedOptions?: number;
  /** Show a clear action in single-select mode. Defaults to false. */
  showBlankOption?: boolean;
  /** Controlled content type ID or IDs. Omit for internal selection state. */
  selectedContentTypes?: string | string[];
  /** Controlled option objects. Takes precedence over selectedContentTypes. */
  selectedOptions?: IContentTypePickerOption[];
  /** Receives one content type, undefined when single selection is cleared, or an array in multi-select mode. */
  onSelectionChanged?: (value: IContentTypePickerContentType | IContentTypePickerContentType[] | undefined) => void;
  /** Receives the complete selection as ItemPicker options. */
  onSelectionChange?: (options: IContentTypePickerOption[]) => void;
  /** Post-filter the catalog returned by the data source. */
  filterItems?: (contentTypes: IContentTypePickerContentType[]) => IContentTypePickerContentType[];
  /**
   * Load the catalog through a custom client or fixture. The loader applies
   * the supplied scope, filters and ordering. The picker handles search and paging.
   */
  loadContentTypes?: (
    query: IContentTypePickerQueryOptions,
    signal: AbortSignal,
  ) => Promise<IContentTypePickerContentType[]>;
  /** Debounce delay for search input. Defaults to 300 ms. */
  searchDebounceMs?: number;
  /** Message when no available content types match. */
  noResultsMessage?: string;
  /** Message while loading the catalog. */
  loadingMessage?: string;
  /** Message when loading fails. */
  errorMessage?: string;
  /** Label for the retry action. */
  retryMessage?: string;
}
