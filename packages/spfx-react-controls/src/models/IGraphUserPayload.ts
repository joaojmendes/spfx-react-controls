// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Structural subset of the Graph `user` resource (all fields optional —
 * projections and `$expand` fragments never guarantee more).
 */
export interface IGraphUserPayload {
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
  manager?: IGraphUserPayload & { manager?: unknown };
}
