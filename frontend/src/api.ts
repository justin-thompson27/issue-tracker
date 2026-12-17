import { z } from 'zod'
import { issueSchema  } from './types'
import type {  Issue , Status  } from './types'
import type { CombinedExtendedUser , EmployeeStatus, } from '../../src/schema/userSchemas'
import {  combinedUserRefSchema} from '../../src/schema/userSchemas'
import type { CreateIssueInput } from './schemas/issueForm'
import {
  triageTitleSchema,
  type TriageTitleSuggestion,
} from './schemas/triageSchemas.ts'

type FieldProblem = { path: string; message: string }
 
export class ApiError extends Error {
  status: number
  details: FieldProblem[]
 
  constructor(status: number, message: string, details: FieldProblem[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}
 
async function send(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(path, init)
  if (!res.ok) { //checks for a res that in between 200 and 299 if not
    let message = `Request failed (${res.status})` //a message will be sent with the status code 
    let details: FieldProblem[] = [] //will store an arrary of field problems which is the status and details of a error
    try {
      const body: unknown = await res.json() //body's value will be the json of the response
      if (typeof body === 'object' && body !== null) { //if the json is a object and not empty and the error body/string isnt null it will be stored in the message and details
        if ('error' in body && typeof body.error === 'string') message = body.error
        if ('details' in body && Array.isArray(body.details)) details = body.details
      }
    } catch {
      // The server did not send JSON. The generic message above is enough.
    }
    throw new ApiError(res.status, message, details) //if the request fails it will throw an error with the status, message and details of the error for example bad gateway, not found, unauthorized, etc.
  }
  return res //otherwise it returns the response if the request is successful
}
 

//init? is Optional request configuration, such as method, headers, or body.
async function getJson<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> { // T is a basic type that accepts any data type
  const res = await send(path, init)
  

  const body: unknown = await res.json()
  const result = schema.safeParse(body)
   if (!result.success) {
    console.log('BAD RESPONSE FROM', path, body)
    console.log('ZOD ISSUES:', JSON.stringify(result.error.issues, null, 2))
    throw result.error
  }
  //sends request to the server and waits for the response and then checks the body of the json against the schema given as a arguement 
  return schema.parse(await res.json()) //throws an error if the body is wrong because this isn't safe parse otherwise it returns the json body

 

}
 

function withBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}
 
export type IssueDraft =  CreateIssueInput;

 

export function listIssues(): Promise<Issue[]> {
  return getJson('/issues?limit=50', z.array(issueSchema)) //added a limit of 50 for list issues
}


export function listUsers(): Promise<CombinedExtendedUser[]> {
  return getJson('/users?limit=50', z.array(combinedUserRefSchema)) //added a limit of 50 for list users
}
/* export function listIssues(): Promise<Issue[]> {
  return getJson('/issues', z.array(issueSchema)) //z.arrary creates an array of the schemas , if a single issue is sent then it will throw an error because multiple issues are expected
  //get json returns a validated array of issues if they all pass the schema check otherwise it will throw an error
}
 */

export function getIssue(id: string): Promise<Issue> {
  return getJson(`/issues/${id}`, issueSchema) //returns the json of a issue with a matching id 
}
 
export function createIssue(draft: IssueDraft): Promise<Issue> {
  return getJson('/issues', issueSchema, withBody('POST', draft)) //returns a new json body with the new issue that was created and the body is the draft which is the new issue that was created
}
 
export function updateIssue(id: string, changes: Partial<IssueDraft>): Promise<Issue> {
  return getJson(`/issues/${id}`, issueSchema, withBody('PATCH', changes)) //returns a new json body with the edited changes the fields changed are only the ones in the issue draft and because it is partial only one of the four is required to be changed per call
}
 
export function setStatus(id: string, status: Status): Promise<Issue> {
  return getJson(`/issues/${id}/status`, issueSchema, withBody('PATCH', { status })) //returns a new json body with the edited status
}


export async function deleteIssue(id: string): Promise<void> {
  await send(`/issues/${id}`, { method: 'DELETE' }) //delete returns nothing because the server doesn't send anything back with the 204 
}


export async function assignIssue(issueId: string,  userId: string , fullName: string): Promise<void> {
  await send( `/issues/${issueId}/assign`, withBody('PATCH', { userId , fullName })
  )
}

export function setUserStatus(id: string, employeeStatus: EmployeeStatus): Promise<CombinedExtendedUser> {
  return getJson(
    `/users/${id}/employee-status`,
    combinedUserRefSchema as unknown as z.ZodType<CombinedExtendedUser>,
    withBody('PATCH', { employeeStatus }),
  )
}

export function generateIssueTitle(
  id: string
): Promise<TriageTitleSuggestion> {
  return getJson<TriageTitleSuggestion>(
    `/issues/${id}/generate-title`,
    triageTitleSchema,
    withBody('POST', {})
  )
}
/*  export function setUserStatus(id: string, status: EmployeeStatus): Promise<CombinedExtendedUser> {
  return getJson<CombinedExtendedUser>(`/users/${id}/employee-status`, combinedUserRefSchema as z.ZodType<CombinedExtendedUser>, withBody('PATCH', { status })) //returns a new json body with the edited status
}
  */

/* export function setUserStatus(id: string, status: EmployeeStatus): Promise<CombinedExtendedUser> {
  return getJson(`/users/${id}/status`,combinedUserRefSchema , withBody('PATCH', { status }),
  )
}
 */
export type SearchParams = {
  q?: string
  status?: Status
  priority?: Issue['priority']
  sort?: 'createdOn' | '-createdOn'
  page?: number
  limit?: number
}
 
// Only the filters that have a value go into the address, for example /issues?status=open&page=2
export function searchIssues(params: SearchParams): Promise<Issue[]> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  const text = query.toString()
  return getJson(text ? `/issues?${text}` : '/issues', z.array(issueSchema))
}
