// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type * as React from 'react';
import type { IPerson } from './IPerson';
import type { TPersonCardActions } from './TPersonCardActions';
import type { IPeopleControlCommonProps } from './IPeopleControlCommonProps';
import type { IOrganizationChartDataProps } from './IOrganizationChartDataProps';
import type { IOrganizationChartStrings } from './IOrganizationChartStrings';

/**
 * Public props — `OrganizationChart` control. Data lifecycle lives in
 * `useOrganizationChartData`; the control receives the same mode props and
 * forwards them to that hook.
 */
export interface IOrganizationChartProps
  extends IOrganizationChartDataProps,
    IPeopleControlCommonProps {
  /** Default focus person beyond `startUserId`; uncontrolled once the user picks. */
  initialUserId?: string;
  /** Direct reports / peers page size. Defaults to 20. */
  defaultPageSize?: number;
  /** Render the multi-level manager chain above the focal person. Defaults to `true`. */
  showManagerChain?: boolean;
  /** Render the peers section. Defaults to `true`. */
  showPeers?: boolean;
  /**
   * Render the employee picker to change the focal person. Defaults to
   * `true`. Automatic mode searches the directory through Microsoft Graph
   * (the picker is skipped when no SPFx context resolves); static mode
   * searches the supplied `people` collection in memory; custom mode has
   * no directory source, so the picker is not rendered.
   */
  showPicker?: boolean;
  /** Maximum rendered height (CSS value); host webparts typically set this. */
  height?: string | number;
  /** Additional class on the root element. */
  className?: string;
  /** Override the focal/branch person card rendering. */
  renderPersonCard?: (person: IPerson) => React.ReactNode;
  /** Fired when the focal person changes (undefined when the picker is cleared). */
  onUserSelect?: (person: IPerson | undefined) => void;
  /** Per-action person-card overrides. */
  actions?: TPersonCardActions;
  /** Localization overrides; falls back to the library strings. */
  strings?: Partial<IOrganizationChartStrings>;
}
