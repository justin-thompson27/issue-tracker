import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type {  Status } from '../types'
import {priorityBadge} from "@/components/IssueCard"
import { roleNames, rolePermissions } from '../../../src/permissions'
type SampleIssue = {
  _id: string
  title: string
  status: Status
  priority: "low" | "medium" | "high"
  author: string
  assigned: string
  
}



const sampleIssues: SampleIssue[]  = [
  {
    _id: "sample-1",
    title: "Login button not responding",
    status: "open",
    priority: "low" ,
    author: "User 1",
    assigned: "User 3"
  },
  {
    _id: "sample-2",
    title: "Dashboard not loading",
    status: "in-progress",
    priority: "medium",
    author: "User 2",
    assigned: "User 1"
  },
  {
    _id: "sample-3",
    title: "Incorrect user information",
    status: "closed",
    priority: "high",
    author: "User 3",
    assigned: "User 1"
  },
]

export function LandingPage() {
 

const [sampleStatuses, setSampleStatuses] = useState<Record<string, Status>>({
  "sample-1": "open",
  "sample-2": "in-progress",
  "sample-3": "closed",
})

const [sampleAssignee, setSampleAssignee] = useState('User 1')
 
 

  return (
    <section className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 pt-8" >
      <h1 className="self-center font-semibold text-6xl pb-6 text-fuchsia-500">Truest Issues</h1>
      <h1 className="text-lg font-semibold max-w-xl text-white ">Let's Catch all the bugs to reach our truest potential!</h1>
      <h3 className='text-white '>Our job is to help you catch all the bugs in your software and manage them properly.</h3>
      <div className="w-full py-6 flex flex-col items-center max-w-7xl"> 
      <h1 className="self-center font-semibold text-4xl pb-6 text-fuchsia-500 ">Sample Cards</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
  {sampleIssues.map((issue) => (
    <Card key={issue._id} className="w-full bg-[#a39bd3]">
      <CardContent className="my-2 flex flex-col gap-3">
        {issue._id === 'sample-3' && (
        <Badge className="self-center p-2 bg-blue-600 ">Manager view</Badge>
        )}
        <h3 className="text-base font-medium">
          {issue.title}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <Badge>{ sampleStatuses[issue._id]}</Badge>
          <Badge variant={priorityBadge[issue.priority]}>Priority: {issue.priority}</Badge>
        </div>

      
        <div className='text-sm italic '>
            <p className=" text-zinc-800 ">
            Reported by {issue.author}
            </p>
            <p className='text-fuchsia-800 '>
            Assigned to {issue._id === 'sample-3' ? sampleAssignee : issue.assigned}
             </p>

        </div>
     

       <div className="flex items-center justify-between">
          <Button type="button" variant="outline" size="sm" className="hover:bg-accent border border-black text-fuchsia-500 hover:text-fuchsia-600">
            View
          </Button>
          {issue._id === 'sample-3' && (
            <Button type="button" variant="ghost" size="sm" className="border border-black bg-white text-red-800 hover:bg-red-100 hover:text-red-900">
              Delete
            </Button>
          )}
      </div>

        <div className={`grid gap-4 border-t border-black/20 pt-4 text-sm ${issue._id === 'sample-3' ? 'grid-cols-2' : 'grid-cols-1'}`}>
  {issue._id === 'sample-3' && (
    <label className="flex flex-col gap-1.5 font-medium text-purple-600 [&>div]:w-full">
      Assignee
      <NativeSelect
        size="sm"
        className="w-full border-black"
        value={sampleAssignee}
        onChange={(e) => setSampleAssignee(e.target.value)}
      >
        <NativeSelectOption value="User 1">User 1</NativeSelectOption>
        <NativeSelectOption value="User 2">User 2</NativeSelectOption>
        <NativeSelectOption value="User 3">User 3</NativeSelectOption>
      </NativeSelect>
    </label>
  )}

      <label className="flex flex-col gap-1.5 font-medium text-fuchsia-600 w-full">
        Status
        <NativeSelect
          size="sm"
          className="w-full border-black"
          value={sampleStatuses[issue._id]}
          onChange={(e) => {
            const next = e.target.value
            if (next === 'open' || next === 'in-progress' || next === 'closed') {
              setSampleStatuses((prev) => ({ ...prev, [issue._id]: next }))
            }
          }}
        >
          <NativeSelectOption value="open">Open</NativeSelectOption>
          <NativeSelectOption value="in-progress">In Progress</NativeSelectOption>
          <NativeSelectOption value="closed">Closed</NativeSelectOption>
        </NativeSelect>
      </label>
    </div>
          </CardContent>
        </Card>
      ))}
    </div>
    </div>
    <div  className="w-full py-6 flex flex-col items-center max-w-7xl " >
      <h1 className='self-center font-semibold text-4xl pb-6 text-fuchsia-500  italic'> How it Works </h1>
      <p className='text-lg  text-white '> Our cards display issues with a title , their status being open , in-progress or closed. A priority of low or medium or high. A dropdown to change the status. The author who reported the issue. Lastly a logged in user can view the card's information and edit cards they are assigned to. A manager has the ability to delete issues. Each Role has different interactions with the cards. A person with no role can only view the cards.</p>
    </div>
   <div className="w-full py-6 flex flex-col items-center max-w-7xl">
  <h1 className="font-semibold text-4xl pb-6 text-fuchsia-500">
    Different roles
  </h1>

  <div className=" w-full flex flex-row flex-wrap justify-center gap-4">
    {roleNames.map((role) => (
      <Card key={role} className="w-70 bg-[#a39bd3]">
        <CardContent className="my-2 flex flex-col gap-3">
          <h3 className="text-xl font-semibold">
            {role}
          </h3>
          <h4 className="font-medium">Permissions:</h4>

          <ul className="list-disc pl-5">
            {Object.entries(rolePermissions[role]).map(
              ([resource, actions]) => (
                <li key={resource}>
                  <strong>{resource}</strong>

                  <ul className="list-disc pl-5">
                    {actions.map((action: string) => (
                      <li key={action}>{action}</li>
                    ))}
                  </ul>
                </li>
              )
            )}
          </ul>
        </CardContent>
      </Card>
    ))}
  </div>
</div>
    
    
      

  
    </section>
  
  )
}



  
  