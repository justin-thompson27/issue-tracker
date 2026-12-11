
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type {  EmployeeStatus } from '../../../src/schema/userSchemas'
import type {  CombinedExtendedUser } from '../../../src/schema/userSchemas'
 

function daysBetween(
  start?: Date | string | null,
  end?: Date | string | null
) {
  if (!start) return 0;

  const endDate = end ? new Date(end).getTime() : Date.now();

  return Math.max(
    0,
    Math.floor(
      (endDate - new Date(start).getTime()) / 86_400_000
    )
  );
}

function toUserDto(u: any) {

  return { timeAtCompany: daysBetween(u.createdAt , u.employmentEndedAt) }

}

const employeeStatusClass = {
  hired: 'text-purple-700 border-purple-700 dark:text-purple-300 dark:border-purple-300',
  'on-leave': 'border border-teal-700 text-teal-700 dark:border-teal-300 dark:text-teal-300',
  banned: 'text-red-600 border-red-600 dark:text-red-400 dark:border-red-400',
} as const

type UserCardProps = {
  user: CombinedExtendedUser
  onEmployeeStatusChange?: (id: string, status: EmployeeStatus) => void
  onFire?: (id: string) => void
}
 
export function verifyManagerPassword(password: string): boolean {
  const managerPassword = 'manager123' // Replace with your desired password
  return password === managerPassword
}

 
export function UserCard({ user, onEmployeeStatusChange, onFire }: UserCardProps) {
  const [confirming, setConfirming] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
 
  function handleFire() {
      const isValid = verifyManagerPassword(password)

      if (!isValid) {
      setPasswordError('Incorrect manager password')
      return
    }
    
    onFire?.(user.userId)
    setConfirming(false)
    setPassword('')
    setPasswordError('')
  } 

  return (
    <article>
      <Card className="bg-[#a39bd3]">
        <CardContent className="flex flex-col gap-3">
          <h3 className="text-base font-medium">{user.fullName}</h3>
          <h4 className="text-base font-medium text-pink-600">{user.role ?? "user"}</h4>
          <div className="flex flex-wrap items-center gap-2">
            {/* <Badge variant={employeeStatusBadge[user.employeeStatus ?? "hired"]} className={employeeStatusClass[user.employeeStatus ?? "hired"]}>
               Employment Status: {user.employeeStatus ?? "hired"}
            </Badge> */}
            <Badge  className={`bg-[#bcabd1] ${employeeStatusClass[user.employeeStatus ?? "hired"]}`}>
              Employment Status: {user.employeeStatus ?? "hired"}
            </Badge>
            <Badge variant="destructive" className="text-[#4a0534] border-purple-700 dark:text-purple-300 dark:border-purple-300">
              Time at Company: {toUserDto(user).timeAtCompany ?? 0} days
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onEmployeeStatusChange && (
              <label className="flex items-center gap-2 text-sm ">
                <span className="text-purple-900 ">Employment Status</span>
                <NativeSelect
                className= "border border-[#a86090]
                focus-visible:border-black
                focus-visible:ring-2
                focus-visible:ring-black"
                  size="sm"
                  value={user.employeeStatus}
                  onChange={(e) => {
                    const next = e.target.value
                    if (next === 'hired' || next === 'on-leave') {
                      onEmployeeStatusChange(user.userId, next)
                    }
                  }}
                >
                  <NativeSelectOption value="hired">Hired</NativeSelectOption>
                  <NativeSelectOption value="on-leave">On Leave</NativeSelectOption>
                   {user.employeeStatus === 'banned' && (
                  <NativeSelectOption value="banned">Banned</NativeSelectOption>
              )}
                </NativeSelect>
              </label>
            )}
            {onFire && !confirming && user.employeeStatus !== 'banned' && (
              <Button 
                  variant="destructive" size="sm" onClick={() => setConfirming(true)}>
                Fire
              </Button>
            )}
            {onFire && confirming && (
              <span className="flex flex-col items-start gap-2 text-sm">
                <span className='text-red-600 font-bold pt-4'>Fire this user?</span>
                <p className="text-sm text-taupe-800 pt-2 pb-1">
                  Enter your manager password to fire,<span className="font-bold text-taupe-800"> {user.fullName}</span>.
                </p>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setPasswordError('')
                  }}
                  placeholder="Manager password"
                  className="rounded-md border px-3 py-2"
                />
                {passwordError && (
                  <p className="text-sm text-destructive">
                    {passwordError}
                  </p>
                )}
                  <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleFire}
                    disabled={!password}
                  >
                    Confirm Fire
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="bg-yellow-400 text-black hover:bg-yellow-500 border-yellow-500"
                    onClick={() => {
                      setConfirming(false)
                      setPassword('')
                      setPasswordError('')
                    }}
                  >
                    Cancel
                  </Button>
                 
                </div>
              </span>
               )}
          </div>
        </CardContent>
      </Card>
    </article>
  )
}
