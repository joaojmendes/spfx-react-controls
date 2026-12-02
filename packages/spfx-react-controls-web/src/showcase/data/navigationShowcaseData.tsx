import React from 'react';
import {
  HomeRegular,
  SettingsRegular,
  PersonRegular,
  CalendarRegular,
  MailRegular,
  DocumentRegular,
  ChatRegular,
  SearchRegular,
  AddRegular,
  EditRegular,
  DeleteRegular,
  FilterRegular,
  ArrowDownloadRegular,
  ArrowSyncRegular,
  ShareRegular,
  BoardRegular,
  PeopleTeamRegular,
  ClipboardTaskListLtrRegular,
} from '@fluentui/react-icons';
import type { IControlItem, IToolbarItem, INavItem } from '@spteck/spfx-react-controls';

export const breadcrumbItems = [
  { label: 'Home', onClick: () => undefined },
  { label: 'Projects', onClick: () => undefined },
  { label: 'Alpha', onClick: () => undefined },
  { label: 'Settings' },
];

export const menuOptions = [
  {
    key: 'edit',
    text: 'Edit',
    description: 'Edit the current item',
    selected: false,
  },
  {
    key: 'duplicate',
    text: 'Duplicate',
    description: 'Copy and create new',
    selected: false,
  },
  {
    key: 'archive',
    text: 'Archive',
    description: 'Move to archive',
    selected: false,
  },
  {
    key: 'delete',
    text: 'Delete',
    color: 'red',
    description: 'Permanently remove',
    selected: false,
  },
];

// --- Extra option sets for the new ButtonMenu modes ---

export const filterOptions = [
  { key: 'active', text: 'Active', itemType: 'checkbox' as const },
  { key: 'pending', text: 'Pending', itemType: 'checkbox' as const },
  { key: 'archived', text: 'Archived', itemType: 'checkbox' as const, disabled: true },
];

export const itemModeOptions = [
  {
    key: 'create',
    text: 'Create new',
    icon: <AddRegular />,
    itemType: 'item' as const,
  },
  {
    key: 'edit',
    text: 'Edit',
    icon: <EditRegular />,
    itemType: 'item' as const,
  },
  {
    key: 'delete',
    text: 'Delete',
    icon: <DeleteRegular />,
    itemType: 'item' as const,
    secondaryContent: '⌫',
  },
];

export const sectionedMenuOptions = [
  { key: 'h1', text: 'View', itemType: 'header' as const },
  { key: 'grid', text: 'Grid', itemType: 'radio' as const },
  { key: 'list', text: 'List', itemType: 'radio' as const },
  { key: 'board', text: 'Board', itemType: 'radio' as const },
  { key: 'd1', text: '', itemType: 'divider' as const },
  { key: 'h2', text: 'Actions', itemType: 'header' as const },
  { key: 'rename', text: 'Rename', itemType: 'item' as const },
  { key: 'archive', text: 'Archive', itemType: 'item' as const },
];

export const priorityOptions = [
  { key: 'low', text: 'Low priority', itemType: 'radio' as const },
  { key: 'normal', text: 'Normal priority', itemType: 'radio' as const },
  { key: 'high', text: 'High priority', itemType: 'radio' as const },
];

export const controlBarItems: IControlItem[] = [
  { id: 'home', name: 'Home', icon: <HomeRegular /> },
  { id: 'mail', name: 'Mail', icon: <MailRegular /> },
  { id: 'calendar', name: 'Calendar', icon: <CalendarRegular /> },
  { id: 'people', name: 'People', icon: <PersonRegular /> },
  { id: 'documents', name: 'Documents', icon: <DocumentRegular /> },
  { id: 'chat', name: 'Chat', icon: <ChatRegular /> },
  { id: 'search', name: 'Search', icon: <SearchRegular /> },
  { id: 'settings', name: 'Settings', icon: <SettingsRegular /> },
];

export interface OverflowAction {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export const overflowActions: OverflowAction[] = [
  { id: 'open', label: 'Open', icon: <DocumentRegular /> },
  { id: 'send', label: 'Send', icon: <MailRegular /> },
  { id: 'chat', label: 'Chat', icon: <ChatRegular /> },
  { id: 'search', label: 'Search', icon: <SearchRegular /> },
  { id: 'settings', label: 'Settings', icon: <SettingsRegular /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarRegular /> },
  { id: 'profile', label: 'Profile', icon: <PersonRegular /> },
  { id: 'home', label: 'Home', icon: <HomeRegular /> },
];

export const toolbarItems: IToolbarItem[] = [
  {
    key: 'new',
    label: 'New',
    icon: <AddRegular />,
    tooltip: 'Create new item',
    onClick: () => undefined,
    group: 'actions',
  },
  {
    key: 'edit',
    label: 'Edit',
    icon: <EditRegular />,
    tooltip: 'Edit selected',
    onClick: () => undefined,
    group: 'actions',
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <DeleteRegular />,
    tooltip: 'Delete selected',
    onClick: () => undefined,
    group: 'actions',
  },
  {
    key: 'filter',
    label: 'Filter',
    icon: <FilterRegular />,
    tooltip: 'Filter items',
    onClick: () => undefined,
    group: 'view',
  },
  {
    key: 'refresh',
    label: 'Refresh',
    icon: <ArrowSyncRegular />,
    tooltip: 'Refresh list',
    onClick: () => undefined,
    group: 'view',
  },
];

export const toolbarFarItems: IToolbarItem[] = [
  {
    key: 'share',
    label: 'Share',
    icon: <ShareRegular />,
    tooltip: 'Share item',
    onClick: () => undefined,
  },
  {
    key: 'export',
    label: 'Export',
    icon: <ArrowDownloadRegular />,
    tooltip: 'Export data',
    onClick: () => undefined,
  },
];

/* ─── Navigation component data ─── */

export const navigationItems: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  { key: 'calendar', name: 'Calendar', icon: <CalendarRegular />, href: '/calendar' },
  {
    key: 'projects',
    name: 'Projects',
    icon: <BoardRegular />,
    children: [
      { key: 'proj-active', name: 'Active', href: '/projects/active' },
      { key: 'proj-archived', name: 'Archived', href: '/projects/archived' },
      { key: 'proj-tasks', name: 'Tasks', href: '/projects/tasks' },
    ],
  },
  {
    key: 'team',
    name: 'Team',
    icon: <PeopleTeamRegular />,
    children: [
      { key: 'team-members', name: 'Members', href: '/team/members' },
      { key: 'team-groups', name: 'Groups', href: '/team/groups' },
    ],
  },
  { key: 'reports', name: 'Reports', icon: <ClipboardTaskListLtrRegular />, href: '/reports' },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

/* ─── Navigation with Section Headers ─── */

export const navigationItemsWithSections: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  {
    key: 'workspace',
    name: 'Workspace',
    isSectionHeader: true,
    children: [
      { key: 'ws-projects', name: 'Projects', icon: <BoardRegular />, href: '/projects' },
      { key: 'ws-tasks', name: 'Tasks', icon: <ClipboardTaskListLtrRegular />, href: '/tasks' },
      { key: 'ws-docs', name: 'Documents', icon: <DocumentRegular />, href: '/documents' },
    ],
  },
  {
    key: 'people',
    name: 'People',
    isSectionHeader: true,
    children: [
      { key: 'ppl-team', name: 'Team', icon: <PeopleTeamRegular />, href: '/team' },
      { key: 'ppl-contacts', name: 'Contacts', icon: <PersonRegular />, href: '/contacts' },
    ],
  },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];
