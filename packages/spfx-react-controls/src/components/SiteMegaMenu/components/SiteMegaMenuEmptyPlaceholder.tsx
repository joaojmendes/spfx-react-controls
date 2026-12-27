// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuEmptyPlaceholder.tsx.
// Only the component name changed (WorkspaceMenuEmptyPlaceholder ->
// SiteMegaMenuEmptyPlaceholder) and imports resolved to sibling components;
// rendering behavior preserved.
import * as React from 'react';
import { Icon } from '@iconify/react';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import type { IWorkspaceMenuEmptyPlaceholderProps } from '../models/IWorkspaceMenuEmptyPlaceholderProps';

export const SiteMegaMenuEmptyPlaceholder: React.FC<IWorkspaceMenuEmptyPlaceholderProps> = ({ icon, message }) => {
  const { styles } = useWorkspaceMenuStyles();

  return (
    <StackV2
      direction="vertical"
      alignItems="center"
      justifyContent="center"
      gap="s"
      className={styles.emptyPlaceholder}
    >
      <Icon icon={icon} width={32} height={32} className={styles.emptyPlaceholderIcon} />
      <TypographyControl fontWeight="semibold" className={styles.emptyPlaceholderText}>
        {message}
      </TypographyControl>
    </StackV2>
  );
};

SiteMegaMenuEmptyPlaceholder.displayName = 'SiteMegaMenuEmptyPlaceholder';