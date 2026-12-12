// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type * as React from 'react';
import type { IPerson } from './IPerson';
import type { IPersonCardActions } from './IPersonCardActions';
import type { IPeopleControlCommonProps } from './IPeopleControlCommonProps';
import type { ICompanyDirectoryDataProps } from './ICompanyDirectoryDataProps';
import type { ICompanyDirectoryStrings } from './ICompanyDirectoryStrings';

/**
 * PROPOSED public props — `CompanyDirectory` control (no UI implementation
 * in this phase). Data lifecycle lives in `useCompanyDirectoryData`; the
 * control receives the same mode props and forwards them to that hook.
 */
export interface ICompanyDirectoryProps
  extends ICompanyDirectoryDataProps,
    IPeopleControlCommonProps {
  /** Initial layout. Defaults to `'grid'`. */
  defaultLayout?: 'grid' | 'list';
  /** Page size for infinite/detailed paging. Defaults to 20. */
  pageSize?: number;
  /** Enable infinite scroll paging in grid/list. Defaults to `true`. */
  enableInfiniteScroll?: boolean;
  /** Hide the search toolbar. Defaults to `false`. */
  hideSearch?: boolean;
  /** Hide the layout toggle. Defaults to `false`. */
  hideLayoutToggle?: boolean;
  /** Maximum rendered height (CSS value). */
  height?: string | number;
  /** Additional class on the root element. */
  className?: string;
  /** Override person card rendering in the grid view. */
  renderPersonCard?: (person: IPerson) => React.ReactNode;
  /** Fired when a person is activated (card click or row double-click). */
  onPersonClick?: (person: IPerson) => void;
  /** Per-action person-card overrides. */
  actions?: IPersonCardActions;
  /** Localization overrides; falls back to the library strings. */
  strings?: Partial<ICompanyDirectoryStrings>;
}
