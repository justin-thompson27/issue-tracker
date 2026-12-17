
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { Issue, Status } from '../types'
import type { CombinedExtendedUser } from '../../../src/schema/userSchemas'
import { useAuth } from '../auth/AuthContext'
import { assignableRoles } from '../../../src/permissions'
type IssueCardProps = {
  issue: Issue
  users? : CombinedExtendedUser[]
  onSelect?: (id: string) => void
  onStatusChange?: (id: string, status: Status) => void
  onDelete?: (id: string) => void
  onAssign?: (id:string, user: string) => void 
  canAssign?: boolean
}
 
export const priorityBadge = {
  low: 'secondary',
  medium: 'outline',
  high: 'destructive',
} as const
 
export function IssueCard({ users ,issue, onSelect, onStatusChange, onDelete , onAssign ,canAssign }: IssueCardProps) {
  const [confirming, setConfirming] = useState(false)

  const auth = useAuth()
  const isAssignee = auth.status === 'signed-in' && issue.assignedTo?.userId === auth.user.id
  const showAssign = canAssign || isAssignee

  const assignableUsers = (users ?? []).filter(
  (user) =>
    assignableRoles.some((role) => role === user.role) ||
    user.userId === issue.assignedTo?.userId
  )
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
           
            {onAssign && showAssign &&(  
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
                   {assignableUsers.map((user) => (
                  <NativeSelectOption key={user.userId} value={user.userId}>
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


