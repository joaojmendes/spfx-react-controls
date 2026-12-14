// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Structural subset of the Graph `user` resource (all fields optional —
 * projections and `$expand` fragments never guarantee more).
 */
export interface IGraphUserPayload {
  /**
   * Graph polymorphic discriminator. `'#microsoft.graph.user'` inside
   * polymorphic `directoryObject` collections (direct reports, manager
   * expansions), `'#microsoft.graph.orgContact'` for org contacts, or
   * **absent** on single-resource responses (`GET /users/{id}`, `/me`)
   * and typed SDK models where the endpoint fixes the resource type.
   * See `mapGraphDirectoryObjectToPerson` for the accepted set.
   */
  '@odata.type'?: string;
  id?: string;
  displayName?: string;
  mail?: string;
  userPrincipalName?: string;
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  businessPhones?: string[];
  mobilePhone?: string;
  companyName?: string;
  employeeId?: string;
  managerId?: string;
  aboutMe?: string;
  skills?: string[];
  userType?: string;
  photoUrl?: string;
  /**
   * Nested manager from `$expand=manager($levels=max)`. The self-referencing
   * type also admits `orgContact` entries (structurally compatible: id,
   * displayName, mail). At runtime the field may arrive as a navigation
   * link or another non-object value; `unwrapNestedManager` validates it.
   */
  manager?: IGraphUserPayload;
}
