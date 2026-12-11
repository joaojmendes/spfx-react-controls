// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IPerson } from './IPerson';

/**
 * A person rendered inside the organization-chart hierarchy, enriched with
 * the navigation facts the chart needs to expand/collapse branches.
 */
export interface IOrganizationNode extends IPerson {
  /** Full manager chain, ordered top-down (most senior first). */
  managers: IOrgChainMember[];
  /** Depth of this node below the root of the rendered chart. */
  level: number;
  /** Total number of direct reports of this person. */
  totalDirectReports?: number;
  /** Whether this node has at least one direct report. */
  hasDirectReports?: boolean;
  /** UI hint: whether the direct-reports branch is currently expanded. */
  isExpanded?: boolean;
}

/** A member of the manager chain above the focal person. */
export interface IOrgChainMember {
  /** Stable unique identifier. */
  id: string;
  /** Full display name. */
  displayName: string;
  /** Job title / position. */
  jobTitle?: string;
  /** Department name. */
  department?: string;
  /** Primary SMTP address. */
  mail?: string;
  /** User principal name. */
  userPrincipalName: string;
  /** Resolved photo URL, if known. */
  photoUrl?: string;
  /** Total number of direct reports of this manager. */
  totalDirectReports?: number;
}