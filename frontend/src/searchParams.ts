import { prioritySchema, statusSchema } from './types'
import type { Priority, Status } from './types'
 
// Anything typed into the address bar can say anything. Only accept the real choices.
export function statusOrAny(value: string | null): Status | 'any' {
  const parsed = statusSchema.safeParse(value)
  return parsed.success ? parsed.data : 'any'
}
 
export function priorityOrAny(value: string | null): Priority | 'any' {
  const parsed = prioritySchema.safeParse(value)
  return parsed.success ? parsed.data : 'any'
}
 
export function sortOrNewest(value: string | null): 'createdOn' | '-createdOn' {
  return value === 'createdOn' ? 'createdOn' : '-createdOn'
}
