import { roleNames, roles } from '../../../src/permissions'
import type { RoleName } from '../../../src/permissions'
 
// This file keeps NO chart of its own. It asks YOUR API's chart
// (src/permissions.ts at the repo root, from Lab 05-03), so the page and
// the API cannot disagree. It is a convenience for the person, NOT
// security: the API checks again on every request, and the API decides.
 
// The role names your API's chart knows. A brand-new sign-up has the role
// "user", which is not in this list, so the page treats them as having no
// role yet.
const knownRoles: readonly string[] = roleNames
 
export function hasRole(role: string | undefined): boolean {
  return role !== undefined && knownRoles.includes(role)
}
 
// Does this role hold this permission? Write it as 'issue:delete'.
export function can(role: string | undefined, permission: string): boolean {
  if (role === undefined || !knownRoles.includes(role)) return false
  const [resource, action] = permission.split(':')
  return roles[role as RoleName].authorize({ [resource]: [action] }).success
}
