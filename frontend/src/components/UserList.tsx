import { useState } from 'react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type {  UserFilter , } from '../types'
import type { CombinedExtendedUser, EmployeeStatus } from '../../../src/schema/userSchemas'

import { UserCard } from './UserCard'
/* import { Users } from 'lucide-react' */
 
type UserListProps = {
  users: CombinedExtendedUser[]
  onEmployeeStatusChange?: (id: string, status: EmployeeStatus) => void
  onFire?: (id: string) => void
}

const userFilters: UserFilter[] = ['all', 'hired', 'on-leave', 'banned']
 
function isStatusFilter(value: string): value is UserFilter {
  return userFilters.some((f) => f === value)
}
 
export function UserList({users, onEmployeeStatusChange, onFire }: UserListProps) {
  const [filter, setFilter] = useState<UserFilter>('all')
 
  function handleFilterChange(e: React.ChangeEvent<HTMLSelectElement>) {
    if (isStatusFilter(e.target.value)) {
      setFilter(e.target.value)
    }
  }
 
  const shown = filter === 'all' ? users : users.filter((u) =>( u.employeeStatus ?? "hired") === filter)
 
  return (
    <section className="flex flex-col gap-4">
      <label className="flex items-center gap-2 text-sm text-fuchsia-500">
        Filter by status
        <NativeSelect value={filter} onChange={handleFilterChange}>
          {userFilters.map((f) => (
            <NativeSelectOption key={f} value={f}>
              {f}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <p className="text-sm text-fuchsia-500">
        Showing {shown.length} of {users.length} users
      </p>
      {shown.length === 0 ? (
        <p className="text-sm text-fuchsia-500">No users to show.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map((user) => (
            <li key={user.userId}>
              <UserCard
                user={user}
                onEmployeeStatusChange={onEmployeeStatusChange}
                onFire={onFire}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
