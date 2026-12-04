import type { ComponentType } from 'react';
import {
  AddRegular,
  ArrowDownloadRegular,
  ArrowUploadRegular,
  CalendarLtrRegular,
  ChatRegular,
  CheckmarkRegular,
  DocumentRegular,
  EditRegular,
  ErrorCircleRegular,
  FolderRegular,
  InfoRegular,
  LinkRegular,
  LockClosedRegular,
  MailRegular,
  OptionsRegular,
  PeopleRegular,
  PersonRegular,
  PhoneRegular,
  SearchRegular,
  SettingsRegular,
  VideoRegular,
  WarningRegular,
  WrenchRegular,
} from '@fluentui/react-icons';

/**
 * Curated mapping of the most common Office UI Fabric icon names used with
 * the classic PnP `Placeholder.iconName` prop to Fluent UI 9 system icons.
 *
 * Unknown names fall back to `SettingsRegular` (see `Placeholder`).
 */
export const PLACEHOLDER_ICON_NAME_MAP: Record<string, ComponentType> = {
  Edit: EditRegular,
  Page: DocumentRegular,
  File: DocumentRegular,
  Add: AddRegular,
  Settings: SettingsRegular,
  Configure: SettingsRegular,
  CogWheel: SettingsRegular,
  Tune: OptionsRegular,
  Build: WrenchRegular,
  Search: SearchRegular,
  Info: InfoRegular,
  Warning: WarningRegular,
  Error: ErrorCircleRegular,
  CheckMark: CheckmarkRegular,
  Upload: ArrowUploadRegular,
  Download: ArrowDownloadRegular,
  Calendar: CalendarLtrRegular,
  People: PeopleRegular,
  Folder: FolderRegular,
  Link: LinkRegular,
  Mail: MailRegular,
  Message: ChatRegular,
  Phone: PhoneRegular,
  Video: VideoRegular,
  User: PersonRegular,
  Contact: PersonRegular,
  Lock: LockClosedRegular,
};
