// String contract for the SiteMegaMenu control.
// Ported from sharepoint-mega-menu@95de470e
// src/extensions/sharePointMegaMenu/loc/myStrings.d.ts
// (ISharePointMegaMenuApplicationCustomizerStrings). Original key names and
// string meanings are preserved exactly; the Application Customizer host and
// licensing were removed as approved functional changes.
// Two additive keys (WorkspaceMenuMoreLabel, WorkspaceMenuLoadingMenuLabel)
// localize strings the source hardcoded outside its loc bundle
// (the default "More" overflow label and the skeleton loading aria-label).
// SM1B.2 additive keys localize the strings the source resolved through the
// getLocalizedText(key, fallback) pattern (English fallback literals) or
// hardcoded inline in the editor components; the English values preserve the
// exact source fallback texts.

export interface ISiteMegaMenuStrings {
  actionTooltipÇabel: string;
  Title: string;
  WorkspaceMenuActionAvailableLabel: string;
  WorkspaceMenuActionAvailableOffLabel: string;
  WorkspaceMenuActionAvailableOnLabel: string;
  WorkspaceMenuActionCommandLabel: string;
  WorkspaceMenuActionFallbackLabel: string;
  WorkspaceMenuActionHiddenLabel: string;
  WorkspaceMenuActionsDescription: string;
  WorkspaceMenuActionsTitle: string;
  WorkspaceMenuAddActionLabel: string;
  WorkspaceMenuAddLinkLabel: string;
  WorkspaceMenuAddMenuLabel: string;
  WorkspaceMenuAddPanelFooterButtonLabel: string;
  WorkspaceMenuAddSectionLabel: string;
  WorkspaceMenuAddSectionLinkLabel: string;
  WorkspaceMenuAudienceDescription: string;
  WorkspaceMenuAudienceNoResultsLabel: string;
  WorkspaceMenuAudienceResolutionErrorMessage: string;
  WorkspaceMenuAudienceResolutionErrorTitle: string;
  WorkspaceMenuAudienceSearchError: string;
  WorkspaceMenuAudienceSearchPlaceholder: string;
  WorkspaceMenuAudienceSearchingLabel: string;
  WorkspaceMenuAudienceTitle: string;
  WorkspaceMenuBadgeLabel: string;
  WorkspaceMenuBackgroundColorLabel: string;
  WorkspaceMenuBrandDescription: string;
  WorkspaceMenuBrandTitle: string;
  WorkspaceMenuBreadcrumbHomeLabel: string;
  WorkspaceMenuBreadcrumbNavigationLabel: string;
  WorkspaceMenuBehaviorTitle: string;
  WorkspaceMenuCancelLabel: string;
  WorkspaceMenuCloseMobileLabel: string;
  WorkspaceMenuCollapseLabel: string;
  WorkspaceMenuDeleteLabel: string;
  WorkspaceMenuDescriptionLabel: string;
  WorkspaceMenuDirectLinksTitle: string;
  WorkspaceMenuDragToReorderLabel: string;
  WorkspaceMenuExpandLabel: string;
  WorkspaceMenuFeaturedDescriptionLabel: string;
  WorkspaceMenuFeaturedTitleLabel: string;
  WorkspaceMenuIconLabel: string;
  WorkspaceMenuImageAltTextLabel: string;
  WorkspaceMenuImageLabel: string;
  WorkspaceMenuImageSizeLabel: string;
  WorkspaceMenuImageSizeLargeLabel: string;
  WorkspaceMenuImageSizeMediumLabel: string;
  WorkspaceMenuImageSizeSmallLabel: string;
  WorkspaceMenuItemFallbackLabel: string;
  WorkspaceMenuItemPropertiesTitle: string;
  WorkspaceMenuItemsDescription: string;
  WorkspaceMenuItemsTitle: string;
  WorkspaceMenuKeyLabel: string;
  WorkspaceMenuLinkFallbackLabel: string;
  WorkspaceMenuMediaLabel: string;
  WorkspaceMenuMobileBreakpointLabel: string;
  WorkspaceMenuMobileLabel: string;
  WorkspaceMenuMoveDownLabel: string;
  WorkspaceMenuMoveUpLabel: string;
  WorkspaceMenuNavigationLabel: string;
  WorkspaceMenuNavigationTargetLabel: string;
  WorkspaceMenuNewActionDefaultText: string;
  WorkspaceMenuNewLinkDefaultText: string;
  WorkspaceMenuNewMenuDefaultText: string;
  WorkspaceMenuNewSectionDefaultText: string;
  WorkspaceMenuNoDirectLinksText: string;
  WorkspaceMenuNoPanelFooterButtonsText: string;
  WorkspaceMenuNoSectionLinksText: string;
  WorkspaceMenuNoSectionsText: string;
  WorkspaceMenuOpenLabel: string;
  WorkspaceMenuOverflowLabel: string;
  WorkspaceMenuOverflowPriorityLabel: string;
  WorkspaceMenuPanelFooterButtonsTitle: string;
  WorkspaceMenuPanelFooterLabel: string;
  WorkspaceMenuPanelWidthLabel: string;
  WorkspaceMenuPropertiesDescription: string;
  WorkspaceMenuPropertiesTitle: string;
  WorkspaceMenuRequiredActionLabel: string;
  WorkspaceMenuSaveLabel: string;
  WorkspaceMenuSectionFallbackLabel: string;
  WorkspaceMenuSectionLinksTitle: string;
  WorkspaceMenuSectionPropertiesTitle: string;
  WorkspaceMenuSectionsTitle: string;
  WorkspaceMenuSelectIconLabel: string;
  WorkspaceMenuSelectImageDialogTitle: string;
  WorkspaceMenuSelectImageLabel: string;
  WorkspaceMenuSelectNavigationDialogTitle: string;
  WorkspaceMenuSelectNavigationLabel: string;
  WorkspaceMenuRemoveImageLabel: string;
  WorkspaceMenuResetBackgroundColorLabel: string;
  WorkspaceMenuSettingsActionLabel: string;
  WorkspaceMenuTextLabel: string;
  WorkspaceMenuTitleLabel: string;
  WorkspaceMenuToolsActionLabel: string;
  WorkspaceMenuToolsPopoverTitle: string;
  WorkspaceMenuUnsafeConfigurationMessage: string;
  WorkspaceMenuUnsafeConfigurationTitle: string;
  WorkspaceMenuUnsafeNavigationTargetError: string;
  WorkspaceMenuVivaDashboardActionLabel: string;
  WorkspaceMenuM365ServiceHealthActionLabel: string;
  WorkspaceMenuM365ServiceHealthPopoverTitle: string;
  WorkspaceMenuVivaDashboardPopoverTitle: string;
  WorkspaceMenuUserAccountLabel: string;
  WorkspaceMenuUserSignOutLabel: string;
  WorkspaceMenuUserViewAccountLabel: string;
  WorkspaceMenuUserProfileLabel: string;
  WorkspaceMenuUserSwitchAccountLabel: string;
  /** Default overflow menu label ("More"); source hardcoded this in English. */
  WorkspaceMenuMoreLabel: string;
  /** Accessible label of the loading skeleton ("Loading the menu"); source hardcoded Portuguese. */
  WorkspaceMenuLoadingMenuLabel: string;
  /** Source getLocalizedText fallback: "Button appearance". */
  WorkspaceMenuActionAppearanceLabel: string;
  /** Source getLocalizedText fallback: "Default". */
  WorkspaceMenuActionAppearanceDefaultOption: string;
  /** Source getLocalizedText fallback: "Primary". */
  WorkspaceMenuActionAppearancePrimaryOption: string;
  /** Source getLocalizedText fallback: "Secondary". */
  WorkspaceMenuActionAppearanceSecondaryOption: string;
  /** Source getLocalizedText fallback: "Subtle". */
  WorkspaceMenuActionAppearanceSubtleOption: string;
  /** Source getLocalizedText fallback: "Transparent". */
  WorkspaceMenuActionAppearanceTransparentOption: string;
  /** Source getLocalizedText fallback: "Button shape". */
  WorkspaceMenuActionShapeLabel: string;
  /** Source getLocalizedText fallback: "Default". */
  WorkspaceMenuActionShapeDefaultOption: string;
  /** Source getLocalizedText fallback: "Rounded". */
  WorkspaceMenuActionShapeRoundedOption: string;
  /** Source getLocalizedText fallback: "Circular". */
  WorkspaceMenuActionShapeCircularOption: string;
  /** Source getLocalizedText fallback: "Square". */
  WorkspaceMenuActionShapeSquareOption: string;
  /** Source getLocalizedText fallback: "Icon only". */
  WorkspaceMenuActionShowIconOnlyLabel: string;
  /** Source getLocalizedText fallback: "Show icon only". */
  WorkspaceMenuActionShowIconOnlyOnLabel: string;
  /** Source getLocalizedText fallback: "Show icon and text". */
  WorkspaceMenuActionShowIconOnlyOffLabel: string;
  /** Source getLocalizedText fallback: "No Actions Defined". */
  WorkspaceMenuNoActionsDefinedText: string;
  /** Source getLocalizedText fallback: "No Menu Items Defined". */
  WorkspaceMenuNoMenuItemsDefinedText: string;
  /** Source hardcoded the row actions tooltip as "Actions" in the link row. */
  WorkspaceMenuRowActionsTooltipLabel: string;
  /** SM5-R: shown when the local scope has no (or an invalid) configurationId. */
  WorkspaceMenuConfigurationIdError: string;
  /** SM5-R: shown when the local scope cannot resolve the SPFx manifest component ID. */
  WorkspaceMenuComponentIdError: string;
}