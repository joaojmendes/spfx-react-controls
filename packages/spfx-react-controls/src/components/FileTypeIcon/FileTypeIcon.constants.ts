/**
 * Every icon in the Fluent UI file type icon set (`@fluentui/react-file-type-icons`),
 * including icons for items without an extension, such as folders, lists, and news.
 */
export const FILE_TYPE_ICON_NAMES = [
  "accdb", "agentwork", "aipage", "archive", "album", "audio", "calendar",
  "classifier", "clipchamp", "cliptemplate", "code", "contact", "copilot",
  "csv", "companyfolder", "designer", "desktopfolder", "docset",
  "documentsfolder", "docuworks", "docx", "dotx", "email", "exe",
  "fabricontology", "favoritesfolder", "folder", "font", "form", "genericfile",
  "html", "ipynb", "inkcanvas", "link", "linkedfolder", "listform", "listitem",
  "loop", "loopworkspace", "officescript", "splist", "mcworld", "md",
  "mctemplate", "model", "mpp", "mpt", "multiple", "one", "onepage", "onetoc",
  "pbiapp", "pbidashboard", "pbipagereport", "pbiscorecard", "pbisemmodel",
  "pdf", "photo", "photo360", "picturesfolder", "planner", "portfolio", "potx",
  "powerbi", "ppsx", "pptx", "presentation", "pub", "spo", "spocampaign",
  "sponews", "spreadsheet", "rtf", "sharedfolder", "playlist", "sway",
  "sysfile", "todoitem", "txt", "vaultclosed", "vaultopen", "vector", "video",
  "video360", "vsdx", "vssx", "vstx", "whiteboard", "wikipage", "xlsx", "xltx",
  "xml", "xsn", "zip",
] as const;

/** Icon used when the extension is unknown or missing. */
export const FILE_TYPE_ICON_GENERIC = "genericfile";

export const FILE_TYPE_ICON_DEFAULT_SIZE = 16;

/** Fluent CDN snapshot that serves every icon in `FILE_TYPE_ICON_NAMES`. */
export const FILE_TYPE_ICON_CDN_BASE_URL =
  "https://res.cdn.office.net/files/fabric-cdn-prod_20261110.001/assets/item-types";

/** Fluent has no 1.5x artwork at this size. */
export const FILE_TYPE_ICON_SIZE_WITHOUT_HIGH_DPI = 20;
