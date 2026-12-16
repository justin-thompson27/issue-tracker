/* import { useState } from 'react'
import type { Issue, Status } from '../types'
 
type IssueCardProps = {
  issue: Issue
  onSelect?: (id: string) => void
  onStatusChange?: (id: string, status: Status) => void
  onDelete?: (id: string) => void
}
 
export function IssueCard({ issue, onSelect, onStatusChange, onDelete }: IssueCardProps) {
  const [confirming, setConfirming] = useState(false)
 
  return (
    <article>
      <h3>{issue.title}</h3>
      <p>{issue.status}</p>
      <p>Priority: {issue.priority}</p>
      <p>Reported by {issue.author.fullName}</p>
      {onSelect && (
        <button type="button" onClick={() => onSelect(issue._id)}>
          View
        </button>
      )}
      {onStatusChange && (
        <label>
          Status
          <select
            value={issue.status}
            onChange={(e) => {
              const parsed = e.target.value
              if (parsed === 'open' || parsed === 'in-progress' || parsed === 'closed') {
                onStatusChange(issue._id, parsed)
              }
            }}
          >
            <option value="open">open</option>
            <option value="in-progress">in-progress</option>
            <option value="closed">closed</option>
          </select>
        </label>
      )}
      {onDelete && !confirming && (
        <button type="button" onClick={() => setConfirming(true)}>
          Delete
        </button>
      )}
      {onDelete && confirming && (
        <span>
          <span>Delete this issue?</span>
          <button type="button" onClick={() => onDelete(issue._id)}>
            Yes, delete
          </button>
          <button type="button" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </span>
      )}
    </article>
  )
}
 */


import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { Issue, Status } from '../types'
import type { CombinedExtendedUser } from '../../../src/schema/userSchemas'
 
type IssueCardProps = {
  issue: Issue
  users? : CombinedExtendedUser[]
  onSelect?: (id: string) => void
  onStatusChange?: (id: string, status: Status) => void
  onDelete?: (id: string) => void
  onAssign?: (id:string, user: string) => void 
}
 
export const priorityBadge = {
  low: 'secondary',
  medium: 'outline',
  high: 'destructive',
} as const
 
export function IssueCard({ users ,issue, onSelect, onStatusChange, onDelete , onAssign }: IssueCardProps) {
  const [confirming, setConfirming] = useState(false)
 
  return (
    <article>
      <Card className="bg-[#a39bd3]">
        <CardContent className="flex flex-col gap-3">
          <h3 className="text-lg font-medium">{issue.title}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{issue.status}</Badge>
            <Badge variant={priorityBadge[issue.priority]}>Priority: {issue.priority}</Badge>
          </div>
          
          <div className='text-sm italic'>
             <p className="text-zinc-800 ">Reported by {issue.author.fullName}</p>
             <p className=' text-fuchsia-800 '>Assigned to {issue.assignedTo?.fullName ?? "no one"}</p>
          </div>

          <div className='flex flex-wrap items-center gap-4'>
               {onSelect && (
              <Button type="button" variant="outline" size="sm" className=" hover:bg-accent border border-black text-fuchsia-500 hover:text-fuchsia-600" onClick={() => onSelect(issue._id)}>
                View
              </Button>
            )}
             {onDelete && !confirming && (
              <Button  className="ml-auto bg-white text-red-800 border-black hover:bg-red-400 hover:text-red-900 " type="button" variant="ghost" size="sm" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            )}
            {onDelete && confirming && (
              <span className="ml-auto flex flex-wrap items-center gap-2 text-sm">
                <span>Delete this issue?</span>
                <Button type="button" variant="destructive" size="sm" className="border border-black" onClick={() => onDelete(issue._id)}>
                  Yes, delete
                </Button>
                <Button type="button" variant="outline" size="sm" className="border border-black" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
              </span>
            )}

          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-black/20 pt-4 sm:grid-cols-2">
           
            {onAssign && (  
              <label className=" text-purple-600 flex flex-col gap-1.5 text-sm font-medium w-full">
                Assignee
                <NativeSelect  className=" w-full border-black"              
                  size="sm"
                   value={issue.assignedTo?.userId ?? ""}
                  onChange={(e) => {
                     const userId = e.target.value

                      if (userId) {
                        onAssign(issue._id, userId)
                      }
                    }}
                  >
                  {!issue.assignedTo && (
                  <NativeSelectOption value="" disabled>Unassigned</NativeSelectOption>
                  )}
                     {users?.map((user) => (
                  <NativeSelectOption  key={user.userId} value={user.userId}>
                    {user.fullName}
                  </NativeSelectOption>
              ))}
                </NativeSelect>
              </label>
              )}
            {onStatusChange && (
              <label className=" text-fuchsia-600 flex flex-col gap-1.5 text-sm font-medium w-full">
                Status
                <NativeSelect  className="w-full border-black"              
                  size="sm"
                  value={issue.status}
                  onChange={(e) => {
                    const next = e.target.value
                    if (next === 'open' || next === 'in-progress' || next === 'closed') {
                      onStatusChange(issue._id, next)
                    }
                  }}
                >
                  <NativeSelectOption value="open">open</NativeSelectOption>
                  <NativeSelectOption value="in-progress">in-progress</NativeSelectOption>
                  <NativeSelectOption value="closed">closed</NativeSelectOption>
                </NativeSelect>
              </label>
            )}
           
          </div>
        </CardContent>
      </Card>
    </article>
  )
}


